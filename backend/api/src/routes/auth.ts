import { randomUUID } from "node:crypto";
import type { FastifyInstance, FastifyReply } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
  AuthResponse,
  AuthUser,
  LoginInput,
  SignupInput,
  StaffMemberView,
  StaffUpdateInput,
} from "@reachout/contracts";
import { membership } from "./membership.js";
import type { AuthRepo, OperationsStore } from "@reachout/db";
import { Reject } from "@reachout/domain";
import {
  ACCESS_COOKIE,
  CSRF_COOKIE,
  REFRESH_COOKIE,
  createRateLimiter,
  requireAuth,
  requireBusinessScope,
  requirePermission,
  verifyCsrf,
} from "../auth/middleware.js";
import { hashPassword, verifyPassword } from "../auth/password.js";
import {
  REFRESH_TTL_MS,
  generateOpaqueToken,
  hashOpaqueToken,
  signAccessToken,
} from "../auth/tokens.js";

export interface AuthRouteOptions {
  operations?: OperationsStore;
  tokenSecret: string;
  cookieSecure: boolean;
}

function setSessionCookies(
  reply: FastifyReply,
  accessToken: string,
  refreshToken: string,
  csrfToken: string,
  secure: boolean,
) {
  reply.setCookie(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 15 * 60,
  });
  reply.setCookie(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/v1/auth",
    maxAge: 7 * 24 * 60 * 60,
  });
  reply.setCookie(CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

function clearSessionCookies(reply: FastifyReply, secure: boolean) {
  reply.clearCookie(ACCESS_COOKIE, { path: "/", secure, sameSite: "lax" });
  reply.clearCookie(REFRESH_COOKIE, {
    path: "/v1/auth",
    secure,
    sameSite: "lax",
  });
  reply.clearCookie(CSRF_COOKIE, { path: "/", secure, sameSite: "lax" });
}

export function registerAuthRoutes(
  app: FastifyInstance,
  authRepo: AuthRepo,
  options: AuthRouteOptions,
) {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();
  const authRateLimit = createRateLimiter({ max: 20, windowMs: 60_000 });
  const authenticate = requireAuth(authRepo, options.tokenSecret);

  typedApp.post(
    "/v1/auth/signup",
    {
      preHandler: [authRateLimit],
      schema: { body: SignupInput, response: { 201: AuthResponse } },
    },
    async (req, reply) => {
      const passwordHash = await hashPassword(req.body.password);
      const user = await authRepo.createOwnerWithBusiness({
        name: req.body.name,
        email: req.body.email,
        businessName: req.body.businessName,
        passwordHash,
      });

      const familyId = randomUUID();
      const refreshToken = generateOpaqueToken();
      const csrfToken = generateOpaqueToken();
      const accessToken = signAccessToken(
        {
          familyId,
          sub: user.id,
          role: user.role,
          businessId: user.businessId,
        },
        options.tokenSecret,
      );

      await authRepo.createSession({
        userId: user.id,
        activeBusinessId: user.businessId,
        refreshTokenHash: hashOpaqueToken(refreshToken),
        familyId,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      });

      setSessionCookies(
        reply,
        accessToken,
        refreshToken,
        csrfToken,
        options.cookieSecure,
      );
      return reply.code(201).send({ user, csrfToken });
    },
  );

  typedApp.post("/v1/auth/login/businesses", {
    preHandler: [authRateLimit],
    schema: {body: LoginInput.omit({businessId: true}), response: {200: z.array(z.object({id: z.string(), name: z.string()}))}},
  }, async req => {
    const user = await authRepo.findUserByEmail(req.body.email);
    if (!user || user.status !== "active" || !await verifyPassword(user.passwordHash, req.body.password))
      throw new Reject(401, "Invalid email or password.");
    return authRepo.loginBusinesses(user.id);
  });

  typedApp.post(
    "/v1/auth/login",
    {
      preHandler: [authRateLimit],
      schema: { body: LoginInput, response: { 200: AuthResponse } },
    },
    async (req, reply) => {
      const stored = await authRepo.findUserByEmail(req.body.email);
      if (!stored || stored.status !== "active") {
        throw new Reject(401, "Invalid email or password.");
      }
      const valid = await verifyPassword(
        stored.passwordHash,
        req.body.password,
      );
      if (!valid) {
        throw new Reject(401, "Invalid email or password.");
      }

      const context = await authRepo.getUserContext(stored.id, req.body.businessId);
      if (!context) {
        throw new Reject(403, "No active workspace membership found.");
      }

      const familyId = randomUUID();
      const refreshToken = generateOpaqueToken();
      const csrfToken = generateOpaqueToken();
      const accessToken = signAccessToken(
        {
          familyId,
          sub: context.id,
          role: context.role,
          businessId: context.businessId,
        },
        options.tokenSecret,
      );

      await authRepo.createSession({
        userId: context.id,
        activeBusinessId: context.businessId,
        refreshTokenHash: hashOpaqueToken(refreshToken),
        familyId,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      });

      await authRepo.recordAudit({
        businessId: context.businessId,
        actorUserId: context.id,
        action: "auth.login",
        targetType: "user",
        targetId: context.id,
      });

      setSessionCookies(
        reply,
        accessToken,
        refreshToken,
        csrfToken,
        options.cookieSecure,
      );
      return { user: context, csrfToken };
    },
  );

  typedApp.post(
    "/v1/auth/refresh",
    {
      preHandler: [authRateLimit, verifyCsrf],
      schema: { response: { 200: AuthResponse } },
    },
    async (req, reply) => {
      const rawRefresh = req.cookies?.[REFRESH_COOKIE];
      if (!rawRefresh) {
        throw new Reject(401, "Refresh token missing.");
      }
      const session = await authRepo.findSessionByRefreshHash(
        hashOpaqueToken(rawRefresh),
      );
      if (!session || session.expiresAt <= new Date()) {
        clearSessionCookies(reply, options.cookieSecure);
        throw new Reject(401, "Session expired. Sign in again.");
      }

      const context = await authRepo.getUserContext(
        session.userId,
        session.activeBusinessId,
      );
      if (!context) {
        await authRepo.revokeSessionFamily(session.familyId);
        clearSessionCookies(reply, options.cookieSecure);
        throw new Reject(401, "Session is no longer active.");
      }

      const familyId = session.familyId;
      const newRefreshToken = generateOpaqueToken();
      const csrfToken = generateOpaqueToken();
      await authRepo.rotateSession({
        oldSessionId: session.id,
        familyId: session.familyId,
        userId: context.id,
        activeBusinessId: context.businessId,
        newRefreshTokenHash: hashOpaqueToken(newRefreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      });

      const accessToken = signAccessToken(
        {
          familyId,
          sub: context.id,
          role: context.role,
          businessId: context.businessId,
        },
        options.tokenSecret,
      );
      setSessionCookies(
        reply,
        accessToken,
        newRefreshToken,
        csrfToken,
        options.cookieSecure,
      );
      return { user: context, csrfToken };
    },
  );

  typedApp.post(
    "/v1/auth/logout",
    {
      preHandler: [verifyCsrf],
      schema: { response: { 204: z.null() } },
    },
    async (req, reply) => {
      const rawRefresh = req.cookies?.[REFRESH_COOKIE];
      if (rawRefresh) {
        await authRepo.revokeSessionByRefreshHash(hashOpaqueToken(rawRefresh));
      }
      clearSessionCookies(reply, options.cookieSecure);
      return reply.code(204).send(null);
    },
  );

  typedApp.get(
    "/v1/auth/me",
    {
      preHandler: [authenticate],
      schema: { response: { 200: AuthUser } },
    },
    async (req) => req.authUser!,
  );

  typedApp.get(
    "/v1/team/members",
    {
      preHandler: [
        authenticate,
        requireBusinessScope,
        requirePermission(authRepo, "team:read"),
      ],
      schema: { response: { 200: z.array(StaffMemberView) } },
    },
    async (req) => authRepo.listBusinessMembers(req.authUser!.businessId!),
  );

  typedApp.patch(
    "/v1/team/members/:membershipId",
    {
      preHandler: [
        authenticate,
        verifyCsrf,
        requireBusinessScope,
        requirePermission(authRepo, "team:write"),
      ],
      schema: {
        params: z.object({ membershipId: z.string().min(1) }),
        headers: z
          .object({ "idempotency-key": z.string().trim().min(8).max(100) })
          .passthrough(),
        body: StaffUpdateInput,
        response: { 200: StaffMemberView },
      },
    },
    async (req) => {
      const { version, reason, ...edit } = req.body;
      const { member } = await membership(
        req,
        options.tokenSecret,
        authRepo,
        options.operations,
        {
          expectedVersion: version,
          key: req.headers["idempotency-key"],
          reason,
          edit: { ...edit, membershipId: req.params.membershipId },
        },
      );
      return member;
    },
  );
}
