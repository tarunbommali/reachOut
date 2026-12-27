import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { readDelivery } from "../../scripts/progress.mjs";

const register = readFileSync("FEATURE_LIST.md", "utf8");
const plan = readFileSync("PROGRESS.md", "utf8");

it("keeps the package index, register and delivery sequence aligned", () => {
  const rows = readDelivery(register, plan);
  const index = readFileSync("docs/work-packages/README.md", "utf8");
  const packages = [...index.matchAll(/^\| \[(WP\d+)\]/gm)].map((m) => m[1]);
  const local = rows.filter((r) => r.group.startsWith("WP"));
  expect(["WP01", ...new Set(local.map((r) => r.group))]).toEqual(packages);
  expect(local).toHaveLength(90);
  expect(rows.filter((r) => r.group.startsWith("Deferred"))).toHaveLength(32);
  expect(rows.filter((r) => r.group.startsWith("Backlog"))).toHaveLength(0);
  expect(rows.map((r) => r.id)).toHaveLength(122);
  expect(rows.every((r) => /^F\d{2}\.\d+$/.test(r.id))).toBe(true);
});

it("rejects duplicate, missing and misassigned IDs even when named elsewhere", () => {
  const sequence = "F01.3 → F13.4";
  expect(() => readDelivery(register, plan.replace(sequence, "F01.3 → F01.3")))
    .toThrow("Duplicate assignment F01.3");
  expect(() => readDelivery(register, plan.replace(sequence, "F13.4")))
    .toThrow("Missing assignment F01.3");
  expect(() => readDelivery(register, plan.replace(sequence, "F02.1 → F13.4")))
    .toThrow("Package mismatch for F02.1");
});

it("rejects an ID substitution that preserves the total or a reordered dependency", () => {
  expect(() => readDelivery(register.replace("**F18.32**", "**F18.33**"), plan))
    .toThrow("Missing feature F18.32");
  const swapped = plan.replace(/^(\| WP07 .*)\r?\n(\| WP03 .*)/m, "$2\n$1");
  expect(() => readDelivery(register, swapped)).toThrow("dependency order");
});
