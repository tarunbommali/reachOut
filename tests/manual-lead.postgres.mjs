// Run only against a fresh disposable database after migrating it.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { parseSettings } from "@reachout/config";
import { openStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";
import { buildServer } from "../apps/api/dist/server.js";

const cfg = parseSettings(process.env);
assert.equal(process.env.REACHOUT_DISPOSABLE_DB, "true");
assert.ok(cfg.DATABASE_URL);
const sql = new pg.Client({ connectionString: cfg.DATABASE_URL });
await sql.connect();
const apps = [];
async function start() {
  const app = await buildServer(await openStore(cfg, seeds));
  apps.push(app);
  const login = await app.inject({
    method: "POST",
    url: "/v1/demo/session",
    payload: { accountId: "meera" },
  });
  const auth = { authorization: "Bearer " + login.json().token };
  return async (
    url,
    payload,
    key = randomUUID(),
    method = payload ? "POST" : "GET",
  ) => {
    const res = await app.inject({
      url: "/v1/" + url,
      method,
      payload,
      headers: { ...auth, "idempotency-key": key },
    });
    assert.equal(/90000[ -]?0[01][0-9]{3}|phoneId/.test(res.body), false);
    return { code: res.statusCode, ...res.json() };
  };
}
async function counts() {
  return (
    await sql.query(`select (select count(*)::int from simulation_receipts) receipts,
    (select count(*)::int from simulation_outbox) events`)
  ).rows[0];
}
try {
  assert.equal(
    (await sql.query("select * from reachout_migrations")).rowCount,
    3,
  );
  assert.equal(
    (await sql.query("select 1 from simulation_workspaces")).rowCount,
    0,
    "Needs an empty database",
  );
  const a = await start();
  const b = await start();
  const moveKey = randomUUID();
  const move = { version: 1, assigneeId: "rep", reason: "Shift change" };
  const moved = await a("demo/tasks/ravi", move, moveKey, "PATCH");
  assert.equal(moved.code, 200);
  const stop = await a("demo/actions", {
    type: "stop",
    id: "ravi",
    version: 2,
  });
  assert.equal(stop.code, 200);
  const before = await a("workspace");
  const draft = {
    name: "Maya",
    phone: "9000000482",
    language: "Hindi",
    objective: "Fees",
  };
  const preview = await b("demo/leads/preview", draft);
  assert.equal(preview.stopped, true);
  assert.equal(preview.matches.length, 2);
  const save = {
    ...draft,
    version: preview.version,
    decision: "distinct",
    reviewedIds: preview.matches.map((m) => m.id),
  };
  const key = randomUUID(),
    url = "demo/leads";
  const [left, right] = await Promise.all([
    a(url, save, key),
    b(url, save, key),
  ]);
  assert.equal(left.code, 201);
  assert.deepEqual(left, right);
  const after = await a("workspace");
  assert.equal(after.contacts[0].stopped, true);
  assert.equal(after.audit.length, before.audit.length + 1);
  assert.equal(after.version, before.version + 1);
  assert.deepEqual(after.contacts.slice(1), before.contacts);
  assert.deepEqual(await counts(), { receipts: 3, events: 3 });
  assert.equal((await b(url, { ...save, objective: "Demo" }, key)).code, 409);
  const race = {
    ...save,
    version: after.version,
    name: "Aditi",
    phone: "9000001482",
    reviewedIds: [],
    decision: "new",
  };
  const results = await Promise.all([a(url, race), b(url, race)]);
  assert.deepEqual(results.map((r) => r.code).sort(), [201, 409]);
  const final = await b("workspace");
  assert.equal(final.contacts[0].stopped, false);
  assert.equal(final.contacts.filter((p) => p.name === race.name).length, 1);
  assert.deepEqual(await counts(), { receipts: 4, events: 4 });
  await Promise.all(apps.splice(0).map((app) => app.close()));
  const c = await start();
  // Reopening with independent stop history starts a new verification window.
  // Its status is transient. Every persisted field must still match exactly.
  assert.equal(Object.hasOwn(final, "recovery"), false);
  const reopened = await c("workspace");
  const { recovery, ...persisted } = reopened;
  assert.deepEqual(recovery, { state: "checking" });
  assert.deepEqual(persisted, final);
  assert.deepEqual(await c(url, save, key), left);
  assert.deepEqual(await c("demo/tasks/ravi", move, moveKey, "PATCH"), moved);
  assert.equal(
    (
      await sql.query(
        "select 1 from simulation_receipts where fingerprint like '%9000000482%' or fingerprint like '%9000001482%'",
      )
    ).rowCount,
    0,
  );
  assert.equal(
    (
      await sql.query(
        "select 1 from simulation_workspaces where snapshot::text like '%9000000482%'",
      )
    ).rowCount,
    0,
  );
  console.log(
    "PASS PostgreSQL replay after restart, concurrent saves, stops, suffix collision and F01 history.",
  );
  // Fault only this test key in the isolated database. The successful retry
  // must use the exact same key and input after the rollback.
  const failed = {
    ...race,
    phone: "9000001542",
    name: "Sita",
    version: final.version,
  };
  const faultKey = "manual-fault-injection";
  await sql.query(
    "alter table simulation_outbox add constraint f02_fault check (request_key <> 'manual-fault-injection')",
  );
  try {
    assert.equal((await c(url, failed, faultKey)).code, 503);
    assert.deepEqual(await c("workspace"), reopened);
    assert.deepEqual(await counts(), { receipts: 4, events: 4 });
  } finally {
    await sql.query("alter table simulation_outbox drop constraint f02_fault");
  }
  assert.equal((await c(url, failed, faultKey)).code, 201);
  assert.deepEqual(await counts(), { receipts: 5, events: 5 });
  console.log(
    "PASS forced outbox failure rolled back, exact retry succeeded. Five receipts and five events.",
  );
} finally {
  await Promise.all(apps.map((app) => app.close()));
  await sql.end();
}
