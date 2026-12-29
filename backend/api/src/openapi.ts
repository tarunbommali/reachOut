import { buildServer } from "./server.js";
import { openApplicationStore } from "@reachout/db";
import { settings } from "@reachout/config";
const app = await buildServer(await openApplicationStore(settings()));
await app.ready();
console.log(JSON.stringify(app.swagger(), null, 2));
await app.close();
