import { afterEach, expect, it } from "vitest";
import { createServer, type Socket } from "node:net";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { processPool } from "../packages/db/src/pool.js";

it("distinguishes an overdue cold connection from queue exhaustion and reclaims the permit", async () => {
  const sockets = new Set<Socket>();
  // This standalone loopback fixture accepts the socket but never completes
  // startup. There is no database or external endpoint behind it.
  const server = createServer((socket) => {
    sockets.add(socket);
    socket.on("error", () => {});
    socket.resume();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string")
    throw Error("Missing local listener");
  const cfg = parseSettings({
    DATABASE_URL:
      "postgresql://fixture:fixture@127.0.0.1:" +
      address.port +
      "/reachout_local",
  });
  const pool = processPool(cfg, "api");
  let called = false;
  try {
    await expect(
      pool.use(true, async () => {
        called = true;
      }),
    ).rejects.toThrow();
    for (let i = 0; i < 100 && pool.stats().inUse; i++) await delay(10);
    expect(called).toBe(false);
    expect(pool.stats()).toMatchObject({
      queuedTimeouts: 0,
      coldFailures: 1,
      timeouts: 1,
      waiting: 0,
      inUse: 0,
      ordinary: 0,
      clients: 0,
    });
  } finally {
    for (const socket of sockets) socket.destroy();
    server.close();
    await pool.close();
  }
});
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  memoryStore,
  LockOrder,
  retryLocal,
  budget,
} from "../packages/db/src/index.js";
import { parseSettings } from "@reachout/config";
import { service } from "@reachout/domain";
import { seeds, members, invitees, fixturePhones } from "@reachout/fixtures";
import { simulatedCalendar } from "@reachout/providers";

const active: ReturnType<typeof memoryStore>[] = [];
it("does not resurrect a revoked manager from a pre-team backup", async () => {
  const directory = await mkdtemp(join(tmpdir(), "swe-access-"));
  const opts = { directory, environment: "local-restore" };
  const s = memoryStore(seeds, opts);
  const api = (store: typeof s) =>
    service(
      store,
      seeds,
      simulatedCalendar,
      [...members, ...invitees],
      fixturePhones,
    );
  try {
    await api(s).team.change(members[1]!, "remove-manager", {
      type: "remove",
      memberId: "meera",
      reason: "Staff departure",
      successorId: "rep",
      version: 1,
    });
  } finally {
    await s.close();
  }
  const restored = memoryStore(seeds, { ...opts, initialize: false });
  active.push(restored);
  await expect(api(restored).workspace(members[0]!)).rejects.toMatchObject({
    status: 403,
  });
  const leader = restored.recovery.ledger.lead();
  expect(await restored.recovery.sample(leader)).toBe(false);
  expect(restored.recovery.ledger.read().samples).toBe(0);
});
afterEach(async () => {
  while (active.length) await active.pop()!.close();
});
function fixture() {
  let time = Date.UTC(2026, 11, 23);
  const store = memoryStore(seeds, { clock: () => time });
  active.push(store);
  const { ledger } = store.recovery;
  const domain = service(
    store,
    seeds,
    simulatedCalendar,
    [...members, ...invitees],
    fixturePhones,
  );
  const manager = members[0]!;
  const stop = (id = "ravi", key = "logical-request") =>
    domain.execute(manager, key, { type: "stop", id, version: 1 });
  const view = () => domain.workspace(manager);
  const advance = (ms = 30000) => (time += ms);
  const window = async (leader = ledger.lead()) => {
    for (let i = 0; i < 7; i++) {
      if (i) advance();
      expect(await store.recovery.sample(leader)).toBe(i === 6);
    }
    const g = ledger.read().generation;
    ledger.pause(false);
    expect(ledger.permit(g)).toBe(true);
    return g;
  };
  return { store, ledger, domain, manager, stop, view, advance, window };
}
it("keeps one history through reset, matching later contacts and assignee-only reads", async () => {
  const { stop, domain, manager, view } = fixture();
  await Promise.all([stop(), stop()]);
  const first = await view();
  expect(first.contacts[0]!.protection?.history).toHaveLength(1);
  await domain.execute(manager, "reset-sim", {
    type: "restart",
    scenario: "demo",
    version: first.version,
  });
  const draft = {
    name: "Nira",
    phone: "9000000482",
    language: "Hindi",
    objective: "Demo",
  } as const;
  const preview = await domain.preview(manager, draft);
  expect(preview.stopped).toBe(true);
  await domain.createLead(manager, "new-lead", {
    ...draft,
    version: preview.version,
    decision: "distinct",
    reviewedIds: preview.matches.map((m) => m.id),
  });
  expect((await view()).contacts.filter((c) => c.stopped)).toHaveLength(4);
  expect((await domain.workspace(members[4]!)).contacts[0]?.stopped).toBe(
    false,
  );
  await domain.execute(members[2]!, "rep-stop", {
    type: "stop",
    id: "sana",
    version: 1,
  });
  expect(
    (await domain.workspace(members[2]!)).contacts[0]?.protection,
  ).not.toHaveProperty("history");
  await expect(
    domain.execute(members[2]!, "rep-stop-2", {
      type: "stop",
      id: "ravi",
      version: 1,
    }),
  ).rejects.toMatchObject({ status: 404 });
});
it("rolls back the primary, holds independently, survives acknowledgement loss and redelivery", async () => {
  const { store, ledger, view, stop, domain, manager } = fixture();
  ledger.faults.add("beforePublish");
  expect((await stop()).stopState).toBe("pending");
  expect((await store.read("sahaja")).version).toBe(1);
  expect((await view()).contacts[0]?.protection?.state).toBe("pending");
  await expect(
    domain.execute(manager, "later-move", {
      type: "reschedule",
      id: "kavya",
      version: 1,
      time: "18:00",
    }),
  ).rejects.toMatchObject({ status: 409 });
  ledger.faults.clear();
  ledger.faults.add("afterCommit");
  await expect(store.recovery.drain()).rejects.toThrow();
  const changed = await store.read("sahaja");
  expect(changed.version).toBe(2);
  ledger.faults.clear();
  ledger.change((c) => c.queue.push({ ...c.queue[0]! }));
  await store.recovery.drain();
  await store.recovery.drain();
  expect(ledger.read().queue).toHaveLength(0);
  expect((await stop()).stopState).toBe("confirmed");
  expect(await store.read("sahaja")).toEqual(changed);
});
it.each(["journal", "gate", "queueWrite", "producer"] as const)(
  "does not claim success with failed %s",
  async (fault) => {
    const { stop, ledger, store, advance } = fixture();
    ledger.faults.add(fault);
    if (fault === "queueWrite" || fault === "producer")
      ledger.faults.add("primary");
    await expect(stop()).rejects.toMatchObject({ status: 503 });
    expect(ledger.permit(1)).toBe(false);
    ledger.faults.clear();
    if (fault === "gate" || fault === "journal")
      expect((await store.read("sahaja")).contacts[0]?.stopped).toBe(true);
    advance();
    expect((await stop()).stopState).toBe("confirmed");
  },
);
it("fences authorization and prior claims and preserves a single unknown submission", async () => {
  const { ledger, store, stop, window, view } = fixture();
  const { mock } = store;
  await expect(mock.claim("sahaja", "kavya", 1)).rejects.toThrow();
  const generation = await window();
  const t = await mock.claim("sahaja", "kavya", generation);
  await mock.authorize(t);
  await mock.send(t);
  await expect(mock.send(t)).rejects.toThrow();
  await stop();
  await expect(mock.claim("sahaja", "asha", generation)).rejects.toThrow();
  expect(mock.submissions()).toBe(1);
  expect((await view()).contacts[0]?.protection?.review).toBe(true);
  expect(ledger.read().ready).toBe(false);
});
it("rejects a stale callback and cancels unsent authorization", async () => {
  const { domain, manager, store, window, stop } = fixture();
  const g = await window();
  const t = await store.mock.claim("sahaja", "kavya", g);
  await store.mock.authorize(t);
  await domain.execute(manager, "move-time", {
    type: "reschedule",
    id: "kavya",
    version: 2,
    time: "18:00",
  });
  await expect(store.mock.send(t)).rejects.toThrow();
  const t2 = await store.mock.claim("sahaja", "kavya", g);
  await store.mock.authorize(t2);
  await stop();
  await expect(store.mock.send(t2)).rejects.toThrow();
  expect((await store.read("sahaja")).attempts?.map((a) => a.phase)).toEqual([
    "cancelled",
    "cancelled",
  ]);
  expect(store.mock.submissions()).toBe(0);
});
it("requires a fresh window after a missed sample, late intake, a stale leader and a gap", async () => {
  const { advance, window, ledger, store } = fixture();
  const leader = ledger.lead();
  const sample = () => store.recovery.sample(leader);
  expect(await sample()).toBe(false);
  advance(31000);
  await sample();
  expect(ledger.read().samples).toBe(1);
  for (let i = 1; i < 6; i++) {
    advance();
    await sample();
  }
  advance();
  const publishing = sample();
  store.recovery.emergency(
    "sahaja",
    "phone-482",
    "+91 ••••• ••482",
    "last-sample",
  );
  expect(await publishing).toBe(false);
  expect(ledger.read().ready).toBe(false);
  await store.recovery.drain();
  ledger.missing.add(1);
  expect(await sample()).toBe(false);
  ledger.missing.clear();
  const g = await window(leader);
  ledger.pause();
  expect(ledger.permit(g)).toBe(false);
  advance(61000);
  expect(ledger.permit(g)).toBe(false);
  const next = ledger.lead();
  expect(await sample()).toBe(false);
  expect(await window(next)).toBeGreaterThan(g);
});
it.each(["queueRead", "delete", "switch", "primary"] as const)(
  "rejects queue anomalies and %s outage",
  async (fault) => {
    const { store, ledger, window } = fixture();
    const leader = ledger.lead();
    store.recovery.emergency(
      "sahaja",
      "phone-761",
      "+91 ••••• ••761",
      "fallback",
    );
    for (const lane of ["source", "dead"] as const)
      for (const state of ["visible", "delayed", "inflight"] as const) {
        ledger.change((c) => Object.assign(c.queue[0]!, { lane, state }));
        expect(await store.recovery.sample(leader)).toBe(false);
        if (lane === "dead" || state !== "visible")
          await expect(store.recovery.drain()).rejects.toThrow();
      }
    ledger.change((c) =>
      Object.assign(c.queue[0]!, { lane: "source", state: "visible" }),
    );
    ledger.faults.add(fault);
    if (fault !== "switch")
      await expect(store.recovery.drain()).rejects.toThrow();
    expect(await store.recovery.sample(leader)).toBe(false);
    ledger.faults.clear();
    await store.recovery.drain();
    await window(leader);
  },
);
it("rejects inversion, invalid budgets and retries only bounded local conflicts", async () => {
  const order = new LockOrder();
  order.plan([{ table: "callbacks", business: "a", id: "1" }]);
  expect(() =>
    order.plan([{ table: "phone_numbers", business: "a", id: "1" }]),
  ).toThrow();
  for (const code of ["40P01", "40001", "23505"]) {
    let n = 0;
    await expect(
      retryLocal(async () => {
        n++;
        throw Object.assign(Error(), { code });
      }),
    ).rejects.toThrow();
    expect(n).toBe(code === "23505" ? 1 : 3);
  }
  const cfg = parseSettings({});
  expect(() => budget(cfg, 1, 1)).toThrow();
  expect(() =>
    budget({ ...cfg, DB_APP_CONNECTION_BUDGET: 27 }, 2, 2),
  ).toThrow();
  expect(budget({ ...cfg, DB_APP_CONNECTION_BUDGET: 28 }, 2, 2)).toBe(28);
  expect(budget({ ...cfg, DB_APP_CONNECTION_BUDGET: 16 }, 1, 1)).toBe(16);
  expect(() => parseSettings({ DB_API_VOICE_RESERVE: "8" })).toThrow();
});
