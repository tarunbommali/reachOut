# LLD changes by feature

**Backend migration.** Follow the [folder plan](../04-engineering/REACHOUT_LLD.md#backend-folder-hierarchy). Preserve the current employee contracts while extracting scoped reads, revision-safe updates and the shared chat turn. Match each use case to the [feature IDs](../../FEATURE_LIST.md). [schema.sql](../../packages/db/schema.sql) links each [employee](../04-engineering/DATABASE_DESIGN.md#employee-drafts-and-money) to the signed-in business. Its [business tables](../04-engineering/DATABASE_DESIGN.md#installed-schema) support Lead, Task and Dashboard callback views, scoped enquiry work, reviews, receipts, staff access and reschedules. Extract the shared access and use-case layer in the relevant [work package](../../PROGRESS.md#work-packages-in-build-order). Reuse the existing authorization, scheduling and stop logic where its checks still apply.

[Low-level design](../04-engineering/REACHOUT_LLD.md) · [Historical role snapshot](DELIVERY.md) · [Feature order](../../PROGRESS.md#work-packages-in-build-order) · [QA and approval record](TEAM_ASSIGNMENTS.md)

**Platform console.** Apply [platform access rules](../04-engineering/REACHOUT_LLD.md#platform-access) before enabling administrative actions. The current local administrator flag does not separate Operations and Finance. Verify restricted stop capture before suspension and keep identity changes separate from business role changes.

**Employee implementation.** The [Phase 2 build](../../PROGRESS.md#phase-2) saves business-scoped revisions, enforces one mode per ID and rejects conflicting edits. Keep manager assignment, side-by-side revision review, publication authority and live assignment checks open. See [restart evidence](PROJECT_STATUS.md#employee-build-evidence).

**Chat gap.** The client sends recent messages while the handler matches the latest text alone. Follow the [chat tasks](../../FEATURE_LIST.md#chat-ready-employee) to add scoped history, retrieval, approved tool calls and verified results. Keep each acceptance decision under the existing feature ID. Test the [same enquiry](MANUAL_TESTING.md#chat-acceptance) again after speech is connected.

**F07.2 gap.** Start with [Stage 1](../../FEATURE_LIST.md#72-business-knowledge) source versions and permissions. A draft revision cannot identify the approved document behind a reply. Existing employee-specific entries need an explicit path into the [shared library](../04-engineering/DATABASE_DESIGN.md#phase-4-knowledge-storage). Preserve their business and draft provenance. Start with restricted access and review before sharing. Test a withdrawn source, a revoked grant and an interrupted re-index using the [17 checks](MANUAL_TESTING.md#phase-4-knowledge-checks).

## Release order

Use [Progress](../../PROGRESS.md#phase-1) for build order and [the feature register](../../FEATURE_LIST.md) for status. The review checks below use current sub-feature IDs. Recheck every affected feature on its reviewed build. A finding remains open until all affected checks pass.

| Feature | Separate checks |
|---|---|
| F13.4 | Check privacy first. Repeat after switching businesses (F01.2), removing staff (F02.3) and reviewing privacy requests (F13.4). Verify setup and suspension in F18.2. |
| F10.3 | F10.3 protects the shared phone. F11.7 and F10.4 check expiry and safe recovery of attempts. F10.1, F10.2 and F10.5 cannot bypass an active stop. |
| F06.3 | F06.2 checks the open task. F06.3 checks assignment and complete history. |
| F04.4 | Compare F05.3 saved batches, F04.4 list and stages, F04.5 timeline and F06.1 dashboard. |

F04.1 manual entry, F05.1 and F05.2 CSV preview and F05.3 save are part of phase 1. F04.2–F04.6 cover household matches, corrections and renewed interest for the same offer. Check closure with open work and one active enquiry after renewed interest. Multiple offers and larger imports remain conditional.

For the [employee model](../04-engineering/DATABASE_DESIGN.md#saved-employee-configurations), keep one identity and mode per employee. Separate text and model policy (3), scoped search (4), backend tools (5), adapters (6), memory (7), evaluation (8), speech (9), publication and call routing (10), finance (11) and analytics (12). Recheck permission and revocation at each boundary. See the [phase map](../../PROGRESS.md#phases).

Keep the [modular monolith](../04-engineering/ADR_001_MODULAR_MONOLITH.md), ordered database locks, idempotent receipts, independent stop journal, protected pool and transactional outbox. Maintain equivalent behavior in memory and PostgreSQL. Use isolated records for repeatable tests. Verify live integrations separately under the [release rules](../01-product/V1_SCOPE.md#stage-matrix).

## 1. F04 · Authentication, RBAC and privacy

**Finding.** When Kavya’s task moved to Diya, the workspace included private transfer fields and notes. Detail showed the masked event. A presentation-only fix would leave the response exposed.

**Current access.** [Local login](../../FEATURE_LIST.md#phase-1-access-today) covers team, employees, leads, tasks and dashboard. [WP02 automated checks](PROJECT_STATUS.md#wp02-verification) covered both membership routes, session revocation across tabs, eligibility, emergency recovery and deadline preservation. The same business lock serializes assignment and removal. Complete independent review on the same build. Keep account IDs and access checks stable when password verification changes to email OTP.

**Provider access.** Test [F18.19 and F18.20](MANUAL_TESTING.md#f1819--provider-settings) separately in Phase 1. Platform Admin may choose verified connections. A lower supplier rate cannot override service approval or trigger a switch. Deny credentials, cross-business account access and changes by business roles. Repeat with each [new service and its required approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase).

**Billing review.** Check one saved term and one usage deduction per chargeable call. Keep [future minute packs](COSTS.md#extra-usage-and-later-options) out of the current flow. A supplier bill, revised price target or change in customer count cannot create a customer charge. A Flex recharge credits one verified order. A monthly payment grants one eligible period. Test both effects independently, including late results after a change.

**Change.** [Email OTP and MFA](../../FEATURE_LIST.md#sign-in-by-role) verify the signed-in person. Keep privileged actions blocked until the app code passes. Enforce recovery and revocation across sessions. Role-based access control (RBAC) checks what they can do in the selected business. Recheck business, membership, current assignment and role before each read and replay. Select fields explicitly in the [shared projection](../../packages/domain/src/leads/contact-view.ts) used by [workspace](../../packages/domain/src/index.ts) and [detail](../../packages/domain/src/leads/pipeline.ts). Keep directory, context, activity and errors consistent with the [role policy](../02-domain/BUSINESS_RULES.md#role-permissions). Representatives may see current work and a generic event. Withhold staff audit, transfer reasons, backup names, notes, unrelated slots, hidden evidence and batch identifiers. Retain authorized manager history and restrict import details to their authorized creator.

**Exit test.** Inspect serialized responses before and after transfer, refresh, new login, removal, role loss and replay. Cover a closed assignment without another eligible owner, a second business and an imported contact. Verify manager history survives. Run the [independent suite](../../tests/acceptance/staff-privacy.acceptance.test.ts) and [manual walkthrough](MANUAL_TESTING.md#callback-privacy-review).

## 2. F05 · Callback authorization

**Finding.** [Contact authorization tests](../../tests/helpers/contact-authorization.ts) check stale claims, cancellation and uncertain reservations. Production dispatch remains closed. Real provider submissions still require durable claim expiry, current access checks and reconciliation.

**Change.** Persist the attempt owner, expiry and callback revision. Invalidate on relevant owner, time, phone, eligibility or stop changes. Keep final stop and generation checks under ordered locks. Reclaim only an expired attempt proven unsent. Keep unknown outcomes exclusive until reconciled. Preserve one receipt and one effect per authorization.

**Exit test.** Cross the expiry boundary, restart, race two workers with a stop, submit an old ticket, change a different task and retry an unknown outcome. Verify no duplicate effect or stuck unsent reservation. For manual review supply a synthetic clock and a visible reservation history.

## 3. F01 · Task reassignment

**Finding.** Seven transfers produced a count of five because the [detail projection](../../packages/domain/src/leads/pipeline.ts) returns the latest five entries.

**Change.** Extract a reassignment handler from the [command switch](../../packages/domain/src/index.ts). Store actor IDs, historical display labels and a stable sequence. Keep old labels intact during migration. Use task revisions where independent updates are safe. Return an authorized total and stable cursor independently of the page size.

**Exit test.** Transfer seven times. Verify seven in the manager count, five recent and two older with no duplicates across pages. Compare with the timeline after restart and replay. Check stale versions and F13.4 masking. Manually page through the seven entries.

## 4. F04.4 · Pipeline, timeline and performance

**Finding.** Confirming a booking can hide an independent 17:00 fees callback behind attendance status. Prior household and mixed timings exceeded the budget. A faster isolated run alone cannot close this feature.

**Change.** Preserve booking and active commitments independently. Check membership on every read. Use the [business repository](../../packages/db/src/operations.ts) for scoped leads and the [pipeline checks](../../tests/integration/db/pipeline.postgres.mjs) for query and response limits.

**Verification.** Run `npm run test:integration` with isolated PostgreSQL. The [pipeline checks](../../tests/integration/db/pipeline.test.ts) cover 25 and 1,000 enquiries. Record warm p95 against 200 ms. Require at most four data queries, one checkout, responses up to 64 KiB and no leaked connections. Run the [household checks](../../tests/acceptance/lead-pipeline.acceptance.test.ts) with `npm run test:acceptance`.

## Conditional changes

| Feature | Trigger and design | Proof before enabling |
|---|---|---|
| F04.1 · Multiple enquiries | Before multiple offers per contact, agree closure and reopen semantics. Replace the business/contact uniqueness constraint in [schema.sql](../../packages/db/schema.sql) and plan a data-preserving upgrade for retained databases. Give enquiries independent API IDs, objectives and histories. | Reconcile source receipts, restrictions and callbacks after migration. Manually close one of two offers, reopen it and verify the other remains unchanged. Phone-level stops still apply. |
| F05.2 · Import membership | Before large imports or multiple API instances, replace snapshot-based committed membership with tenant-scoped relational rows. Separate parser, evaluator and persistence, reuse manual lead rules and persist manager-scoped expiring drafts where needed. | Verify backfill, one result per commit key, isolation, expiry and restart recovery. Manually retry an import and compare membership, counts and manual-entry validation. |

## Design constraints on later features

See the [roadmap](../../PROGRESS.md#work-packages-in-build-order) for each feature’s data, permission checks and acceptance example. The [call design](../04-engineering/SYSTEM_DESIGN.md#how-a-call-works) covers AI decisions and provider failures.
