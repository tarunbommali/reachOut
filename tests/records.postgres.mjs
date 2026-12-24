// Rehearsal on throwaway loopback containers only. No inherited DB credentials,
// host mounts, published non-loopback ports, persisted dumps or registry pulls.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFile, mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import pg from "pg";
import { parseSettings } from "@reachout/config";
import { migrations, openStore } from "@reachout/db";
import { service } from "@reachout/domain";
import { seeds, members, invitees, fixturePhones } from "@reachout/fixtures";
import { simulatedCalendar } from "@reachout/providers";
import { capacity } from "./stop-capacity.mjs";

assert.equal(process.env.REACHOUT_DISPOSABLE_DB, "true");
const directory = await mkdtemp(join(process.cwd(), ".local-stops-drill-"));
const legacy = JSON.parse(
  await readFile("tests/fixtures/durable-stops-f04.json", "utf8"),
);
const docker = (args, input, env = process.env) =>
  execFileSync("docker", args, {
    input,
    env,
    stdio: ["pipe", "pipe", "pipe"],
    timeout: 30000,
  });
const name = "reachout_local";
const handles = new Set();
async function target(task, dump, dir = randomUUID()) {
  const secret = randomUUID();
  const id = docker(
    [
      "run",
      "--detach",
      "--rm",
      "--pull=never",
      "--tmpfs",
      "/var/lib/postgresql/data",
      "-p",
      "127.0.0.1::5432",
      "-e",
      "POSTGRES_DB=" + name,
      "-e",
      "POSTGRES_PASSWORD",
      "postgres:17-alpine",
    ],
    undefined,
    { ...process.env, POSTGRES_PASSWORD: secret },
  )
    .toString()
    .trim();
  assert.match(id, /^[a-f0-9]{64}$/);
  let client;
  try {
    const address = docker(["port", id, "5432/tcp"]).toString().trim();
    assert.match(address, /^127\.0\.0\.1:\d+$/);
    const env = {
      ...process.env,
      DATABASE_URL:
        "postgresql://postgres:" + secret + "@" + address + "/" + name,
      STOP_EVIDENCE_DIR: join(directory, dir),
      DB_POOL_ACQUIRE_TIMEOUT_MS: "250",
      PGOPTIONS: "",
    };
    const cfg = parseSettings(env);
    for (let i = 0; i < 40; i++) {
      if (
        spawnSync("docker", [
          "exec",
          id,
          "pg_isready",
          "-h",
          "127.0.0.1",
          "-U",
          "postgres",
          "-d",
          name,
        ]).status === 0
      )
        break;
      await wait(450);
    }
    client = new pg.Client({ connectionString: cfg.DATABASE_URL });
    await client.connect();
    const query = async (q, params) => (await client.query(q, params)).rows;
    const [check] = await query(
      "select current_database() as db,current_setting('server_version_num') as version,to_regclass('simulation_workspaces') as existing",
    );
    assert.equal(check.db, name);
    assert.match(check.version, /^17/);
    assert.equal(check.existing, null);
    if (dump)
      docker(
        [
          "exec",
          "-i",
          id,
          "pg_restore",
          "-U",
          "postgres",
          "-d",
          name,
          "--exit-on-error",
          "--single-transaction",
          "--no-owner",
          "--no-privileges",
        ],
        dump,
      );
    const backup = () =>
      docker(["exec", id, "pg_dump", "-U", "postgres", "-Fc", name]);
    const node = (file, cwd = process.cwd(), fail = false) => {
      const r = spawnSync(process.execPath, [file], {
        cwd,
        env,
        encoding: "utf8",
        timeout: 180000,
      });
      if (fail) {
        assert.equal(r.status, 1);
        return;
      }
      if (r.status !== 0)
        throw Error(
          file +
            " failed " +
            r.stderr.replaceAll(secret, "[redacted]").slice(-1200),
        );
      if (file.includes("durable-stops.acceptance"))
        for (const line of r.stdout.split("\n"))
          if (line.startsWith("PASS {")) console.log(line);
      if (file.includes("lead-pipeline.acceptance")) console.log(r.stdout);
    };
    const migrate = (cwd) => {
      node("packages/db/dist/migrate.js", cwd);
      node("packages/db/dist/migrate.js", cwd);
    };
    const open = async (initial = seeds, options = {}) => {
      const s = await openStore(cfg, initial, options);
      handles.add(s);
      return s;
    };
    return await task({ open, query, backup, node, migrate, cfg });
  } finally {
    try {
      for (const s of handles) await s.close();
      handles.clear();
      await client?.end();
    } finally {
      docker(["stop", "--time", "3", id]);
    }
  }
}
async function retire(s) {
  await s.close();
  handles.delete(s);
}
const baseline = async (query) => ({
  states: (
    await query(
      "select snapshot from simulation_workspaces order by business_id",
    )
  ).map((r) => r.snapshot),
  receipts: await query(
    "select * from simulation_receipts order by request_key",
  ),
  events: await query("select * from simulation_outbox order by id"),
});
async function upgrade(archive = false) {
  let before;
  const dump = await target(async ({ query, node, migrate, backup }) => {
    if (archive) {
      const cwd = join(process.cwd(), "../swe-f04b");
      migrate(cwd);
      node("tests/team-lifecycle.postgres.mjs", cwd);
    } else {
      await query(
        await readFile("packages/db/migrations/001_simulation.sql", "utf8"),
      );
      await query(
        "create table reachout_migrations(name text primary key,applied_at timestamptz default now());insert into reachout_migrations(name) values('001_simulation.sql')",
      );
      for (const s of legacy)
        await query("insert into simulation_workspaces values($1,$2)", [
          s.company.id,
          s,
        ]);
    }
    before = await baseline(query);
    if (archive) assert.equal(before.events.length, 11);
    return backup();
  });
  await target(async ({ query, node, migrate, open }) => {
    // Inject a conflict in a disposable restored row, after legacy staging.
    await query(
      "update simulation_workspaces set snapshot=jsonb_set(snapshot,'{contacts,0,booking}',to_jsonb('bad'::text)) where business_id='sahaja'",
    );
    node("packages/db/dist/migrate.js", undefined, true);
    assert.equal(
      (await query("select to_regclass('phone_numbers') as t"))[0].t,
      null,
    );
    assert.equal((await query("select * from reachout_migrations")).length, 1);
    await query(
      "update simulation_workspaces set snapshot=$1 where business_id='sahaja'",
      [before.states.find((s) => s.company.id === "sahaja")],
    );
    migrate();
    const applied = await query("select name from reachout_migrations order by name");
    assert.deepEqual(applied.map(({ name }) => name), [...migrations].sort());
    assert.equal(
      (
        await query(
          "select 1 from simulation_workspaces where snapshot ? 'contacts'",
        )
      ).length,
      0,
    );
    for (let pass = 0; pass < 2; pass++) {
      const store = await open();
      if (archive) {
        const saved = before.receipts.find(
          (r) => r.request_key === "team-rollback",
        );
        const replay = await api(store).team.change(
          members[1],
          "team-rollback",
          {
            type: "remove",
            memberId: "meera",
            reason: "Staff departure",
            successorId: "rep",
            version: 3,
          },
        );
        assert.deepEqual(replay, saved.receipt);
        await assert.rejects(
          api(store).workspace(manager),
          (e) => e.status === 403,
        );
      }
      for (const original of before.states) {
        const { stops, ...state } = await store.read(original.company.id);
        assert.deepEqual(state, original);
        if (original.company.id === "sahaja") assert.equal(stops[0].at, null);
      }
      const saved = await baseline(query);
      assert.deepEqual(saved.receipts, before.receipts);
      assert.deepEqual(saved.events, before.events);
      await retire(store);
    }
  }, dump);
  await target(
    async ({ query }) => assert.deepEqual(await baseline(query), before),
    dump,
  );
  console.log(
    "Upgrade, injected failure, repeat, restart and isolated rollback passed",
    before.states.length,
    "tenants",
    before.receipts.length,
    "receipts",
  );
}

const api = (s) =>
  service(
    s,
    seeds,
    simulatedCalendar,
    [...members, ...invitees],
    fixturePhones,
  );
const manager = members[0];
const stop = (s, id, key) =>
  api(s).execute(manager, key, { type: "stop", id, version: 1 });
let now = Date.UTC(2026, 11, 23);
const clock = () => now;
const observe = async (s, leader = s.recovery.ledger.lead()) => {
  const l = s.recovery.ledger;
  for (let i = 0; i < 7; i++) {
    if (i) now += 30000;
    assert.equal(await s.recovery.sample(leader), i === 6);
  }
  l.pause(false);
  const g = l.read().generation;
  assert(l.permit(g));
  return g;
};
async function restore() {
  let old;
  const dump = await target(
    async ({ open, migrate, backup }) => {
      migrate();
      const s = await open(seeds, { clock });
      const l = s.recovery.ledger;
      const snapshot = backup();
      assert.equal(
        (await stop(s, "ravi", "normal-stop")).stopState,
        "confirmed",
      );
      l.faults.add("primary");
      assert.equal(
        (await stop(s, "asha", "emergency-stop")).stopState,
        "pending",
      );
      l.faults.clear();
      l.faults.add("afterCommit");
      await assert.rejects(s.recovery.drain());
      l.faults.clear();
      await s.recovery.drain();
      const draft = {
        name: "Nira",
        phone: "9000001482",
        language: "Hindi",
        objective: "Fees",
      };
      const lead = await api(s).createLead(manager, "new-contact", {
        ...draft,
        version: 3,
        decision: "new",
        reviewedIds: [],
      });
      await stop(s, lead.contactId, "new-phone-stop");
      assert.equal(l.read().queue.length, 0);
      old = await observe(s);
      return snapshot;
    },
    undefined,
    "persistent",
  );
  await target(
    async ({ open, migrate, query }) => {
      migrate();
      const s = await open(seeds, { clock });
      const l = s.recovery.ledger;
      assert.equal(l.permit(old), false);
      assert.equal(l.read().queue.length, 0);
      assert.equal(l.read().high, 3);
      await assert.rejects(s.mock.claim("sahaja", "imran", old));
      const leader = l.lead();
      assert.equal(await s.recovery.sample(leader), false);
      for (const pos of [2, 3]) {
        l.missing.add(pos);
        await assert.rejects(s.recovery.drain());
        l.missing.clear();
      }
      assert.equal(await s.recovery.drain(), 3);
      const first = await s.read("sahaja");
      await s.recovery.drain();
      assert.deepEqual(await s.read("sahaja"), first);
      assert.equal(first.contacts.filter((p) => p.stopped).length, 4);
      assert.equal((await s.read("nava")).contacts[0].stopped, false);
      assert.equal(
        (await query("select * from simulation_receipts")).length,
        3,
      );
      assert.equal(
        (await query("select * from stop_audit where recovered_at is not null"))
          .length,
        3,
      );
      const preview = await api(s).preview(manager, {
        name: "Nira",
        phone: "9000001482",
        language: "Hindi",
        objective: "Fees",
      });
      assert.equal(preview.stopped, true);
      assert.equal(preview.matches.length, 0);
      await observe(s, leader);
      assert.equal(l.permit(old), false);
      console.log(
        "Restore P0 passed, empty queues, stale generation, missing middle/tail, absent phone, 3 exact effects",
      );
    },
    dump,
    "persistent",
  );
}
async function races({ open, migrate, query }) {
  migrate();
  let barrier;
  const trace = async (step, tables, action) => {
    if (barrier && action === barrier.action && step === barrier.step) {
      const b = barrier;
      barrier = undefined;
      b.signal.resolve(tables);
      await b.wait.promise;
    }
  };
  const a = await open(seeds, { trace, clock }),
    b = await open(seeds, { clock });
  const race = async (action, start, win) => {
    const lock = {
      action,
      step: "discovered",
      signal: Promise.withResolvers(),
      wait: Promise.withResolvers(),
    };
    barrier = lock;
    const pending = start();
    try {
      const tables = await Promise.race([
        lock.signal.promise,
        pending.then(() => {
          throw Error("barrier missed");
        }),
      ]);
      assert(
        tables.indexOf("phone_numbers") >= 0 &&
          tables.indexOf("phone_numbers") < tables.indexOf("callbacks"),
      );
      await win();
    } finally {
      lock.wait.resolve();
    }
    return pending;
  };
  const g = await observe(a);
  const booking = {
    type: "book",
    id: "imran",
    version: 1,
    slot: "11:00",
    result: "timeout",
  };
  const first = await a.mock.claim("sahaja", "imran", g);
  await assert.rejects(
    race(
      "mock",
      () => a.mock.authorize(first),
      () => api(b).execute(manager, "hold-first", booking),
    ),
    /Mock activity held/,
  );
  assert.equal(
    (await a.read("sahaja")).contacts.find((p) => p.id === "imran").booking,
    "pending",
  );
  const claim = await a.mock.claim("sahaja", "kavya", g);
  await assert.rejects(
    race(
      "mock",
      () => a.mock.authorize(claim),
      () => stop(b, "ravi", "stop-first"),
    ),
    /Mock activity held/,
  );
  assert.equal(a.mock.submissions(), 0);
  const leader = a.recovery.ledger.read().leader;
  const current = await observe(a, leader);
  const previous = await a.mock.claim("sahaja", "asha", current);
  await a.mock.authorize(previous);
  await a.mock.send(previous);
  await stop(b, "asha", "stop-second");
  await assert.rejects(a.mock.send(previous));
  assert.equal(a.mock.submissions(), 1);
  assert.equal((await a.read("sahaja")).attempts[0].phase, "unknown");
  const reset = await api(b).execute(manager, "reset-for-link", {
    type: "restart",
    scenario: "demo",
    version: (await a.read("sahaja")).version,
  });
  const version = reset.version;
  const move = { type: "reschedule", id: "imran", time: "17:00", version };
  const link = () =>
    b.commit(
      {
        businessId: "sahaja",
        actorId: "fixture",
        key: "move-link",
        action: { type: "link", id: "imran", nonce: "1" },
        phoneIds: ["phone-482", "phone-329"],
      },
      () => {},
      (s) => {
        const p = s.contacts.find((p) => p.id === "imran");
        p.phoneId = "phone-482";
        p.number = "+91 ••••• ••482";
        return { version: ++s.version, message: "Fixture association" };
      },
    );
  await assert.rejects(
    race(
      "reschedule",
      () => api(a).execute(manager, "reschedule-it", move),
      link,
    ),
    (e) => e.status === 409,
  );
  assert.equal(
    (await a.read("sahaja")).contacts.find((p) => p.id === "imran").stopped,
    true,
  );
  await query(
    "alter table simulation_outbox add constraint injected check (request_key <> 'stop-fault')",
  );
  const draft = {
    name: "Nira",
    phone: "9000000946",
    language: "Hindi",
    objective: "Demo",
    version: (await a.read("sahaja")).version,
    decision: "distinct",
    reviewedIds: ["sana"],
  };
  await race(
    "stop",
    () => stop(a, "sana", "association-stop"),
    () => api(b).createLead(manager, "new-link", draft),
  );
  const household = (await b.read("sahaja")).contacts.filter(
    (p) => p.phoneId === "phone-946",
  );
  assert.equal(household.length, 2);
  assert(household.every((p) => p.stopped));
  const before = await a.read("sahaja");
  try {
    assert.equal((await stop(a, "sai", "stop-fault")).stopState, "pending");
    assert.deepEqual(await a.read("sahaja"), before);
  } finally {
    await query("alter table simulation_outbox drop constraint injected");
  }
  const replies = await Promise.all([
    stop(a, "sai", "stop-fault"),
    stop(b, "sai", "stop-fault"),
  ]);
  assert.equal(replies[0].stopState, "confirmed");
  assert.deepEqual(...replies);
  assert.equal(
    (
      await query(
        "select * from simulation_outbox where request_key='stop-fault'",
      )
    ).length,
    1,
  );
  console.log(
    "Independent transaction races, unknown reservation, link rediscovery and outbox rollback passed",
  );
}
const mode = process.argv[2] ?? "all";
if (mode === "pipeline-household")
  await target(async ({ migrate, node }) => {
    migrate();
    node("tests/lead-pipeline.acceptance.postgres.mjs");
  });
if (mode === "pipeline") {
  const { measurePipeline } = await import("./pipeline.postgres.mjs");
  for (const size of [25, 1000])
    await target((ctx) => measurePipeline(ctx, legacy, size));
}
if (mode === "all" || mode === "upgrade") await upgrade();
if (mode === "archive") await upgrade(true);
if (mode === "all" || mode === "restore") await restore();
if (mode === "all" || mode === "races") await target(races);
if (mode === "all" || mode === "capacity" || mode === "warm")
  await target(async ({ migrate, open, cfg }) => {
    migrate();
    await capacity(cfg, await open(), mode === "warm");
  });
if (mode === "qa")
  await target(async ({ migrate, node }) => {
    migrate();
    node("tests/durable-stops.acceptance.postgres.mjs");
  });
if (mode === "regression")
  for (const test of [
    "manual-lead.postgres",
    "csv-workflow.postgres",
    "team-lifecycle.postgres",
    "postgres.integration",
    "durable-stops.acceptance.postgres",
  ]) {
    await target(async ({ migrate, node }) => {
      migrate();
      node("tests/" + test + ".mjs");
      console.log("PASS", test);
    });
  }
