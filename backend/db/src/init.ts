import { dockerSettings } from "./docker.js";
import { initializePostgres, upgradeTeamStorage } from "./setup.js";
import { pgConnectionOptions } from "./pool.js";
import pg from "pg";

const { DATABASE_URL } = await dockerSettings();
const client = new pg.Client({
  ...pgConnectionOptions(DATABASE_URL),
  connectionTimeoutMillis: 5000,
});
await client.connect();
try {
  if (process.argv[2] === "--upgrade-wp03") await upgradeTeamStorage(client);
  else await initializePostgres(client);
  console.log("ReachOut schema.sql is current.");
} finally {
  await client.end();
}
