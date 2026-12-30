import { createPostgresTestAuth } from "../../helpers/postgres-test-db.js";
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { buildServer } from "../../../backend/api/src/server.js";

it("matches the documented product inventory and excludes fixture handlers even under test", async () => {
  const app = await buildServer(await createPostgresTestAuth());
  try {
    const schema = await app.inject({ url: "/v1/openapi.json" });
    expect(schema.statusCode).toBe(200);
    const paths = schema.json().paths;
    const operations = ["GET /v1/openapi.json"];
    for (const [path, methods] of Object.entries(paths)) {
      if (!path.startsWith("/v1/")) continue;
      for (const verb of Object.keys(methods as object)) {
        operations.push(
          verb.toUpperCase() + " " + path.replace(/\{(\w+)\}/g, ":$1"),
        );
      }
    }
    const spec = readFileSync(
      "docs/04-engineering/API_SPECIFICATIONS.md",
      "utf8",
    );
    const listed = [
      ...spec.matchAll(/^\| (\w+) \| `(\/v1\/[^\x60]+)` \|/gm),
    ].map(([, method, path]) => method + " " + path);
    expect(listed).toHaveLength(47);
    expect(operations.sort()).toEqual(listed.sort());
    expect(app.printRoutes({ commonPrefix: false })).not.toMatch(
      /\/v1\/(demo|workspace)\b/,
    );
  } finally {
    await app.close();
  }
});
