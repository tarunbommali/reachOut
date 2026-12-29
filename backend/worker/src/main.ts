import { setTimeout as sleep } from "node:timers/promises";
import { settings } from "@reachout/config";
import { openWorker } from "@reachout/db";

const worker = openWorker(settings());
const once = process.argv.includes("--once");
const shutdown = new AbortController();
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => shutdown.abort());

let cleanupAt = 0;
let previous: string | undefined;
try {
  do {
    if (worker.recoveryEnabled) {
      try {
        const status = await worker.recover();
        if (status !== previous) console.log("Stop recovery:", status);
        previous = status;
        if (once && status === "review") process.exitCode = 1;
      } catch {
        previous = undefined;
        console.error(
          "Stop recovery failed. Check the shared evidence directory and database.",
        );
        if (once) process.exitCode = 1;
      }
    }
    if (Date.now() >= cleanupAt) {
      try {
        const count = await worker.tick();
        if (count) console.log("Expired import reviews removed:", count);
      } catch (error) {
        if (once) throw error;
        console.error("Import cleanup failed. Retrying in one minute.");
      }
      cleanupAt = Date.now() + 60000;
    }
    if (once || shutdown.signal.aborted) break;
    await sleep(worker.recoveryEnabled ? 15000 : 60000, undefined, {
      signal: shutdown.signal,
    }).catch((error) => {
      if (!shutdown.signal.aborted) throw error;
    });
  } while (!shutdown.signal.aborted);
} finally {
  await worker.close();
}
