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
  return schemaTransaction(client, false);
}

const baseline =
  "b0fb7c4c482e1cf06b64c17ba36596ea9176241d9100890fe6730ad8d8fb0723";

export async function upgradeTeamStorage(client: Pick<pg.Client, "query">) {
  return schemaTransaction(client, true);
}

async function schemaTransaction(
  client: Pick<pg.Client, "query">,
  upgrade: boolean,
) {
  await client.query("BEGIN");
  try {
    await client.query("SET LOCAL lock_timeout = '5s'");
    await client.query("SET LOCAL statement_timeout = '30s'");
    await client.query("SELECT pg_advisory_xact_lock(812371)");
    if (upgrade) {
      const { sql, checksum } = await readSchema();
      const start = sql.indexOf("-- WP03.2: retained upgrade starts here");
      if (
        // Do not silently include future schema changes in this upgrade.
        checksum !==
          "4513e016c6ce4c633b0aa63dba628a6e883e3a11d47293e83a2464d368d43d49" ||
        start < 0 ||
        createHash("sha256").update(sql.slice(0, start)).digest("hex") !==
          baseline
      )
        throw new Error(schemaChanged);
      await client.query(
        "LOCK TABLE operations_instance, businesses, users, memberships, business_operations, business_receipts, task_assignment_events IN ACCESS EXCLUSIVE MODE",
      );
      const { rows } = await client.query(
        "SELECT schema_checksum FROM operations_instance",
      );
      if (
        rows.length !== 1 ||
        ![baseline, checksum].includes(rows[0].schema_checksum)
      )
        throw new Error(schemaChanged);
      if (rows[0].schema_checksum === baseline) {
        await client.query(sql.slice(start));
        await client.query(
          "UPDATE operations_instance SET schema_checksum=$1",
          [checksum],
        );
      }
    } else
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
