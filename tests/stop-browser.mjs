import { preview } from "vite";
import { fileURLToPath } from "node:url";
import { buildServer } from "../apps/api/dist/server.js";
import { memoryStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";

const port = Number(process.env.REACHOUT_TEST_WEB_PORT);
if (
  process.env.NODE_ENV !== "test" ||
  !Number.isInteger(port) ||
  port < 1024 ||
  port > 65535
)
  throw Error("Private test origin required");
const app = await buildServer(memoryStore(seeds));
const host = "127.0.0.1";
const target = await app.listen({ host, port: 0 });
await preview({
  root: fileURLToPath(new URL("../apps/web/", import.meta.url)),
  configFile: false,
  preview: { port, strictPort: true, host, proxy: { "/v1": { target } } },
});
