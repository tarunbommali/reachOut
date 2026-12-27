import assert from "node:assert/strict";
import { sql } from "kysely";
import { processPool, budget } from "../../packages/db/dist/pool.js";

export async function capacity(cfg, store, prewarm = false) {
  const target = (await store.read("sahaja")).contacts.find(
    (p) => p.id === "asha",
  );
  assert.ok(target);
  assert.equal(target.stopped, false);
  for (const roles of [
    ["api"],
    ["worker"],
    ["api", "worker"],
    ["api", "worker", "api", "worker"],
  ]) {
    const pools = roles.map((role) => processPool(cfg, role));
    const pending = [];
    const hold = Promise.withResolvers();
    const sessions = new Set();
    const initial = new Map();
    try {
      for (const pool of pools) {
        if (prewarm) await pool.warm(pool.stats().max);
        initial.set(pool, pool.stats());
      }
      for (const pool of pools) {
        const { max, reserve, role } = pool.stats();
        async function lease(priority) {
          const started = Promise.withResolvers();
          pending.push(
            pool
              .use(priority, async (db) => {
                const {
                  rows: [{ pid }],
                } = await sql`select pg_backend_pid() as pid`.execute(db);
                sessions.add(pid);
                started.resolve();
                await hold.promise;
              })
              .catch((e) => {
                started.reject(e);
                throw e;
              }),
          );
          await started.promise;
        }
        for (let i = 0; i < max - reserve; i++) await lease(false);
        assert.equal(pool.stats().ordinary, role === "api" ? 5 : 3);
        const abort = new AbortController();
        const cancelled = pool.use(
          false,
          async () => assert.fail("cancelled admission"),
          abort.signal,
        );
        abort.abort();
        await assert.rejects(cancelled, /admission/);
        await assert.rejects(
          pool.use(
            false,
            async () => assert.fail("late ordinary checkout"),
            undefined,
            25,
          ),
          /admission/,
        );
        for (let i = 0; i < reserve; i++) await lease(true);
        assert.equal(pool.stats().inUse, max);
      }
      const sum = pools.reduce((n, p) => n + p.stats().max, 0);
      assert.equal(sessions.size, sum);
      if (roles.length >= 2) {
        const needed = sum + 4;
        assert.equal(
          budget(
            { ...cfg, DB_APP_CONNECTION_BUDGET: needed },
            roles.length / 2,
            roles.length / 2,
          ),
          needed,
        );
        assert.throws(() =>
          budget(
            { ...cfg, DB_APP_CONNECTION_BUDGET: needed - 1 },
            roles.length / 2,
            roles.length / 2,
          ),
        );
      }
      await Promise.all(
        pools.map(async (p) => {
          try {
            await p.use(true, async () =>
              assert.fail("late protected checkout"),
            );
          } catch (error) {
            assert.match(error.message, /admission/);
          }
        }),
      );
      if (roles.length === 4) {
        // All clients remain held. Let every timer fire before synchronous
        // evidence persistence so one process cannot delay another's timer.
        store.recovery.emergency(
          "sahaja",
          target.phoneId,
          target.number,
          "reserve-exhausted",
        );
        assert.equal(store.recovery.ledger.read().queue.length, 1);
        assert.equal(store.recovery.ledger.read().ready, false);
      }
      hold.resolve();
      await Promise.all(pending);
      for (const pool of pools) {
        await assert.rejects(
          pool.use(false, async () => {
            throw Error("injected");
          }),
          /injected/,
        );
        const stats = pool.stats();
        console.log("timings", JSON.stringify(stats));
        assert.equal(stats.inUse + stats.waiting + stats.ordinary, 0);
        assert.equal(stats.queuedTimeouts, 2);
        const startup = initial.get(pool);
        assert.equal(
          stats.checkoutTimeouts + stats.connectionErrors,
          startup.checkoutTimeouts + startup.connectionErrors,
        );
        assert.equal(stats.timeouts - startup.timeouts, 2);
        if (prewarm) assert.equal(stats.connected, startup.connected);
        assert.equal(stats.cancelled, 1);
        assert.equal(stats.clients, stats.idle);
        assert.equal(stats.peak, stats.max);
        console.log(
          "pool",
          roles.length,
          stats.role,
          "ordinary/peak",
          stats.ordinaryPeak,
          stats.peak,
          "ms p95/max",
          stats.p95,
          stats.maximum,
          "timeout/cancel/outstanding",
          stats.timeouts,
          stats.cancelled,
          stats.inUse,
        );
      }
    } catch (error) {
      console.error(
        "admission diagnostics",
        JSON.stringify(pools.map((p) => p.stats())),
      );
      throw error;
    } finally {
      hold.resolve();
      await Promise.allSettled(pending);
      await Promise.all(pools.map((p) => p.close()));
      for (const pool of pools) {
        const { inUse, waiting, ordinary, clients } = pool.stats();
        assert.equal(inUse + waiting + ordinary + clients, 0);
      }
    }
  }
  await store.recovery.drain();
  assert.equal(
    (await store.read("sahaja")).contacts.find((p) => p.id === "asha").stopped,
    true,
  );
}
