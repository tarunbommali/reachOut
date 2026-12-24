import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { parseSettings } from "@reachout/config";
import { memoryStore, openStore } from "@reachout/db";
import { buildServer } from "../apps/api/dist/server.js";

const config = parseSettings(process.env);
assert.equal(process.env.REACHOUT_DISPOSABLE_DB, "true");
assert.equal(new URL(config.DATABASE_URL).hostname, "127.0.0.1");
assert.equal(new URL(config.DATABASE_URL).pathname, "/reachout_local");
assert.ok(config.STOP_EVIDENCE_DIR);
const client = new pg.Client({ connectionString: config.DATABASE_URL });
await client.connect();
try {
  assert.match(
    (await client.query("show server_version_num")).rows[0].server_version_num,
    /^17/,
  );
  assert.equal(
    (await client.query("select 1 from simulation_workspaces")).rowCount,
    0,
  );
} finally {
  await client.end();
}
const states = JSON.parse(
  await readFile(new URL("./fixtures/durable-stops-f04.json", import.meta.url)),
);
const contacts = states[0].contacts;
const template = contacts.find((c) => c.name === "Nira");
const targetSize = Number(process.env.QA_PIPELINE_SIZE ?? 1000);
assert.ok([25, 1000].includes(targetSize));
while (contacts.length < targetSize) {
  const n = contacts.length;
  const copy = structuredClone(template);
  copy.id = "qa-" + n;
  copy.name = "Pipeline " + n;
  copy.enquiry.id = "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
  contacts.push(copy);
}
const memory = await buildServer(memoryStore(states));
const postgres = await buildServer(await openStore(config, states));
let queries = 0;
const original = pg.Client.prototype.query;
pg.Client.prototype.query = function (...args) {
  const sql = typeof args[0] === "string" ? args[0] : args[0].text;
  if (
    !/^\s*(?:begin|commit|rollback|set transaction|start transaction)/i.test(
      sql,
    )
  )
    queries++;
  return original.apply(this, args);
};
async function session(app, id) {
  const login = await app.inject({
    method: "POST",
    url: "/v1/demo/session",
    payload: { accountId: id },
  });
  assert.equal(login.statusCode, 200);
  return async (payload, detail = "") => {
    queries = 0;
    const start = performance.now();
    const res = await app.inject({
      method: payload ? "POST" : "GET",
      url: "/v1/demo/pipeline" + detail,
      payload,
      headers: { authorization: "Bearer " + login.json().token },
    });
    const ms = performance.now() - start;
    assert.equal(res.statusCode, 200);
    assert.equal(/phoneId|90000[01]\d{3}|legacy-a|EV-A/.test(res.body), false);
    return {
      body: res.json(),
      ms,
      queries,
      bytes: Buffer.byteLength(res.body),
    };
  };
}
try {
  const read = await session(postgres, "meera");
  const reference = await session(memory, "meera");
  const seen = new Set();
  let cursor;
  const pages = [];
  do {
    const filter = { size: 50, cursor };
    const result = await read(filter);
    const expected = await reference(filter);
    assert.deepEqual(result.body.rows, expected.body.rows);
    assert.deepEqual(result.body.groups, expected.body.groups);
    assert.equal(result.body.total, targetSize);
    for (const row of result.body.rows) {
      assert.equal(seen.has(row.id), false);
      seen.add(row.id);
    }
    pages.push(result);
    cursor = result.body.next;
  } while (cursor);
  assert.equal(seen.size, targetSize);
  assert.equal(pages.length, Math.ceil(targetSize / 50));
  const batchId = states[0].imports[0].summary.id;
  assert.deepEqual(
    (await read({ batchId })).body.rows.map((r) => r.name),
    ["Mona"],
  );
  for (const role of ["rep", "second"]) {
    const actual = await session(postgres, role);
    const expected = await session(memory, role);
    assert.deepEqual((await actual({})).body, (await expected({})).body);
  }
  for (const kind of ["list", "detail"]) {
    const request = () =>
      kind === "list" ? read({ size: 50 }) : read(undefined, "/enquiries/ravi");
    const initial = kind === "list" ? pages[0] : await request();
    const samples = [];
    for (let i = 0; i < 30; i++) samples.push(await request());
    const times = samples.map((s) => s.ms).sort((a, b) => a - b);
    const runs = [initial, ...samples, ...(kind === "list" ? pages : [])];
    console.log(kind, {
      firstMs: initial.ms,
      p95: times[28],
      maxMs: times.at(-1),
      maxQueries: Math.max(...runs.map((r) => r.queries)),
      maxBytes: Math.max(...runs.map((r) => r.bytes)),
    });
  }
} finally {
  pg.Client.prototype.query = original;
  await memory.close();
  await postgres.close();
}
