import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:5173",
    channel: process.env.PW_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node tests/browser-server.mjs",
      url: "http://127.0.0.1:3100/health",
      env: { NODE_ENV: "test" },
      timeout: 30000,
    },
    {
      command: "npm run dev -w @reachout/web",
      url: "http://127.0.0.1:5173",
      timeout: 30000,
    },
  ],
});
