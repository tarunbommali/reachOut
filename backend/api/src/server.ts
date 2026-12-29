import { registerEnquiries } from "./routes/enquiries.js";
import Fastify from "fastify";
import cookie from "@fastify/cookie";
import swagger from "@fastify/swagger";
import {
  serializerCompiler,
  validatorCompiler,
  jsonSchemaTransform,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { dispatchGate } from "@reachout/providers";
import type { AuthRepo } from "@reachout/db";
import { Reject, type EmployeeStore } from "@reachout/domain";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerEmployeeRoutes } from "./routes/employees.js";
import { registerAssignedWork } from "./routes/assigned-work.js";
import type { AssignedWork } from "@reachout/domain";

export async function buildServer(
  store: {
    auth: AuthRepo;
    employees?: EmployeeStore;
    work?: AssignedWork;
    operations?: import("@reachout/db").OperationsStore;
    close(): Promise<void>;
  },
  authOptions: {
    invitationPolicy?: (
      business: string,
    ) => import("@reachout/application").InvitationPolicy;
    tokenSecret?: string;
    cookieSecure?: boolean;
  } = {},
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
      info: { title: "ReachOut", version: "1.0.0" },
    },
    transform: jsonSchemaTransform,
  });
  app.addHook("onClose", async () => {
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
      throw new Reject(403, "Origin unavailable.");
  });
  app.setErrorHandler((error, request, reply) => {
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
      message: "The service is unavailable. Refresh before trying again.",
    });
  });
  app.get("/health", async () => ({
    mode: "local",
    dispatch: dispatchGate.state,
    live: false,
  }));
  const authRepo = store.auth;
  const tokenSecret =
    authOptions.tokenSecret ??
    process.env.AUTH_TOKEN_SECRET ??
    "reachout-local-dev-auth-secret-change-in-prod-32chars";

  registerAuthRoutes(app, authRepo, {
    operations: store.operations,
    tokenSecret,
    cookieSecure:
      authOptions.cookieSecure ?? process.env.COOKIE_SECURE === "true",
  });

  registerEnquiries(
    app,
    authRepo,
    tokenSecret,
    store.operations,
    authOptions.invitationPolicy,
  );
  registerAssignedWork(app, authRepo, tokenSecret, store.work);
  registerEmployeeRoutes(app, {
    authRepo,
    tokenSecret,
    employeeStore: store.employees,
  });
  app.get("/v1/openapi.json", { schema: { hide: true } }, async () =>
    app.swagger(),
  );
  return app;
}
