import { spawnSync } from "node:child_process";
import { createServer } from "node:net";

const web = "http://127.0.0.1:5173";

function portBusy(port) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", (error) => {
      if (error.code === "EADDRINUSE") resolve(true);
      else reject(error);
    });
    server.listen(port, "127.0.0.1", () => server.close(() => resolve(false)));
  });
}

async function reachOutRunning() {
  try {
    const options = { signal: AbortSignal.timeout(2500), redirect: "error" };
    const [page, health] = await Promise.all([
      fetch(web, options),
      fetch(web + "/health", options),
    ]);
    if (!page.ok || !health.ok) return false;
    const status = await health.json();
    return (
      status.mode === "local" &&
      status.live === false &&
      (await page.text()).includes("<title>reachOut")
    );
  } catch {
    return false;
  }
}

const busy = [];
for (const port of [5173, 3100]) {
  if (await portBusy(port)) busy.push(port);
}
if (busy.length) {
  if (busy.length === 2 && (await reachOutRunning())) {
    console.log(`reachOut is already running. Open ${web}/`);
    console.log(
      "Reusing the existing servers and their current database settings.",
    );
    process.exit(0);
  }
  console.error(`Cannot start reachOut. Port(s) ${busy.join(", ")} in use.`);
  console.error(
    "If the app is starting, wait and retry. Otherwise stop the conflicting server in its terminal with Ctrl+C and rerun npm.cmd run dev:local.",
  );
  process.exit(1);
}

const docker = spawnSync(
  "docker",
  ["compose", "-p", "reachout-dev16", "up", "-d", "--wait", "db"],
  { stdio: "inherit" },
);
if (docker.status !== 0) {
  console.error(
    "Check that Docker Desktop is running and port 5440 is available for reachout-dev16.",
  );
  process.exit(1);
}

// Keep both schema setup and the API on the same Compose database.
process.env.DATABASE_URL =
  "postgresql://reachout:local-only@127.0.0.1:5440/reachout_local";

for (const script of ["db:init", "dev"]) {
  const result = spawnSync(
    process.execPath,
    [process.env.npm_execpath, "run", script],
    {
      stdio: "inherit",
    },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
