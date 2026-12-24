import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
    connect: async () => ({ query: exec, release: () => {} }),
    query: exec,
    end: async () => {},
  };
  const db = new Kysely<Schema>({
    dialect: new PostgresDialect({ pool: pgPoolLike as never }),
  });
  return {
    use: async <T>(_priority: boolean, fn: (db: Kysely<Schema>) => Promise<T>) =>
      fn(db),
    warm: async () => {},
    close: async () => {
      await db.destroy();
      await pg.close();
    },
  } as unknown as Pool;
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

describe("AI Employee Setup with Real Auth, RBAC & Tenant Isolation", () => {
  it("persists AI employees per business, enforces employees:read/write, and isolates tenants", async () => {
    const dir = await mkdtemp(join(tmpdir(), "reachout-emp-auth-"));
    const employeeDirectory = join(dir, "db");
    const pg = new PGlite();
    for (const name of migrations) {
      await pg.exec(await migrationSql(name));
    }
    const pool = createTestPool(pg);
    const auth = postgresAuth(pool);
    const baseStore = memoryStore(seeds, { employeeDirectory });
    const app = await buildServer(
      {
        ...baseStore,
        auth,
        close: async () => {
          await baseStore.close();
          await pool.close();
        },
      },
      {
        tokenSecret: "test-auth-secret-minimum-32-characters-long",
        cookieSecure: false,
      },
    );

    try {
      // Owner A signs up
      const signupA = await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          name: "Owner A",
          email: "emp-ownera@example.com",
          password: "password-1234",
          businessName: "Academy A",
        },
      });
      expect(signupA.statusCode).toBe(201);
      const cookiesA = signupA.cookies;
      const csrfA = getCookie(cookiesA, "reachout_csrf");

      // Owner A hires an AI employee
      const empId = randomUUID();
      const created = await app.inject({
        method: "POST",
        url: "/v1/employees",
        headers: { cookie: cookieHeader(cookiesA), "x-csrf-token": csrfA },
        payload: {
          id: empId,
          hire: {
            name: "Kavya Assistant",
            role: "Admissions advisor",
            mode: "Inbound",
            language: "Telugu",
            natural: true,
            brief: "Answer course fee questions and schedule a Saturday demo.",
          },
        },
      });
      expect(created.statusCode).toBe(200);
      const draft = created.json();
      expect(draft.id).toBe(empId);
      expect(draft.revision).toBe(1);

      // Owner A updates the employee with knowledge & connectors
      const updated = await app.inject({
        method: "PUT",
        url: `/v1/employees/${empId}`,
        headers: { cookie: cookieHeader(cookiesA), "x-csrf-token": csrfA },
        payload: {
          ...draft,
          name: "Kavya Senior Advisor",
          knowledge: [
            {
              kind: "FAQ",
              title: "Course fee and EMI schedule",
              content: "Full course fee is ₹45,000 with zero-cost 6-month EMI.",
            },
          ],
          connectors: [
            {
              provider: "google_calendar",
              enabled: true,
              accountLabel: "admissions@academya.in",
              webhookUrl: "",
            },
          ],
        },
      });
      expect(updated.statusCode).toBe(200);
      expect(updated.json().revision).toBe(2);
      expect(updated.json().name).toBe("Kavya Senior Advisor");
      expect(updated.json().connectors).toHaveLength(1);

      // Owner A lists employees -> sees 1 with connectors persisted
      const listA = await app.inject({
        method: "GET",
        url: "/v1/employees",
        headers: { cookie: cookieHeader(cookiesA) },
      });
      expect(listA.statusCode).toBe(200);
      expect(listA.json()).toHaveLength(1);
      expect(listA.json()[0].connectors[0].provider).toBe("google_calendar");

      // Owner A tests chat against uploaded knowledge & stop-request detection
      const chatGrounded = await app.inject({
        method: "POST",
        url: `/v1/employees/${empId}/chat`,
        headers: { cookie: cookieHeader(cookiesA), "x-csrf-token": csrfA },
        payload: { message: "What is the course fee and EMI?" },
      });
      expect(chatGrounded.statusCode).toBe(200);
      expect(
        chatGrounded.json().citations.some(
          (c: { title: string }) => c.title === "Course fee and EMI schedule",
        ),
      ).toBe(true);
      expect(chatGrounded.json().stopRequested).toBe(false);

      const chatStop = await app.inject({
        method: "POST",
        url: `/v1/employees/${empId}/chat`,
        headers: { cookie: cookieHeader(cookiesA), "x-csrf-token": csrfA },
        payload: { message: "Please stop calling me." },
      });
      expect(chatStop.statusCode).toBe(200);
      expect(chatStop.json().stopRequested).toBe(true);

      // STAFF user in Business A gets 403 on GET & POST /v1/employees
      await app.inject({
        method: "POST",
        url: "/v1/team/members",
        headers: { cookie: cookieHeader(cookiesA), "x-csrf-token": csrfA },
        payload: {
          name: "Staff A",
          email: "emp-staffa@example.com",
          password: "password-1234",
          role: "STAFF",
        },
      });
      const staffLogin = await app.inject({
        method: "POST",
        url: "/v1/auth/login",
        payload: { email: "emp-staffa@example.com", password: "password-1234" },
      });
      const staffList = await app.inject({
        method: "GET",
        url: "/v1/employees",
        headers: { cookie: cookieHeader(staffLogin.cookies) },
      });
      expect(staffList.statusCode).toBe(403);

      const staffChat = await app.inject({
        method: "POST",
        url: `/v1/employees/${empId}/chat`,
        headers: {
          cookie: cookieHeader(staffLogin.cookies),
          "x-csrf-token":
            staffLogin.cookies.find((c) => c.name === "reachout_csrf")?.value ?? "",
        },
        payload: { message: "Hello" },
      });
      expect(staffChat.statusCode).toBe(403);

      // Business B Owner cannot see Business A's employees
      const signupB = await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          name: "Owner B",
          email: "emp-ownerb@example.com",
          password: "password-1234",
          businessName: "Academy B",
        },
      });
      const listB = await app.inject({
        method: "GET",
        url: "/v1/employees",
        headers: { cookie: cookieHeader(signupB.cookies) },
      });
      expect(listB.statusCode).toBe(200);
      expect(listB.json()).toHaveLength(0);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
