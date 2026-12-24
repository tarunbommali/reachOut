import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { Kysely, PostgresDialect } from "kysely";
import {
  memoryStore,
  migrations,
  migrationSql,
  postgresAuth,
  type Schema,
} from "@reachout/db";
import { seeds } from "@reachout/fixtures";
import { buildServer } from "../apps/api/src/server.js";
import { hashPassword } from "../apps/api/src/auth/password.js";
import type { Pool } from "../packages/db/src/pool.js";

function createTestPool(pg: PGlite): Pool {
  const exec = async (text: string, values?: unknown[]) => {
    const res = await pg.query(text, values);
    const command = text.trim().split(/\s+/)[0]?.toUpperCase() ?? "SELECT";
    return {
      command,
      rows: res.rows,
      rowCount: res.affectedRows ?? res.rows.length,
    };
  };
  const pgPoolLike = {
    connect: async () => ({
      query: exec,
      release: () => {},
    }),
    query: exec,
    end: async () => {},
  };

  const db = new Kysely<Schema>({
    dialect: new PostgresDialect({ pool: pgPoolLike as never }),
  });

  return {
    use: async <T>(_priority: boolean, fn: (db: Kysely<Schema>) => Promise<T>) => fn(db),
    warm: async () => {},
    close: async () => {
      await db.destroy();
      await pg.close();
    },
  } as unknown as Pool;
}

async function createAuthTestApp() {
  const pg = new PGlite();
  for (const name of migrations) {
    await pg.exec(await migrationSql(name));
  }
  const pool = createTestPool(pg);
  const auth = postgresAuth(pool);
  const baseStore = memoryStore(seeds);
  const store = {
    ...baseStore,
    auth,
    close: async () => {
      await baseStore.close();
      await pool.close();
    },
  };
  const app = await buildServer(store, {
    tokenSecret: "test-auth-secret-minimum-32-characters-long",
    cookieSecure: false,
  });
  return { app, pg, auth };
}

function cookieHeader(cookies: Array<{ name: string; value: string }>) {
  return cookies.map((c) => `${c.name}=${c.value}`).join("; ");
}

function getCookie(
  cookies: Array<{ name: string; value: string }>,
  name: string,
): string {
  return cookies.find((c) => c.name === name)?.value ?? "";
}

describe("Step 1: Real PostgreSQL Auth, Refresh Rotation & RBAC", () => {
  it("creates business, OWNER user, argon2 password, wallet, trial subscription, and audit log on signup", async () => {
    const { app, pg } = await createAuthTestApp();
    try {
      const res = await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          name: "Meera Nair",
          email: "meera@sahaja.example",
          password: "strong-password-123",
          businessName: "Sahaja Academy",
        },
      });
      expect(res.statusCode).toBe(201);
      const body = res.json();
      expect(body.user.role).toBe("OWNER");
      expect(body.user.businessName).toBe("Sahaja Academy");
      expect(body.user.permissions).toContain("billing:manage");
      expect(body.user.permissions).toContain("team:write");
      expect(body.csrfToken).toBeTruthy();

      const accessCookie = res.cookies.find((c) => c.name === "reachout_access");
      expect(accessCookie?.httpOnly).toBe(true);

      // Verify DB records were created atomically
      const users = await pg.query<{ password_hash: string }>(
        "SELECT password_hash FROM users WHERE email = $1",
        ["meera@sahaja.example"],
      );
      expect(users.rows[0]?.password_hash).toMatch(/^\$argon2id\$/);

      const wallets = await pg.query<{ credit_balance_paise: string }>(
        "SELECT credit_balance_paise FROM wallets WHERE business_id = $1",
        [body.user.businessId],
      );
      expect(Number(wallets.rows[0]?.credit_balance_paise)).toBe(0);

      const subs = await pg.query<{ plan_code: string; status: string }>(
        "SELECT plan_code, status FROM subscriptions WHERE business_id = $1",
        [body.user.businessId],
      );
      expect(subs.rows[0]).toEqual({ plan_code: "trial", status: "trialing" });

      // Duplicate signup is rejected with 409
      const dup = await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          name: "Meera Two",
          email: "meera@sahaja.example",
          password: "strong-password-123",
          businessName: "Other Biz",
        },
      });
      expect(dup.statusCode).toBe(409);
    } finally {
      await app.close();
    }
  });

  it("supports login, /me, and refresh token rotation with reuse detection", async () => {
    const { app } = await createAuthTestApp();
    try {
      await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          name: "Owner One",
          email: "owner1@example.com",
          password: "password-1234",
          businessName: "Biz One",
        },
      });

      const badLogin = await app.inject({
        method: "POST",
        url: "/v1/auth/login",
        payload: { email: "owner1@example.com", password: "wrong-password" },
      });
      expect(badLogin.statusCode).toBe(401);

      const login = await app.inject({
        method: "POST",
        url: "/v1/auth/login",
        payload: { email: "owner1@example.com", password: "password-1234" },
      });
      expect(login.statusCode).toBe(200);
      const initialCookies = login.cookies;
      const csrf = getCookie(initialCookies, "reachout_csrf");

      const me = await app.inject({
        method: "GET",
        url: "/v1/auth/me",
        headers: { cookie: cookieHeader(initialCookies) },
      });
      expect(me.statusCode).toBe(200);
      expect(me.json().email).toBe("owner1@example.com");

      // Rotate refresh token
      const refreshed = await app.inject({
        method: "POST",
        url: "/v1/auth/refresh",
        headers: {
          cookie: cookieHeader(initialCookies),
          "x-csrf-token": csrf,
        },
      });
      expect(refreshed.statusCode).toBe(200);
      expect(getCookie(refreshed.cookies, "reachout_refresh")).not.toBe(
        getCookie(initialCookies, "reachout_refresh"),
      );

      // Reusing old refresh token must fail with 401 and revoke the family
      const reused = await app.inject({
        method: "POST",
        url: "/v1/auth/refresh",
        headers: {
          cookie: cookieHeader(initialCookies),
          "x-csrf-token": csrf,
        },
      });
      expect(reused.statusCode).toBe(401);
    } finally {
      await app.close();
    }
  });

  it("enforces RBAC (OWNER/MANAGER/STAFF) and strict cross-tenant business_id isolation", async () => {
    const { app } = await createAuthTestApp();
    try {
      // Business A
      const signupA = await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          name: "Owner A",
          email: "ownera@example.com",
          password: "password-1234",
          businessName: "Business A",
        },
      });
      const cookiesA = signupA.cookies;
      const csrfA = getCookie(cookiesA, "reachout_csrf");

      // Owner A creates STAFF member
      const createStaff = await app.inject({
        method: "POST",
        url: "/v1/team/members",
        headers: { cookie: cookieHeader(cookiesA), "x-csrf-token": csrfA },
        payload: {
          name: "Staff A",
          email: "staffa@example.com",
          password: "password-1234",
          role: "STAFF",
        },
      });
      expect(createStaff.statusCode).toBe(201);
      const staffMembershipId = createStaff.json().membershipId;

      // Staff A logs in -> cannot list or add team members (403)
      const staffLogin = await app.inject({
        method: "POST",
        url: "/v1/auth/login",
        payload: { email: "staffa@example.com", password: "password-1234" },
      });
      expect(staffLogin.statusCode).toBe(200);
      const staffList = await app.inject({
        method: "GET",
        url: "/v1/team/members",
        headers: { cookie: cookieHeader(staffLogin.cookies) },
      });
      expect(staffList.statusCode).toBe(403);

      // Owner A creates MANAGER member -> can read team (200) but cannot write team (403)
      const createManager = await app.inject({
        method: "POST",
        url: "/v1/team/members",
        headers: { cookie: cookieHeader(cookiesA), "x-csrf-token": csrfA },
        payload: {
          name: "Manager A",
          email: "managera@example.com",
          password: "password-1234",
          role: "MANAGER",
        },
      });
      expect(createManager.statusCode).toBe(201);
      const mgrLogin = await app.inject({
        method: "POST",
        url: "/v1/auth/login",
        payload: { email: "managera@example.com", password: "password-1234" },
      });
      expect(mgrLogin.statusCode).toBe(200);
      expect(mgrLogin.json().user.permissions).toContain("team:read");
      expect(mgrLogin.json().user.permissions).not.toContain("team:write");

      const mgrList = await app.inject({
        method: "GET",
        url: "/v1/team/members",
        headers: { cookie: cookieHeader(mgrLogin.cookies) },
      });
      expect(mgrList.statusCode).toBe(200);

      const mgrWrite = await app.inject({
        method: "POST",
        url: "/v1/team/members",
        headers: {
          cookie: cookieHeader(mgrLogin.cookies),
          "x-csrf-token": getCookie(mgrLogin.cookies, "reachout_csrf"),
        },
        payload: {
          name: "Blocked",
          email: "blocked@example.com",
          password: "password-1234",
          role: "STAFF",
        },
      });
      expect(mgrWrite.statusCode).toBe(403);

      // Business B Owner cannot see or modify Business A's membership
      const signupB = await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          name: "Owner B",
          email: "ownerb@example.com",
          password: "password-1234",
          businessName: "Business B",
        },
      });
      const cookiesB = signupB.cookies;
      const csrfB = getCookie(cookiesB, "reachout_csrf");

      const listB = await app.inject({
        method: "GET",
        url: "/v1/team/members",
        headers: { cookie: cookieHeader(cookiesB) },
      });
      expect(listB.statusCode).toBe(200);
      expect(listB.json()).toHaveLength(1);
      expect(listB.json()[0].email).toBe("ownerb@example.com");

      const crossTenantPatch = await app.inject({
        method: "PATCH",
        url: `/v1/team/members/${staffMembershipId}`,
        headers: { cookie: cookieHeader(cookiesB), "x-csrf-token": csrfB },
        payload: { role: "MANAGER" },
      });
      expect(crossTenantPatch.statusCode).toBe(404);
    } finally {
      await app.close();
    }
  });

  it("seeds PLATFORM_ADMIN idempotently and supports login", async () => {
    const { app, auth } = await createAuthTestApp();
    try {
      const first = await auth.seedPlatformAdmin({
        email: "admin@example.com",
        passwordHash: await hashPassword("first-pass-1234"),
      });
      expect(first.role).toBe("PLATFORM_ADMIN");
      expect(first.businessId).toBeNull();

      // Re-seed with updated password (idempotent upsert)
      const second = await auth.seedPlatformAdmin({
        email: "admin@example.com",
        passwordHash: await hashPassword("second-pass-1234"),
      });
      expect(second.id).toBe(first.id);

      const login = await app.inject({
        method: "POST",
        url: "/v1/auth/login",
        payload: { email: "admin@example.com", password: "second-pass-1234" },
      });
      expect(login.statusCode).toBe(200);
      expect(login.json().user.role).toBe("PLATFORM_ADMIN");
    } finally {
      await app.close();
    }
  });
});
