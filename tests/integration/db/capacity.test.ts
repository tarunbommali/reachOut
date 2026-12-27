import { expect, it } from "vitest";
import { parseSettings } from "@reachout/config";
import { businessServer } from "../../helpers/business-server.js";
import { DEFAULT_TEST_DB_URL } from "../../helpers/postgres-test-db.js";
import { capacity } from "../../drills/stop-capacity.mjs";

it.each([false, true])(
  "preserves an emergency stop across PostgreSQL pool exhaustion, prewarm=%s",
  async (prewarm) => {
    const cfg = parseSettings({
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DB_URL,
    });
    const app = await businessServer();
    try {
      const headers = await app.signIn("meera");
      const read = async () => {
        const result = await app.inject({ url: "/v1/enquiries", headers });
        expect(result.statusCode).toBe(200);
        return result
          .json()
          .contacts.find((row: { id: string }) => row.id === "asha");
      };
      expect((await read()).stopped).toBe(false);
      await capacity(cfg, app.storage, prewarm);
      expect((await read()).stopped).toBe(true);
    } finally {
      await app.close();
    }
  },
  60000,
);
