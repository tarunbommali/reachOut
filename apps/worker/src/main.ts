import { setTimeout as sleep } from "node:timers/promises";
import { settings } from "@reachout/config";
import { openWorker } from "@reachout/db";
import { dispatchGate } from "@reachout/providers";

const cfg = settings();
const worker = openWorker(cfg);
let stopping = false;
process.once("SIGTERM", () => {
  stopping = true;
});
process.once("SIGINT", () => {
  stopping = true;
});
console.log(
  "Simulation worker",
  dispatchGate,
  cfg.DATABASE_URL ? "PostgreSQL outbox" : "idle · no database configured",
);
try {
  do {
    const count = await worker.tick();
    if (count) console.log("Simulation receipts processed:", count);
    if (process.argv.includes("--once") || stopping) break;
    await sleep(2000);
  } while (!stopping);
} finally {
  await worker.close();
}
