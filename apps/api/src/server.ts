import Fastify from "fastify";
import cookie from "@fastify/cookie";
import swagger from "@fastify/swagger";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { z } from "zod";
import {
  serializerCompiler,
  validatorCompiler,
  jsonSchemaTransform,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import {
  Account,
  PipelineQuery,
  PipelinePage,
  ACCESS_CHANGED,
  INVITE_CLOSED,
  TeamAction,
  TeamView,
  Acceptance,
  BatchParams,
  CommitImport,
  ImportDraft,
  RecheckImport,
  ImportPreview,
  ImportReceipt,
  ImportSummary,
  csvColumns,
  CSV_BYTES,
  DemoAction,
  LeadDraft,
  LeadPreview,
  CreateLead,
  LeadReceipt,
  Problem,
  Reassignment,
  TaskParams,
  Login,
  Session,
  Workspace,
  Receipt,
} from "@reachout/contracts";
import { fixturePhones, members, invitees, seeds } from "@reachout/fixtures";
import { dispatchGate, simulatedCalendar } from "@reachout/providers";
import { memoryAuth, type AuthRepo } from "@reachout/db";
import { service, Reject, type Store, type Member } from "@reachout/domain";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerEmployeeRoutes } from "./routes/employees.js";

export async function buildServer(
  store: Store & { auth?: AuthRepo },
  authOptions: { tokenSecret?: string; cookieSecure?: boolean } = {},
) {
  const app = Fastify({
    bodyLimit: 16_384,
  }).withTypeProvider<ZodTypeProvider>();
  await app.register(cookie);
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  await app.register(swagger, {
    openapi: {
      openapi: "3.1.0",
      info: { title: "reachOut · local simulation", version: "0.1.0" },
      components: {
        securitySchemes: { demo: { type: "http", scheme: "bearer" } },
      },
    },
    transform: jsonSchemaTransform,
  });
  const sessions = new Map<
    string,
    {
      member: Member;
      invitationId?: string;
      until: number;
      tabId?: string;
      proof?: string;
    }
  >();
  const domain = service(
    store,
    seeds,
    simulatedCalendar,
    structuredClone([...members, ...invitees]),
    fixturePhones,
  );
  const security = [{ demo: [] as string[] }];
  const commandHeaders = z
    .object({ "idempotency-key": z.string().min(8).max(100) })
    .passthrough();
  function sessionFor(auth?: string) {
    const id = auth?.startsWith("Bearer ") ? auth.slice(7) : "";
    const session = sessions.get(id);
    if (!session || session.until <= Date.now())
      throw new Reject(403, ACCESS_CHANGED);
    return session;
  }
  function authorize(auth?: string) {
    const session = sessionFor(auth);
    if (session.invitationId) throw new Reject(403, INVITE_CLOSED);
    return session.member;
  }
  function sweep() {
    domain.batches.sweep();
    for (const [key, s] of sessions)
      if (s.until <= Date.now()) {
        domain.batches.discard(s.member);
        sessions.delete(key);
      }
  }
  const timer = setInterval(sweep, 60_000);
  timer.unref();
  app.addHook("onClose", async () => {
    clearInterval(timer);
    sessions.clear();
    domain.batches.clear();
    await store.close();
  });
  app.addHook("onRequest", async (req, reply) => {
    reply.header("Cache-Control", "no-store");
    const origin = req.headers.origin;
    // Isolated browser tests run their own per-case API on a dynamic port.
    const testPort = Number(process.env.REACHOUT_TEST_WEB_PORT);
    const testOrigin =
      process.env.NODE_ENV === "test" &&
      Number.isInteger(testPort) &&
      testPort >= 1024 &&
      testPort <= 65535 &&
      origin === "http://127.0.0.1:" + testPort;
    if (
      origin &&
      !testOrigin &&
      ![
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:3100",
      ].includes(origin)
    )
      throw new Reject(403, "Local demo only.");
    const path = req.routeOptions.url;
    if (
      path?.startsWith("/v1/") &&
      !path.startsWith("/v1/auth/") &&
      !path.startsWith("/v1/team/") &&
      !path.startsWith("/v1/employees") &&
      ![
        "/v1/demo/accounts",
        "/v1/demo/session",
        "/v1/demo/actions",
        "/v1/demo/invitations/accept",
        "/v1/openapi.json",
      ].includes(path)
    ) {
      const actor = authorize(req.headers.authorization);
      // The pipeline checks membership inside its read snapshot.
      if (!path.startsWith("/v1/demo/pipeline")) await domain.team.check(actor);
      if (path.startsWith("/v1/demo/leads/imports"))
        domain.batches.guard(actor);
    }
  });
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof Reject && error.message === ACCESS_CHANGED) {
      const key = request.headers.authorization?.slice(7) ?? "";
      const session = sessions.get(key);
      if (session) domain.batches.discard(session.member);
      sessions.delete(key);
    }
    if (error instanceof Reject)
      return reply.code(error.status).send({ message: error.message });
    if (
      error instanceof Error &&
      "statusCode" in error &&
      error.statusCode === 413
    )
      return reply
        .code(413)
        .send({ message: "The request exceeds the upload limit." });
    if (
      error instanceof Error &&
      "statusCode" in error &&
      typeof error.statusCode === "number" &&
      error.statusCode < 500
    )
      return reply
        .code(422)
        .send({ message: "Check the request fields and idempotency key." });
    // Error names and messages can contain source or staff data.
    console.error("Request failed", request.id);
    return reply.code(503).send({
      message: "The simulation is unavailable. Refresh before trying again.",
    });
  });
  app.get("/health", async () => ({
    mode: "local",
    dispatch: dispatchGate.state,
    live: false,
  }));
  const authRepo = store.auth ?? memoryAuth();
  const tokenSecret =
    authOptions.tokenSecret ??
    process.env.AUTH_TOKEN_SECRET ??
    "reachout-local-dev-auth-secret-change-in-prod-32chars";

  registerAuthRoutes(app, authRepo, {
    tokenSecret,
    cookieSecure:
      authOptions.cookieSecure ?? process.env.COOKIE_SECURE === "true",
  });

  registerEmployeeRoutes(app, {
    authRepo,
    tokenSecret,
    employeeStore: store.employees,
    legacyEmployees: (actor) => domain.employees(actor),
    legacyAuthorize: (authHeader) => authorize(authHeader),
    legacyCheckTeam: (actor) => domain.team.check(actor),
  });

  if (process.env.NODE_ENV === "test") {
    app.get(
      "/v1/demo/accounts",
      { schema: { response: { 200: z.array(Account) } } },
      async () =>
        (await domain.team.identities()).map(({ member }) =>
          Account.parse(member),
        ),
    );
    // A tab selector has no authority alone. Keep bearer tokens out of browser storage.
    const demoCookie = (tab: string, proof: string) =>
      "reachout-" +
      tab +
      "=" +
      proof +
      "; HttpOnly; SameSite=Strict; Path=/v1/demo/session; Max-Age=" +
      (proof ? 3600 : 0);
    app.get(
      "/v1/demo/session",
      {
        schema: {
          headers: z.object({ "x-demo-tab": z.uuid() }).passthrough(),
          response: { 200: Session },
        },
      },
      async (req) => {
        const tabId = req.headers["x-demo-tab"];
        const cookies = req.headers.cookie?.split(/;\s*/);
        for (const [token, s] of sessions) {
          if (
            s.tabId !== tabId ||
            !s.proof ||
            !cookies?.includes("reachout-" + tabId + "=" + s.proof)
          )
            continue;
          if (s.until <= Date.now()) break;
          await domain.team.check(s.member);
          if (!sessions.has(token)) break;
          return { token, tabId, account: Account.parse(s.member) };
        }
        throw new Reject(403, ACCESS_CHANGED);
      },
    );
    app.post(
      "/v1/demo/session",
      { schema: { body: Login, response: { 200: Session } } },
      async (req, reply) => {
        const identities = await domain.team.identities(req.body.accountId);
        if (identities.length !== 1)
          throw new Reject(403, "Unknown demo account.");
        const { member, invitation } = identities[0]!;
        sweep();
        if (sessions.size >= 500)
          throw new Reject(503, "Too many local sessions.");
        const token = randomUUID();
        const tabId = invitation ? undefined : randomUUID();
        const proof = tabId ? randomUUID() : undefined;
        if (tabId && proof) reply.header("Set-Cookie", demoCookie(tabId, proof));
        sessions.set(token, {
          tabId,
          proof,
          member,
          invitationId: invitation?.id,
          until: Date.now() + 60 * 60 * 1000,
        });
        return { token, tabId, account: Account.parse(member), invitation };
      },
    );
    app.delete(
      "/v1/demo/session",
      { schema: { security } },
      async (req, reply) => {
        const token = req.headers.authorization?.slice(7) ?? "";
        const existing = sessions.get(token);
        if (existing?.tabId)
          reply.header("Set-Cookie", demoCookie(existing.tabId, ""));
        const actor = existing?.member;
        if (actor) domain.batches.discard(actor);
        sessions.delete(token);
        return reply.code(204).send();
      },
    );
  }
  app.get(
    "/v1/demo/access",
    { schema: { security, response: { 204: z.null() } } },
    async (_req, reply) => reply.code(204).send(null),
  );
  app.get(
    "/v1/demo/team",
    { schema: { security, response: { 200: TeamView } } },
    async (req) => domain.team.view(authorize(req.headers.authorization)),
  );
  const teamResponse = {
    200: Receipt,
    403: Problem,
    409: Problem,
    422: Problem,
    503: Problem,
  };
  app.post(
    "/v1/demo/team",
    {
      schema: {
        security,
        headers: commandHeaders,
        body: TeamAction,
        response: teamResponse,
      },
    },
    async (req) => {
      const actor = authorize(req.headers.authorization);
      const action = req.body;
      const receipt = await domain.team.change(
        actor,
        req.headers["idempotency-key"],
        action,
      );
      if (
        action.type === "remove" ||
        action.type === "emergency" ||
        action.type === "changeRole"
      ) {
        // Replaying an older change must never discard newer drafts.
        domain.batches.reset(
          actor.businessId!,
          receipt.version,
          action.memberId,
        );
      }
      return receipt;
    },
  );
  app.post(
    "/v1/demo/invitations/accept",
    {
      schema: {
        security,
        headers: commandHeaders,
        body: Acceptance,
        response: teamResponse,
      },
    },
    async (req) => {
      const session = sessionFor(req.headers.authorization);
      if (session.invitationId !== req.body.invitationId)
        throw new Reject(403, INVITE_CLOSED);
      return domain.team.accept(
        session.member,
        req.headers["idempotency-key"],
        req.body.invitationId,
      );
    },
  );
  app.post(
    "/v1/demo/pipeline",
    {
      schema: {
        security,
        body: PipelineQuery,
        response: { 200: PipelinePage },
      },
    },
    async (req) =>
      domain.pipeline.list(authorize(req.headers.authorization), req.body),
  );
  app.get(
    "/v1/demo/pipeline/context",
    { schema: { security, response: { 200: Workspace } } },
    async (req) =>
      domain.pipeline.context(authorize(req.headers.authorization)),
  );
  app.get(
    "/v1/demo/pipeline/enquiries/:id",
    {
      schema: {
        security,
        params: z.object({ id: z.string().min(1).max(80) }),
        querystring: z.object({
          page: z.coerce.number().int().min(0).max(10000).default(0),
        }),
        response: { 200: Workspace },
      },
    },
    async (req) =>
      domain.pipeline.context(
        authorize(req.headers.authorization),
        req.params.id,
        req.query.page,
      ),
  );
  app.get(
    "/v1/workspace",
    { schema: { security, response: { 200: Workspace } } },
    async (req) => domain.workspace(authorize(req.headers.authorization)),
  );
  app.post(
    "/v1/demo/stop-status",
    {
      schema: {
        security,
        headers: commandHeaders,
        body: z.object({
          type: z.literal("stop"),
          id: z.string().min(1),
          version: z.number().int(),
        }),
        response: {
          200: z.object({
            state: z.enum(["pending", "confirmed", "unconfirmed", "absent"]),
          }),
        },
      },
    },
    async (req) =>
      domain.stopStatus(
        authorize(req.headers.authorization),
        req.headers["idempotency-key"],
        req.body,
      ),
  );
  app.post(
    "/v1/demo/actions",
    {
      schema: {
        security,
        body: DemoAction,
        headers: commandHeaders,
        response: { 200: Receipt, 202: Receipt },
      },
    },
    async (req, reply) => {
      const receipt = await domain.execute(
        authorize(req.headers.authorization),
        req.headers["idempotency-key"],
        req.body,
      );
      return reply
        .code(
          receipt.stopState === "pending" ||
            (req.body.type === "book" && req.body.result === "timeout")
            ? 202
            : 200,
        )
        .send(receipt);
    },
  );
  app.patch(
    "/v1/demo/tasks/:id",
    {
      schema: {
        operationId: "reassignDemoTask",
        summary:
          "Transfer open work within the signed-in manager or owner's business",
        security,
        params: TaskParams,
        body: Reassignment,
        headers: commandHeaders,
        response: {
          200: Receipt,
          403: Problem,
          404: Problem,
          409: Problem,
          422: Problem,
          503: Problem,
        },
      },
    },
    async (req) =>
      domain.execute(
        authorize(req.headers.authorization),
        req.headers["idempotency-key"],
        { type: "reassign", id: req.params.id, ...req.body },
      ),
  );
  const leadErrors = { 403: Problem, 409: Problem, 422: Problem, 503: Problem };
  app.post(
    "/v1/demo/leads/preview",
    {
      schema: {
        operationId: "previewManualLead",
        security,
        body: LeadDraft,
        summary: "Review masked candidates in the manager's business",
        response: { 200: LeadPreview, ...leadErrors },
      },
    },
    async (req) =>
      domain.preview(authorize(req.headers.authorization), req.body),
  );
  app.post(
    "/v1/demo/leads",
    {
      schema: {
        operationId: "createManualLead",
        security,
        body: CreateLead,
        headers: commandHeaders,
        summary: "Record one synthetic enquiry after manager review",
        response: { 201: LeadReceipt, ...leadErrors },
      },
    },
    async (req, reply) =>
      reply
        .code(201)
        .send(
          await domain.createLead(
            authorize(req.headers.authorization),
            req.headers["idempotency-key"],
            req.body,
          ),
        ),
  );
  const path = "/v1/demo/leads/imports";
  const importErrors = { ...leadErrors, 404: Problem, 413: Problem };
  // JSON escaping may expand the payload. The domain enforces the UTF-8 byte limit on the CSV itself.
  const uploadLimit = CSV_BYTES * 2 + 1024;
  app.get(
    path + "/files/:kind",
    {
      schema: {
        security,
        operationId: "demoCsvFile",
        params: z.strictObject({ kind: z.enum(["template", "example"]) }),
      },
    },
    async (req, reply) => {
      domain.batches.guard(authorize(req.headers.authorization));
      const csv =
        req.params.kind === "template"
          ? csvColumns.join(",") + "\r\n"
          : await readFile(
              new URL(
                "../../../packages/fixtures/csv/ten-leads.csv",
                import.meta.url,
              ),
              "utf8",
            );
      return reply
        .type("text/csv; charset=utf-8")
        .header(
          "Content-Disposition",
          "attachment; filename=reachout-" + req.params.kind + ".csv",
        )
        .send("\uFEFF" + csv);
    },
  );
  app.post(
    path,
    {
      bodyLimit: uploadLimit,
      schema: {
        security,
        operationId: "previewCsv",
        body: ImportDraft,
        response: { 200: ImportPreview, ...importErrors },
      },
    },
    async (req) =>
      domain.batches.preview(authorize(req.headers.authorization), req.body),
  );
  app.put(
    path + "/:id",
    {
      bodyLimit: uploadLimit,
      schema: {
        security,
        operationId: "recheckCsv",
        params: BatchParams,
        body: RecheckImport,
        response: { 200: ImportPreview, ...importErrors },
      },
    },
    async (req) =>
      domain.batches.preview(authorize(req.headers.authorization), req.body, {
        id: req.params.id,
        change: req.body,
      }),
  );
  app.get(
    path + "/:id",
    {
      schema: {
        security,
        operationId: "inspectCsv",
        params: BatchParams,
        response: {
          200: z.union([ImportPreview, ImportSummary]),
          ...importErrors,
        },
      },
    },
    async (req) =>
      domain.batches.inspect(
        authorize(req.headers.authorization),
        req.params.id,
      ),
  );
  app.delete(
    path + "/:id",
    {
      schema: {
        security,
        operationId: "discardCsv",
        params: BatchParams,
        response: { 204: z.null(), ...importErrors },
      },
    },
    async (req, reply) => {
      await domain.batches.cancel(
        authorize(req.headers.authorization),
        req.params.id,
      );
      return reply.code(204).send(null);
    },
  );
  app.post(
    path + "/:id/commit",
    {
      schema: {
        security,
        operationId: "commitCsv",
        params: BatchParams,
        headers: commandHeaders,
        body: CommitImport,
        response: { 201: ImportReceipt, ...importErrors },
      },
    },
    async (req, reply) =>
      reply
        .code(201)
        .send(
          await domain.batches.commit(
            authorize(req.headers.authorization),
            req.headers["idempotency-key"],
            req.params.id,
            req.body,
          ),
        ),
  );
  app.get("/v1/openapi.json", { schema: { hide: true } }, async () =>
    app.swagger(),
  );
  return app;
}
