import { readFileSync, writeFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const snapshot = new URL(
  "../apps/web/src/features/project/delivery.json",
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
  "# Project progress and team assignments",
  "",
  "[Roadmap](FEATURE_ROADMAP.md) · [Phase 4 stages](../../PROGRESS.md#phase-4-rag-subtasks) · [Acceptance tests](LLD_CHANGES.md) · [Decision record](TEAM_ASSIGNMENTS.md) · [Manual results](../../PROGRESS.md#manual-test-results)",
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
  "Only the current feature has an active assignment. All other responsibilities describe future work or approved history. A delivered handoff records one role’s output. QA, technical review and user approval are separate decisions.",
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
  "Generated from [the project snapshot](../../apps/web/src/features/project/delivery.json) with `node scripts/delivery.mjs`. See the [review process](../04-engineering/REVIEWER.md).",
  "",
);
const content = lines.join("\n");
if (process.argv.includes("--check")) {
  assert(
    readFileSync(board, "utf8").replaceAll("\r\n", "\n") === content,
    "Regenerate DELIVERY.md with node scripts/delivery.mjs",
  );
} else writeFileSync(board, content);
