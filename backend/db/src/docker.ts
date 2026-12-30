import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { settings } from "@reachout/config";
import pg from "pg";

const databaseUrl =
  "postgresql://reachout:local-only@127.0.0.1:5440/reachout_local";

export async function dockerSettings() {
  let reason = "Docker or the reachout-db database is unavailable";
  try {
    const port = execFileSync(
      "docker",
      ["compose", "-p", "reachout-db", "port", "db", "5432"],
      {
        cwd: fileURLToPath(new URL("../../../", import.meta.url)),
        encoding: "utf8",
        timeout: 10000,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      },
    ).trim();
    if (port !== "127.0.0.1:5440") throw new Error();

    reason = "PostgreSQL did not accept the local connection";
    const client = new pg.Client({
      connectionString: databaseUrl,
      connectionTimeoutMillis: 5000,
      query_timeout: 5000,
    });
    try {
      await client.connect();
      reason = "pgvector is missing or its vector query failed";
      const result = await client.query(`
        SELECT extversion, '[1,2]'::vector <-> '[1,2]'::vector AS distance
        FROM pg_extension WHERE extname = 'vector'
      `);
      if (result.rows[0]?.distance !== 0) throw new Error();
      console.log(
        "Docker PostgreSQL connected. pgvector",
        result.rows[0].extversion,
        "ready.",
      );
    } finally {
      await client.end();
    }
  } catch {
    console.error(
      `Database is not connected. ${reason}. Start Docker and run npm run db:up.`,
    );
    process.exit(1);
  }

  process.env.DATABASE_URL = databaseUrl;
  return settings();
}
