import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { parseSettings } from "@reachout/config";
import { openStore } from "@reachout/db";
import { budget, processPool } from "../packages/db/dist/pool.js";
import { buildServer } from "../apps/api/dist/server.js";

const cfg = parseSettings(process.env);
assert.equal(process.env.REACHOUT_DISPOSABLE_DB, "true");
assert.equal(new URL(cfg.DATABASE_URL).hostname, "127.0.0.1");
assert.equal(new URL(cfg.DATABASE_URL).pathname, "/reachout_local");
assert.ok(cfg.STOP_EVIDENCE_DIR);
const fixture = JSON.parse(
  await readFile(new URL("./fixtures/durable-stops-f04.json", import.meta.url)),
);
const client = new pg.Client({ connectionString: cfg.DATABASE_URL });
await client.connect();
let app;
try {
  assert.equal(
    (
      await client.query("show server_version_num")
    ).rows[0].server_version_num.slice(0, 2),
    "17",
  );
  assert.equal(
    (await client.query("select 1 from simulation_workspaces")).rowCount,
    0,
  );
  let now = Date.now();
  const store = await openStore(cfg, fixture, { clock: () => now });
  app = await buildServer(store);
  const before = await store.read("sahaja");
  const login = await app.inject({
    method: "POST",
    url: "/v1/demo/session",
    payload: { accountId: "meera" },
  });
  assert.equal(login.statusCode, 200);
  const request = () =>
    app.inject({
      method: "POST",
      url: "/v1/demo/actions",
      headers: {
        authorization: "Bearer " + login.json().token,
        "idempotency-key": "qa-f05-outbox",
      },
      payload: { type: "stop", id: "ravi", version: before.version },
    });
  await client.query(
    "alter table simulation_outbox add constraint qa_stop_fault check(request_key <> 'qa-f05-outbox')",
  );
  const pending = await request();
  assert.equal(pending.json().stopState, "pending");
  assert.deepEqual(await store.read("sahaja"), before);
  for (const table of ["simulation_receipts", "simulation_outbox"]) {
    assert.equal(
      (
        await client.query(
          "select 1 from " + table + " where request_key='qa-f05-outbox'",
        )
      ).rowCount,
      0,
    );
  }
  assert.equal(store.recovery.ledger.read().queue.length, 1);
  await client.query(
    "alter table simulation_outbox drop constraint qa_stop_fault",
  );
  const success = await request();
  assert.equal(success.json().stopState, "confirmed");
  assert.deepEqual((await request()).json(), success.json());
  for (const table of ["simulation_receipts", "simulation_outbox"]) {
    assert.equal(
      (
        await client.query(
          "select 1 from " + table + " where request_key='qa-f05-outbox'",
        )
      ).rowCount,
      1,
    );
  }
  assert.equal(store.recovery.ledger.read().queue.length, 0);
  console.log("PASS stop rollback, durable pending evidence and exact retry");
  const leader = store.recovery.ledger.lead();
  for (let sample = 0; sample < 7; sample++) {
    assert.equal(await store.recovery.sample(leader), sample === 6);
    if (sample < 6) now += 30000;
  }
  store.recovery.ledger.pause(false);
  const generation = store.recovery.ledger.read().generation;
  const claim = await store.mock.claim("sahaja", "asha", generation);
  await store.mock.authorize(claim);
  const second = await openStore(cfg, fixture, { clock: () => now });
  const secondApp = await buildServer(second);
  try {
    const secondLogin = await secondApp.inject({
      method: "POST",
      url: "/v1/demo/session",
      payload: { accountId: "meera" },
    });
    const stop = await secondApp.inject({
      method: "POST",
      url: "/v1/demo/actions",
      headers: {
        authorization: "Bearer " + secondLogin.json().token,
        "idempotency-key": "qa-f05-after-auth",
      },
      payload: {
        type: "stop",
        id: "asha",
        version: (await second.read("sahaja")).version,
      },
    });
    assert.equal(stop.json().stopState, "confirmed");
    await assert.rejects(store.mock.send(claim));
    assert.equal(store.mock.submissions(), 0);
    assert.equal(
      (await second.read("sahaja")).attempts.find((a) => a.id === claim.id)
        .phase,
      "cancelled",
    );
    console.log(
      "PASS second pool stop cancels authorized attempt before mock send",
    );
  } finally {
    await secondApp.close();
  }
  for (const role of ["api", "worker"]) {
    const pool = processPool(cfg, role);
    let release;
    const hold = new Promise((resolve) => {
      release = resolve;
    });
    const jobs = [];
    try {
      const { max, reserve } = pool.stats();
      for (let i = 0; i < max; i++) {
        let started;
        const entered = new Promise((resolve) => {
          started = resolve;
        });
        const job = pool.use(i >= max - reserve, async () => {
          started();
          await hold;
        });
        jobs.push(job);
        await Promise.race([entered, job]);
        if (i + 1 === max - reserve)
          await assert.rejects(pool.use(false, async () => {}));
      }
      await assert.rejects(pool.use(true, async () => {}));
      assert.equal(pool.stats().peak, max);
      release();
      await Promise.all(jobs);
      await assert.rejects(
        pool.use(false, async () => {
          throw Error("synthetic");
        }),
      );
      await pool.use(false, async () => {});
      assert.equal(pool.stats().inUse, 0);
      assert.equal(pool.stats().timeouts, 2);
      console.log("PASS", JSON.stringify(pool.stats()));
    } finally {
      release();
      await Promise.allSettled(jobs);
      await pool.close();
    }
  }
  for (const [api, worker] of [
    [1, 1],
    [2, 2],
  ]) {
    const required =
      api * cfg.DB_API_POOL_MAX +
      worker * cfg.DB_WORKER_POOL_MAX +
      cfg.DB_OPERATIONS_HEADROOM;
    assert.equal(
      budget({ ...cfg, DB_APP_CONNECTION_BUDGET: required }, api, worker),
      required,
    );
    assert.throws(() =>
      budget({ ...cfg, DB_APP_CONNECTION_BUDGET: required - 1 }, api, worker),
    );
  }
} finally {
  await app?.close();
  await client.end();
}
