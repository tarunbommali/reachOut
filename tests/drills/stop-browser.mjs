import { preview } from "vite";
import { fileURLToPath } from "node:url";
import { buildServer } from "../../backend/api/dist/server.js";
import { openApplicationStore } from "@reachout/db";
import { parseSettings } from "@reachout/config";

const port = Number(process.env.REACHOUT_TEST_WEB_PORT);
if (
  process.env.NODE_ENV !== "test" ||
  !Number.isInteger(port) ||
  port < 1024 ||
  port > 65535
)
  throw Error("Private test origin required");
if (process.env.REACHOUT_DISPOSABLE_DB !== "true")
  throw Error("Use disposable PostgreSQL");
const app = await buildServer(
  await openApplicationStore(parseSettings(process.env)),
);
const host = "127.0.0.1";
const target = await app.listen({ host, port: 0 });
await preview({
  root: fileURLToPath(new URL("../../frontend/", import.meta.url)),
  configFile: false,
  preview: { port, strictPort: true, host, proxy: { "/v1": { target } } },
});
