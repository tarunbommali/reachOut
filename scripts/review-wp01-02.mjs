import { execFileSync } from "node:child_process";
import { initializePostgres } from "@reachout/db";
import pg from "pg";

// Never inherit the developer's DATABASE_URL or invoke the app's db:init.
const compose = ["compose", "-p", "reachout-wp-review"];
execFileSync("docker", [...compose, "up", "-d", "--wait", "test-db"], {
  stdio: "inherit",
});
const port = execFileSync("docker", [...compose, "port", "test-db", "5432"], {
  encoding: "utf8",
}).trim();
if (port !== "127.0.0.1:5441") throw Error("Unexpected review database port");

const base = "postgresql://reachout:local-only@127.0.0.1:5441/";
const test = base + "reachout_test";
const review = base + "reachout_review";
async function connect(connectionString, work) {
  const client = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 5000,
  });
  await client.connect();
  try {
    await work(client);
  } finally {
    await client.end();
  }
}
await connect(test, async (db) => {
  const result = await db.query(
    "SELECT 1 FROM pg_database WHERE datname='reachout_review'",
  );
  if (!result.rowCount) await db.query("CREATE DATABASE reachout_review");
});
await connect(review, async (db) => {
  await db.query("CREATE EXTENSION IF NOT EXISTS vector");
  await initializePostgres(db);
  await initializePostgres(db);
  console.log("Review schema installed and rechecked on Docker port 5441.");
});

const env = {
  ...process.env,
  APP_ENV: "local",
  DATABASE_URL: review,
  TEST_DATABASE_URL: test,
  REACHOUT_DISPOSABLE_DB: "true",
};
function run(...args) {
  execFileSync(process.execPath, args, { env, stdio: "inherit" });
}
run("tests/integration/db/business.postgres.mjs");
run(
  process.env.npm_execpath,
  "run",
  "test:e2e",
  "--",
  "tests/e2e/project-status.spec.ts",
  "tests/e2e/assigned-work.spec.ts",
  "--workers=1",
);
