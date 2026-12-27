import { postgresEmployees } from "../../../packages/db/src/employees.js";
import { expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { hashPassword } from "../../../apps/api/dist/auth/password.js";
import { EmployeeRecord } from "@reachout/contracts";
import { buildServer } from "../../../apps/api/dist/server.js";
import { createPostgresTestAuth } from "../../helpers/postgres-test-db.js";

it("persists employee revisions across server restarts and enforces business, role and revision boundaries", async () => {
  const pgAuth = await createPostgresTestAuth();
  const auth = pgAuth.auth;
  const start = () => {
    const base = pgAuth.connect();
    return buildServer({
      employees: postgresEmployees(base),
      auth,
      close: () => base.close(),
    });
  };
  let app = await start();
  const password = randomUUID();
  const credentials = (id: string) => ({
    email: id + "@example.com",
    password,
  });
  const headersFor = (r: import("fastify").LightMyRequestResponse) => ({
    cookie: r.cookies.map((c) => c.name + "=" + c.value).join("; "),
    "x-csrf-token": r.json().csrfToken,
  });
  async function login(accountId: string) {
    const result = await app.inject({
      method: "POST",
      url: "/v1/auth/login",
      payload: credentials(accountId),
    });
    expect(result.statusCode).toBe(200);
    return headersFor(result);
  }
  const url = "/v1/employees";
  const id = randomUUID();
  const hire = {
    name: "Aruna",
    role: "Advisor",
    mode: "Bulk",
    language: "Telugu",
    natural: true,
    brief: "Confirm requested visits.",
  };
  try {
    for (const id of ["owner", "second"]) {
      const signup = await app.inject({
        method: "POST",
        url: "/v1/auth/signup",
        payload: {
          ...credentials(id),
          name: id,
          businessName: id + " Academy",
        },
      });
      expect(signup.statusCode).toBe(201);
      if (id === "owner")
        for (const member of ["meera", "rep", "qa"]) {
          const created = await app.inject({
            method: "POST",
            url: "/v1/team/members",
            headers: headersFor(signup),
            payload: {
              ...credentials(member),
              name: member,
              role: member === "meera" ? "MANAGER" : "STAFF",
            },
          });
          expect(created.statusCode).toBe(201);
        }
    }
    await auth.seedPlatformAdmin({
      email: credentials("ops").email,
      passwordHash: await hashPassword(password),
    });
    const manager = await login("meera");
    const owner = await login("owner");
    const other = await login("second");
    const create = () =>
      app.inject({
        method: "POST",
        url,
        headers: manager,
        payload: { id, hire },
      });
    const put = (headers: typeof manager, payload: object) =>
      app.inject({ method: "PUT", url: url + "/" + id, headers, payload });
    for (const account of ["rep", "qa", "ops"]) {
      const headers = await login(account);
      expect((await app.inject({ url, headers })).statusCode).toBe(403);
      expect(
        (
          await app.inject({
            method: "POST",
            url,
            headers,
            payload: { id, hire },
          })
        ).statusCode,
      ).toBe(403);
    }
    expect((await app.inject({ url })).statusCode).toBe(401);
    const first = await create();
    expect(first.statusCode).toBe(200);
    const draft = EmployeeRecord.parse(first.json());
    expect((await create()).json()).toEqual(draft);
    expect((await app.inject({ url, headers: other })).json()).toEqual([]);
    expect((await put(other, draft)).statusCode).toBe(404);
    expect(
      (await put(manager, { ...draft, businessId: "nava" })).statusCode,
    ).toBe(422);
    expect((await put(manager, { ...draft, volume: 105 })).statusCode).toBe(
      422,
    );
    expect(
      (
        await put(manager, {
          ...draft,
          mode: "Inbound",
          original: { ...hire, mode: "Inbound" },
        })
      ).statusCode,
    ).toBe(409);
    const config = {
      ...draft,
      role: "Teacher",
      voice: "S51",
      languages: ["English"],
      natural: false,
      ambient: true,
      volume: 62,
      audience: "Visit requests",
      number: "+91",
      actions: ["Webhook", "SMS"],
      fields: ["Day"],
      hotRule: "Wants a visit",
      outcomes: ["Booked"],
      knowledge: [{ kind: "FAQ", title: "When?", content: "After lunch" }],
      script: { ...draft.script, opening: "Welcome!" },
    };
    const changed = await put(owner, config);
    expect(changed.statusCode).toBe(200);
    expect(changed.json()).toEqual({ ...config, revision: 2 });
    expect((await put(manager, config)).json()).toEqual(changed.json());
    expect((await put(manager, { ...draft, name: "Stale" })).statusCode).toBe(
      409,
    );
    await app.close();
    app = await start();
    const after = await login("meera");
    const list = (await app.inject({ url, headers: after })).json();
    expect(list.filter((e: { id: string }) => e.id === id)).toEqual([
      changed.json(),
    ]);
    const race = await Promise.all(
      ["A", "B"].map((name) => put(after, { ...changed.json(), name })),
    );
    expect(race.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    await app.close();
    const pg = pgAuth.pg;
    const rows = await pg.query(
      `SELECT v.voice_code,s.opening_line,k.content,e.status,e.is_taking_calls
      FROM ai_employees e JOIN employee_voice_config v USING (business_id,employee_id)
      JOIN employee_scripts s USING (business_id,employee_id)
      JOIN employee_training_sources k USING (business_id,employee_id) WHERE e.employee_id=$1`,
      [id],
    );
    expect(rows.rows).toEqual([
      {
        voice_code: "S51",
        opening_line: "Welcome!",
        content: "After lunch",
        status: "PAUSED",
        is_taking_calls: false,
      },
    ]);
    for (const [table, count] of [
      ["employee_revisions", 3],
      ["employee_actions", 2],
      ["employee_outcome_rules", 3],
    ]) {
      expect(
        (
          await pg.query("SELECT * FROM " + table + " WHERE employee_id=$1", [
            id,
          ])
        ).rows,
      ).toHaveLength(Number(count));
    }
    await expect(
      pg.query(
        "INSERT INTO employee_actions(business_id,employee_id,action_type) VALUES ('nava',$1,'SMS')",
        [id],
      ),
    ).rejects.toThrow();
  } finally {
    await app.close();
    await pgAuth.close();
  }
}, 60000);
