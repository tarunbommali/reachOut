import { defineConfig } from "@playwright/test";

// Run only against the current private build. No reuse of dev servers or
// personal browser profiles. Per-case Fastify instances use this origin too.
const port = Number(process.env.REACHOUT_TEST_WEB_PORT ?? "32725");
if (!Number.isInteger(port) || port < 1024 || port > 65535)
  throw Error("Invalid test port");
process.env.NODE_ENV = "test";
process.env.REACHOUT_TEST_WEB_PORT = String(port);
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "../e2e",
  retries: 0,
  workers: 1,
  timeout: 45_000,
  outputDir: "../../test-results/stops-browser",
  use: {
    channel: process.env.PW_CHANNEL || undefined,
    baseURL,
    trace: "off",
    launchOptions: {
      args: [
        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
        "--no-proxy-server",
      ],
    },
  },
  webServer: {
    command: "node stop-browser.mjs",
    url: baseURL,
    timeout: 40_000,
    reuseExistingServer: false,
  },
});
