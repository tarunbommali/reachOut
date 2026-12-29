import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { ESLint } from "eslint";
import { createRequire } from "node:module";

// Both entry points resolve the same built package without starting either process.
for (const entry of ["api", "worker"]) {
  const resolve = createRequire(
    new URL(`../../backend/${entry}/package.json`, import.meta.url),
  );
  assert.equal(
    resolve.resolve("@reachout/application"),
    resolve.resolve("../../backend/application/dist/index.js"),
  );
}

// Check the actual ESLint config with in-memory examples, including type-only
// dependencies. No intentional violations need to live in the production tree.
const eslint = new ESLint();
for (const layer of ["application", "domain"]) {
  const filePath = `backend/${layer}/src/boundary-example.ts`;
  for (const source of [
    "fastify",
    "pg",
    "kysely",
    "@reachout/db",
    "@reachout/providers",
    "@reachout/worker",
  ]) {
    const [result] = await eslint.lintText(
      `import type { Input } from "${source}"; export type Example = Input;`,
      { filePath },
    );
    assert.ok(
      result.messages.some((m) => m.ruleId === "no-restricted-imports"),
      `${layer} must reject ${source}`,
    );
  }
}
const [allowed] = await eslint.lintText(
  'export type { Member } from "@reachout/domain"; export type { AuthUser } from "@reachout/contracts";',
  { filePath: "backend/application/src/boundary-example.ts" },
);
assert.deepEqual(allowed.messages, []);
function run(script, args, expected) {
  const r = spawnSync(process.execPath, ["node_modules/" + script, ...args], {
    encoding: "utf8",
  });
  if (r.status !== expected) throw Error(r.stdout + r.stderr);
  return r.stdout;
}
run(
  "typescript/bin/tsc",
  [
    "--strict",
    "--noEmit",
    "--skipLibCheck",
    "--target",
    "ES2022",
    "--module",
    "NodeNext",
    "tests/boundaries/transaction.ts",
  ],
  0,
);
const target = "tests/boundaries/invalid.ts";
const lint = JSON.parse(
  run("eslint/bin/eslint.js", [target, "-f", "json"], 1),
)[0].messages;
for (const name of ["@reachout/db", "kysely"])
  assert.ok(
    lint.some(
      (e) => e.ruleId === "no-restricted-imports" && e.message.includes(name),
    ),
  );
const deps = run(
  "dependency-cruiser/bin/dependency-cruise.mjs",
  [target, "--config", ".dependency-cruiser.cjs", "--output-type", "json"],
  0,
);
assert.ok(
  JSON.parse(deps).summary.violations.some(
    (e) => e.rule.name === "private-repository",
  ),
);
console.log("Transaction view, lint and dependency boundaries passed.");
