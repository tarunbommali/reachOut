// Only use a disposable database created for this integration test.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { parseSettings } from "../packages/config/dist/index.js";
import { openStore, openWorker } from "../packages/db/dist/index.js";
import { seeds } from "../packages/fixtures/dist/index.js";
import { buildServer } from "../apps/api/dist/server.js";

const cfg = parseSettings(process.env);
assert.ok(
  cfg.DATABASE_URL,
  "Supply a disposable local reachout_local database to run this check.",
);
assert.equal(
  process.env.REACHOUT_DISPOSABLE_DB,
  "true",
  "Do not use a shared development database.",
);
const app = await buildServer(await openStore(cfg, seeds));
const worker = openWorker(cfg);
try {
  const session = await app.inject({
    url: "/v1/demo/session",
    method: "POST",
    payload: { accountId: "meera" },
  });
  assert.equal(session.statusCode, 200, "Test session setup failed. Run with NODE_ENV=test.");
  const headers = { authorization: "Bearer " + session.json().token };
  async function read() {
    const response = await app.inject({ url: "/v1/workspace", headers });
    assert.equal(response.statusCode, 200);
    return response.json();
  }
  const initial = await read();
  const request = {
    url: "/v1/demo/actions",
    method: "POST",
    headers: { ...headers, "idempotency-key": randomUUID() },
    payload: { type: "restart", scenario: "both", version: initial.version },
  };
  const pair = await Promise.all([app.inject(request), app.inject(request)]);
  assert.equal(pair[0].statusCode, 200, pair[0].body);
  assert.equal(pair[1].statusCode, 200, pair[1].body);
  assert.deepEqual(pair[0].json(), pair[1].json());
  assert.equal((await read()).version, initial.version + 1);
  assert.equal(await worker.tick(), 1);
  assert.equal(await worker.tick(), 0);
  console.log("Concurrent replay committed one receipt and one outbox event.");
} finally {
  await app.close();
  await worker.close();
}
