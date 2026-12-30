import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { invitations, type InvitationPolicy } from "@reachout/application";
import {
  InvitationView,
  InvitationReceipt,
  IssueInvitation,
  LoginInput,
  Offer,
  Receipt,
  INVITE_CLOSED,
} from "@reachout/contracts";
import type { AuthRepo, OperationsStore } from "@reachout/db";
import { Reject } from "@reachout/domain";
import { verifyPassword } from "../auth/password.js";
import {
  createRateLimiter,
  requireAuth,
  requirePermission,
  requireBusinessScope,
  signedSession,
  verifyCsrf,
} from "../auth/middleware.js";

export function registerInvitations(
  server: FastifyInstance,
  auth: AuthRepo,
  secret: string,
  repo?: OperationsStore,
  policy?: (business: string) => InvitationPolicy,
) {
  const app = server.withTypeProvider<ZodTypeProvider>();
  const workflow = invitations(auth.invitations, policy);
  const preHandler = [
    requireAuth(auth, secret),
    requireBusinessScope,
    verifyCsrf,
    requirePermission(auth, "team:invitations:manage"),
  ];
  const headers = z
    .object({ "idempotency-key": z.string().trim().min(8).max(100) })
    .passthrough();
  const path = "/v1/team/invitations";
  app.get(
    path,
    { preHandler, schema: { response: { 200: InvitationView.array() } } },
    async (req) =>
      InvitationView.array().parse(
        await workflow.list(signedSession(req, secret)),
      ),
  );
  app.post(
    path,
    {
      preHandler,
      schema: {
        headers,
        body: IssueInvitation,
        response: { 201: InvitationReceipt },
      },
    },
    async (req, res) => {
      const result = await workflow.change(
        signedSession(req, secret),
        req.headers["idempotency-key"],
        { type: "issue", input: req.body },
      );
      return res.code(201).send(result);
    },
  );
  const mutation = {
    headers,
    params: z.object({ id: z.uuid() }),
    body: z.strictObject({ version: z.int().positive() }),
    response: { 200: InvitationReceipt },
  };
  app.post(
    path + "/:id/resend",
    { preHandler, schema: mutation },
    async (req) =>
      workflow.change(
        signedSession(req, secret),
        req.headers["idempotency-key"],
        { type: "resend", id: req.params.id, version: req.body.version },
      ),
  );
  app.delete(path + "/:id", { preHandler, schema: mutation }, async (req) =>
    workflow.change(
      signedSession(req, secret),
      req.headers["idempotency-key"],
      { type: "revoke", id: req.params.id, version: req.body.version },
    ),
  );
  const limit = createRateLimiter({ max: 20, windowMs: 60000 });
  async function proof(input: LoginInput) {
    if ((process.env.APP_ENV ?? "local") !== "local")
      throw new Reject(503, "Recipient verification unavailable.");
    const user = await auth.findUserByEmail(input.email);
    if (
      !user ||
      user.status !== "active" ||
      !(await verifyPassword(user.passwordHash, input.password))
    )
      throw new Reject(401, "Invalid email or password.");
    if (user.isPlatformAdmin) throw new Reject(403, INVITE_CLOSED);
    return { id: user.id, email: user.email, passwordHash: user.passwordHash };
  }
  app.post(
    path + "/review",
    {
      preHandler: limit,
      schema: {
        body: LoginInput.extend({ invitationId: z.uuid().optional() }).strict(),
        response: { 200: Offer.array() },
      },
    },
    async (req) =>
      Offer.array().parse(
        await workflow.review(await proof(req.body), req.body.invitationId),
      ),
  );
  app.post(
    path + "/accept",
    {
      preHandler: limit,
      schema: {
        headers,
        body: LoginInput.extend({ invitationId: z.uuid() }).strict(),
        response: { 200: Receipt },
      },
    },
    async (req) => {
      const { businessId, receipt } = await workflow.accept(
        await proof(req.body),
        req.body.invitationId,
        req.headers["idempotency-key"],
      );
      await repo?.rememberAccess(businessId);
      return Receipt.parse(receipt);
    },
  );
  return workflow;
}
