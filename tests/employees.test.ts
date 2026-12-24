import { expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { memoryStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";
import { EmployeeRecord } from "@reachout/contracts";
import { buildServer } from "../apps/api/dist/server.js";

it("persists employee revisions across server restarts and enforces business, role and revision boundaries", async () => {
  const dir = await mkdtemp(join(tmpdir(), "reachout-employees-"));
  const employeeDirectory = join(dir, "db");
  const start = () => buildServer(memoryStore(seeds, { employeeDirectory }));
  let app = await start();
  async function login(accountId: string) {
    const r = await app.inject({
      method: "POST",
      url: "/v1/demo/session",
      payload: { accountId },
    });
    expect(r.statusCode).toBe(200);
    return { authorization: "Bearer " + r.json().token };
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
    expect((await app.inject({ url })).statusCode).toBe(403);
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
    const pg = new PGlite(employeeDirectory);
    try {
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
      await pg.close();
    }
  } finally {
    await app.close();
    await rm(dir, { force: true, recursive: true });
  }
}, 60000);
