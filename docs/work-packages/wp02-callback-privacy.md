# WP02 · Callback privacy, transfers and access loss

| Field | Value |
|---|---|
| ID | WP02 |
| Status | In Progress |
| Owner | Assigned work |
| Depends on | Local implementation and [automated checks](../06-planning/PROJECT_STATUS.md#wp02-verification) passed. Independent QA, technical review and manual approval are pending. |
| Feature IDs | F01.3 → F13.4 → F04.3 → F06.2 → F06.3 → F06.1 |
| Touches | [PostgreSQL schema](../../backend/db/schema.sql), [assigned work](../../backend/api/src/routes/assigned-work.ts), [enquiries](../../backend/api/src/routes/enquiries.ts), Dashboard, Leads, Today’s work, Stops and booking |
| Scope | Verify callback ownership, transfer history, privacy and access loss on the same signed-in build. |
| Out of scope | New invitation workflows, changes to stop policy and actual calls or messages. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** A callback keeps its original deadline through repeated transfers. Staff see only the work they own now. Supervisors retain the audit.

## Baseline & risks

See the [current workspace verification and next-package gaps](WP01-WP02-REVIEW.md) for the isolated PostgreSQL run and the membership change refactor.

- **Implementation complete.** The [local checks](../06-planning/PROJECT_STATUS.md#wp02-verification) passed. In Progress covers the remaining decisions. The [callback walkthrough](../06-planning/MANUAL_TESTING.md#callback-privacy-review) defines the first signed-in review.
- **Open risk / blocker** An upgrade, pagination or a late response can expose old assignments or private fields. Target database verification and independent role checks remain open.

### Seven implementation stages

| Stage | Task | What passed locally |
|---|---|---|
| 1. Access changes | 02B | Both membership routes revoke old sessions. Restored accounts sign in again. |
| 2. Eligibility | 02B, 02C | Only active Managers and sales Staff in the same business can receive work. Review-only staff are excluded. |
| 3. Handoff | 02A, 02C | Transfer open work and remove access together. Emergency removal uses an eligible backup or Owner recovery. |
| 4. Privacy | 02B | Shared numbers preserve separate enquiries. Staff see only assigned details and generic events. |
| 5. Dashboard | 02C | Business date drives today’s count. Overdue work follows the current assignee. |
| 6. Stale views | 02B, 02C | Old tabs, Back, refresh and late replies cannot restore access or sign out the replacement account. |
| 7. Persistence and regression | 02A–02C | Fresh setup, restart, retry, concurrent transfers, worker recovery and browser tests passed. |

## Architecture & LLD alignment

- **LLD sources:** [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (read-your-writes, `business_receipts` idempotency, entity-level row locks) and [08-interfaces.txt](../04-engineering/lld-sources/08-interfaces.txt) (minimal repository ports).

## Review before sign-off

Test callback UUIDs and pipeline references separately. Preserve the original deadline across transfers. Recheck privacy on replay, refresh, old tabs and direct links.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp02) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

Checked tasks record implementation and automated coverage only. The independent [browser walkthrough](#browser-acceptance) and all three approvals remain open.

- [x] **02A · Verify storage and scope · F06.3** Install `schema.sql` on a fresh disposable database. Confirm that setup refuses an incompatible populated test schema and leaves it unchanged.\
  **Command / check** Follow [test setup](GUIDE.md#test-setup). Run `npm run review:wp01-02` for repeated schema initialization and the [PostgreSQL checks](../../tests/integration/db/business.postgres.mjs) including API restart on isolated fixtures.\
  **Done when** Business keys, owners, deadlines, history, receipts and stop evidence survive without duplicates. Existing data stays untouched.

- [x] **02B · Check response privacy · F01.3, F13.4, F04.3** Compare Manager and Staff payloads for dashboard, leads, tasks, enquiries, timeline, search, history, stops and booking.\
  **Command / check** Run `npx vitest run tests/acceptance/assigned-work.acceptance.test.ts` after compile. Inspect every page, replay a request key and try a stale version and foreign record.\
  **Done when** Managers retain history and receipts. Staff see current work and generic timestamps without private notes, named transfers, reasons, backup keys or names. Replay writes once, stale writes return 409 and foreign records return 404.

- [x] **02C · Verify access loss · F06.2, F06.1** Exercise reassignment and deactivation with open details and pending edits.\
  **Command / check** Run `npm run test:e2e -- tests/e2e/assigned-work.spec.ts --workers=1` and the [late-response tests](../../tests/integration/api/team-lifecycle.test.ts). Repeat the [enquiry walkthrough](../06-planning/MANUAL_TESTING.md#enquiry-work-review) during independent review.\
  **Done when** Restricted details, counts and editors clear when access changes. Late replies, Back, reload and old links cannot restore them. A late denial cannot sign out a different active account.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/dashboard` | `exists` | Visible callback summaries with dashboard permission |
| GET | `/v1/leads`, `/v1/leads/:id`, `/v1/leads/records/:id` | `exists` | Scoped lead list and authorized enquiry/record details |
| GET | `/v1/enquiries`, `/v1/enquiries/:id`, `/v1/enquiries/:id/timeline` | `exists` | Visible enquiries, callback details, and timeline |
| GET | `/v1/tasks`, `/v1/tasks/:id`, `/v1/tasks/:id/history` | `exists` | Visible tasks, detail, and supervisor-only transfer history |
| POST | `/v1/tasks`, `/v1/tasks/:id/reschedule` | `exists` | Atomic callback creation and deadline rescheduling |
| POST | `/v1/enquiries/actions`, `/v1/enquiries/stop-status`, `/v1/leads/search` | `exists` | Scoped enquiry actions, stop lookup, and pipeline search |
| PATCH | `/v1/tasks/:id` | `exists` | Transfer callback ownership with `expected_version` |
| GET | `/v1/team/members`, `/v1/team/access` | `exists` | Check membership eligibility and Owner work preview |
| PATCH | `/v1/team/members/:membershipId` | `exists` | Change role, deactivate with a successor when necessary, or restore access |
| POST | `/v1/team/access` | `exists` | Apply planned or emergency changes and restore coverage |

## Browser acceptance

Independent review is pending. Follow the [full walkthrough](../06-planning/MANUAL_TESTING.md#callback-privacy-review), including two overdue dashboards, reactivation and recovery. Record each result separately.

- [ ] **Manager and Staff** In separate Chrome profiles, sign in as Meera Rao and Diya Patel. Meera assigns herself a synthetic 5 pm IST callback for Kavya with a private test marker → Diya cannot see the work.
- [ ] **Manager** Alternate ownership seven times using **Shift change**, ending with Diya. Replay one request with the same key → The single Assignment history list shows exactly seven transfers, one task and the original 5 pm deadline.
- [ ] **Staff** Reload and inspect the listed screens and responses. Exercise a permitted task action and try supervisor history → Current work is usable. No private marker, named transfers, reasons, backup label, key or name appears. Supervisor history is denied.
- [ ] **Manager → Staff** Transfer back to Meera, then follow Diya’s existing link → Access disappears on refresh. Meera retains the audit.
- [ ] **Owner** Return the task to Diya, then deactivate her with a valid successor. Try Back and reload as Diya → Access to that business ends. Reactivate and sign in afresh. The successor still owns the work.
- [ ] **Shared phone** Recheck a shared-number stop and supervisor history → Restrictions persist without revealing another person to Staff.
- [ ] **Cleanup** Sign out of all profiles and select a fresh disposable business → The next run starts with separate records.

## Manual QA steps

1. Use the [same profiles and build as WP01](../06-planning/MANUAL_TESTING.md#prepare-business-accounts). Confirm the business and role after each login.
2. Follow [the ten WP02 steps](../06-planning/MANUAL_TESTING.md#callback-privacy-review) in order. Count the first two handoffs toward seven. Use separate records for conflicts and removal.
3. Compare [responses](../06-planning/MANUAL_TESTING.md#wp02-response-checks) with each screen. Record [six base cases and 14 regressions](../06-planning/MANUAL_TESTING.md#wp02) separately. Keep controlled replay and clock checks distinct from manual results.

## Evidence & sign-off

| Record | Engineering result and pending decisions |
|---|---|
| Cases | [02A, 02B and 02C](../06-planning/MANUAL_TESTING.md#wp02) have automated evidence for six base cases and [14 regressions](../06-planning/MANUAL_TESTING.md#wp02-regressions). Record independent results against each ID. |
| Storage decision | [Current schema](../04-engineering/DATABASE_DESIGN.md#installed-schema) allows a missing assignee during recovery. Coverage events record entry and exit. Both membership routes preserve deadlines and revoke sessions in the same transaction. |
| Candidate | 2026-12-26 · working tree based on `1053d1a` · [schema checksum and commands](../06-planning/PROJECT_STATUS.md#wp02-verification). Pin the review build before sign-off. |
| Test context | Disposable PostgreSQL 16.16, authenticated Owner, Manager and Staff accounts, review-only and foreign membership checks, separate Chrome profiles and shared tabs. |
| Commands and exit codes | Typecheck, repeat setup, worker, business drill, repository checks and Playwright exited 0. Vitest 122/122 and Chrome 66/66. No skips or browser retries. |
| Counts observed and results | Seven transfers, one callback, version 8 and original deadline after replay. Separate race produced one event and one 409. Overdue counts moved from 1 to 0 and 0 to 1. Staff lost the old detail. |
| Evidence | [PostgreSQL drill](../../tests/integration/db/business.postgres.mjs) · [ownership tests](../../tests/integration/api/callback-ownership.test.ts) · [browser tests](../../tests/e2e/assigned-work.spec.ts). Independent evidence pending. |
| Follow-ups logged | Repeat the walkthrough on the identified build. Confirm the target installation separately. Retained database upgrades and live dispatch remain outside this result. |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
