import { Kysely, PostgresDialect } from "kysely";
import pg from "pg";
import { setTimeout as delay } from "node:timers/promises";
import type { parseSettings } from "@reachout/config";
import type { Schema } from "./schema.js";

export type Settings = ReturnType<typeof parseSettings>;
export type Role = "api" | "worker";
export function budget(cfg: Settings, apis: number, workers: number) {
  if (
    ![
      apis,
      workers,
      cfg.DB_API_POOL_MAX,
      cfg.DB_WORKER_POOL_MAX,
      cfg.DB_OPERATIONS_HEADROOM,
    ].every((n) => Number.isSafeInteger(n) && n > 0)
  )
    throw new Error("Positive process counts and caps required");
  const required =
    apis * cfg.DB_API_POOL_MAX +
    workers * cfg.DB_WORKER_POOL_MAX +
    cfg.DB_OPERATIONS_HEADROOM;
  if (!cfg.DB_APP_CONNECTION_BUDGET || required > cfg.DB_APP_CONNECTION_BUDGET)
    throw new Error("Missing or inadequate connection budget");
  return required;
}
export function pgConnectionOptions(databaseUrl?: string): {
  connectionString?: string;
  ssl?: { rejectUnauthorized: false };
} {
  if (!databaseUrl) return {};
  const url = new URL(databaseUrl);
  const isLocal = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if (isLocal) {
    return { connectionString: databaseUrl };
  }
  url.searchParams.delete("sslmode");
  return {
    connectionString: url.toString(),
    ssl: { rejectUnauthorized: false },
  };
}

export function processPool(cfg: Settings, role: Role, application = false) {
  const api = role === "api";
  const max = api ? cfg.DB_API_POOL_MAX : cfg.DB_WORKER_POOL_MAX;
  const reserve = api
    ? cfg.DB_API_VOICE_RESERVE
    : cfg.DB_WORKER_RECOVERY_RESERVE;
  const timeout = Math.min(cfg.DB_POOL_ACQUIRE_TIMEOUT_MS, 5000);
  if (
    ![max, reserve, timeout].every((n) => Number.isSafeInteger(n) && n > 0) ||
    reserve >= max ||
    max > (api ? 8 : 4)
  )
    throw new Error("Invalid pool configuration");
  const pool = new pg.Pool({
    ...pgConnectionOptions(cfg.DATABASE_URL),
    max,
    application_name: "reachout-local-" + role,
    // A cold TCP connection can outlive a request. Admission still expires
    // independently at the configured deadline, before user code runs.
    connectionTimeoutMillis: application ? 5000 : timeout,
    idleTimeoutMillis: application ? 0 : 30_000,
    statement_timeout: 3000,
  });
  pool.on("error", () => console.error("Idle database connection failed"));
  const db = new Kysely<Schema>({ dialect: new PostgresDialect({ pool }) });
  const queue = new Set<() => void>();
  let ordinary = 0,
    inUse = 0,
    peak = 0,
    ordinaryPeak = 0,
    timeouts = 0,
    cancelled = 0;
  const waits: number[] = [];
  // Metrics contain only durations and counts. The pg connect event fires
  // after a new backend is ready, before its first acquire event.
  let connected = 0,
    queuedTimeouts = 0,
    checkoutTimeouts = 0,
    connectionErrors = 0,
    lateClients = 0,
    coldFailures = 0;
  const cold: number[] = [],
    reused: number[] = [],
    queueWaits: number[] = [];
  pool.on("connect", () => {
    connected++;
  });
  const track = (series: number[], ms: number) => {
    if (series.length === 2048) series.shift();
    series.push(ms);
  };
  const timing = (series: number[]) => {
    const sorted = [...series].sort((a, b) => a - b);
    return {
      n: series.length,
      p95: Math.ceil(sorted[Math.ceil(sorted.length * 0.95) - 1] ?? 0),
      max: Math.ceil(sorted.at(-1) ?? 0),
    };
  };
  async function use<T>(
    priority: boolean,
    work: (connection: Kysely<Schema>) => Promise<T>,
    signal?: AbortSignal,
    limit = timeout,
  ): Promise<T> {
    const start = performance.now();
    const ms = Number.isFinite(limit) ? Math.min(timeout, limit) : 0;
    let admittedAt: number | undefined;
    let opening = false;
    let expired = false,
      acquired = false,
      release!: () => void;
    const failure = new Promise<never>((_, reject) => {
      release = () => {
        if (expired || acquired) return;
        expired = true;
        if (signal?.aborted) cancelled++;
        else {
          timeouts++;
          if (admittedAt === undefined) queuedTimeouts++;
          else {
            checkoutTimeouts++;
            if (opening) coldFailures++;
          }
        }
        const phase =
          admittedAt === undefined
            ? "queued"
            : opening
              ? "cold connection"
              : "checkout";
        reject(
          new Error(
            "Database admission unavailable (" + role + ", " + phase + ")",
          ),
        );
      };
    });
    const timer = setTimeout(release, Math.max(0, ms));
    signal?.addEventListener("abort", release, { once: true });
    const clear = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", release);
    };
    let enter!: () => void;
    const admitted = new Promise<void>((resolve) => {
      enter = () => {
        if (expired || acquired) return;
        if (signal?.aborted || performance.now() - start >= ms) {
          release();
          return;
        }
        if (inUse >= max || (!priority && ordinary >= max - reserve)) return;
        queue.delete(enter);
        admittedAt = performance.now();
        track(queueWaits, admittedAt - start);
        inUse++;
        if (!priority) ordinary++;
        peak = Math.max(peak, inUse);
        ordinaryPeak = Math.max(ordinaryPeak, ordinary);
        resolve();
      };
      queue.add(enter);
      enter();
    });
    const run = admitted.then(async () => {
      try {
        if (expired || performance.now() - start >= ms) {
          release();
          throw new Error("Expired checkout");
        }
        const checkout = performance.now();
        opening = pool.idleCount === 0 && pool.totalCount < max;
        return await db.connection().execute(async (connection) => {
          track(opening ? cold : reused, performance.now() - checkout);
          if (performance.now() - start >= ms) release();
          if (expired) {
            lateClients++;
            throw new Error("Expired checkout");
          }
          waits.push(performance.now() - start);
          acquired = true;
          clear();
          return work(connection);
        });
      } catch (error) {
        if (!acquired && !expired) {
          connectionErrors++;
          timeouts++;
          if (opening) coldFailures++;
        }
        throw error;
      } finally {
        inUse--;
        if (!priority) ordinary--;
        for (const ready of queue) ready();
      }
    });
    try {
      return await Promise.race([run, failure]);
    } finally {
      clear();
      queue.delete(enter);
      if (!acquired) waits.push(performance.now() - start);
      if (waits.length > 2048) waits.splice(0, waits.length - 2048);
    }
  }
  return {
    // Retry only an expired admission. A transaction or callback must never be replayed here.
    async use<T>(
      priority: boolean,
      work: (db: Kysely<Schema>) => Promise<T>,
      signal?: AbortSignal,
      limit?: number,
    ) {
      for (let attempt = 0; ; attempt++) {
        let started = false;
        try {
          return await use(
            priority,
            (db) => {
              started = true;
              return work(db);
            },
            signal,
            limit,
          );
        } catch (error) {
          if (
            !application ||
            started ||
            signal?.aborted ||
            limit !== undefined ||
            attempt >= 3 ||
            !(
              error instanceof Error &&
              error.message.startsWith("Database admission unavailable")
            )
          )
            throw error;
          await delay(
            25 * 2 ** attempt + Math.floor(Math.random() * 25),
            undefined,
            { signal },
          );
        }
      }
    },
    // Cold startup has no command, receipt or user transaction to replay.
    // A timed-out checkout is discarded and cannot run the callback later.
    async warm(count = 1) {
      if (!Number.isSafeInteger(count) || count < 1 || count > max || inUse)
        throw Error("Invalid startup capacity");
      if (application) {
        // Warm every slot before listen. Hold leases until the last connection
        // settles, then release even when startup has to fail.
        const clients = await Promise.allSettled(
          Array.from({ length: count }, () => pool.connect()),
        );
        for (const result of clients)
          if (result.status === "fulfilled") result.value.release();
        const failed = clients.find((result) => result.status === "rejected");
        if (failed) throw failed.reason;
        return;
      }
      const leases: Promise<void>[] = [];
      let done!: () => void;
      const hold = new Promise<void>((resolve) => {
        done = resolve;
      });
      try {
        for (let i = 0; i < count; i++) {
          for (let attempt = 1; ; attempt++) {
            try {
              await new Promise<void>((ready, failed) => {
                leases.push(
                  use(i >= max - reserve, async () => {
                    ready();
                    await hold;
                  }).catch(failed),
                );
              });
              break;
            } catch (error) {
              if (attempt === 3) throw error;
              await delay(50 * attempt);
            }
          }
        }
      } finally {
        done();
        await Promise.all(leases);
      }
    },
    close: () => db.destroy(),
    stats() {
      const sorted = [...waits].sort((a, b) => a - b);
      return {
        role,
        max,
        reserve,
        inUse,
        ordinary,
        peak,
        ordinaryPeak,
        timeouts,
        queuedTimeouts,
        checkoutTimeouts,
        connectionErrors,
        lateClients,
        connected,
        coldFailures,
        cold: timing(cold),
        reused: timing(reused),
        admitted: timing(queueWaits),
        cancelled,
        waiting: queue.size + pool.waitingCount,
        clients: pool.totalCount,
        idle: pool.idleCount,
        p95: Math.ceil(sorted[Math.ceil(sorted.length * 0.95) - 1] ?? 0),
        maximum: Math.ceil(sorted.at(-1) ?? 0),
      };
    },
  };
}
