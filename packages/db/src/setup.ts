import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import type pg from "pg";

export async function readSchema() {
  const sql = (
    await readFile(new URL("../schema.sql", import.meta.url), "utf8")
  ).replaceAll("\r\n", "\n");
  return { sql, checksum: createHash("sha256").update(sql).digest("hex") };
}

export const schemaChanged =
  "schema.sql differs from the installed schema. Recreate only a disposable database or plan a data-preserving upgrade.";

type SchemaSession = {
  exec(sql: string): Promise<unknown>;
  query(sql: string, params?: string[]): Promise<{ rows: unknown[] }>;
};

// Install only into an empty namespace. Never rewrite a populated database.
export async function applySchema(tx: SchemaSession) {
  const schema = await readSchema();
  const tables = (
    await tx.query(
      "SELECT tablename FROM pg_tables WHERE schemaname=current_schema()",
    )
  ).rows as { tablename: string }[];
  if (tables.length) {
    if (!tables.some((t) => t.tablename === "operations_instance"))
      throw new Error(schemaChanged);
    const result = await tx.query("SELECT * FROM operations_instance");
    const row = result.rows[0] as { schema_checksum?: string } | undefined;
    if (result.rows.length !== 1 || row?.schema_checksum !== schema.checksum)
      throw new Error(schemaChanged);
    return;
  }
  await tx.exec(schema.sql);
  await tx.query(
    "INSERT INTO operations_instance (schema_checksum) VALUES ($1)",
    [schema.checksum],
  );
}

export async function initializePostgres(client: Pick<pg.Client, "query">) {
  await client.query("BEGIN");
  try {
    await client.query("SET LOCAL lock_timeout = '5s'");
    await client.query("SET LOCAL statement_timeout = '30s'");
    await client.query("SELECT pg_advisory_xact_lock(812371)");
    await applySchema({
      exec: (sql) => client.query(sql),
      query: (sql, params) => client.query(sql, params),
    });
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}
