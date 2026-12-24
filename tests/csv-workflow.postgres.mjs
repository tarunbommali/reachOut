// Requires its own empty, migrated PostgreSQL 17 database.
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import pg from "pg";
import { openStore } from "@reachout/db";
import { parseSettings } from "@reachout/config";
import { seeds } from "@reachout/fixtures";
import { buildServer } from "../apps/api/dist/server.js";
import { mapCsv, parseCsv, encodeRows } from "@reachout/contracts";

const config = parseSettings(process.env);
assert.equal(process.env.REACHOUT_DISPOSABLE_DB, "true");
assert.ok(config.DATABASE_URL);
const db = new pg.Client({ connectionString: config.DATABASE_URL });
await db.connect();
const servers = [];
async function start() {
  const app = await buildServer(await openStore(config, seeds));
  servers.push(app);
  const login = await app.inject({
    url: "/v1/demo/session",
    method: "POST",
    payload: { accountId: "meera" },
  });
  return async (url, payload, key = randomUUID()) => {
    const result = await app.inject({
      url: "/v1/" + url,
      method: payload ? "POST" : "GET",
      payload,
      headers: {
        authorization: "Bearer " + login.json().token,
        "idempotency-key": key,
      },
    });
    assert.equal(
      /90000[ -]?0[01][0-9]{3}|phoneId|name,phone,language/.test(result.body),
      false,
    );
    return { status: result.statusCode, ...result.json() };
  };
}
async function close() {
  await Promise.all(servers.splice(0).map((s) => s.close()));
}
async function counts(n) {
  const result = await db.query(
    "select (select count(*)::int from simulation_receipts) as receipts,(select count(*)::int from simulation_outbox) as events",
  );
  assert.deepEqual(result.rows[0], { receipts: n, events: n });
}
const root = "demo/leads/imports";
const csv = await readFile("packages/fixtures/csv/ten-leads.csv", "utf8");
const rows = mapCsv(parseCsv(csv));
const draft = {
  csv,
  ownerId: "meera",
  sourceAccount: "centre",
  objectType: "Lead",
};
const prepare = async (call, input = draft) => {
  const p = await call(root, input);
  assert.equal(p.status, 200);
  const body = {
    revision: p.revision,
    version: p.version,
    ownerId: input.ownerId,
    confirm: true,
    selected: p.rows.filter((r) => r.status === "ready").map((r) => r.row),
  };
  return [root + "/" + p.id + "/commit", body, randomUUID()];
};
try {
  assert.equal(
    (await db.query("select 1 from reachout_migrations")).rowCount,
    3,
  );
  assert.equal(
    (await db.query("select 1 from simulation_workspaces")).rowCount,
    0,
  );
  const a = await start(),
    b = await start();
  const before = await a("workspace");
  const cmd = await prepare(a);
  const race = await prepare(b, {
    ...draft,
    csv: encodeRows([...rows].reverse()),
  });
  assert.equal(cmd[1].selected.length, 8);
  const [one, two] = await Promise.all([a(...cmd), a(...cmd)]);
  assert.equal(one.status, 201);
  assert.deepEqual(one, two);
  assert.equal((await b(...race)).status, 409);
  await counts(1);
  const saved = await b("workspace");
  assert.equal(saved.version, before.version + 1);
  assert.equal(saved.contacts.length, before.contacts.length + 8);
  assert.deepEqual(saved.contacts.slice(8), before.contacts);
  assert.deepEqual(saved.lastImport, one.summary);
  assert.equal(saved.audit.length, 1);
  assert.equal((await b(root, draft)).counts.duplicate, 8);
  await close();
  const c = await start(),
    d = await start();
  assert.deepEqual(await c(...cmd), one);
  assert.deepEqual(await d("workspace"), saved);
  assert.equal(
    (await d(cmd[0], { ...cmd[1], selected: [1] }, cmd[2])).status,
    409,
  );
  const available = {
    ...draft,
    csv: encodeRows([{ ...rows[9], source_id: "form" }]),
  };
  const pending = await prepare(c, available);
  const other = await prepare(d, available);
  const racing = await Promise.all([c(...pending), d(...other)]);
  assert.deepEqual(racing.map((r) => r.status).sort(), [201, 409]);
  await counts(2);
  const extra = {
    ...rows[9],
    phone: "9000001437",
    name: "Aditi",
    source_id: "form",
    source_record_id: "lead-11",
  };
  const failed = await prepare(c, { ...draft, csv: encodeRows([extra]) });
  failed[2] = "csv-test-rollback";
  const baseline = await c("workspace");
  await db.query(
    "alter table simulation_outbox add constraint f03_fault check (request_key <> 'csv-test-rollback')",
  );
  try {
    assert.equal((await c(...failed)).status, 503);
    assert.deepEqual(await d("workspace"), baseline);
    await counts(2);
  } finally {
    await db.query("alter table simulation_outbox drop constraint f03_fault");
  }
  assert.equal((await c(...failed)).status, 201);
  await counts(3);
  const stopDraft = {
    ...draft,
    csv: encodeRows([
      {
        ...extra,
        name: "Rina",
        phone: "9000000482",
        source_record_id: "lead-12",
      },
    ]),
  };
  const reviewed = await c(root, stopDraft);
  assert.equal(reviewed.counts.review, 1);
  assert.equal(
    (
      await d("demo/actions", {
        type: "stop",
        id: "ravi",
        version: reviewed.version,
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await c(root + "/" + reviewed.id + "/commit", {
        revision: reviewed.revision,
        version: reviewed.version,
        ownerId: "meera",
        selected: [1],
        confirm: true,
      })
    ).status,
    409,
  );
  assert.equal((await c(root, stopDraft)).counts.stopped, 1);
  await counts(4);
  for (const table of [
    "simulation_workspaces",
    "simulation_receipts",
    "simulation_outbox",
  ]) {
    const leaks = await db.query(
      "select 1 from " +
        table +
        " as t where row_to_json(t)::text ~ '9000000101|9000001437|name,phone,language'",
    );
    assert.equal(leaks.rowCount, 0);
  }
  console.log(
    "PASS PostgreSQL 17 CSV replay after restart, concurrent writers, source reimports, rollback/retry and shared stop. Four receipts, four events.",
  );
} finally {
  await close();
  await db.end();
}
