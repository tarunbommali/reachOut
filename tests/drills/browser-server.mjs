import { buildServer } from "../../backend/api/dist/server.js";
import { openApplicationStore } from "@reachout/db";
import { parseSettings } from "@reachout/config";
if (process.env.REACHOUT_DISPOSABLE_DB !== "true" || !process.env.DATABASE_URL)
  throw Error("Use an initialized, disposable PostgreSQL database for Playwright.");
const app = await buildServer(
  await openApplicationStore(parseSettings(process.env)),
);
await app.listen({ host: "127.0.0.1", port: 3100 });
