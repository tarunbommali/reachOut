# ReachOut · Build order and sign-off

[Work packages](#work-packages-in-build-order) · [Deferred](#deferred-packages) · [Remaining work](#remaining-work) · [Feature scope and status](FEATURE_LIST.md) · [API](docs/04-engineering/API_SPECIFICATIONS.md) · [Database](docs/04-engineering/DATABASE_DESIGN.md) · [Review evidence](docs/06-planning/PROJECT_STATUS.md)

## Current blockers

- **WP02 implementation and automated checks are complete.** Review F01.3, F13.4, F04.3, F06.2, F06.3 and F06.1 on one identified build. Independent QA and technical review come first, then [the WP01 and WP02 walkthrough](docs/06-planning/MANUAL_TESTING.md#wp01-and-wp02-manual-testing). All three decisions are pending. Keep WP07 on hold.
- Verify the [schema checksum](backend/db/schema.sql) after `npm run db:init` on each target database. Keep earlier records separate until ownership and consent are established.
- Complete the [signed-in walkthrough](docs/06-planning/MANUAL_TESTING.md#enquiry-work-review) and verify stop recovery, permission evidence and provider readiness before real customer use. Keep outbound calls, messages and payments disabled.
- Text, retrieval and tools must pass together before voice. Follow the [chat journey](FEATURE_LIST.md#chat-ready-employee).

## Work packages in build order

Read each row as the order for implementation and review. Task letters identify work inside a brief. If a task covers several IDs, return to it as those IDs come up. Phase numbers group related requirements. Neither phase numbers nor task letters override this table.

Use the [assignment index](docs/work-packages/README.md) to choose an owner. Work down the table and follow each row from left to right. WP01 checks the whole register and adds no product ID. The other twelve briefs cover 90 IDs, including the WP02 dashboard regression.

| Package | Scope | Feature IDs in build order | Dependencies and checks |
|---|---|---|---|
| WP01 | [Progress snapshot](docs/work-packages/wp01-verify-progress-snapshot.md) | — | [Check register parity and Manager and Staff access](docs/06-planning/MANUAL_TESTING.md#wp01-progress-walkthrough) on the same build as WP02. |
| WP02 | [Callback privacy and transfers](docs/work-packages/wp02-callback-privacy.md) | F01.3 → F13.4 → F04.3 → F06.2 → F06.3 → F06.1 | Fixes implemented. [Six base cases and 14 regressions](docs/06-planning/MANUAL_TESTING.md#wp02) have local automated evidence. Await independent QA, technical review and manual approval. |
| WP07 | [Platform console and policy](docs/work-packages/wp07-platform.md) | F18.6 → F18.8 → F18.9 → F18.2 → F18.1 | Verify platform grants and account access before privileged actions. Audit changes and test stop recording before suspension. |
| WP03 | [Team and invitations](docs/work-packages/wp03-team.md) | F02.1 → F02.2 → F02.3 → F02.4 | Use WP02 ownership and WP07 limits and mandatory reasons. Transfer obligations before removal. |
| WP04 | [Business setup](docs/work-packages/wp04-business.md) | F18.7 → F03.1 → F03.5 → F03.2 | Use WP07 grants and WP03 staff. Save one active offer and an enabled default language before checking readiness. |
| WP05 | [Leads and households](docs/work-packages/wp05-leads.md) | F04.7 → F04.8 → F04.1 → F04.2 → F04.4 → F04.5 → F04.6 | Use WP02 privacy, WP07 source policy and WP04 offers. Separate shared-phone histories and preserve stops and open work. |
| WP06 | [AI employee editor](docs/work-packages/wp06-employees.md) | F07.1 → F07.3 → F08.3 | Use WP04 languages and offers. Check paused drafts, mode readiness, conflicts and revision history. |
| WP08 | [Local plans and billing](docs/work-packages/wp08-billing.md) | F16.1 → F16.2 → F16.4 → F16.3 → F17.1 | Use approved test rates, roles and synthetic ledger entries. Reconcile the wallet and print a sample invoice without charging. |
| WP09 | [Access, recovery and CSV imports](docs/work-packages/wp09-access-imports.md) | F01.1 → F01.5 → F01.6 → F01.2 → F01.4 → F18.22 → F18.21 → F05.1 → F05.2 → F05.3 | Verify sign-in, MFA, recovery, business switching, platform grants (unblocking WP07), and CSV lifecycle recovery. |
| WP10 | [Calling permission, stops and bookings](docs/work-packages/wp10-protection-bookings.md) | F10.3 → F10.4 → F10.1 → F10.2 → F10.5 → F12.2 → F12.3 → F12.4 → F18.12 → F12.5 → F12.6 | Verify stop recording, real-Postgres stop recovery, calling consent, and demo booking holds/attendance. |
| WP11 | [LLM text chat and tool calling](docs/work-packages/wp11-llm-chat-tools.md) | F18.23 → F18.10 → F07.4 → F18.25 → F18.11 → F07.5 → F06.4 → F08.1 → F08.2 | Test text chat, server-validated tool calling, escalations, and chat publishing before speech. |
| WP12 | [Reporting, notifications and operations](docs/work-packages/wp12-reporting-ops.md) | F18.31 → F18.32 → F18.19 → F18.20 → F18.14 → F14.1 → F14.2 → F14.3 → F14.4 → F14.5 → F18.15 → F15.2 → F15.3 → F15.1 | Check service health, incident pauses, provider controls, role-scoped reports, and delivery receipts. |
| WP13 | [Live payments and platform finance](docs/work-packages/wp13-payments-finance.md) | F18.16 → F18.28 → F18.29 → F18.30 → F17.5 → F18.17 → F17.2 → F18.18 → F17.3 → F17.4 → F18.5 → F18.4 | Reconcile accepted terms, ledger, invoices, gateway checkout, renewals, and refunds independently of WP08. |

**Resolve dependencies before approval.** After WP01 and WP02, check the prerequisites below before starting dependent work. A prerequisite can be verified separately in its owning package. Keep its ID and status there. Resume the blocked feature only when the prerequisite passes.

| Dependency | What can proceed | What stays blocked |
|---|---|---|
| Platform access (WP07) | Verify WP09 identity, MFA, grants and global users against existing memberships, then WP10 stop and recovery on existing leads. | Platform actions, suspension and dependent policy checks until authority, audit and stop retention work. Finish team-dependent WP09 and booking-dependent WP10 in their normal slots. |
| Business policy (WP03–WP06) | Verify independent ownership, privacy and draft behavior on real signed-in accounts. | Limits, reasons, setup, language choices and approval that rely on an unavailable policy. |
| Approved terms (WP08 and WP13) | Check balances and invoice previews against agreed examples. | Live funds, customer billing and settlement until pricing, Finance review, gateway verification and reconciliation pass. |
| Verified providers (WP09–WP12) | Check contracts, denials and stored decisions. Verify WP12 provider controls before using an external service. | Email delivery, calendar confirmation, WhatsApp, paid model calls and other external effects without an approved connection and matching evidence. |
| Chat acceptance (WP11) | Test bounded text turns and tools independently. | Full chat acceptance needs approved retrieval and permitted connectors where used. No voice release until chat, consent, recovery, cost and line checks pass. |

## Deferred packages

These 32 features remain outside local implementation. Enable each capability only after its prerequisites pass. In particular, test text, knowledge, tools and [chat acceptance](docs/06-planning/MANUAL_TESTING.md#chat-acceptance) before speech or telephony.

| Package | Scope | Feature IDs in build order | Dependencies and checks |
|---|---|---|---|
| Deferred · Integrations | Connectors and calendar | F18.26 → F12.1 | Verify connector grants, revocation and reconciliation before using external calendars. |
| Deferred · RAG | Knowledge and agent decisions | F18.24 → F07.2 → F07.6 | Verify the [seven retrieval stages](FEATURE_LIST.md#72-business-knowledge), permissions and tool limits before testing decisions and memory. |
| Deferred · Voice | Speech, telephony and callbacks | F18.27 → F07.7 → F03.3 → F18.3 → F03.4 → F09.3 → F08.4 → F09.5 → F09.1 → F09.4 → F09.6 → F09.2 → F13.1 → F13.2 → F13.3 → F18.13 → F11.9 → F11.1 → F11.2 → F11.3 → F11.8 → F11.4 → F11.6 → F11.5 → F11.7 → F11.10 → F11.11 | Require chat approval, consent, stop recovery, route checks and incident handling. Verify each calling mode separately. |

## Remaining work

All 56 formerly unassigned backlog IDs are now scoped into `WP09`–`WP13` above. Only the 32 deferred capabilities (`Deferred · Integrations`, `Deferred · RAG`, `Deferred · Voice`) remain outside active work packages.

## Phases

The 12 phases below preserve existing references and later checks for features that span several phases. The [package tables](#work-packages-in-build-order) set the order for the [generated Progress view](frontend/src/features/project/progress.ts). Each ID appears once in those tables. The [register](FEATURE_LIST.md#master-feature-index) owns requirements, package membership and implementation status, including [32 platform features](FEATURE_LIST.md#f18--platform-administration-and-finance). See the [historical crosswalk](docs/99-archive/PROGRESS_0-15.md#delivery-id-crosswalk) for earlier IDs.

Each feature needs a working screen, permission checks, validation, persistence, tests and manual sign-off where applicable.

### Phase 1

**Business foundation**

Review the [WP02 evidence](docs/work-packages/wp02-callback-privacy.md#evidence--sign-off) on the same build as WP01. Record separate decisions for each feature, including dashboard counts. Then check manual entry, CSV retries, shared numbers and stop recovery. Verify consent and eligibility separately.

For the platform console, check grants and audit before account changes. Verify the first Owner with an approved sender and MFA. Keep suspension blocked until staff can still record a stop. Use [the console checks](docs/06-planning/MANUAL_TESTING.md#platform-console-checks) for each handoff.

### Phase 2

**AI employee management**

Repeat hire, edit, archive, restore and restart checks. Verify manager ownership and readiness in all three employee modes. Use only business languages allowed by the platform.

### Phase 3

**Language model and text chat**

Prove a follow-up with a saved conversation and an approved model.

### Phase 4

**Business knowledge and retrieval**

Use the [seven retrieval stages](FEATURE_LIST.md#72-business-knowledge). Require a cited answer and a safe missing-answer path.

### Phase 5

**Tool calling and actions**

Verify permissions, confirmation and one receipt per write.

### Phase 6

**Connectors and MCP**

Verify calendar permissions and revocation. Local holds and confirmations still require provider reconciliation.

### Phase 7

**Agent decisions and memory**

Check bounded tool decisions, session memory and isolation.

### Phase 8

**Chat testing and approval**

Run the [chat acceptance cases](docs/06-planning/MANUAL_TESTING.md#chat-acceptance) before speech.

### Phase 9

**Voice integration**

Check spoken consent, interruptions and pronunciation before live calls.

### Phase 10

**Numbers and telephony**

Check saved reschedules and cancellations. Verify numbers, route approvals, spoken stops, recovery and each calling mode separately. Check that a route incident pauses affected work and requires verified recovery.

### Phase 11

**Wallet and billing**

Check accepted subscription terms against wallet entries and invoice lines. Reconcile the ledger, usage, refunds and payment provider before charging.

### Phase 12

**Analytics and optimization**

Verify reporting accuracy, delivery failures and role-specific access.

## Manual test results

Only the user can give personal approval. Complete QA, technical review and the personal walkthrough for the feature before advancing. A blocked dependency stays open.

Use the [case index](docs/06-planning/MANUAL_TESTING.md#acceptance-cases). Record one result per feature and variant in its existing package evidence section. Include case ID, task, build, schema checksum, role, expected and actual outcome, evidence, blocker and separate QA, reviewer and personal decisions. Keep deferred checks pending until assigned.

| Review scope | Engineering evidence | Independent QA | Technical review | Manual approval |
|---|---|---|---|---|
| WP02 · F01.3, F13.4, F04.3, F06.2, F06.3, F06.1 | Passed locally with authenticated PostgreSQL accounts. Both membership paths, handoff and emergency recovery, session loss, shared-phone privacy, seven transfers, conflicting writes, replay after restart and overdue counts passed. [Case evidence](docs/06-planning/MANUAL_TESTING.md#wp02-regressions) | Pending | Pending | Pending |
| F07.1 | PostgreSQL passed standalone signup, hire, edit, restart, login and repeat hire. | Pending | Pending | Pending |
| F01.1, F01.3, F02.1–F02.3, F04.1–F04.5, F05.1–F05.3, F06.1–F06.3, F10.3–F10.4, F13.4 | Fresh [schema.sql](backend/db/schema.sql) and repeat setup passed on PostgreSQL 16.16. Signed-in pipeline, CSV, callback privacy, stop recovery and restart checks passed. | Pending | Pending | Pending |
| F01.4, F07.1, F11.3, F12.2–F12.3, F17.1 | Local navigation, employee modes, Reschedule control, booking holds and document previews only. Check reschedule persistence, external calendar and real billing separately. | Pending | Pending | Pending |
| F18.1–F18.32 | Local sign-in, signup, audit records and a sample payment preview do not establish platform acceptance. Record each [platform check](docs/06-planning/MANUAL_TESTING.md#platform-console-checks) separately. | Pending | Pending | Pending |
| Other IDs | Record evidence against the tested build and exact sub-feature. | Pending | Pending | Pending |

**2026-12-26 · Local verification.** All 122 feature IDs matched the [generated snapshot](scripts/delivery.mjs) and [browser view](tests/e2e/project-status.spec.ts). PostgreSQL 16.16 setup and restart passed. Vitest passed 122/122 tests in 24 files and Chrome passed 66/66 cases with the idle check enabled. No skips or browser retries. The [verification record](docs/06-planning/PROJECT_STATUS.md#wp02-verification) separates the full run from focused reruns and approval decisions.

Record the date, build, test business, expected result, actual result and any redacted evidence before sign-off. A failed case stays open until it passes on the corrected build. No production approval has been recorded.
