import { buildServer } from "../apps/api/dist/server.js";
import { memoryStore } from "../packages/db/dist/index.js";
import { seeds } from "../packages/fixtures/dist/index.js";
const app = await buildServer(memoryStore(seeds));
await app.listen({ host: "127.0.0.1", port: 3100 });
