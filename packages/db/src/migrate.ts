import { settings } from "@reachout/config";
import { migrations, migrationSql } from "./migrations.js";
import pg from "pg";

const { DATABASE_URL } = settings();
if (!DATABASE_URL)
  throw new Error(
    "Set DATABASE_URL in the root .env for reachout_local before migrating.",
  );
const client = new pg.Client({
  connectionString: DATABASE_URL,
  connectionTimeoutMillis: 3000,
});
await client.connect();
try {
  await client.query("begin");
  await client.query("select pg_advisory_xact_lock(812371)");
  await client.query(
    "create table if not exists reachout_migrations (name text primary key, applied_at timestamptz default now())",
  );
  for (const name of migrations) {
    const existing = await client.query(
      "select name from reachout_migrations where name=$1",
      [name],
    );
    if (existing.rowCount) continue;
    await client.query(await migrationSql(name));
    await client.query("insert into reachout_migrations(name) values ($1)", [
      name,
    ]);
  }
  await client.query("commit");
  console.log("Local simulation schema ready.");
} catch (error) {
  await client.query("rollback");
  throw error;
} finally {
  await client.end();
}
