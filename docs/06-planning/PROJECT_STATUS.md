# reachOut · Release evidence

[WP01 and WP02 workspace review](../work-packages/WP01-WP02-REVIEW.md#verification-record) records the latest scoped rerun, the unresolved approvals and the handoff to WP03. Use the [manual walkthrough](MANUAL_TESTING.md#wp01-and-wp02-manual-testing) to collect evidence for both packages. The previous build records below retain their original counts.

**API evidence.** See the [checked route inventory](../04-engineering/API_SPECIFICATIONS.md#registered-routes). The [previous dependencies](../99-archive/PROGRESS_0-15.md#pre-cleanup-dependency-audit) are historical. The [feature register](../../FEATURE_LIST.md) owns implementation status. Earlier test results below describe the builds tested at the time.

[Roadmap and progress](../../PROGRESS.md) · [Release stages](../01-product/V1_SCOPE.md#stage-matrix)

Use this register for supporting evidence and open release risks. The [feature list](../../FEATURE_LIST.md) describes scope. Its section numbers carry no QA or release decision. Earlier estimates, local tests and examples below are historical. Only [Progress](../../PROGRESS.md) sets the active phase. Production access, provider results and billing still need verification.

## Documentation verification

The [case index](MANUAL_TESTING.md#acceptance-cases) maps 90 assigned and 32 deferred features. TC-WP01 covers three tooling tasks. The [13 briefs](../work-packages/README.md) cover 44 tasks and reference all 45 registered operations including the OpenAPI document. The [installed diagrams](../04-engineering/DATABASE_DESIGN.md#installed-schema) distinguish 33 tables from the balance view.

The generator check passed. Nine tests passed across [register order](../../tests/unit/progress.test.ts), [route inventory](../../tests/integration/api/route-inventory.test.ts) and [database setup](../../tests/integration/db/schema.test.ts) on a fresh PostgreSQL 16.16 instance. The initial browser command lacked a disposable database and stopped during setup. With a fresh isolated database all six [Progress browser checks](../../tests/e2e/project-status.spec.ts) passed, including ordering, three screen widths and role restrictions. These focused checks grant no manual or release approval.

## WP02 verification

**2026-12-26 · Local engineering checks passed.** The working tree was based on `1053d1a` and included uncommitted changes. Use one identified build for independent QA, technical review and manual approval. All three are pending. The [six base cases and 14 regressions](MANUAL_TESTING.md#wp02) cover WP02. The linked [logout regression](MANUAL_TESTING.md#wp01) belongs to WP01.

| Check | Observed result |
|---|---|
| Database | Fresh disposable PostgreSQL 16.16 with pgvector. `npm run db:init` passed twice. [Schema tests](../../tests/integration/db/schema.test.ts) rejected incompatible installations without rewriting them. Existing development and production databases were untouched. |
| Repository | `npm run typecheck`, `npm run check` and `npm run worker:once` exited 0. Lint, dependency and transaction boundaries, delivery parity and production build passed. The main web bundle triggered a size warning at 568.70 kB. |
| Vitest | 122/122 tests passed in 24 files. This count is separate from the 122 feature IDs. |
| [Playwright](../../tests/e2e/) | 66/66 passed in Chrome with one worker in 7.2 minutes. No skips or retries. Includes the optional idle check, zero hidden-tab reads over 30 seconds, all six Progress tests and all five assigned-work tests. |
| [PostgreSQL drill](../../tests/integration/db/business.postgres.mjs) | Owner signup, separate business, Manager and Staff sign-in, 40 reads in five batches of eight concurrent requests, deactivation, downgrade and fresh login after restart passed. Seven transfers produced version 8, seven history entries and an unchanged deadline after replay. Competing transfers produced one success, one conflict and one event after restart. |
| [Access and coverage](../../tests/integration/api/callback-ownership.test.ts) | Both member routes moved open enquiries and callbacks together. Invalid successors left work unchanged. Emergency backup and Owner recovery, shared-number isolation, transfer versus removal and business midnight passed. |
| Follow-up checks | After the final timing and test adjustments, typecheck, lint, the expanded restart drill and 30 targeted tests in five files passed. These reruns are excluded from the total of 188 suite tests. |

**Schema reference.** The SHA-256 of the [current schema](../../backend/db/schema.sql) with LF line endings is `b0fb7c4c482e1cf06b64c17ba36596ea9176241d9100890fe6730ad8d8fb0723`. Compare the review database installation with this file before sign-off.

**Recovery finding.** A business row lock blocked stop recovery during a concurrent read and caused a 503. Callback writes now share the business access lock. Replay passed with the separate reader holding its share lock, including standby and the quiet window. Earlier connection and browser incidents below are separate observations.

**Limits.** The tests used real login sessions and isolated PostgreSQL data, with controlled fixtures for some cases. The late-response check used a delayed client response. A retained database upgrade, independent manual checks, reschedule persistence, live calls and provider actions remain unverified. See [WP02 sign-off](../work-packages/wp02-callback-privacy.md#evidence--sign-off).

## Local stop recovery

The [PostgreSQL business drill](../../tests/integration/db/business.postgres.mjs) exercises emergency stop redelivery without a synthetic membership, worker standby, a three-minute verification window with timer jitter and the independent outbound pause. It also checks bounded import cleanup. This is single-host evidence. Production pool capacity, recovery across hosts and provider reconciliation remain open.

## Browser regressions

**Current database setup.** Run `npm run db:up` and then `npm run dev`. The launcher initializes or verifies the `reachout-db` Docker database on port 5440. The API and worker require the checksum of [schema.sql](../../backend/db/schema.sql). Repeating setup preserves a matching installation. A mismatch blocks startup and leaves the database untouched.

**Signed-in tests.** The [business server](../../tests/helpers/business-server.ts) uses real API registrations and isolated PostgreSQL schemas. Employee access, lead imports and staff changes use real sessions. The [recovery test](../../tests/acceptance/durable-stops.acceptance.test.ts) restores independent evidence into a fresh PostgreSQL schema.

**Earlier run on 2026-12-26 · Single Postgres auth repository, multi-env config, `pgvector`, and web onboarding.**
- **Config & Cloud DB:** `backend/config` now branches on `APP_ENV` (`local | staging | production`), supporting both local Docker `pgvector/pgvector:pg16` (`compose.yaml`) and AWS Lightsail/RDS PostgreSQL (`?sslmode=require`) with a 2000 ms default pool acquire timeout.
- **Storage** · The API and signed-in tests use the same PostgreSQL repositories. Each test owns its schema. [Setup](../../backend/db/src/setup.ts) accepts an empty database or a matching installation.
- **Web UI:** Added Landing Page (`/`), split-screen Login (`/login`), and Owner Sign Up (`/signup`) using `tokens.css` theme variables + Tailwind CSS v4, updated the sidebar profile/scrollbar styling, and upgraded `ChatTab.tsx` to a real-time scrollable chat view.
- **PostgreSQL 16.16 verification** · On a fresh local `pgvector/pgvector:pg16` instance, `npm run typecheck`, two runs of `npm run db:init`, the [business drill](../../tests/integration/db/business.postgres.mjs), `npm run worker:once` and `npm run check` passed. All **113 tests in 23 files** passed, including connection exhaustion, cross-business author rejection and preservation of revision history after deactivation. The build reported a 566.48 kB main bundle warning.
- **Browser verification** · The roadmap changed during an earlier run and the ordering check failed. After the update, all **62/62** Chrome cases passed on a fresh PostgreSQL 16.16 instance in 7.2 minutes with one worker, no skips and no retries. The unchanged ordering check compared all 122 IDs. The 30-second hidden-tab check observed no reads. One generic API failure appeared during the representative redirect case. Five additional runs with error and response diagnostics passed without a logged 503. The original cause and client response remain unconfirmed.

**Earlier browser evidence on PostgreSQL 17.12.** The initial run had 59 failures, including a signup 503. The corrected run passed all 61 cases plus the optional pipeline idle check.

| Check | Observed result before the register update |
|---|---|
| TypeScript and repository checks | `npm run typecheck` and `npm run check` passed. Vitest passed 103 of 103 tests across 19 files. Lint, dependency boundaries and web build passed with a bundle-size warning. |
| [Playwright](../../tests/e2e/) | Chrome, fully parallel mode with two workers, zero retries, 62 passed in about four minutes. No skips. Includes separate sign-ins, team changes, callback privacy, manual entry, CSV, pipeline navigation, stop recovery, local bookings, employee drafts, protected project pages and print previews. |
| [Business persistence](../../tests/integration/db/business.postgres.mjs) | Fresh owner signup, Manager and Staff access, five waves of eight authenticated reads without client retries, manual lead replay, denied and cross-business reads, stale and concurrent transfers, downgrade and revocation passed. Restart and fresh login retained the lead, draft, private note, assignment and history. |
| [Signed-in replay](../../tests/integration/db/business.postgres.mjs) | Signup, concurrent replay, restart, reassignment, privacy and access changes use disposable PostgreSQL. |
| Existing local database | Verify the installed schema checksum before startup. Keep existing data separate from disposable checks. |

**Intermittent 503s.** Cold connections exceeded the admission window. The API now warms its pool before serving and retains idle connections. Only admission timeouts before work begins get bounded retries with jitter. See [connection limits](../05-operations/CONFIGURATION.md#local-setup-and-configuration). The corrected runs had no unexpected 503s. Deliberate outage tests still exercise failures. Production capacity and the original five-worker load remain unverified.

**Coverage limits.** [Browser setup](../../tests/e2e/business.ts) uses real sessions and PostgreSQL. Some scenarios seed records or inject network and journal failures. Fault injection stays in tests. Browser and acceptance checks exercise the application routes. A visible Reschedule control does not establish a saved deadline after restart. Calendar reconciliation, live dispatch, payments, independent QA, technical review and manual acceptance remain open.

**Progress synchronization history.** The 18 corrected status labels were synced on the 110-ID build. Typecheck and `npm run check` passed, including 103 Vitest tests. The two-worker Chrome run passed 58 of 62 cases. Callback detail, employee hiring and two CSV checks timed out. All 62 passed on a fresh PostgreSQL 17.12 database with one worker and unchanged assertions. Parallel reliability remains open.

**Earlier 122-ID register check.** The [generator](../../scripts/delivery.mjs) and [browser parity test](../../tests/e2e/project-status.spec.ts) check all 122 IDs in [package order](../../PROGRESS.md#work-packages-in-build-order), including all 32 platform entries. The [frontend snapshot](../../frontend/src/features/project/progress.ts) preserves register titles and statuses. `node scripts/delivery.mjs --check` and `npm run check` passed with 106 Vitest cases. The focused `tests/e2e/project-status.spec.ts` run passed 6/6 in Chrome with one worker on disposable PostgreSQL 17. It covered 360, 800 and 1440 px, reload and role restrictions. The full browser result for the single schema is recorded above.

**Storage verification.** The [schema tests](../../tests/integration/db/schema.test.ts) cover repeat installation, data preservation, isolation and drift. The [stop recovery test](../../tests/acceptance/durable-stops.acceptance.test.ts) checks restoration and replay. A retained production database needs its own recovery drill.

## 2. Verification

### Phase 1 access evidence

The [WP02 verification](#wp02-verification) adds revocation, recovery, assignment privacy and time-based dashboard checks to the earlier baseline below.

The [access review](../../FEATURE_LIST.md#phase-1-access-today) covers the current password build. **25 tests passed across five suites** in the focused local run. These were automated tests using isolated stores. No live sender, browser walkthrough, standalone PostgreSQL restart or manual acceptance was verified in that run. The later [PostgreSQL run](#employee-build-evidence) verified owner signup and login after an API restart.

| Evidence | What it covers | Still open |
|---|---|---|
| [Auth and RBAC](../../tests/integration/api/auth-rbac.test.ts) and [employee access](../../tests/integration/api/employees-auth.test.ts) · 5 tests | Signup, login, refresh rotation, current user, Platform Admin setup, team permissions and employee isolation including Test chat | Invitation-only access, Resend OTP, privileged MFA and recovery, switching businesses, delegated grants and full revocation coverage across roles |
| [Assigned work](../../tests/acceptance/assigned-work.acceptance.test.ts) and [PostgreSQL checks](../../tests/integration/db/business.postgres.mjs) | Authenticated scope, transfer history, private fields and revocation | Follow the [manual check](MANUAL_TESTING.md#callback-privacy-review). See [authenticated team cases](#browser-regressions) for later invitation and access tests. |

Team & Roles supports [local invitation issue, resend, revoke, review and acceptance](../work-packages/wp03-team.md#phase-4-invitation-lifecycle). Direct staff creation is retired. Verified recipient identity and email delivery remain open. The [local account checks](MANUAL_TESTING.md#local-access-checks) do not authorize production access.

**Provider evidence.** [F18.19 and F18.20](MANUAL_TESTING.md#f1819--provider-settings) are marked Missing. Provider selection is separate from the planned model, knowledge, tool, connector and voice settings (F18.23–F18.27). The [third-party guide](../05-operations/THIRD_PARTY_APPS.md) preserves the original review. [Setup requirements](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) and [cost options](COSTS.md#cost-options) are planning inputs. No smaller host, alternate sender, voice tier or fee reduction has been verified by this comparison. No selection, purchase, live traffic or production result is implied. Keep D04–D07 and BD19 open pending their required evidence.

**Access evidence.** Use the [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) for each ID. Record which role was tested, its business or platform scope, any specific permission, the allowed result and the denied result. Keep the approval of the role policy open until evidenced. A local account example cannot verify a planned grant.

**Admin settings evidence.** Follow [responsibilities by phase](../../FEATURE_LIST.md#platform-admin-by-phase). Record which role changed the platform limit and which role chose the business value. Separate the cross-business denial test from the owner, manager, operations and finance checks. Use the [settings matrix](../05-operations/CONFIGURATION.md#who-controls-each-setting) and [manual checks](MANUAL_TESTING.md). A configurable field does not approve its production value. Keep pending decisions on retries, staffing, limits, reporting and commercial terms open until their own evidence is recorded.

**Language evidence.** F18.7 controls the catalog and F03.5 controls one business’s selection. Record F07.7 and F08.1, F08.2 results for the exact voice, language and revision. F03.4 and F09.2 verify the line and switching. A pilot result for one language cannot approve another.

**Test matrix.** See §14 for stage-specific checks. Numeric timing, transfer attempts and score thresholds are proposed evaluation fixtures pending BD06, BD09 and BD15. Zero critical safety failures remains mandatory. Automate PRD T01–T12 against the API and real staging database. Evaluate 50 controlled scenarios per language per shortlisted platform, with 15 isolated safety cases, including refusal of unsolicited calling, 15 requested follow-ups and 20 inbound calls. For the initial two languages and two vendors that is 200 cases, including 60 isolated policy checks. Only the remaining 140 cases may exercise approved test lines. Native reviewers label intent, language, agreed time, action and saved state. Include accents, background noise, mixed English, refusals and interrupted opt-outs.

| Check | Release requirement |
|---|---|
| Customer protection | Pass all 12 critical scenarios. Zero unauthorized dials, missed opt-outs, duplicates, disclosures or invented promises. One critical incident pauses the affected flow. |
| Conversation | Proposed 48/50 correct next actions per language with at least 93% per workflow. Separate policy checks from actual calls. Use only actual test-line calls for voice timing. End-of-speech to audible response at most 1.5 seconds median and 3 seconds at the 95th percentile. |
| Operations | At least 95% of eligible callbacks start within five minutes. At least 90% of staffed transfer attempts bridge successfully. Target 80% of eligible FAQ calls resolved without transfer or same-issue recontact in 24 hours. |
| Pilot expansion | Review the first 20 live inbound calls per language. Split eligible follow-ups by language and source between AI and staff. Exclude fixture traffic from this comparison. |

Use the [customer journey cases T01–T12](../01-product/PRD.md#customer-journey-acceptance-tests) in each selected language. Keep the results with the reviewed build.

**Critical tests are mandatory.** Require all twelve scenarios to pass. A passing average cannot override an unauthorized dial, missed opt-out, disclosure, duplicate call or false promise. Test each affected path in each selected language after a correction. If suppression integrity is uncertain, stop all outbound calls until reconciliation succeeds.

### Employee build evidence

**Phases 1–2 · Standalone employee persistence passed.** Employee ownership uses `businesses` and active membership. The following evidence came from disposable PostgreSQL 17.12 databases.

| Check | Observed result |
|---|---|
| Fresh database | Owner signup returned 201. The new business had one membership, a zero-balance wallet and a trial subscription. The directory returned 200 and an empty list. |
| Hire and edit | Created one Instant employee at revision 1. Updating the opening line saved revision 2. Both requests returned 200. |
| Backend restart | Signed out, stopped the API, started a new process against the same database and signed in again. Login returned 200 for the same business. The complete saved configuration matched, including the edited script. |
| Retry | Repeated the original hire with the same ID. PostgreSQL still held one employee, two revisions for that business. |
| Repeated setup | The [schema tests](../../tests/integration/db/schema.test.ts) check that repeat setup preserves employee revisions and rejects an incompatible database. |

**Regression coverage.** See [authentication and RBAC](../../tests/integration/api/auth-rbac.test.ts), [employee access](../../tests/integration/api/employees-auth.test.ts), [drafts and revisions](../../tests/integration/api/employees.test.ts) and [schema safety](../../tests/integration/db/schema.test.ts).

**Still open.** No existing development or production database was changed during verification. The [manual walkthrough](MANUAL_TESTING.md#standalone-employee-persistence), callback privacy review, independent QA, deployment and recovery checks remain open.

[Phase 1](../../PROGRESS.md#phase-1) includes password sign-in, basic team management and employee access. The [later browser run](#browser-regressions) covered signed-in leads and internal project pages. The employee tests do not settle staff privacy.

[Phase 2](../../PROGRESS.md#phase-2) has a local employee editor and database. An earlier build passed 94 automated tests across the project and 13 browser checks across employee and progress screens. Build, type checks and lint passed. Those historical counts are separate from the nine targeted tests above.

| Evidence | What passed | What remains open |
|---|---|---|
| [Directory and hiring](../../tests/e2e/employee-directory.spec.ts) | Three modes, distinct IDs for matching names, reopening after login, saved audience, search and archive recovery | Verified phone numbers, sources, campaigns and actual call routing |
| [Employee editor](../../tests/e2e/employee-detail.spec.ts) | Navigation, script preview, training entries, actions, outcomes, language and voice controls on desktop and mobile | Knowledge retrieval, model responses, voice delivery, actions and approval |
| [Persistence](../../tests/integration/api/employees.test.ts) | PostgreSQL with a new connection pool after restart, restart, owner and manager sharing, tenant and role denials, revision conflict, invalid input and database constraints. Standalone owner restart and repeat setup passed above. | Deployment and recovery, production access and independent review |
| [Progress view](../../tests/e2e/project-status.spec.ts) | Read-only feature labels, navigation and role restrictions | Recheck generated labels after status changes. Use the [build register](../../FEATURE_LIST.md#master-feature-index) for current implementation status. |

**Additional local evidence.** The [employee route](../../backend/api/src/routes/employees.ts) uses read permission for list and keyword-based Test chat, and write permission for creating or editing a draft. The [editor](../../frontend/src/features/employees/employee.ts) includes Test chat and Connectors. The saved connector list does not establish OAuth or tool execution. The earlier run counts above do not establish coverage for these additions. Check [local roles and planned grants](../../FEATURE_LIST.md#current-access-and-planned-roles) and keep [new checks](MANUAL_TESTING.md#saved-employee-checks) pending.

**Chat readiness · Planned.** The [current screen](../../frontend/src/features/employees/ChatTab.tsx) passes recent turns. The handler does not use them to answer follow-ups. Keep the model conversation, source approval, calendar receipt, matching lead update and [text review](MANUAL_TESTING.md#chat-acceptance) open. No new test outcome or voice authorization is recorded by this plan.

**Phase 4 · F07.2 remains planned.** [7 stages and 17 subtasks](../../FEATURE_LIST.md#72-business-knowledge) · **0 complete · 7 partial · 10 missing.** Partial support covers employee entries, role checks, text imports, draft history, source labels, basic tests and chat timing. Stage 3 targets the first cited answer from approved text. Imports, vector and hybrid comparisons follow. Run evaluation and monitoring from Stage 1 through final review in Stage 7. All [knowledge checks](MANUAL_TESTING.md#phase-4-knowledge-checks) remain open.

[Manual decisions](../../PROGRESS.md#manual-test-results) remain pending. No call, payment or release was approved.

## 3. Decisions before release

| Owner | Decision | What waits for it |
|---|---|---|
| Business owner | Product, regions, spoken brand, prices, exclusions, qualification rule and definition of a successful sale. | Publishing sales scripts and evaluating conversion. |
| Sales lead | Working hours, holiday calendar, sales queue, transfer numbers, appointment length and callback owner. | Live handoff and appointment promises. |
| Business and carrier | Source of each prospect list, permission evidence, approved categories, calling windows, outbound numbers and automated calling approval. | Requested callbacks, Instant and Bulk for each approved source and purpose. Unsolicited first contact is excluded. |
| Operations | Monthly volume, spend ceiling, provider contract and human performance baseline. | Live callback capacity and expansion. |
| Privacy owner | Verification method, required notices, data access, storage location, retention and deletion schedule. | Use of real customer records and recording features. |

## 4. Handover

- **Business owner** supplies the offer, verified lead-source examples, approval evidence, target volume, hours, escalation numbers and human conversion baseline.
- **Engineering lead** delivers the repository, architecture decisions, OpenAPI specification, schema, alerts, restore instructions, vendor configuration inventory and a rollback drill record.
- **Voice engineer and native reviewers** deliver the two script versions, pronunciation list, provider comparison, redacted test outcomes and an exception list by language.
- **Operations lead** owns the daily blocked-call report, missed commitments, disputed bookings, provider invoice comparison, complaint response and release switches.

**Phase 10 checks.** Verify an inbound Telugu call and a switch to Hindi. Check booking, changes, attendance and call history separately. For requested callbacks, demonstrate scheduling, a reschedule, eligibility, pause and an opt-out that survives reimport. Verify dispatch and retry on an approved line. Close only the covered purpose. An imported list never grants permission to dial.

## 6. Platform and billing release checks

The historical eight-week estimate covered the calling pilot. Follow the [twelve phases](../../PROGRESS.md#phases) for current work. Platform administration and subscription billing have design specifications only. Re-estimate implementation and gateway onboarding before committing to launch. Check F16.3, F16.4 spending limits alongside BIL03, then verify F18.1 totals and F18.6 audit entries with the payment results. Keep live billing off until these additional checks pass. The [Flex and Growth analysis](COSTS.md#flex-and-growth) adds planned wallet checks. Prepaid balances, recharge events, model changes and reconciliation remain unverified. Growth v2 remains the sandbox example. No approved tariff, customer purchase or realized margin follows from these figures. Earlier documentation review steps retain their original numbering. They are independent of the twelve delivery phases.

| ID | Check | Evidence required |
|---|---|---|
| BIL01 | Isolation | Owner cannot fetch another business’s invoice. A platform grant alone cannot open a lead. Representatives cannot change plans. |
| BIL02 | Contract history | A seeded Growth term resolves its original price and feature set. No user can edit the published price. |
| BIL03 | Quotas | Concurrent seat invites and minute reservations cannot exceed allowance. Block a sixth active seat on the five-seat test plan. Expired access never bypasses opt-outs. |
| BIL04 | Checkout | Redirect grants nothing. Replayed events count once. Two distinct captures remain visible with one accepted settlement and one term. Wrong environment, currency or tenant is quarantined. |
| BIL05 | Recovery | A pending attempt cannot be retried. A verified failure can retry on the same invoice. Old failure events cannot undo settlement. |
| BIL06 | Lifecycle | Trial expiry, renewal, cancellation withdrawal and cancellation at cutoff each apply once. No renewal after cancellation. |
| BIL07 | Refunds | Duplicate provider refund events affect net collections once. No console refund initiation. |
| BIL08 | Suspension and routing | Payment cannot restore an administratively suspended business. Test events cannot grant live access. |

Confirm gateway, commercial prices, trial duration, invoice requirements, failed payment policy, metering and refund rules with the business owner before production.

## 7. Additional V1 acceptance checks

| Gate | Evidence |
|---|---|
| Draft and staff checks | Compare observed model and voice output. Check all four cases per language on approved staff lines. Require verified evidence for actions. Previews have no customer effects. Edits invalidate prior approval. |
| Task owner | Reject inactive, stale and cross-business transfers. Successful reassignment keeps one task, deadline and history. |
| Booking confirmation, optional | Off, unverified, declined, expired, blocked or cancelled means zero sends. One approved request plus duplicate events yields one provider submission. Unknown status never redials or resends. Failure leaves the confirmed booking and each callback objective unchanged. |
| Usability | Test mobile picker with keyboard open, separation of booking and stop, phone billing layouts, 1280 px business list and readable stale-data prompt. |
| Minimal platform | P01 approved provider selection and masked gateway status, P03 feature and audit detail and P08 reconciliation are accessible only to authorized roles. Verify platform-only access cannot launch a business campaign. Verify direct credential editing, operator-initiated plan switching and direct refunds are unavailable. |

These checks are proposed. Record engineering tests, provider approvals and visual accessibility results separately.

## 8. Pre-coding and service evidence

| Evidence | When | Acceptance |
|---|---|---|
| Owner and decision log | Kickoff | Record open decisions and accountable roles from Build readiness. Never store credentials in the log. |
| Event and identity tests | First engineering slice | A shared number does not merge people. Duplicate source records and delayed events create no extra action. Test actors cannot cross businesses. |
| Recovery drill | Before live use | Pause a nonessential destination, hold an uncertain booking, verify safe inbound fallback, reconcile outstanding work and recover with no extra call. |
| Support rehearsal | Before pilot | One owner handles a masked complaint, sends a status update through the agreed channel and records escalation and resolution. |
| External connector proof | Only before enabling a future connection | Validate account scope, field mapping, automation side effects, retry, conflict handling, revocation and disconnection with a sandbox. |

No external CRM, plugin marketplace or MCP server is a launch dependency.

## 9. Architecture acceptance · D03

[ADR 001](../04-engineering/ADR_001_MODULAR_MONOLITH.md) records the V1 decision. Run these checks with the API and worker as separate processes, a disposable PostgreSQL database and controlled provider adapters. The following are required outcomes, not recorded results.

| Test | Required evidence |
|---|---|
| ARC01 · Transaction rollback | Inject a failure between booking confirmation and callback closure. Neither local change nor its event commits. The earlier hold survives and reconciliation completes once. |
| ARC02 · Competing workers | Race two workers and expire one claim. Each attempt ordinal for one revision yields one authorization. Only a qualifying verified no-answer can create a distinct bounded retry. Stale claim tokens cannot complete a newer lease. |
| ARC03 · Stop race | A stop before authorization prevents submission. A stop during an in-flight attempt blocks future attempts and records provider cancellation or reconciliation. |
| ARC04 · Unknown provider outcome | Crash after the carrier or calendar accepts a request. Restart, resolve using the original reference and verify no blind repeat. |
| ARC05 · Outbox replay | Restart after delivery but before acknowledgement. A repeated event causes no second business change or duplicate notification. |
| ARC06 · Resource isolation | Under a reporting backlog, measure real phone response latency separately from API timing and verify due callbacks meet the [service targets](../05-operations/SERVICE_QUALITY.md). |

## 10. Phase 1 engineering checks

ARC07–ARC10 extend the [architecture decision](../04-engineering/ADR_001_MODULAR_MONOLITH.md). Run local tests using two isolated businesses and instrumented fake providers. Use real PostgreSQL connections for lock and pool tests. Repeat recovery with staging SQS and measure phone performance before live enablement. Record actual results in the [build evidence log](BUILD_READINESS.md).

| ID | Test | Required evidence |
|---|---|---|
| ARC07 | Barrier-synchronize stop, callback replacement, inbound hold and dispatch across separate database connections. Include two contacts sharing a phone and a move between two phones. | Ordered lock trace with no job-to-phone inversion, at most one active promise per enquiry and one active or unresolved outbound attempt per business phone, no authorization after a committed stop and no cross-business change. Inject 40P01 and 40001 to verify bounded retries of local work only. |
| ARC08 | Compile a valid scheduling write and negative fixtures for a billing join, root database import, raw SQL escape and private cross-module import. | Valid fixture passes. Foreign table access fails type checking. Lint and dependency fixtures fail for the intended rule. One rollback spans both module views. |
| ARC09 | Saturate ordinary API and worker lanes independently and together, including rolling overlap. Test missing caps, invalid reserves and an over-budget rollout. | Record peak sessions by role. At test defaults ordinary traffic occupies at most five API and three worker slots. Live tools and recovery still acquire reserved capacity. Reject unsafe configuration. Verify acquisition timeouts, release on cancellation and ARC06 phone measurements. |
| ARC10 | Start with visible, delayed, in-flight, duplicate and dead-letter records. Crash after commit before SQS delete. Test denied SQS access, missing gate volume, expired coordinator, failed producer and a new stop at the last sample. | No dispatch claim or carrier submission while closed. One durable receipt per operation. Reject stale workers. Verify a full clean observation window after the final fault, then allow only freshly eligible jobs. Preserve inbound help, replay and the independent live switch. |

Capture timestamps, environment, process counts, pool limits, gate generations and masked receipt references. A mock run cannot establish staging queue behavior or real phone latency.

## 11. Independent review register

**Phase 1 baseline · 33 findings.** C = Critical, H = High, M = Medium, L = Low. All begin open. Recommendations below are candidates. For each ID, record design approval, then the acceptance result and an evidence reference in [Build readiness §5](BUILD_READINESS.md#5-evidence-log). Close only after review of that evidence. Documentation-only findings can close by inspection. Operational findings require actual observations. Failed or stale evidence reopens the relevant gate.

Source shorthand uses the corresponding file name, e.g. DB = DATABASE_DESIGN, API = [API_SPECIFICATIONS](../04-engineering/API_SPECIFICATIONS.md#registered-routes), System = SYSTEM_DESIGN, Scope = V1_SCOPE, UX = UX_DESIGN, Status = PROJECT_STATUS, Quality = SERVICE_QUALITY, Build = BUILD_READINESS. D numbers refer to decisions in Build §§1 and 6, which assign accountable roles. The last column names the validation dependency. “Local” means no external provider proof is required for that particular finding.

### Critical · block the affected live capability

| ID · source and cause | Module and concept · proposed resolution | Alternative and trade-off | Acceptance scenario | Decision and evidence |
|---|---|---|---|---|
| C01 · PRD §9.6 I2, API §§23, 33. No trusted transition to verified | Identity, session and contact. Bind time-limited staff proof to subject and action | Keep all private work with staff, fewer automated resolutions | Same phone, different person, expired evidence or changed speaker discloses nothing. Stop still works | D05 · privacy sign-off and shared-phone tests |
| C02 · API §§23, 27–28, DB §4.1. Deployment ownership implicit | Telephony, route assignment. Authenticate live requests and resolve one active tenant mapping | Dedicated provider account per tenant costs more | Swap route, account or deployment and replay old start. No cross-tenant read or write | D04 · signed account and real hook tests |
| C03 · System §§43–46, ARC10. Empty queue cannot prove a restored history | Leads, suppression receipts. Prove all accepted stops from independent history through recovery cutoff | Keep outbound disabled pending manual reconstruction, longer outage | Restore before a normal committed stop with empty queues and lost host. Stay closed until the stop is reapplied and verified | D09, D14 · restore drill and independent stop |
| C04 · DB §§6,7.2, PRD §9.8. Per-revision uniqueness misses shared phones | Scheduling and telephony. Reserve a business phone across active and unknown outbound attempts | Serialize all business calls, lower throughput | Two contacts, concurrent jobs, lease loss and new revision yield at most one unresolved submission | D02, D10 · concurrent staging trace and carrier report |
| C05 · API §§23, 28–29, DB §7.2. Provider ID may be lost | Telephony, intent and attempt. Require authenticated correlation by stable request reference | Quarantine for manual investigation, possible missed callback | Drop accepted response and webhook. Resolve original attempt or remain unknown with one owner and no redial | D04 · account-specific lookup and bill |
| C06 · PRD §13, Configuration §5. Application settings cannot control all provider copies | Privacy and calls. Verify capture, transfer legs, retention, access, deletion and notices per vendor | Staff-only synthetic evaluation delays pilot | Inspect a controlled call across dashboards, exports and logs. Confirm approved settings and deletion evidence | D05 · vendor terms, settings and privacy approval |
| C07 · PRD §9.8, Configuration §5. Request alone cannot determine actual purpose | Leads, permission and policy decision. Bind approval to script, purpose, source, route and validity | Inbound only limits follow-up value | Mixed pitch, expired approval, wrong source or unavailable screening produces zero attempts | D04 · written carrier and compliance review |

### High · required before the relevant business or engineering gate

| ID · source and cause | Module and concept · proposed resolution | Alternative and trade-off | Acceptance scenario | Decision and evidence |
|---|---|---|---|---|
| H01 · Build D01, Quality opening. Fictional buyer | Product and pilot brief. Record actual pain, funnel and budget | Interviews only cost less but miss actual volumes | Owner confirms comparable enquiries, missed calls, staff time, attendance and willingness to pay | D01 · customer baseline |
| H02 · PRD §§9.2,15, DB §4.1. Person confused with buying intent | Leads and enquiry. Distinguish source-linked objectives from contact | A single permanent case loses repeat attribution | Reimport preserves the active episode. New interest after closure creates another without resetting restrictions | D10 · pilot source sample |
| H03 · PRD §9.6 I3, DB §4.1. Appointment link insufficient | Scheduling and resolution. Record actor, evidence, reason, objective and revision | Booking-only auto-closure leaves more manual work | Verified answer closes matching question. Different enquiry and replacement revision survive | D10 · sales review of fixtures |
| H04 · Scope, DB §3, API §§22–23. Resource unclear | Calendar, capacity and hold. Reserve per approved resource, reconcile edits | Per-rep capacity allows parallel slots but needs staffing data | Two representatives choose same last slot. One confirmation. Test expired hold and manual deletion | D11 · calendar sandbox |
| H05 · PRD §9.11, API §§12–15, 39. Missing membership transitions | Resend email OTP, app MFA and ReachOut membership. Verify acceptance, revoke sessions and protect the last owner | Operator-only onboarding scales poorly | Wrong tenant, reused invite, revoked user and last-owner removal denied. Safe owner transfer succeeds | D05, D12 · identity sandbox |
| H06 · PRD §9.7, Quality support. Failed work lacks escalation contract | Scheduling, exception and task. One owner, deadline and backup | Shared inbox is simpler but diffuses responsibility | Disconnect then disable owner. One urgent task reaches backup with unchanged deadline | D09, D12 · staffing drill |
| H07 · PRD §15, Status §2. Missing treatment assignment | Reporting, pilot cohort. Freeze eligibility and original assignment | Historical comparison costs less but introduces confounding | Unanswered and transferred leads remain in original arms. Replay does not inflate counts | D15 · approved sample reconciliation |
| H08 · Integrations §3. Purchase source absent | Reporting, sale evidence. Accept verified source or mark unavailable | Omit purchase indicator, reduced funnel depth | Booking and subscription payment never imply sale. Duplicate sale source counts once | D15 · customer sales sample or omission review |
| H09 · PRD §10, API §17. Missing manual lead operations | Leads, source association. Use same validation for manual and import paths | CSV only reduces convenience and drops a V1 requirement | Both paths surface duplicates, preserve suppression, assign owner and reject stale corrections | D10 · local contract tests |
| H10 · API §§17, 23. Staff stop has no dedicated contract | Leads, stop receipt. Use staff context and same immediate suppression policy | Voice-only excludes offline requests | Authorized staff stop without voice session cancels matching jobs. Unauthorized target denied. Replay returns same result | D12 · local role and failure tests |
| H11 · PRD §§4.4,4.7,9.8,9.24, API §§25, 27, 39. Reviewer and finance ambiguous | Identity, grants. Separate QA flags, restoration evidence review and finance reconciliation | Disable restoration entirely pending approval, more manual cases | QA cannot restore, finance cannot open leads, platform access cannot grant tenant access | D12 · local negative permission matrix |
| H12 · PRD §9.23, System §§33–34. Restriction during promise | Billing and scheduling. Honor existing eligible reservations at zero free balance and during approved failed-renewal grace. Escalate after cutoff | Transfer to staff if authorization fails or grace expires | Quota, suspension and expiry at due time preserve stop and fallback. Payment alone cannot replay jobs | D13 · owner-approved scenario |
| H13 · DB §4.3, API §§25, 28, 40. External capture can outlive cancellation | Billing, payment and adjustment. Quarantine excess or late outcomes and reconcile once | Manual reconciliation for every settlement increases delay | Duplicate capture, partial refund, out-of-order success and ended term leave one accepted settlement and no unintended access | D06, D13 · gateway sandbox and finance review |
| H14 · Scripts §§1–3, API §§23–24, 40. Copy favors success | Knowledge, action receipt. Supply native-reviewed pending, failure and transfer language | Immediate staff transfer increases staffing demand | Replay 200, 202, 503 and disconnect in each selected language. Only durable success is announced | D02 · independent native reviewers |
| H15 · DB §§4.3,7.1. Lock plan omits billing and identity paths | Database, membership, payment and reservation. Extend lock review across all writes | Broad tenant serialization is simpler but increases voice contention | Concurrent revoke, seat allocation, suspension, settlement and refund leave bounded retries and consistent balances | D03 · local PostgreSQL traces |
| H16 · System §§45–46 and 49–51, Configuration §9. No proven outage budget | Operations, readiness lease and pool. Measure cold recovery, rollout and fallback | Redundant hosts improve availability but require shared coordination | Saturate rollout, lose host, measure recovery time, data loss and overdue queue against signed objectives | D09 · hosting and carrier drills |
| H17 · PRD §9.21, [Cost scenarios](COSTS.md#margins-at-different-usage-levels). Allowance can exceed price | Billing, tariff and usage. Test spend-capped metering against bundle | Predictable hard cap risks interruption or loss | Full-use scenario includes rounded provider, telco, staffing and fee costs. Finance approves margin and limit | D06 · quotes and customer price test |
| H18 · Costs scope, Status §§1,6. Legacy estimate omits SaaS | Delivery, slice estimate. Reprice access, support, compliance and gateway dependencies | Retain smaller calling-only estimate for comparison | Each slice has effort range, external lead time, exclusions, contingency and owner. Dates reflect dependencies | D01, D04, D06, D09 · team and vendor estimates |

### Medium and low · bounded corrections and validation

| ID · source and cause | Module and concept · proposed resolution | Alternative and trade-off | Acceptance scenario | Decision and evidence |
|---|---|---|---|---|
| M01 · UX §4.1, Scripts §4, PRD §9.10. Publish sequence ambiguous | Knowledge and revision. Rehearse draft before review and deployment | Staged immutable publication adds another state | Edited or failed revision cannot activate. Withdrawal invalidates answers | D02 · local lifecycle and staff phone test |
| M02 · DB §4.4, Scope upgrade 2. Delivered summary can become stale | Messaging and confirmation. Cancel unsent and flag delivered revision for staff | Disable optional channel for fewer stale messages | Reschedule before and after delivery. No second automatic send or implied correction | D07 · messaging sandbox if enabled |
| M03 · PRD §9.2, Scope decisions. Demo controls could reach customers | Exclude sample data, account pickers and simulated campaign controls. Test real campaign controls only with authorized managers | Keep historical walkthroughs for reference only | Verify the production screens show saved records or honest empty and blocked states | D02 · local walkthrough |
| M04 · Quality scorecard. No dispute resolution | Reporting and QA flag. Assign adjudication, preserve original and correction | Single reviewer reduces cost but increases bias | Conflicting labels create one review, disposition and traceable retest | D12 · native QA calibration |
| M05 · Status §2. Aggregate hides weak follow-ups | Quality and evaluation. Break down language, workflow and intent | Expand sample at higher evaluation cost | Two follow-up errors show 13/15 alongside 48/50. Safety failures always block | D02 · scored phone sample |
| M06 · PRD §1.2, README call types, Guide opening. Live prospect implication | Product and scope. Keep sample imports separate from customer calling permission | Remove cold examples, lose context | Search active materials for implied live prospect outreach and inspect qualifying copy | D02 · local editorial review |
| L01 · Original PRD §1, historical plan opening and pilot research. Old assumptions discoverable | Documentation, historical scope. Explicit supersession notices and current link | Archive removal loses provenance | Every historical entry identifies scope precedence and superseded assumptions | D02 · local link review |

## 12. Evidence gates and challenge review

The phase numbers in this historical review refer to documentation work. Use [Progress](../../PROGRESS.md#phases) for product delivery.

**23 December 2026 · editorial verification.** Phase 1 inventory and roadmap prepared. The current [API inventory](../04-engineering/API_SPECIFICATIONS.md#registered-routes) is organized by delivery phase. Rendered screens, interactions, vendor behavior and application tests remain unverified. The historical sources now carry supersession notices for L01.

**Historical planning sequence.** The following phase numbers refer to the earlier review plan. See [Progress](../../PROGRESS.md#phases) for the current 12 phases. Phases 2–6 have working drafts. Phase 7 contains public research, a cost model and tests awaiting evidence. Phase 8 is a provisional comparison of contracts pending approval. Phase 9 defines dependencies, with resourcing and estimates outstanding. Phase 10 requires an independent reviewer and remains open.

Use [the phase contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts) for workflow coverage, [the provider tests](../05-operations/THIRD_PARTY_APPS.md) for account evidence and [the runbook](../05-operations/RUNBOOK_RECOVERY.md) for failure drills. Each ID in §11 has a proposed treatment and acceptance test. No operational finding closes from design work.

| Decision gate | Dependencies and rejection criteria | Required owner |
|---|---|---|
| Approve specifications | Walk R1–R7 and the transitions against T01–12, the [workspace journeys](../03-design/UX_DESIGN.md#4-user-journeys), roles and exceptions. Resolve D05 and D10–15 where applicable. Keep disputed policies provisional. | Product, engineering and privacy |
| Estimate five future slices | For each slice record work breakdown, low and high effort, external lead time, named owner, scope exclusions, cost and re-estimation trigger. Include review per language, support and gateway onboarding. | Delivery lead and finance |
| Trust and records | C01–04, H02, H05, H09–11, H15. Test identity, restored stops, controlled races, types and pools with isolated fixtures. | Engineering |
| Customer journey and quality | C01–07, H03–06, H14, H16, M01, M04–05. Demonstrate safe phone, calendar and fallback on staff-only routes before exposing the affected workflow. | Voice, privacy, native QA and operations |
| Pilot | H01, H07–08, H12, H18. Approve enrolled customer, staffing, baseline and plan. Separate inbound approval from requested callback approval. Rehearsals never count as conversions. | Business and pilot lead |
| Paid service | H11–13, H17–18. Actual signed price, fee and settlement terms, BIL01–08, measured margin and support coverage. Optional messaging independently requires D07 and M02. | Finance and operations |

### Readiness at the documentation review

Judge each dimension on its own evidence. An untested capability remains unknown. Do not average these into a new score comparable with the earlier 5.5/10 planning opinion.

| Dimension | Current assessment | What would change it |
|---|---|---|
| Documentation | Draft specification with traceable policies and candidate contracts. Review required. | Signed business rules, conflict-free contract walkthrough, native review and named decision owners |
| Technical feasibility | D03 chosen. Account-specific V01–10 tests have no observed pass recorded. | Authenticated live tool and carrier trials, controlled races, calendar and payment sandbox results |
| Customer validation | Fictional centre only. No verified comparison cohort. | A signed brief, observed baseline, comparable mature cohort and accepted value threshold |
| Production readiness | Blocked. No staging recovery, live provider approval or operations sign-off recorded. | Achieved recovery targets, privacy controls, independent safety review and workflow-specific release authorization |

For Phase 10 a reviewer independent of implementation should try to falsify the claims. Start with a revoked staff session mid-booking, a lost attempt ID followed by another household member’s request, an old snapshot after successful suppression, an external calendar edit, and an invoice paid after suspension. Demand masked traces and actual primary records. Record disagreement, residual risk, owner, decision and retest date in Build §5. This document review cannot supply independent release sign-off.

## 13. V1.3 domain review and acceptance coverage

The [canonical business rules](../02-domain/BUSINESS_RULES.md) retain the first 22 decisions and add decision 23 on staffed booking coverage. The [acceptance catalogue](../02-domain/BUSINESS_RULES.md#20-minimum-acceptance-scenarios) extends the original AT-01–40 with AT-E01–18 for 58 scenarios. The six new tests cover the proposed managed service. BD19 remains open. Keep T01–T12, ARC and BIL tests as complementary scenarios. These are expected outcomes, not observed test passes.

| Challenge | Required evidence and mapped scenarios |
|---|---|
| Two topics on a 5 pm promise | Confirm consolidation, fulfil only the demo, then change time. Preserve the fee objective and prior evidence. Decline consolidation in a second run. AT-E01–02, T05–07 |
| Accepted attempt then lost carrier reply | Close the promise, try another household member, reschedule, lose the lease and restore. Prove the unknown occupancy outlives every revision. AT-08–09, AT-37, AT-E03, ARC02–04 |
| Race a qualifying retry against stop and duplicate delivery | Show one authorization per permitted ordinal, separate proof for no-answer, bounded total and no submission after a stop. AT-07, AT-20, AT-34, AT-E11 |
| Reserve, replace, renew and expire | Fund only one competing request, preserve unresolved liability, honor funded commitments with no free units and deny at grace cutoff. AT-18–20, AT-E05–07, BIL03/06/08 |
| Two charges for one invoice | Deduplicate identical receipt, retain both distinct transactions, accept one settlement and link provider refund to surplus capture. AT-E04, BIL04/07 |
| Identity, booking and acquisition | No cross-speaker disclosure, accidental release during overlapping calls, double booking, silent account elevation or new opportunity on replay. AT-E08–10, AT-E12, T08/11 |

Require evidence by workflow. Compare attempted retries and unique promises separately. An attempt count cannot substitute for the assigned-enquiry denominator. BD references are business policy decisions in §22 of Business Rules. Use project D codes for Build Readiness decisions and label screen IDs explicitly.

## 14. Stage acceptance

Use [scope](../01-product/V1_SCOPE.md#stage-matrix) and the [source scenarios](../02-domain/BUSINESS_RULES.md#20-minimum-acceptance-scenarios) together. Record the build, fixture, policy, environment, responsible reviewer, observed result, evidence and date per enabled path. An exclusion needs a reason and proof the capability is disabled. All engineering and live results remain pending.

| First required review | Cases and dependency | Evidence before proceeding |
|---|---|---|
| A · records and access | AT-01–04, AT-10–13, AT-21–23, AT-29, AT-33, AT-35, AT-E08/10/12, BIL01/08 | Tenant isolation, revoked access, safe anonymous help, replay, scoped proof and immediate stop |
| A · commitments and recovery | AT-05–09, AT-14–18, AT-20, AT-27–28, AT-34, AT-37, AT-E01–03/05–06/09/11, ARC01–10, BIL03 | Concurrency, recovery, competing funding, mixed fulfilment, lost replies, backup coverage and old/new holds |
| A exit → B per enabled workflow | T01–12 in each selected language, AT-24–26, AT-38–40 and rerun applicable A cases with approved test accounts | Keep the 15 safety cases isolated. Require scoped provider, privacy, native review, staffing, budget, recovery and pilot sign-off before real use. Validate actual outcomes during B before expansion |
| C · isolated tests before paid release | AT-19, AT-30–31, AT-36, AT-E04/07 and BIL01–08. Repeat applicable A/B checks | Prove grace cutoff, actual captures, settlement, refunds and safe restrictions. Require separate commercial and finance approval |
| A fixtures → B provider checks → C managed bundle | AT-E13–18, BR-BIL-012–017 and BD19 | Test blocked sale, paid-but-pending setup, invoice mismatch, insufficient provider funds, failed margin and safe recovery. Obtain evidence for the actual pilot arrangement before B. All [managed service checks](../05-operations/THIRD_PARTY_APPS.md#4-managed-telephony-evidence) and commercial sign-off required before bundled sale or activation. |
| Optional · before enabling messages | AT-32, ARC05 and messaging checks in §7 | Prove revision-specific choice, stop precedence and at most one submission per appointment and purpose |

A passing design walkthrough cannot substitute for a test run. Repeat affected checks after changes to rules, integrations or staffing.
