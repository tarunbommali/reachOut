import { defineConfig } from "@playwright/test";
process.env.NODE_ENV = "test";
process.env.REACHOUT_TEST_WEB_PORT = "5317";
export default defineConfig({
  testDir: "./e2e",
  workers: process.env.CI ? 2 : 1,
  timeout: 45000,
  outputDir: "test-results/playwright",
  reporter: "list",
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:5317",
    channel: process.env.PW_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node tests/browser-server.mjs",
    url: "http://127.0.0.1:5317",
    timeout: 60000,
  },
});
