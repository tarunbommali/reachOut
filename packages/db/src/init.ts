import { settings } from "@reachout/config";
import { initializePostgres } from "./setup.js";
import { pgConnectionOptions } from "./pool.js";
import pg from "pg";

const { DATABASE_URL } = settings();
if (!DATABASE_URL)
  throw new Error(
    "Set DATABASE_URL for the intended database before running db:init.",
  );
const client = new pg.Client({
  ...pgConnectionOptions(DATABASE_URL),
  connectionTimeoutMillis: 5000,
});
await client.connect();
try {
  await initializePostgres(client);
  console.log("ReachOut schema.sql is current.");
} finally {
  await client.end();
}
