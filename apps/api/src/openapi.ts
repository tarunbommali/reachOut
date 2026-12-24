import { buildServer } from "./server.js";
import { memoryStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";
const app = await buildServer(memoryStore(seeds));
await app.ready();
console.log(JSON.stringify(app.swagger(), null, 2));
await app.close();
