import { ACCESS_CHANGED } from "@reachout/contracts";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { AuthRole, AuthUser, Permission } from "@reachout/contracts";
import type { AuthRepo } from "@reachout/db";
import { Reject } from "@reachout/domain";
import { verifyAccessToken } from "./tokens.js";

export const ACCESS_COOKIE = "reachout_access";
export const REFRESH_COOKIE = "reachout_refresh";
export const CSRF_COOKIE = "reachout_csrf";

declare module "fastify" {
  interface FastifyRequest {
    authUser?: AuthUser;
  }
}

export function signedSession(req: FastifyRequest, secret: string) {
  const cookieToken = req.cookies?.[ACCESS_COOKIE];
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : undefined;
  const token = cookieToken || bearerToken;
  if (!token) {
    throw new Reject(401, "Authentication required.");
  }

  const payload = verifyAccessToken(token, secret);
  if (!payload) {
    throw new Reject(401, "Invalid or expired session.");
  }

  return payload;
}

export function requireAuth(authRepo: AuthRepo, secret: string) {
  return async function authenticate(req: FastifyRequest): Promise<void> {
    const payload = signedSession(req, secret);
    const user = await authRepo.getUserContext(
      payload.sub,
      payload.businessId,
      payload.familyId,
    );
    if (
      req.routeOptions.url === "/v1/auth/me" &&
      (!user || user.role !== payload.role)
    )
      throw new Reject(403, ACCESS_CHANGED);
    if (!user) {
      throw new Reject(401, ACCESS_CHANGED);
    }
    req.authUser = user;
  };
}

export function requireRole(...allowed: AuthRole[]) {
  return async function authorizeRole(req: FastifyRequest): Promise<void> {
    const user = req.authUser;
    if (!user) {
      throw new Reject(401, "Authentication required.");
    }
    if (!allowed.includes(user.role)) {
      throw new Reject(403, "You do not have permission for this action.");
    }
  };
}

export function requirePermission(
  authRepo: AuthRepo,
  ...required: Permission[]
) {
  return async function authorizePermission(
    req: FastifyRequest,
  ): Promise<void> {
    const user = req.authUser;
    if (!user) {
      throw new Reject(401, "Authentication required.");
    }
    const missing = required.some((perm) => !user.permissions.includes(perm));
    if (missing) {
      await authRepo.recordAudit({
        businessId: user.businessId,
        actorUserId: user.id,
        action: "auth.access_denied",
        targetType: "route",
        targetId: req.routeOptions.url ?? req.url,
        metadata: { required, role: user.role },
      });
      throw new Reject(403, "You do not have permission for this action.");
    }
  };
}

export async function requireBusinessScope(req: FastifyRequest): Promise<void> {
  const user = req.authUser;
  if (!user) {
    throw new Reject(401, "Authentication required.");
  }
  if (!user.businessId) {
    throw new Reject(403, "Business workspace context is required.");
  }
  const paramBiz = (
    req.params as Record<string, string | undefined> | undefined
  )?.businessId;
  if (
    paramBiz &&
    paramBiz !== user.businessId &&
    user.role !== "PLATFORM_ADMIN"
  ) {
    throw new Reject(403, "Cross-tenant access denied.");
  }
}

export async function verifyCsrf(req: FastifyRequest): Promise<void> {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  const cookieCsrf = req.cookies?.[CSRF_COOKIE];
  const headerCsrf = req.headers["x-csrf-token"];
  if (
    !cookieCsrf ||
    typeof headerCsrf !== "string" ||
    cookieCsrf !== headerCsrf
  ) {
    throw new Reject(403, "Invalid CSRF token.");
  }
}

export function createRateLimiter(options: { max: number; windowMs: number }) {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return async function rateLimit(
    req: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const key = `${req.ip}:${req.routeOptions.url ?? req.url}`;
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      return;
    }
    if (existing.count >= options.max) {
      const retryAfter = Math.ceil((existing.resetAt - now) / 1000);
      reply.header("Retry-After", String(retryAfter));
      throw new Reject(429, "Too many requests. Please try again shortly.");
    }
    existing.count += 1;
  };
}
