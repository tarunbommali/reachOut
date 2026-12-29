import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
  AssignmentHistory,
  CallbackInput,
  TaskDetail,
  TaskReceipt,
  TaskSummary,
  TaskTimeline,
  TaskTransfer,
} from "@reachout/contracts";
import { Reject, type AssignedWork } from "@reachout/domain";
import type { AuthRepo } from "@reachout/db";
import {
  requireAuth,
  requireBusinessScope,
  requirePermission,
  requireRole,
  verifyCsrf,
} from "../auth/middleware.js";

export function registerAssignedWork(
  app: FastifyInstance,
  auth: AuthRepo,
  secret: string,
  work?: AssignedWork,
) {
  const routes = app.withTypeProvider<ZodTypeProvider>();
  const session = [
    requireAuth(auth, secret),
    requireBusinessScope,
    requirePermission(auth, "tasks:read"),
  ];
  const read = [...session, requireRole("OWNER", "MANAGER", "STAFF")];
  const manage = [
    ...session,
    requireRole("OWNER", "MANAGER"),
    requirePermission(auth, "leads:read_all"),
  ];
  const write = [...manage, verifyCsrf, requirePermission(auth, "tasks:write")];
  const params = z.strictObject({ id: z.uuid() });
  const headers = z
    .object({ "idempotency-key": z.string().trim().min(8).max(100) })
    .passthrough();
  const store = () => {
    if (!work) throw new Reject(503, "Task storage unavailable.");
    return work;
  };
  for (const path of ["/v1/dashboard", "/v1/tasks", "/v1/leads"]) {
    routes.get(
      path,
      {

        preHandler:
          path === "/v1/dashboard"
            ? [...read, requirePermission(auth, "dashboard:view")]
            : read,
        schema: { response: { 200: z.array(TaskSummary) } },
      },
      async (req) => store().list(req.authUser!),
    );
  }
  for (const [path, field] of [
    ["/v1/tasks/:id", "id"],
    ["/v1/leads/:id", "leadId"],
    ["/v1/enquiries/:id", "enquiryId"],
  ] as const) {
    routes.get(
      path,
      {

        preHandler: read,
        schema: { params, response: { 200: TaskDetail } },
      },
      async (req) =>
        store().detail(req.authUser!, { field, id: req.params.id }),
    );
  }
  routes.get(
    "/v1/tasks/:id/history",
    {

      preHandler: manage,
      schema: { params, response: { 200: AssignmentHistory } },
    },
    async (req) =>
      (await store().detail(req.authUser!, { field: "id", id: req.params.id }))
        .transfers!,
  );
  routes.get(
    "/v1/enquiries/:id/timeline",
    {

      preHandler: read,
      schema: { params, response: { 200: TaskTimeline } },
    },
    async (req) =>
      (
        await store().detail(req.authUser!, {
          field: "enquiryId",
          id: req.params.id,
        })
      ).timeline,
  );
  routes.post(
    "/v1/tasks",
    {

      preHandler: [...write, requirePermission(auth, "leads:write")],
      schema: { headers, body: CallbackInput, response: { 201: TaskReceipt } },
    },
    async (req, reply) => {
      const receipt = await store().change(
        req.authUser!,
        req.headers["idempotency-key"],
        { create: req.body },
      );
      return reply.code(201).send(receipt);
    },
  );
  routes.patch(
    "/v1/tasks/:id",
    {

      preHandler: write,
      schema: {
        headers,
        params,
        body: TaskTransfer,
        response: { 200: TaskReceipt },
      },
    },
    async (req) =>
      store().change(req.authUser!, req.headers["idempotency-key"], {
        id: req.params.id,
        transfer: req.body,
      }),
  );
}
