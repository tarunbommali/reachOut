import assert from "node:assert/strict";
import pg from "pg";
import { buildServer } from "../apps/api/dist/server.js";

// Called only from records.postgres.mjs after its loopback, ownership and PG17 checks.
export async function measurePipeline({ open, migrate, query }, legacy, n) {
  migrate();
  const initial = structuredClone(legacy);
  const state = initial[0],
    template = state.contacts[0],
    batch = state.imports[0].summary;
  const key = (i) => String(i).padStart(4, "0");
  const instant = (i) =>
    new Date(Date.UTC(2026, 0, 1 + Math.floor(i / 100), 20)).toISOString();
  state.contacts = Array.from({ length: n }, (_, i) => {
    const rep = i % 4 === 0;
    const p = {
      ...template,
      id: "e" + key(i),
      name: "Sample " + key(i),
      phoneId: "sample-" + key(i),
      assignedTo: rep ? "rep" : "meera",
      owner: rep ? "Diya Patel" : "Meera Rao",
      status: ["help", "open", "cancelled"][i % 3],
      time: i % 3 === 1 ? "13:00" : null,
      purposes: ["Fees"],
    };
    if (i % 10 === 9) delete p.enquiry;
    else
      p.enquiry = {
        ...template.enquiry,
        id: "00000000-0000-4000-8000-00000000" + key(i),
        createdAt: instant(i),
      };
    if (i === 0)
      p.transfers = Array.from({ length: 104 }, (_, j) => ({
        from: "Meera Rao",
        to: "Team " + j,
        by: "Meera Rao",
        reason: "Shift change",
        at: instant(j + 100),
      }));
    return p;
  });
  batch.contactIds = ["e0000"];
  const store = await open(initial);
  // The container harness owns the store and closes it once after app shutdown.
  const app = await buildServer({ ...store, close: async () => {} });
  const raw = pg.Client.prototype.query;
  const connect = pg.Pool.prototype.connect;
  const pools = new Set();
  const waits = [];
  let calls = 0,
    checkout = 0,
    plan;
  try {
    const login = async (accountId) =>
      "Bearer " +
      (
        await app.inject({
          method: "POST",
          url: "/v1/demo/session",
          payload: { accountId },
        })
      ).json().token;
    const manager = await login("meera"),
      rep = await login("rep");
    pg.Pool.prototype.connect = function (callback) {
      pools.add(this);
      const start = performance.now();
      if (callback)
        return connect.call(this, (...args) => {
          waits.push(performance.now() - start);
          callback(...args);
        });
      return connect.call(this).then((client) => {
        waits.push(performance.now() - start);
        return client;
      });
    };
    pg.Client.prototype.query = function (...args) {
      const text = typeof args[0] === "string" ? args[0] : args[0].text;
      if (/^\s*(begin|start transaction)/i.test(text)) checkout++;
      if (/^\s*(select|with)\b/i.test(text)) calls++;
      if (text.includes("with journal as materialized"))
        plan = [text, args[1] ?? args[0].values];
      return raw.apply(this, args);
    };
    async function read(input, authorization = manager) {
      calls = checkout = 0;
      const before = waits.length;
      const time = performance.now();
      const get = typeof input === "string";
      const response = await app.inject({
        method: get ? "GET" : "POST",
        url: "/v1/demo/pipeline" + (get ? input : ""),
        headers: { authorization },
        ...(!get && { payload: input }),
      });
      const ms = performance.now() - time;
      assert.equal(response.statusCode, 200);
      assert.ok(calls >= 1 && calls <= 4, "data statements " + calls);
      assert.equal(checkout, 1);
      assert.equal(waits.length - before, 1);
      const bytes = response.rawPayload.length;
      assert.ok(bytes <= 65536);
      assert.doesNotMatch(
        response.body,
        /phoneId|sourceAccount|recordId|evidenceRef|EV-A|legacy-a/,
      );
      return { value: response.json(), ms, bytes, sql: calls };
    }
    const cold = await read({});
    assert.equal(cold.value.total, n);
    console.log("cold", n, Math.ceil(cold.ms), "ms", cold.sql, "SQL");
    for (const size of [1, 50]) {
      await read({ size });
      const [text, values] = plan;
      const explain = await query(
        "EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + text,
        values,
      );
      const root = explain[0]["QUERY PLAN"][0].Plan;
      const scans = [];
      function visit(p) {
        if (
          ["contacts", "enquiries", "phone_numbers"].includes(
            p["Relation Name"],
          )
        )
          scans.push(
            p["Relation Name"] + "=" + p["Actual Rows"] * p["Actual Loops"],
          );
        for (const c of p.Plans ?? []) visit(c);
      }
      visit(root);
      console.log({
        n,
        size,
        scans,
        hits: root["Shared Hit Blocks"],
        reads: root["Shared Read Blocks"],
        temp: root["Temp Written Blocks"],
      });
    }
    const pages = [];
    for (const auth of [manager, rep]) {
      const expected = state.contacts
        .filter((p) => auth === manager || p.assignedTo === "rep")
        .sort(
          (a, b) =>
            (b.enquiry?.createdAt ?? "").localeCompare(
              a.enquiry?.createdAt ?? "",
            ) || a.id.localeCompare(b.id),
        );
      for (const size of [25, 50, 1]) {
        let cursor;
        const seen = [];
        do {
          const q = { size, cursor };
          const { value } = await read(q, auth);
          if (auth === manager && size === 25) pages.push(q);
          assert.equal(value.total, expected.length);
          assert.equal(
            value.groups.reduce((s, g) => s + g.total, 0),
            value.total,
          );
          seen.push(...value.rows.map((p) => p.id));
          cursor = value.next;
        } while (cursor);
        assert.deepEqual(
          seen,
          expected.map((p) => p.id),
        );
      }
    }
    const { value } = await read({ batchId: batch.id });
    for (const auth of [manager, rep]) {
      const visible = state.contacts.filter(
        (p) => auth === manager || p.assignedTo === "rep",
      );
      for (const [stage, status] of [
        ["callback", "open"],
        ["cancelled", "cancelled"],
        ["review", "help"],
      ]) {
        const result = await read({ search: "sAmPlE 00", stage }, auth);
        assert.equal(
          result.value.total,
          visible.filter(
            (p) => p.name.startsWith("Sample 00") && p.status === status,
          ).length,
        );
        assert.ok(result.value.rows.every((p) => p.stage === stage));
      }
      assert.equal(
        (await read({ search: "819" }, auth)).value.total,
        visible.length,
      );
    }
    assert.deepEqual(
      value.rows.map((p) => p.id),
      ["e0000"],
    );
    const events = [];
    for (let page = 0; page < 3; page++) {
      const { value } = await read("/enquiries/e0000?page=" + page);
      events.push(...value.timeline.events);
      assert.equal(value.timeline.more, page !== 2);
    }
    assert.equal(events.length, 107);
    assert.equal(new Set(events.map((e) => e.label)).size, 107);
    const cases = {
      context: "/context",
      first: pages[0],
      middle: pages[Math.floor(pages.length / 2)],
      last: pages.at(-1),
      maximum: { size: 50 },
      batch: { batchId: batch.id },
      empty: { search: "no match" },
      timeline: "/enquiries/e0000",
      older: "/enquiries/e0000?page=1",
    };
    for (const [label, input] of Object.entries(cases)) {
      const times = [];
      let latest;
      for (let i = 0; i < 35; i++) {
        latest = await read(input);
        if (i >= 5) times.push(latest.ms);
      }
      times.sort((a, b) => a - b);
      console.log(
        label,
        n,
        "p95/max ms",
        Math.ceil(times[28]),
        Math.ceil(times[29]),
        "bytes",
        latest.bytes,
        "SQL",
        latest.sql,
      );
    }
    for (const pool of pools) {
      assert.equal(pool.waitingCount, 0);
      assert.equal(pool.totalCount, pool.idleCount);
    }
    waits.sort((a, b) => a - b);
    console.log(
      "PASS pipeline",
      n,
      "checkouts",
      waits.length,
      "wait p95/max ms",
      waits[Math.ceil(waits.length * 0.95) - 1].toFixed(2),
      waits.at(-1).toFixed(2),
      "pool drained",
    );
  } finally {
    pg.Client.prototype.query = raw;
    pg.Pool.prototype.connect = connect;
    await app.close();
  }
}
