// Build the fixture shell separately so neither the demo picker nor its routes
// are bundled into the application. Both use the checked-in feature components.
import { build, preview } from "vite";
import { fileURLToPath } from "node:url";
import { buildServer } from "../apps/api/dist/server.js";
import { memoryStore } from "../packages/db/dist/index.js";
import { seeds } from "../packages/fixtures/dist/index.js";

if (process.env.NODE_ENV !== "test") throw Error("Test environment required");
const host = "127.0.0.1";
const app = await buildServer(memoryStore(seeds));
const target = await app.listen({ host, port: 0 });
const root = fileURLToPath(new URL("../apps/web/", import.meta.url));
const outDir = fileURLToPath(
  new URL("../test-results/simulation/", import.meta.url),
);
await build({
  root,
  logLevel: "warn",
  build: { outDir, emptyOutDir: false },
  plugins: [
    {
      name: "simulation-entry",
      transformIndexHtml: {
        order: "pre",
        handler: (html) =>
          html.replace("/src/app/main.tsx", "/src/simulation/main.tsx"),
      },
    },
  ],
});
for (const [port, dir] of [
  [5318, "dist"],
  [5317, outDir],
]) {
  await preview({
    root,
    configFile: false,
    build: { outDir: dir },
    preview: { host, port, strictPort: true, proxy: { "/v1": { target } } },
  });
}
