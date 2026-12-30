import { readFileSync, writeFileSync } from "node:fs";
import { strict as assert } from "node:assert";

import { readDelivery } from "./progress.mjs";

const rows = readDelivery(
  readFileSync(new URL("../FEATURE_LIST.md", import.meta.url), "utf8"),
  readFileSync(new URL("../PROGRESS.md", import.meta.url), "utf8"),
);
const labels = new Set();
const progress = rows.map(({ id, title, status }) => {
  const words = title.match(/[\p{L}\d]+/gu);
  let name = words.shift();
  while (labels.has(name) && words.length) name += words.shift();
  if (labels.has(name)) name += id;
  labels.add(name);
  return [id, name, title, status];
});
const file = new URL(
  "../frontend/src/features/project/progress.ts",
  import.meta.url,
);
const source =
  "// Generated from FEATURE_LIST.md and PROGRESS.md by scripts/delivery.mjs\nexport const progress = [\n" +
  progress.map((row) => "  " + JSON.stringify(row) + ",").join("\n") +
  "\n] as const;\n";
if (process.argv.includes("--check")) {
  assert.equal(
    readFileSync(file, "utf8").replaceAll("\r\n", "\n"),
    source,
    "Run node scripts/delivery.mjs",
  );
} else writeFileSync(file, source);

const snapshot = new URL(
  "../frontend/src/features/project/delivery.json",
  import.meta.url,
);
const board = new URL("../docs/06-planning/DELIVERY.md", import.meta.url);
const d = JSON.parse(readFileSync(snapshot, "utf8"));
const roles = [
  "UI/UX Designer",
  "Legal Compliance",
  "SWE",
  "DevOps Engineer",
  "QA testing",
  "REVIEWER",
];
const ids = d.items.map((item) => item.id);
assert.equal(new Set(ids).size, ids.length);
assert(ids.includes(d.active));
assert(
  [
    "Implementation",
    "Independent QA",
    "Technical review",
    "Manual test",
    "Approved",
  ].includes(d.stage),
);
assert.equal(roles.length, Object.keys(d.status).length);
for (const role of roles)
  assert(
    [
      "Working",
      "Testing",
      "In review",
      "Waiting",
      "Blocked",
      "Delivered",
    ].includes(d.status[role]),
    role,
  );
for (const item of d.items) {
  assert(["Correction", "Conditional", "Roadmap"].includes(item.track));
  assert(item.title && item.goal && item.id);
  for (const role of roles)
    assert(item.work[role]?.trim(), item.id + " / " + role);
}
for (const id of d.approved) assert(ids.includes(id));
const lines = [
  "# Archived team handoffs",
  "",
  "Historical snapshot only. See [current scope and status](../../FEATURE_LIST.md), [build order](../../PROGRESS.md) and the [ID crosswalk](../99-archive/PROGRESS_0-15.md#delivery-id-crosswalk).",
  "",
  "**" + d.updated + " · " + d.active + " · " + d.stage + "**",
  "",
  d.next,
  "",
  "Earlier technical checks passed for " +
    d.baseline.join(", ") +
    ". Manual approvals recorded for the current builds — " +
    (d.approved.join(", ") || "none") +
    ".",
  "",
  "Assignments below describe the archived build. All other responsibilities describe future work or approved history. A delivered handoff records one role’s output. QA, technical review and user approval are separate decisions.",
  "",
];
for (const item of d.items) {
  const current = item.id === d.active;
  const status = d.approved.includes(item.id)
    ? "Approved"
    : item.track === "Conditional"
      ? "Planned"
      : "Queued";
  lines.push(
    "## " +
      item.id +
      " · " +
      item.title +
      " · " +
      (current ? "Active" : status),
    "",
    item.goal,
    "",
    "| Team chat | Status | Responsibility |",
    "|---|---|---|",
  );
  for (const role of roles)
    lines.push(
      "| " +
        role +
        " | " +
        (current ? d.status[role] : status) +
        " | " +
        item.work[role] +
        " |",
    );
  lines.push("");
}
lines.push(
  "Generated from [the project snapshot](../../frontend/src/features/project/delivery.json) with `node scripts/delivery.mjs`. See the [review process](../04-engineering/REVIEWER.md).",
  "",
);
const content = lines.join("\n");
if (process.argv.includes("--check")) {
  assert(
    readFileSync(board, "utf8").replaceAll("\r\n", "\n") === content,
    "Regenerate DELIVERY.md with node scripts/delivery.mjs",
  );
} else writeFileSync(board, content);
