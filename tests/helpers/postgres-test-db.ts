import { randomUUID } from "node:crypto";
import pg from "pg";
import { Kysely, PostgresDialect } from "kysely";
import { applySchema, postgresAuth, type AuthRepo } from "@reachout/db";
import type { Schema } from "../../backend/db/src/schema.js";
import type { processPool } from "../../backend/db/src/pool.js";
type Pool = ReturnType<typeof processPool>;

export const DEFAULT_TEST_DB_URL =
  "postgresql://reachout:local-only@127.0.0.1:5441/reachout_test";

export async function createPostgresTestAuth(): Promise<{
  pool: Pool;
  pg: pg.Pool;
  auth: AuthRepo;
  db: Kysely<Schema>;
  connect: () => Pool;
  close: () => Promise<void>;
}> {
  const connectionString = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DB_URL;
  const schema = `test_${randomUUID().replaceAll("-", "").slice(0, 12)}`;

  const setupPool = new pg.Pool({
    connectionString,
    max: 2,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 5000,
  });

  try {
    // Parallel test workers share the extension, but never the application tables.
    await setupPool.query(`
      BEGIN;
      SELECT pg_advisory_xact_lock(812372);
      CREATE EXTENSION IF NOT EXISTS vector SCHEMA public;
      CREATE SCHEMA "${schema}";
      COMMIT;
    `);
  } finally {
    await setupPool.end();
  }

  const options = {
    connectionString,
    max: 4,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10_000,
    options: `-c search_path=${schema},public`,
  };
  const rawPool = new pg.Pool(options);

  const client = await rawPool.connect();
  try {
    await client.query("BEGIN");
    await applySchema({
      exec: (sql) => client.query(sql),
      query: (sql, params) => client.query(sql, params),
    });
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  const db = new Kysely<Schema>({
    dialect: new PostgresDialect({ pool: rawPool }),
  });

  const pool = {
    use: async <T>(
      _priority: boolean,
      fn: (conn: Kysely<Schema>) => Promise<T>,
    ) => fn(db),
    warm: async () => {},
    close: async () => {
      await db.destroy();
      const cleanupPool = new pg.Pool({
        connectionString,
        max: 1,
        connectionTimeoutMillis: 5000,
      });
      try {
        await cleanupPool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      } finally {
        await cleanupPool.end();
      }
    },
  } as unknown as Pool;

  function connect() {
    const client = new Kysely<Schema>({
      dialect: new PostgresDialect({ pool: new pg.Pool(options) }),
    });
    return {
      use: <T>(
        _priority: boolean,
        run: (connection: Kysely<Schema>) => Promise<T>,
      ) => run(client),
      close: () => client.destroy(),
    } as unknown as Pool;
  }
  return {
    connect,
    pool,
    pg: rawPool,
    auth: postgresAuth(pool),
    db,
    close: () => pool.close(),
  };
}
