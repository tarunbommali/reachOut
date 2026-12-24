// Run on an empty, migrated, disposable PostgreSQL 17 database only.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { parseSettings } from "@reachout/config";
import { openStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";
import { buildServer } from "../apps/api/dist/server.js";

const cfg = parseSettings(process.env);
assert.equal(process.env.REACHOUT_DISPOSABLE_DB, "true");
assert.ok(cfg.DATABASE_URL);
const url = new URL(cfg.DATABASE_URL);
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.pathname, "/reachout_local");
const db = new pg.Client({ connectionString: cfg.DATABASE_URL });
await db.connect();
const servers = [];
async function start() {
  const app = await buildServer(await openStore(cfg, seeds));
  servers.push(app);
  return app;
}
async function close() {
  await Promise.all(servers.splice(0).map((s) => s.close()));
}
async function login(app, accountId) {
  const res = await app.inject({
    method: "POST",
    url: "/v1/demo/session",
    payload: { accountId },
  });
  assert.equal(res.statusCode, 200);
  return async (
    path,
    payload,
    key = randomUUID(),
    method = payload ? "POST" : "GET",
  ) => {
    const r = await app.inject({
      url: "/v1/" + path,
      method,
      payload,
      headers: {
        authorization: "Bearer " + res.json().token,
        "idempotency-key": key,
      },
    });
    assert.equal(/phoneId|90000[ -]?0[01]\d{3}|Bearer /.test(r.body), false);
    return { code: r.statusCode, ...r.json() };
  };
}
async function counts(n) {
  const { rows } = await db.query(
    "select (select count(*)::int from simulation_receipts) as receipts,(select count(*)::int from simulation_outbox) as events",
  );
  assert.deepEqual(rows[0], { receipts: n, events: n });
}
const read = async () => {
  const reader = await openStore(cfg, []);
  try {
    return await reader.read("sahaja");
  } finally {
    await reader.close();
  }
};
const team = "demo/team",
  accept = "demo/invitations/accept",
  csvPath = "demo/leads/imports";
const csv = await readFile("packages/fixtures/csv/ten-leads.csv", "utf8");
const draft = {
  csv,
  sourceAccount: "centre",
  objectType: "Lead",
  ownerId: "meera",
};
const lead = {
  name: "Vani Malli",
  phone: "9000001356",
  language: "Hindi",
  objective: "Fees",
};
const create = { ...lead, version: 1, decision: "new", reviewedIds: [] };
const invite = { type: "invite", memberId: "tara", role: "representative" };
try {
  const version = (await db.query("show server_version_num")).rows[0]
    .server_version_num;
  assert.equal(Math.floor(Number(version) / 10000), 17);
  assert.equal(
    (await db.query("select 1 from simulation_workspaces")).rowCount,
    0,
  );
  await counts(0);
  console.log(
    "PostgreSQL",
    version,
    "pool acquisition ms",
    cfg.DB_POOL_ACQUIRE_TIMEOUT_MS,
  );
  const a = await start(),
    b = await start();
  const manager = await login(b, "meera");
  const saved = await manager("demo/leads", create, "legacy-create");
  assert.equal(saved.code, 201);
  const p = await manager(csvPath, draft);
  const commit = {
    revision: p.revision,
    version: p.version,
    ownerId: "meera",
    selected: [1],
    confirm: true,
  };
  const path = csvPath + "/" + p.id + "/commit";
  const imported = await manager(path, commit, "legacy-import");
  assert.equal(imported.code, 201);
  // Reproduce F03 snapshot shape, including populated lead history and pre-F04 receipts.
  await db.query(
    "update simulation_workspaces set snapshot=snapshot-'team' where business_id='sahaja'",
  );
  const legacy = await read();
  assert.equal(legacy.team, undefined);
  const owner = await login(a, "owner");
  assert.equal((await owner(team)).version, 3);
  assert.deepEqual(await manager(path, commit, "legacy-import"), imported);
  assert.deepEqual(await manager("demo/leads", create, "legacy-create"), saved);
  assert.deepEqual(await read(), legacy);
  const pending = await manager(csvPath, draft);
  const removal = {
    type: "remove",
    memberId: "meera",
    reason: "Staff departure",
    successorId: "rep",
    version: 3,
  };
  await db.query(
    "alter table simulation_outbox add constraint team_lifecycle_fault check (request_key <> 'team-rollback')",
  );
  try {
    assert.equal((await owner(team, removal, "team-rollback")).code, 503);
    assert.deepEqual(await read(), legacy);
    await counts(2);
    assert.equal((await manager("workspace")).code, 200);
  } finally {
    await db.query(
      "alter table simulation_outbox drop constraint team_lifecycle_fault",
    );
  }
  const result = await owner(team, removal, "team-rollback");
  assert.equal(result.code, 200);
  assert.deepEqual(await owner(team, removal, "team-rollback"), result);
  assert.equal(
    (await owner(team, { ...removal, successorId: "qa" }, "team-rollback"))
      .code,
    409,
  );
  await counts(3);
  assert.equal((await manager("workspace")).code, 403);
  const after = await read();
  assert.deepEqual(after.imports, legacy.imports);
  assert.deepEqual(after.audit, legacy.audit);
  assert.equal(
    after.contacts.filter(
      (c) => c.transfers?.length === 1 && c.assignedTo === "rep",
    ).length,
    6,
  );
  const details = (state) =>
    state.contacts.map(({ assignedTo, owner, transfers, ...rest }) => rest);
  assert.deepEqual(details(after), details(legacy));
  assert.equal(
    (
      await owner(team, {
        ...invite,
        memberId: "meera",
        role: "manager",
        version: 4,
      })
    ).code,
    200,
  );
  const i = (await owner(team)).pending[0].id;
  const m1 = await login(a, "meera"),
    m2 = await login(b, "meera");
  const race = await Promise.all([
    m1(accept, { invitationId: i }, "grant-one"),
    m2(accept, { invitationId: i }, "grant-two"),
  ]);
  assert.deepEqual(race.map((r) => r.code).sort(), [200, 403]);
  const winner = race[0].code === 200 ? 0 : 1;
  assert.deepEqual(
    await [m1, m2][winner](
      accept,
      { invitationId: i },
      winner ? "grant-two" : "grant-one",
    ),
    race[winner],
  );
  assert.equal((await manager("workspace")).code, 403);
  const fresh = await login(b, "meera");
  assert.equal((await fresh(csvPath + "/" + pending.id)).code, 404);
  assert.equal((await fresh(path, commit, "legacy-import")).code, 409);
  const command = { ...invite, version: 6 };
  assert.equal((await owner(team, command)).code, 200);
  const t1 = await login(a, "tara"),
    t2 = await login(b, "tara");
  const tara = { invitationId: (await owner(team)).pending[0].id };
  const same = await Promise.all([
    t1(accept, tara, "same-grant"),
    t2(accept, tara, "same-grant"),
  ]);
  assert.equal(same[0].code, 200);
  assert.deepEqual(same[0], same[1]);
  assert.equal(
    (
      await owner(team, {
        type: "emergency",
        version: 8,
        memberId: "meera",
        reason: "Access concern",
      })
    ).code,
    200,
  );
  assert.equal((await fresh("demo/leads/preview", lead)).code, 403);
  assert.equal(
    (
      await owner(team, {
        type: "emergency",
        version: 9,
        memberId: "rep",
        reason: "Access concern",
      })
    ).code,
    200,
  );
  assert.equal((await owner(team)).recovery.length, 6);
  assert.equal(
    (await owner(team, { ...invite, memberId: "nikhil", version: 10 })).code,
    200,
  );
  const beforeClose = await read();
  assert.equal(beforeClose.team.history.length, 8);
  await counts(10);
  await close();
  const c = await start(),
    d = await start();
  const reopened = await login(c, "owner");
  assert.deepEqual(await read(), beforeClose);
  const view = await reopened(team);
  assert.equal(view.pending.length, 1);
  assert.equal(view.recovery.length, 6);
  assert.equal(
    view.active.some((m) => m.id === "meera" || m.id === "rep"),
    false,
  );
  assert.equal(view.active.filter((m) => m.id === "tara").length, 1);
  assert.equal(
    (
      await reopened(team, {
        type: "recover",
        version: view.version,
        successorId: "tara",
      })
    ).code,
    200,
  );
  const rep = await login(d, "tara");
  assert.equal((await rep("workspace")).contacts.length, 6);
  assert.equal((await reopened(team)).recovery.length, 0);
  assert.equal(
    (
      await db.query(
        "select 1 from simulation_receipts where length(fingerprint)<>64",
      )
    ).rowCount,
    0,
  );
  await counts(11);
  console.log(
    "F04 passed. Populated legacy snapshot, two API pools, rollback, receipt retry, concurrent acceptance, revocation, reopen, recovery and 11 atomic events.",
  );
} finally {
  await close();
  await db.end();
}
