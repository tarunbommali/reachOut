import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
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
