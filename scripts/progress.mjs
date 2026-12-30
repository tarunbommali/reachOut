import { strict as assert } from "node:assert";

// Read only the product rows. F07.2.01–17 are tasks within F07.2.
export function readDelivery(register, plan) {
  const features = new Map();
  for (const line of register.split(/\r?\n/)) {
    const match = line.match(/^\| \*\*(F\d+\.\d+)\*\* \|/);
    if (!match) continue;
    const id = match[1];
    const [, , title, , group, status] = line.split("|").map((s) => s.trim());
    assert(title && group && status, "Incomplete register row " + id);
    assert(!features.has(id), "Duplicate feature " + id);
    features.set(id, { id, title, group, status });
  }

  // Expected module sizes protect the exact ID set even if a typo keeps the total at 122.
  const sizes = [6, 4, 5, 8, 3, 4, 7, 4, 6, 5, 11, 6, 4, 5, 3, 4, 5, 32];
  assert.equal(features.size, 122, "Expected 122 distinct features in FEATURE_LIST.md");
  for (const [index, size] of sizes.entries()) {
    const module = "F" + String(index + 1).padStart(2, "0");
    for (let n = 1; n <= size; n++) {
      const id = module + "." + n;
      assert(features.has(id), "Missing feature " + id);
    }
  }

  // Only the ID column defines order. Prerequisites, phase links and evidence may repeat IDs.
  const tables = plan.split("## Work packages in build order")[1]?.split("## Phases")[0];
  assert(tables, "Missing work package tables in PROGRESS.md");
  const groups = [];
  const ordered = new Map();
  for (const line of tables.split(/\r?\n/)) {
    if (!/^\| (WP\d+|Deferred · [^|]+|Backlog · [^|]+) \|/.test(line)) continue;
    const [, group, , sequence] = line.split("|").map((s) => s.trim());
    assert(!groups.includes(group), "Duplicate package " + group);
    groups.push(group);
    if (group === "WP01") {
      assert.equal(sequence, "—", "WP01 is tooling only");
      continue;
    }
    for (const id of sequence.split(/\s*→\s*/)) {
      const feature = features.get(id);
      assert(feature, "Unknown feature " + id + " in " + group);
      assert(!ordered.has(id), "Duplicate assignment " + id);
      assert.equal(feature.group, group, "Package mismatch for " + id);
      ordered.set(id, feature);
    }
  }
  assert.deepEqual(
    groups.slice(0, 13),
    [
      "WP01",
      "WP02",
      "WP07",
      "WP03",
      "WP04",
      "WP05",
      "WP06",
      "WP08",
      "WP09",
      "WP10",
      "WP11",
      "WP12",
      "WP13",
    ],
    "Local packages must follow dependency order",
  );
  assert.deepEqual(groups.slice(13, 16), [
    "Deferred · Integrations", "Deferred · RAG", "Deferred · Voice",
  ]);
  assert(groups.slice(16).every((g) => g.startsWith("Backlog · ")));
  for (const id of features.keys())
    assert(ordered.has(id), "Missing assignment " + id);
  return [...ordered.values()];
}
