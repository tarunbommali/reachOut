import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  retries: 0,
  use: {
    channel: process.env.PW_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
});
