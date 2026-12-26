# LLD changes by feature

[Low-level design](../04-engineering/REACHOUT_LLD.md) · [Historical role snapshot](DELIVERY.md) · [Feature order](../../PROGRESS.md#phases) · [QA and approval record](TEAM_ASSIGNMENTS.md)

**Employee implementation.** The [Phase 2 build](../../PROGRESS.md#phase-2-build) saves business-scoped revisions, enforces one mode per ID and rejects conflicting edits. Keep manager assignment, side-by-side revision review, publication authority and live assignment checks open. See [restart evidence](PROJECT_STATUS.md#employee-build-evidence).

**Chat gap.** The client sends recent messages while the handler matches the latest text alone. Follow the [chat tasks](../../PROGRESS.md#chat-readiness) to add scoped history, retrieval, approved tool calls and verified results. Keep each acceptance decision under the existing feature ID. Test the [same enquiry](MANUAL_TESTING.md#chat-acceptance) again after speech is connected.

**F05E gap.** Start with [Stage 1](../../PROGRESS.md#phase-4-rag-subtasks) source versions and permissions. A draft revision cannot identify the approved document behind a reply. Existing employee-specific entries need an explicit path into the [shared library](../04-engineering/DATABASE_DESIGN.md#phase-4-knowledge-storage). Preserve their business and draft provenance. Start with restricted access and review before sharing. Test a withdrawn source, a revoked grant and an interrupted re-index using the [17 checks](MANUAL_TESTING.md#phase-4-knowledge-checks).

## Release order

Use [Progress](../../PROGRESS.md#phase-1) for the current order and status. The four findings below retain their original review IDs. Recheck every affected feature on its reviewed build. A finding remains open until all affected checks pass.

| Original review | Separate checks |
|---|---|
| F04 | Check privacy first. Repeat after switching businesses (F04F), removing staff (F04H) and reviewing privacy requests (F04K). Verify setup and suspension in F04D and F04E. |
| F05 | F05 protects the shared phone. F05C checks expiry and safe recovery of attempts. F12, F12A and F12B cannot bypass an active stop. |
| F01 | F01C checks the open task. F01 checks task assignment. F01A verifies the complete history. |
| F05A | Compare F03A saved batches, F05A list and stages, F05D timeline and F01B dashboard. |

F02 manual entry, F03 CSV preview and F03A save are part of phase 1. F02A–F02C cover household matches, corrections and renewed interest for the same offer. Check closure with open work and one active enquiry after renewed interest. Multiple offers and larger imports remain conditional.

For the [employee model](../04-engineering/DATABASE_DESIGN.md#49-ai-employee-hiring), keep one identity and mode per employee. Separate text and model policy (3), scoped search (4), backend tools (5), adapters (6), memory (7), evaluation (8), speech (9), publication and call routing (10), finance (11) and analytics (12). Recheck permission and revocation at each boundary. See the [phase map](../../PROGRESS.md#phases).

Keep the [modular monolith](../04-engineering/ADR_001_MODULAR_MONOLITH.md), ordered database locks, idempotent receipts, independent stop journal, protected pool and transactional outbox. Maintain equivalent behavior in memory and PostgreSQL. Use isolated records for repeatable tests. Verify live integrations separately under the [release rules](../01-product/V1_SCOPE.md#stage-matrix).

## 1. F04 · Authentication, RBAC and privacy

**Finding.** When Kavya’s task moved to Diya, the workspace included private transfer fields and notes. Detail showed the masked event. A presentation-only fix would leave the response exposed.

**Current gap.** [Local login](../../FEATURE_LIST.md#phase-1-access-today) protects Team & Roles and AI Employees. The earlier task and privacy tests use a different session. Connect lead and task operations to current memberships and return only fields permitted for the current assignment. Keep account IDs and access checks stable when password verification changes to email OTP.

**Provider access.** Test [F11M and F11N](MANUAL_TESTING.md#f11m--provider-settings) separately in Phase 1. Platform Admin may choose verified connections. A lower supplier rate cannot override service approval or trigger a switch. Deny credentials, cross-business account access and changes by business roles. Repeat with each [new service and its required approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase).

**Billing review.** Check one saved term and one usage deduction per chargeable call. Keep [future minute packs](COSTS.md#extra-usage-and-later-options) out of the current flow. A supplier bill, revised price target or change in customer count cannot create a customer charge. A Flex recharge credits one verified order. A monthly payment grants one eligible period. Test both effects independently, including late results after a change.

**Change.** [Email OTP and MFA](../../FEATURE_LIST.md#sign-in-by-role) verify the signed-in person. Keep privileged actions blocked until the app code passes. Enforce recovery and revocation across sessions. Role-based access control (RBAC) checks what they can do in the selected business. Recheck business, membership, current assignment and role before each read and replay. Select fields explicitly in the [shared projection](../../packages/domain/src/leads/contact-view.ts) used by [workspace](../../packages/domain/src/index.ts) and [detail](../../packages/domain/src/leads/pipeline.ts). Keep directory, context, activity and errors consistent with the [role policy](../02-domain/BUSINESS_RULES.md#role-permissions). Representatives may see current work and a generic event. Withhold staff audit, transfer reasons, backup names, notes, unrelated slots, hidden evidence and batch identifiers. Retain authorized manager history and restrict import details to their authorized creator.

**Exit test.** Inspect serialized responses before and after transfer, refresh, new login, removal, role loss and replay. Cover a closed assignment without another eligible owner, a second business and an imported contact. Verify manager history survives. Run the [independent suite](../../tests/staff-privacy.acceptance.test.ts) and [manual walkthrough](MANUAL_TESTING.md#f04-privacy-retest).

## 2. F05 · Callback authorization

**Finding.** The [mock gate](../../packages/db/src/mock.ts) gives a ticket 15 seconds in memory. An expired ticket can leave a persisted authorization occupying the phone. A change to Asha can stale Kavya’s ticket through a shared workspace revision.

**Change.** Persist the attempt owner, expiry and callback revision. Invalidate on relevant owner, time, phone, eligibility or stop changes. Keep final stop and generation checks under ordered locks. Reclaim only an expired attempt proven unsent. Keep unknown outcomes exclusive until reconciled. Preserve one receipt and one effect per authorization.

**Exit test.** Cross the expiry boundary, restart, race two workers with a stop, submit an old ticket, change a different task and retry an unknown outcome. Verify no duplicate effect or stuck unsent reservation. For manual review supply a synthetic clock and a visible reservation history.

## 3. F01 · Task reassignment

**Finding.** Seven transfers produced a count of five because the [detail projection](../../packages/domain/src/leads/pipeline.ts) returns the latest five entries.

**Change.** Extract a reassignment handler from the [command switch](../../packages/domain/src/index.ts). Store actor IDs, historical display labels and a stable sequence. Keep old labels intact during migration. Use task revisions where independent updates are safe. Return an authorized total and stable cursor independently of the page size.

**Exit test.** Transfer seven times. Verify seven in the manager count, five recent and two older with no duplicates across pages. Compare with the timeline after restart and replay. Check stale versions and F04 masking. Manually page through the seven entries.

## 4. F05A · Pipeline, timeline and performance

**Finding.** Confirming a booking can hide an independent 17:00 fees callback behind attendance status. Prior household and mixed timings exceeded the budget. A faster isolated run alone cannot close this feature.

**Change.** Keep the booking stage and open commitments separate. Derive next work from each eligible objective, respect stops and count one enquiry once. Use typed events, actual timestamps and original date precision. Apply identical stage, permission and count rules in memory and SQL. Bound import membership and stop reads in the [lead slice](../../packages/db/src/lead-slice.ts).

**Exit test.** Meet [P1–P6](TEAM_ASSIGNMENTS.md#f05a-acceptance-criteria). Verify booked plus callback, stop, household isolation, batch filtering, stable paging and access loss at 360, 390, 430 and 1440 px. Manually compare the row, timeline and task list. Add both modes explicitly to CI. The default suite omits them. On disposable PostgreSQL with REACHOUT_DISPOSABLE_DB=true run `QA_PIPELINE_SIZE=1000` for `node tests/records.postgres.mjs pipeline-household` and the 25/1000 mixed fixtures via `node tests/records.postgres.mjs pipeline`. Record warm p95 ≤ 200 ms, ≤ 4 data queries, one checkout, ≤ 64 KiB and no pending operations. Keep the [performance method](F05A-OPS.md) with the results.

## Conditional changes

| Feature | Trigger and design | Proof before enabling |
|---|---|---|
| F02 · Multiple enquiries | Before multiple offers per contact, agree closure and reopen semantics. Replace the business/contact uniqueness constraint in [002](../../packages/db/migrations/002_records.sql) through a forward migration. Give enquiries independent API IDs, objectives and histories. | Reconcile source receipts, restrictions and callbacks after migration. Manually close one of two offers, reopen it and verify the other remains unchanged. Phone-level stops still apply. |
| F03 · Import membership | Before large imports or multiple API instances, replace snapshot-based committed membership with tenant-scoped relational rows. Separate parser, evaluator and persistence, reuse manual lead rules and persist manager-scoped expiring drafts where needed. | Verify backfill, one result per commit key, isolation, expiry and restart recovery. Manually retry an import and compare membership, counts and manual-entry validation. |

## Design constraints on later features

See the [roadmap](../../PROGRESS.md#phases) for each feature’s data, permission checks and acceptance example. The [call design](../04-engineering/SYSTEM_DESIGN.md#how-a-call-works) covers AI decisions and provider failures.
