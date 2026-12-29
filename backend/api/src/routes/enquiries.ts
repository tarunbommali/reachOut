import { readFile } from "node:fs/promises";
import type { FastifyInstance, FastifyRequest } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
  LeadDraft,
  CreateLead,
  Workspace,
  TeamView,
  TeamAction,
  Receipt,
  LeadPreview,
  LeadReceipt,
  PipelineQuery,
  PipelinePage,
  ImportDraft,
  ImportPreview,
  ImportSummary,
  RecheckImport,
  BatchParams,
  CommitImport,
  ImportReceipt,
  CSV_BYTES,
  csvColumns,
  Offer,
  LoginInput,
  StopAction,
  EnquiryAction,
} from "@reachout/contracts";
import type { AuthRepo, OperationsStore } from "@reachout/db";
import { Reject } from "@reachout/domain";
import {
  requireAuth,
  signedSession,
  requireBusinessScope,
  verifyCsrf,
  createRateLimiter,
} from "../auth/middleware.js";
import { verifyPassword } from "../auth/password.js";

export function registerEnquiries(
  server: FastifyInstance,
  auth: AuthRepo,
  secret: string,
  repo?: OperationsStore,
) {
  const app = server.withTypeProvider<ZodTypeProvider>();
  const preHandler = [
    requireAuth(auth, secret),
    requireBusinessScope,
    verifyCsrf,
  ];
  const store = () => {
    if (!repo) throw new Reject(503, "Storage unavailable.");
    return repo;
  };
  const ctx = (req: FastifyRequest) => store().using(req.authUser!);
  const headers = z
    .object({ "idempotency-key": z.string().trim().min(8).max(100) })
    .passthrough();
  app.get(
    "/v1/enquiries",
    { preHandler, schema: { response: { 200: Workspace } } },
    async (req) => {
      const { actor, domain } = await ctx(req);
      return domain.workspace(actor);
    },
  );
  app.post(
    "/v1/enquiries/actions",
    {
      preHandler,
      schema: {
        headers,
        operationId: "executeEnquiryAction",
        body: EnquiryAction,
        response: { 200: Receipt, 202: Receipt },
      },
    },
    async (req, res) => {
      const { actor, domain } = await ctx(req);
      const action = req.body;
      const receipt = await domain.execute(
        actor,
        req.headers["idempotency-key"],
        action,
      );
      return res
        .code(
          receipt.stopState === "pending" ||
            (req.body.type === "book" && req.body.intent === "hold")
            ? 202
            : 200,
        )
        .send(receipt);
    },
  );
  app.post(
    "/v1/enquiries/stop-status",
    { preHandler, schema: { headers, body: StopAction } },
    async (req) => {
      const { actor, domain } = await ctx(req);
      return domain.stopStatus(actor, req.headers["idempotency-key"], req.body);
    },
  );
  const readPipeline = (req: FastifyRequest) =>
    store().pipeline(signedSession(req, secret));
  app.post(
    "/v1/leads/search",
    {
      preHandler: verifyCsrf,
      schema: { body: PipelineQuery, response: { 200: PipelinePage } },
    },
    async (req) => {
      const { actor, pipeline } = await readPipeline(req);
      return pipeline.list(actor, req.body);
    },
  );
  app.get(
    "/v1/leads/context",
    { preHandler: verifyCsrf, schema: { response: { 200: Workspace } } },
    async (req) => {
      const { actor, pipeline } = await readPipeline(req);
      return pipeline.context(actor);
    },
  );
  app.get(
    "/v1/leads/records/:id",
    {
      preHandler: verifyCsrf,
      schema: {
        params: z.object({ id: z.string().max(100) }),
        querystring: z.object({
          page: z.coerce.number().int().nonnegative().default(0),
        }),
        response: { 200: Workspace },
      },
    },
    async (req) => {
      const { actor, pipeline } = await readPipeline(req);
      return pipeline.context(actor, req.params.id, req.query.page);
    },
  );
  app.post(
    "/v1/leads/preview",
    {
      preHandler,
      schema: { body: LeadDraft, response: { 200: LeadPreview } },
    },
    async (req) => {
      const { actor, domain } = await ctx(req);
      return domain.preview(actor, req.body);
    },
  );
  app.post(
    "/v1/leads",
    {
      preHandler,
      schema: {
        headers,
        body: CreateLead,
        response: { 201: LeadReceipt },
      },
    },
    async (req, res) => {
      const { actor, domain } = await ctx(req);
      return res
        .code(201)
        .send(
          await domain.createLead(
            actor,
            req.headers["idempotency-key"],
            req.body,
          ),
        );
    },
  );
  const bodyLimit = CSV_BYTES * 2 + 1024;
  const params = BatchParams;
  app.get(
    "/v1/leads/imports/files/:kind",
    {
      preHandler,
      schema: {
        params: z.strictObject({ kind: z.enum(["template", "example"]) }),
      },
    },
    async (req, res) => {
      const { actor, domain } = await ctx(req);
      domain.batches.guard(actor);
      const csv =
        req.params.kind === "template"
          ? csvColumns.join(",") + "\r\n"
          : await readFile(
              new URL(
                "../../../../packages/contracts/csv/ten-leads.csv",
                import.meta.url,
              ),
              "utf8",
            );
      return res
        .type("text/csv; charset=utf-8")
        .header(
          "Content-Disposition",
          "attachment; filename=reachout-" + req.params.kind + ".csv",
        )
        .send("\uFEFF" + csv);
    },
  );
  app.post(
    "/v1/leads/imports",
    {
      preHandler,
      bodyLimit,
      schema: { body: ImportDraft, response: { 200: ImportPreview } },
    },
    async (req) => {
      const { actor, domain, reviews } = await ctx(req);
      return reviews(() => domain.batches.preview(actor, req.body));
    },
  );
  app.get(
    "/v1/leads/imports/:id",
    {
      preHandler,
      schema: {
        params,
        response: { 200: z.union([ImportPreview, ImportSummary]) },
      },
    },
    async (req) => {
      const { actor, domain, reviews } = await ctx(req);
      return reviews(() => domain.batches.inspect(actor, req.params.id));
    },
  );
  app.put(
    "/v1/leads/imports/:id",
    {
      preHandler,
      bodyLimit,
      schema: { body: RecheckImport, params, response: { 200: ImportPreview } },
    },
    async (req) => {
      const { actor, domain, reviews } = await ctx(req);
      return reviews(() =>
        domain.batches.preview(actor, req.body, {
          id: req.params.id,
          change: req.body,
        }),
      );
    },
  );
  app.delete(
    "/v1/leads/imports/:id",
    { preHandler, schema: { params } },
    async (req, res) => {
      const { actor, domain, reviews } = await ctx(req);
      await reviews(async () => domain.batches.cancel(actor, req.params.id));
      return res.code(204).send();
    },
  );
  app.post(
    "/v1/leads/imports/:id/commit",
    {
      preHandler,
      schema: {
        body: CommitImport,
        headers,
        params,
        response: { 201: ImportReceipt },
      },
    },
    async (req, res) => {
      const { actor, domain, reviews } = await ctx(req);
      return res
        .code(201)
        .send(
          await reviews(() =>
            domain.batches.commit(
              actor,
              req.headers["idempotency-key"],
              req.params.id,
              req.body,
            ),
          ),
        );
    },
  );
  app.post(
    "/v1/tasks/:id/reschedule",
    {
      preHandler,
      schema: {
        headers,
        params,
        body: z.strictObject({
          oldDue: z.iso.datetime(),
          newDue: z.iso.datetime(),
        }),
      },
    },
    async (req) =>
      store().reschedule(
        req.authUser!,
        req.params.id,
        req.headers["idempotency-key"],
        req.body.oldDue,
        req.body.newDue,
      ),
  );
  app.get(
    "/v1/team/access",
    { preHandler, schema: { response: { 200: TeamView } } },
    async (req) => {
      const { actor, domain } = await ctx(req);
      return domain.team.view(actor);
    },
  );
  app.post(
    "/v1/team/access",
    {
      preHandler,
      schema: { headers, body: TeamAction, response: { 200: Receipt } },
    },
    async (req) => {
      const { actor, domain } = await ctx(req);
      return domain.team.change(
        actor,
        req.headers["idempotency-key"],
        req.body,
      );
    },
  );
  const limit = createRateLimiter({ max: 20, windowMs: 60000 });
  async function recipient(input: LoginInput) {
    const user = await auth.findUserByEmail(input.email);
    if (
      !user ||
      user.status !== "active" ||
      !(await verifyPassword(user.passwordHash, input.password))
    )
      throw new Reject(401, "Invalid email or password.");
    return user.id;
  }
  app.post(
    "/v1/team/invitations/review",
    {
      preHandler: limit,
      schema: { body: LoginInput, response: { 200: Offer } },
    },
    async (req, res) =>
      res.send(
        Offer.parse(await store().invitation(await recipient(req.body))),
      ),
  );
  app.post(
    "/v1/team/invitations/accept",
    {
      preHandler: limit,
      schema: {
        headers,
        body: LoginInput.extend({ invitationId: z.string().max(100) }),
        response: { 200: Receipt },
      },
    },
    async (req, res) =>
      res.send(
        Receipt.parse(
          await store().invitation(
            await recipient(req.body),
            req.headers["idempotency-key"],
            req.body.invitationId,
          ),
        ),
      ),
  );
}
