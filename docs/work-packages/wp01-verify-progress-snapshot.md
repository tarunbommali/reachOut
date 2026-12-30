# WP01 · Verify the 122-feature progress snapshot

| Field | Value |
|---|---|
| ID | WP01 |
| Status | In Progress |
| Owner | Frontend and tooling |
| Depends on | None. A named build and independent review are still needed for approval. |
| Feature IDs | Build tooling only. No new product ID. |
| Touches | Read-only review of [delivery.mjs](../../scripts/delivery.mjs), [progress.ts](../../frontend/src/features/project/progress.ts) and [project-status.spec.ts](../../tests/e2e/project-status.spec.ts) |
| Scope | Verify register, package order, generator and signed-in Progress page. |
| Out of scope | DB, API, manual edits to generated rows and unilateral changes to tracker status. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** A Manager can inspect current feature status without editing or exposing the project page to Staff.

## Baseline & risks

- **Known baseline** The register contains 90 assigned and 32 deferred IDs. All 122 generated rows have unique short labels. Titles and full statuses matched the register. The generator and browser spec target 122.
- **Open risk / blocker** Automated checks passed on the local WP02 build. Confirm the same 122 IDs on the identified review build before sign-off.

## Review before implementation

Read-only check. No feature, route or schema addition. TC-WP01 covers 01A, 01B and 01C. Use current automated evidence as a baseline and collect the three decisions on the named build.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp01) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

The checkmarks record [local automated verification](WP01-WP02-REVIEW.md#verification-record). The independent browser walkthrough and approval decisions remain open.

- [x] **01A · Compare inputs** Match [register entries](../../FEATURE_LIST.md#master-feature-index) to [package order](../../PROGRESS.md#work-packages-in-build-order) and the generated snapshot.\
  **Command / check** Check each ID appears once under its registered package. Exclude phase references, prerequisites in prose and nested knowledge subtasks. Compare title and full status by ID, then compare snapshot order to package order.\
  **Done when** All 122 unique IDs appear once, including F18.1 through F18.32. Order, titles and statuses match and all 122 short labels are distinct.

- [x] **01B · Verify the generator** Check the candidate before proposing a change.\
  **Command / check** Run `node scripts/delivery.mjs --check`. If it reports drift, identify the source or generator mismatch, correct it with the owner, run `node scripts/delivery.mjs` and repeat the check.\
  **Done when** `--check` exits 0 without hand-editing `progress.ts`.

- [x] **01C · Run automated checks** Use the [isolated test setup](GUIDE.md#test-setup) and give the tracker owner the result.\
  **Command / check** Run `npm run check` and `npm run test:e2e -- tests/e2e/project-status.spec.ts --workers=1`. Record any missing ID, collision, stale status or layout failure.\
  **Done when** Both exit 0 and the evidence records the current count and any discrepancy for the tracker owner.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/openapi.json` | `exists` | Supporting route inventory check in 01C. This public metadata route has no product ID. |
| GET | `/v1/auth/me` | `exists` | Verify Manager vs. Staff session and permissions (no new routes; frontend/tooling only) |

## Browser acceptance

- [ ] **Manager · 360 px** Open `/app/progress` → 122 distinct items appear in package order, including all platform IDs.
- [ ] **Manager · 800 px** Repeat the count and order check → The same 122 items appear, including all 32 platform IDs.
- [ ] **Manager · 1440 px** Repeat on desktop → All 122 items retain the same order through the final row.
- [ ] **Metadata** Compare each short label and visible status to the item’s title attribute → The label identifies the correct ID and title. The short status matches the first part of the full status.
- [ ] **Reload** Refresh at each width → No labels clip or overlap and no editing controls appear.
- [ ] **Staff · access denial** Check the menu and open `/app/progress` directly → The link is hidden and the URL reveals no progress data.
- [ ] **Cleanup** Sign out of both sessions → The page requires a new sign-in.

## Manual QA steps

1. [Prepare the test accounts](../06-planning/MANUAL_TESTING.md#prepare-business-accounts) and confirm the Manager and Staff sessions belong to the same business.
2. Follow [TC-WP01 and TC-WP01-01](../06-planning/MANUAL_TESTING.md#wp01-progress-walkthrough). Check 122 rows at all three widths, Staff redirects and logout with Back.
3. Record [the results](../06-planning/MANUAL_TESTING.md#record-wp01-and-wp02-results) on the same build as WP02. Leave sign-off pending until each decision is recorded.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | TC-WP01 covers register parity, generation and browser access. [TC-WP01-01](../06-planning/MANUAL_TESTING.md#wp01) passed logout, Back and a saved Manager link. |
| Storage decision | Reuse the register, generated snapshot and authenticated sessions. No WP01 storage change. |
| Candidate | Working tree based on `1053d1a` · 2026-12-26 · [local environment and checksum](../06-planning/PROJECT_STATUS.md#wp02-verification). Identify the independent review build separately. |
| Test context | 01A–01C · Manager, Owner and Staff · 360, 800 and 1440 px for the Progress view. |
| Commands and exit codes | [Repository and browser checks](../06-planning/PROJECT_STATUS.md#wp02-verification) exited 0. Six Progress checks and the [logout regression](../../tests/e2e/assigned-work.spec.ts) passed in the full 66-case Chrome run. |
| Counts observed and results | Manager at 360 / 800 / 1440 px 122 / 122 / 122 · platform IDs 32 · Staff direct URL redirected to Dashboard |
| Evidence | Redacted walkthrough ___ · [Automated checks](../06-planning/PROJECT_STATUS.md#browser-regressions) |
| Follow-ups logged | Register or package discrepancy ___ · tracker owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
