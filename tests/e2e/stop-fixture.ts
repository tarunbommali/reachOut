import type { FastifyRequest, FastifyReply } from "fastify";
import { closeOtherPages } from "./business";
import { test as base } from "@playwright/test";
import { buildServer } from "../../backend/api/dist/server.js";
import { openApplicationStore } from "@reachout/db";
import { parseSettings } from "@reachout/config";
import { readFile, mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

type Storage = Awaited<ReturnType<typeof openApplicationStore>>;
type Stops = Storage["operations"]["recovery"] & { advance: () => void };
export const test = base.extend<{
  backend: { origin: string; stops: Stops };
  stops: Stops;
}>({
  page: async ({ page }, use) => {
    try {
      await use(page);
    } finally {
      await closeOtherPages(page);
    }
  },
  backend: [
    async ({}, use) => {
      if (
        process.env.REACHOUT_DISPOSABLE_DB !== "true" ||
        !process.env.DATABASE_URL
      )
        throw Error("Use disposable PostgreSQL for browser tests.");
      process.env.NODE_ENV = "test";
      let now = Date.now();
      const directory = await mkdtemp(
        join(process.env.STOP_EVIDENCE_DIR || tmpdir(), "case-"),
      );
      const store = await openApplicationStore(
        parseSettings({ ...process.env, STOP_EVIDENCE_DIR: directory }),
        () => now,
      );
      const app = await buildServer(store);
      try {
        // Serve only the built web bundle, on the API origin, so cookies, CSRF and
        // independent browser contexts all exercise the real session lifecycle.
        app.setNotFoundHandler(
          async (req: FastifyRequest, res: FastifyReply) => {
            const path = req.url.split("?")[0]!;
            if (req.method !== "GET" || path.startsWith("/v1/"))
              return res.code(404).send();
            const asset =
              /^\/(?:(?:assets|brand)\/)?[\w.-]+\.(js|css|woff2?|svg|png|ico|webmanifest)$/.exec(
                path,
              );
            const types: Record<string, string> = {
              webmanifest: "application/manifest+json",
              js: "application/javascript",
              css: "text/css",
              woff2: "font/woff2",
              woff: "font/woff",
              svg: "image/svg+xml",
              png: "image/png",
              ico: "image/x-icon",
            };
            const body = await readFile(
              "frontend/dist" + (asset ? path : "/index.html"),
            ).catch(() => null);
            if (!body) return res.code(404).send();
            return res
              .type(asset ? types[asset[1]!]! : "text/html; charset=utf-8")
              .send(body);
          },
        );
        const origin = await app.listen({ host: "127.0.0.1", port: 0 });
        process.env.REACHOUT_TEST_WEB_PORT = new URL(origin).port;
        await use({
          origin,
          stops: {
            ...store.operations.recovery,
            advance: () => {
              now += 30000;
            },
          },
        });
      } finally {
        await app.close();
      }
    },
    { timeout: 30000 },
  ],
  baseURL: async ({ backend }, use) => use(backend.origin),
  stops: async ({ backend }, use) => use(backend.stops),
});
export { expect, type Page } from "@playwright/test";
