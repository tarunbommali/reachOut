import { test as base, type Route } from "@playwright/test";
import { buildServer } from "../apps/api/dist/server.js";
import { memoryStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";

// Scenario restart deliberately preserves opt-outs. Give each case a private
// API including secondary tabs and requests whose responses the test drops.
const origins = new WeakMap<object, string>();
export function privateFetch(route: Route) {
  const url = new URL(route.request().url());
  const origin = origins.get(route.request().frame().page().context());
  if (!origin) throw Error("Test API unavailable");
  return route.fetch({ url: origin + url.pathname + url.search });
}
export const test = base.extend<{
  stops: ReturnType<typeof memoryStore>["recovery"] & { advance: () => void };
}>({
  stops: [
    async ({ context }, use) => {
      let now = Date.now();
      const store = memoryStore(seeds, { clock: () => now });
      const app = await buildServer(store);
      origins.set(context, await app.listen({ host: "127.0.0.1", port: 0 }));
      try {
        await context.route("**/v1/**", async (route) =>
          route.fulfill({ response: await privateFetch(route) }),
        );
        await use({
          ...store.recovery,
          advance: () => {
            now += 30_000;
          },
        });
      } finally {
        await context.unrouteAll({ behavior: "wait" });
        origins.delete(context);
        await app.close();
      }
    },
    { auto: true },
  ],
});
export { expect, type Page } from "@playwright/test";
