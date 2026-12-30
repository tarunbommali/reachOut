export { dockerSettings } from "./docker.js";
import { operations } from "./operations.js";
import { isAbsolute } from "node:path";
export type { OperationsStore } from "./operations.js";
import { postgresEmployees } from "./employees.js";
import { postgresWork } from "./assigned-work.js";
import { sql } from "kysely";
import { postgresAuth } from "./repositories/auth.js";
export { postgresAuth, type AuthRepo } from "./repositories/auth.js";
import { readSchema, schemaChanged } from "./setup.js";
export {
  applySchema,
  initializePostgres,
  readSchema,
  upgradeTeamStorage,
} from "./setup.js";
import { processPool, type Settings } from "./pool.js";
export { LockOrder, retryLocal } from "./locks.js";
export { budget } from "./pool.js";

async function checkSchema(pool: ReturnType<typeof processPool>) {
  const { checksum } = await readSchema();
  return pool.use(false, async (db) => {
    const instance = await sql<{ present: boolean }>`
      SELECT to_regclass('operations_instance') IS NOT NULL AS present
    `.execute(db);
    if (!instance.rows[0]?.present)
      throw new Error("Initialize backend/db/schema.sql with npm run db:init.");
    const result = await sql<{ instance_id: string; schema_checksum?: string }>`
      SELECT * FROM operations_instance
    `.execute(db);
    const row = result.rows[0];
    if (!row || row.schema_checksum !== checksum)
      throw new Error(schemaChanged);
    return row.instance_id;
  });
}

// All API repositories share one PostgreSQL pool.
export async function openApplicationStore(
  cfg: Settings,
  clock?: () => number,
) {
  if (!cfg.DATABASE_URL)
    throw new Error(
      "Set DATABASE_URL and run npm run db:init before starting ReachOut.",
    );
  const pool = processPool(cfg, "api", true);
  try {
    await pool.warm(cfg.DB_API_POOL_MAX);
    const instance = await checkSchema(pool);
    const workbench = operations(pool, cfg, instance, clock);
    return {
      auth: postgresAuth(pool),
      work: postgresWork(pool),
      employees: postgresEmployees(pool),
      operations: workbench,
      close: async () => {
        await workbench.close();
        await pool.close();
      },
    };
  } catch (error) {
    await pool.close();
    throw error;
  }
}

export function openWorker(cfg: Settings, clock = Date.now) {
  if (!cfg.DATABASE_URL) throw new Error("DATABASE_URL is required.");
  const pool = processPool(cfg, "worker");
  let instance: string | undefined;
  let store: ReturnType<typeof operations> | undefined;
  let leader: string | undefined;
  const recoveryEnabled = cfg.APP_ENV === "local" && !!cfg.STOP_EVIDENCE_DIR;
  return {
    recoveryEnabled,
    async recover() {
      if (!recoveryEnabled) return "disabled";
      if (!isAbsolute(cfg.STOP_EVIDENCE_DIR!))
        throw new Error(
          "Use an absolute STOP_EVIDENCE_DIR shared with the API.",
        );
      instance ??= await checkSchema(pool);
      store ??= operations(pool, cfg, instance, clock, true);
      const { recovery } = store;
      const { ledger } = recovery;
      const control = ledger.read();
      if (!control.high && !control.queue.length) return "idle";
      if (!control.leader || control.until <= clock()) leader = ledger.lead();
      if (!leader || leader !== ledger.read().leader) return "standby";
      if (control.queue.length) await recovery.drain(true);
      if (await recovery.sample(leader)) return "verified";
      return ledger.read().samples ? "checking" : "review";
    },
    async tick() {
      instance ??= await checkSchema(pool);
      return pool.use(false, async (db) => {
        const result = await sql`
          WITH expired AS MATERIALIZED (
            SELECT business_id,actor_id,id FROM import_reviews
            WHERE expires_at <= now() ORDER BY expires_at,business_id,actor_id,id
            LIMIT 100 FOR UPDATE SKIP LOCKED
          )
          DELETE FROM import_reviews r USING expired e
          WHERE (r.business_id,r.actor_id,r.id)=(e.business_id,e.actor_id,e.id)
          RETURNING r.id
        `.execute(db);
        return result.rows.length;
      });
    },
    async close() {
      try {
        await store?.close();
      } finally {
        await pool.close();
      }
    },
  };
}
