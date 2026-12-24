# reachOut team assignments

[Planning index](../README.md) · [V1 scope](../01-product/V1_SCOPE.md) · [Business rules](../02-domain/BUSINESS_RULES.md) · [Build sequence](BUILD_READINESS.md)

**Development paused.** Use [Roadmap and progress](../../PROGRESS.md#phases) for current status and feature order. The current sequence applies to all six roles. The older handoffs below preserve the evidence for their original builds.

[Current build](../../PROGRESS.md#built-features-by-phase) · [Employee test evidence](PROJECT_STATUS.md#employee-build-evidence). The local Phase 2 implementation does not change the six team assignments or the F04 review order. No new handoff or acceptance has been recorded. Use the [delivery sequence](../../PROGRESS.md#delivery-sequence) for build order and the [role checks](MANUAL_TESTING.md#employee-journey-checks) for authorization evidence. Team chat assignments give no application permissions.

**F04 dependency.** The earlier privacy tests cover a separate demo session. Use [current access evidence](PROJECT_STATUS.md#phase-1-access-evidence) and the [manual guide](MANUAL_TESTING.md#f04-privacy-retest) before handoff. Record the missing signed-in lead and task integration as a blocker. No assignment or approval changes here.

## Delivery sequence

Use one [shared brief per feature ID](../../PROGRESS.md#assignments-by-feature) across all six roles. Follow the row order in Progress. Use its Scope links to identify the [feature requirements](../../FEATURE_LIST.md) for the handoff. Recheck earlier views such as setup, audit history and service totals when a new feature changes them. F04 is the privacy retest. Email OTP (F04A), authenticator app MFA (F04O), recovery (F04P), role permissions (F04B) and staff management (F04C) each have a separate [manual check](MANUAL_TESTING.md). A prior combined review is evidence for that build only.

For the [chat tasks](../../PROGRESS.md#chat-readiness), design shows source, confirmation and pending states. Compliance reviews access and stops. Engineering links approved answers to verified actions. Operations checks provider limits and recovery. QA repeats the [booking cases](MANUAL_TESTING.md#chat-acceptance). REVIEWER checks the revision and evidence before manual review. These responsibilities do not start a handoff.

**F05E review scope.** Keep the [seven stages and 17 subtasks](../../PROGRESS.md#phase-4-rag-subtasks) under one feature. Use the original subtask number for evidence. Start quality and cost checks in Stage 1 and compare results in Stage 7. Design covers source and citation states. Compliance reviews document rights and withdrawal. Engineering owns storage, indexing and authorized retrieval. Operations checks limits, recovery and spend. QA runs the [17 checks](MANUAL_TESTING.md#phase-4-knowledge-checks). REVIEWER compares the evidence with the approved version. Existing assignments remain unchanged.

Require a working product path for each ID. Earlier simulated invitations, account switching and calls are historical evidence only. Verify [Resend delivery](../04-engineering/INTEGRATIONS.md#staff-email-through-resend), OTP validation, privileged MFA, recovery and ReachOut authorization independently. Use the [phase checks](../../PROGRESS.md#sign-in-checks-by-phase) for later handoffs. No sample result proves completion.

Follow [providers by phase](../../PROGRESS.md#providers-by-phase) for the current ID. F11M checks Platform Admin selection and F11N checks changes and rollback. Use the [phase checklist](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase). Operations verifies credentials, Legal checks approvals, Finance compares [fees and minimums](COSTS.md#provider-budget), and QA checks the same workload and recovery before and after a proposed change. Include masked account, environment, owner and denied actions. Keep previous assignment records and the F04 pause unchanged.

For [billing](../../PROGRESS.md#phase-11), each ID including F10H spending controls needs its own handoff across all six roles. Review [the payment gateway](../../PROGRESS.md#phase-11) separately from invoices and renewals. Finance reviews [pricing and margin assumptions](COSTS.md#pricing-by-phase) against actual supplier terms and [equivalent competitor workloads](OUTPERO_COMPARISON.md#comparison-by-phase). Compare percentage margin and rupees per business. Keep Growth v2 separate. For [Flex](MANUAL_TESTING.md#flex-wallet-checks), Legal reviews prepaid terms, Operations checks merchant and recovery evidence, UX shows funds and holds, Engineering separates payments and usage, QA tests retries and the reviewer checks reconciliation. A sandbox pass does not authorize live charges. F07L checks messaging off by default. Record any separate authorization before testing a send.

The six delivery roles are project responsibilities. For product access, check the [role permissions by phase](../../PROGRESS.md#role-permissions-by-phase) for the current ID. Include the permitted and denied actions in the handoff. A product Reviewer flag cannot replace QA, technical review or the user’s manual decision.

For settings handoffs, use the [ownership table](../05-operations/CONFIGURATION.md#who-controls-each-setting). Use the [role split by phase](../../PROGRESS.md#admin-responsibilities-by-phase). Review each platform control separately from the business choice that consumes it. For example, verify F11G route limits, then F06G business settings before offering callback times. Use distinct accounts for Operations and Finance. Keep the same-build approval process for each ID.

F11A covers the platform catalog. F04M covers each business’s choices and default. Include the selected language, approved release and route in later voice and call handoffs. Keep the [current F04 retest](MANUAL_TESTING.md#f04-privacy-retest) first.

## F04 privacy correction

The [generated snapshot](DELIVERY.md) predates the pause. Its active and queued labels are historical. V1 now includes [Instant leads and Bulk campaigns](../../PROGRESS.md#phase-10). The current F08B scope supersedes the historical simulator brief. F04 still needs a final QA and review decision. Keep backup names and private history restricted to supervisors. [LLD changes](LLD_CHANGES.md) define acceptance for each feature. Scope includes the serialized workspace, list, context, detail and repeat reads with refreshed permissions.

[Design](F04-PRIVACY-UX.md) · [Compliance](F04-PRIVACY-COMPLIANCE.md) · [Operations](F04-PRIVACY-OPS.md) · [Engineering](F04-PRIVACY-SWE.md) · [Independent cases](../../tests/staff-privacy.acceptance.test.ts) · [Personal retest](MANUAL_TESTING.md#f04-privacy-retest)

## Manual approval for every feature

QA and REVIEWER verify the delivered build first. REVIEWER then marks it **Ready for manual testing**, shares the [walkthrough](MANUAL_TESTING.md) and waits for the user to test it personally. Only the user can approve it. Record the feature, build, decision, date and any issue in the [manual results](../../PROGRESS.md#manual-test-results). On failure, fix the reported issue, repeat affected checks and return the corrected build to the user. Never start the next feature on a QA result alone.

The original F01–F05 handoffs have local evidence only. Keep their open corrections and regression cases with the relevant IDs. Verify each feature against the [completion checks](../../PROGRESS.md#when-a-feature-is-complete).

## F05A acceptance criteria

The original P1–P6 checks span several handoffs. Review the saved import in F03A, list and stages in F05A, timeline in F05D and daily tasks in F01B. Repeat access and performance checks wherever affected. Keep the combined regression open until all parts agree.

Meera imports a batch that includes a new enquiry on a shared phone. From the last-import summary she opens the saved enquiries, changes views, checks one timeline and returns to the same filtered results. A different household member’s activity stays private. Use the [comparison](OUTPERO_COMPARISON.md), [roadmap](../../PROGRESS.md#assignments-by-feature), [CSV results](F03-QA.md), [access results](F04-QA.md) and [stop results](F05-QA.md).

| ID | Acceptance evidence |
|---|---|
| P1 · Last import | Show only saved enquiries from the selected last successful batch that the viewer may access. Exclude skipped rows, rejected rows, older batches and manual additions. Test replay, a newer import, no saved rows and clearing the filter. |
| P2 · View parity | Apply the same search, filters and access rules to list and stage views. Reconcile totals and groups across pages without duplicates. Preserve context on return from detail. Show empty and failed results distinctly. |
| P3 · Recorded stage | Define how stored evidence maps to one display stage. Handle conflicting or missing evidence explicitly. Keep sales restrictions visible alongside bookings. Viewing a stage never schedules outreach, changes an assignment or marks attendance. |
| P4 · Enquiry timeline | Present available source, assignment and outcome events in a stable order with IST where recorded. Identify missing times. Keep the selected enquiry separate from others using the same phone. Show the shared stop without exposing another person’s details. |
| P5 · Access | Recheck current membership and business scope on lists, counts, detail and history. Exercise a direct link, another tenant, reassignment and role loss with stale tabs. Keep restricted fields and hidden counts out of responses. |
| P6 · Verification | Check keyboard and narrow phone layouts, refresh, empty and error recovery, stable pagination and local query cost. Record automated, Chrome and isolated PostgreSQL results, F01–F05 regressions and any untested cases. |

## Paused assignments for F05A

[Design](F05A-UX.md) · [Compliance](F05A-COMPLIANCE.md) · [Operations](F05A-OPS.md) · [Engineering](F05A-SWE.md) · [Independent QA](F05A-QA.md) · [Manual test handoff](MANUAL_TESTING.md#f05a--lead-pipeline)

| Chat | Deliverable |
|---|---|
| UI/UX Designer | Write F05A-UX.md. Design the last-import entry, count labels, list and stage views, mobile timeline, keyboard navigation, focus return and empty or restricted states. Show how a shared-phone stop appears without revealing another person’s history. |
| Legal Compliance | Write F05A-COMPLIANCE.md. Define role and field visibility for counts, source, owner, activity, business-wide sales stops and masked history. Check reassignment, revocation, shared households and data minimization. |
| DevOps Engineer | Write F05A-OPS.md. Define a reproducible local query and pagination budget, stable sorting, refresh and stale data behavior. Include isolated synthetic fixtures, error paths and checks for query growth. Preserve F05 pool limits. |
| SWE | Implement P1–P6 in the project and write F05A-SWE.md. Use scoped enquiry projections, existing CSV provenance and current membership. Add focused implementation tests and document verification and remaining limits. Keep stop enforcement unchanged. |
| QA testing | Write F05A-QA.md and independent acceptance tests. Check batch membership, list and stage count parity, shared numbers, access loss, deterministic ordering, responsive controls and F01–F05 regressions. Mark unimplemented checks pending and give a verdict only against the delivered build. |
| REVIEWER | Trace one imported enquiry through both views to its history. Verify permissions, stage evidence, query cost, regression results and all five handoffs. Provide the tested build and manual steps to the user. Wait for approval before F05B. |

## F05 review decision

**Accepted for Stage A · D1–D7 passed · 24 December 2026.** [QA verdict](F05-QA.md) · [Engineering](F05-SWE.md). Independent QA passed 78 automated tests, 39 Chrome cases without retries and all five PostgreSQL regressions.

- **D1–D2.** The populated upgrade preserved two businesses and 11 archived receipts. A shared-number stop blocked later sales work and reimport without merging household histories or cancelling bookings. An unrelated phone and another business stayed independent.
- **D3–D4.** Ordered locks and revalidation covered competing changes. A winning stop cancelled unsent authorization. An uncertain submission was never repeated. The failed outbox write rolled back primary changes while independent protection survived. Exact retry applied once.
- **D5–D6.** REVIEWER ran the [PostgreSQL drills](../../tests/records.postgres.mjs) on disposable PostgreSQL 17.12. The four-pool rollout used 24 connections. Each pool expired two deliberate waiters, cancelled one and released every permit. In the separate QA mode, cold maxima were 34 ms for API and 28 ms for worker, with zero checkout errors. Restoring with empty queues rejected stale workers and missing evidence, then recovered three exact effects.
- **D7.** REVIEWER passed 78 tests, lint, dependency and transaction boundaries, the full TypeScript check, web build and five PostgreSQL regressions. The independent browser results include all 31 prior cases and eight stop cases.

**Limits.** Two early QA timeouts and the initial REVIEWER timeout lacked phase counters. Their causes remain unknown. The 250 ms setting is unchanged. Expired waiters can complete later, with no late work admitted. The local journal, coordinator and pause switch are fixtures. Production durability, capacity and live dispatch remain unapproved.

## F05 acceptance criteria

A manager records a stop for a shared phone. Restore a snapshot taken before that stop in an isolated rehearsal. Even with an empty queue, a restarted worker cannot assume it is safe. Replay independent evidence, verify the stop for everyone sharing the phone in that business and show an unrelated number is unaffected. Use [build readiness](BUILD_READINESS.md), [database design §7](../04-engineering/DATABASE_DESIGN.md), [architecture decision](../04-engineering/ADR_001_MODULAR_MONOLITH.md), [configuration](../05-operations/CONFIGURATION.md) and the [recovery runbook](../05-operations/RUNBOOK_RECOVERY.md).

| ID | Acceptance evidence |
|---|---|
| D1 · Durable records | Add versioned, repeatable migrations for normalized tenant-scoped phones, contact links, enquiries, stops and their audit evidence. Show one authoritative write path and preserve F01–F04 history, membership revocations, attribution, bookings and receipts when upgrading a populated snapshot. Verify restart, migration replay, rollback and consistency with the memory adapter. |
| D2 · Stop behavior | Shared household contacts retain separate histories. A business stop blocks current and later associations, pending sales work and reimports. Preserve bookings. Show masked stop history, pending protection, confirmed and failure states. A repeated request yields one effect. Unrelated numbers with the same suffix and other businesses stay independent. No automatic restoration of permission. |
| D3 · ARC07 | Implement a shared ordered lock plan in packages/db. Exercise stop versus mock authorization, changing callbacks and concurrent phone associations in independent PostgreSQL transactions. Revalidate after locking. No new mock submission after a stop wins. Preserve an uncertain prior attempt for reconciliation and never repeat it. |
| D4 · ARC08 | Use narrow transaction views and module-owned writes. Commit the primary stop, unsent cancellation, audit, receipt and outbox atomically. Demonstrate rollback on injected failure, safe replay and compile-time boundary tests alongside dependency and lint checks. |
| D5 · ARC09 | Test pool caps, normal and rollout budgets, reserved capacity, checkout deadline and permit release under saturation. Capture waits and timeout counts by process. Verify the emergency path still protects a stop under pool failure. Record local evidence separately from production estimates. |
| D6 · ARC10 | Start closed. Use local fixtures for an independent durable stop journal, pending barrier, recovery and dead-letter queues, shared gate and independent stop switch. Restore an older primary with queues empty. Reapply stops once, reject stale workers, and stay closed if evidence is incomplete, unavailable or inconsistent. Test a fresh observation window after the last fault with mock eligibility only. Never open live dispatch. |
| D7 · Regression | Run F01–F04 and focused stop, UI, restart and recovery tests with memory and disposable PostgreSQL 17 where applicable. Verify old staff sessions cannot regain access and logs and screenshots stay masked. Record exact results, untested paths and failure recovery steps. |

## Completed F05 assignments

[UX brief](F05-UX.md) · [Compliance brief](F05-COMPLIANCE.md) · [Operations plan](F05-OPS.md) · [Engineering handoff](F05-SWE.md) · [Independent QA](F05-QA.md)

Design, compliance and operations briefs are complete. QA used the [frozen F04 input](../../tests/fixtures/durable-stops-f04.json) for a populated migration and verified rollback and replay on PostgreSQL 17. QA also reproduced a D6 failure before coordinator startup. A previously eligible mock worker retained permission after restoring the older primary. SWE changed [journal startup](../../packages/db/src/journal.ts) to pause and invalidate the previous lease. Independent QA passed the corrected [pre-start check](../../tests/durable-stops.acceptance.test.ts) and the [outbox retry and saturation drill](../../tests/durable-stops.acceptance.postgres.mjs). The [final review](#f05-review-decision) records the outcome.

**D5 initial incident.** REVIEWER passed 76 automated tests, lint, dependency and transaction boundary checks, the web build and a full typecheck on the initial startup fix. PostgreSQL 17.12 passed two migration runs, forced outbox rollback and retry. The next phase ended with a checkout timeout before second-pool confirmation. QA also saw a timeout in the [rollout drill](../../tests/stop-capacity.mjs). SWE subsequently passed both rollout modes with 24 connections and zero permits outstanding. QA passed all three [isolated drills](../LOCAL_TESTING.md#isolated-f05-database-checks) at 250 ms. The earlier timeouts lack phase counters.

**D7 restart check.** The first comparison failed after the transient recovery warning appeared. The [corrected test](../../tests/manual-lead.postgres.mjs) checks that warning explicitly, compares all persisted fields and verifies the full reopened state after a failed write.

| Chat | Deliverable |
|---|---|
| UI/UX Designer | F05-UX.md for shared numbers, stop scope, status and history, partial failures, recovery and accessible mobile/desktop states. |
| Legal Compliance | F05-COMPLIANCE.md for suppression scope, minimal evidence, visibility, retention decisions, safe status wording and future live prerequisites. |
| DevOps Engineer | F05-OPS.md for isolated migration and restore, independent evidence, queue and gate faults, pool budgets, saturation, rollback and cleanup. |
| SWE | Implement D1–D7 in the shared project. Own migrations, runtime, local harness, workflow, implementation tests, checks and walkthrough. Report known limits. |
| QA testing | F05-QA.md and independent F05 acceptance cases. Verify populated upgrade, competing writes, failed outbox, lost primary, absent evidence, replay, stale workers, UI and regression. |
| REVIEWER | Check each D1–D7 claim against code and reproducible evidence. Keep F05A on hold pending independent QA and review. |

The [roadmap](../../PROGRESS.md#assignments-by-feature) retains the six roles for each feature. This handoff is historical. Development remains paused. Local evidence cannot authorize a pilot.

## F04 review decision

**Accepted for Stage A · S1–S6 passed.** All five handoffs are complete. [QA verdict](F04-QA.md) · [SWE evidence](F04-SWE.md) · [Design](F04-UX.md) · [Compliance](F04-COMPLIANCE.md) · [Operations](F04-OPS.md).

- Owner-only administration, separate recipient acceptance and current membership checks passed. Role loss blocked old sessions, receipts and CSV drafts. A stale emergency action could not revoke a replacement grant.
- Planned and emergency transfers preserved commitments, holds, source history and stops. A two-process drill upgraded an F03 snapshot, rolled back a failed outbox write, retried once and recovered all six open items.
- QA passed 60 automated checks and 31 Chrome cases with zero browser retries, including all 24 F01–F03 regressions. REVIEWER passed lint, dependency boundaries, the build, full TypeScript checks and 60 automated tests. In REVIEWER’s isolated Chrome run, 30 cases passed immediately and one handoff timed out. It passed alone in 21.1 seconds at the same 35-second limit.
- REVIEWER independently passed [the PostgreSQL 17.12 drill](../../tests/team-lifecycle.postgres.mjs) with two migration passes, two API pools, 11 receipts and 11 events. QA saw a separate intermittent 250 ms pool timeout on startup before business writes. Three timed reruns passed unchanged. The cause is open for F05 DevOps under D5. Preserve the existing setting while collecting comparable measurements.
- The local chooser remains open to fictional users. Invitations are simulated and valid for 24 hours. Sessions and uncommitted previews belong to one API process. A restart requires a fresh sign-in. No pilot, capacity or production approval follows from this decision.

## F04 acceptance criteria

Anil opens Settings → Team, invites a fictional representative and reviews access. The intended person accepts in the local simulation. Meera can hand off a task. When Anil revokes access, outstanding commitments stay with an eligible colleague. Use [BR-TEN and BR-ACL](../02-domain/BUSINESS_RULES.md) and the [existing regression baseline](F03-QA.md). No real accounts, email, SMS or identity provider.

| ID | Evidence required |
|---|---|
| S1 | List scoped active and pending staff. Start with owner-only team administration and non-owner business roles. No delegated management grant is seeded. Prevent self-escalation, owner removal and platform grants. Enforce the same restrictions on direct requests. |
| S2 | Bind a local invitation to the intended synthetic identity, business, role, issuer and expiry. Acceptance creates one membership. An expired, revoked, mismatched or replayed invitation grants nothing. Keep acceptance separate from the owner action. |
| S3 | Resolve current membership and role for each operation, including a cached receipt, lead preview and CSV commit. A revoked session loses access on its next request. Clear stale data when the UI learns of revocation. Reinstatement cannot revive an old token. |
| S4 | Show open work before removal or loss of operational access. Planned removal needs an eligible same-business successor. Emergency revocation immediately removes access and routes open work to a backup or explicit staff recovery queue. Preserve deadlines, bookings, original attribution and number stops. Include manual and CSV enquiries. |
| S5 | Record masked actor, subject, business, role change, reason and time. Test conflicts, duplicate requests, concurrent acceptance and rollback. Use isolated memory stores and disposable PostgreSQL 17. Verify persistence after reopening PostgreSQL and compatibility with F03 snapshots. |
| S6 | Exercise accessible desktop and mobile states, denied access, empty teams, stale tabs and recovery. Preserve manager-only lead creation and import, assigned-only rep visibility, masked QA, separate billing and platform access. Run F01–F03 regressions. |

## Completed F04 assignments

| Chat | Output and handoff |
|---|---|
| UI/UX Designer | Write F04-UX.md for SWE and QA. Cover Team, invitations, access changes, work handoff, errors and mobile keyboard behavior. |
| Legal Compliance | Write F04-COMPLIANCE.md. Map role grants, visibility, invitation scope, revocation, audit minimization and questions for a future pilot. |
| DevOps Engineer | Write F04-OPS.md. Cover session invalidation, isolation, persistence, rollback and a repeatable pool-timeout check from F03. |
| SWE | Own implementation, fixtures, walkthrough and implementation tests. Check all three briefs before handoff. Report evidence and gaps in SWE. |
| QA testing | Own F04-QA.md and independent staff-access tests. Prepare S1–S6 cases now, then exercise the actual implementation and report pass, fail or pending. |
| REVIEWER | Compare code and evidence against S1–S6, record findings and route fixes to their owners. Release F05 assignments only after independent QA and review pass. |

When development resumes, brief one [feature ID](../../PROGRESS.md#phases) at a time. Review all of its parts together on the same build. Record QA, technical review and the user’s decision in [manual results](../../PROGRESS.md#manual-test-results). Keep failures on the same ID. A test pass alone cannot authorize a live release.

## F03 review decision

**Accepted for Stage A · C1–C6 passed.** [QA evidence](F03-QA.md) · [UX](F03-UX.md) · [Compliance](F03-COMPLIANCE.md) · [Operations](F03-OPS.md). The ten-row fixture showed eight ready, one stopped and one missing a source. Identity conflicts stay out of the batch. The commit rechecks owner, scope, version and selected rows. Saving creates staff review work without scheduling outreach.

REVIEWER independently passed lint, module boundaries, build, 37 automated tests, 24 Chrome browser tests on isolated loopback ports and the [PostgreSQL 17 drill](../../tests/csv-workflow.postgres.mjs) with migration replay, concurrent writers, source deduplication, shared stops and forced rollback followed by retry. QA saw one connection acquisition timeout during overlapping suites. Its standalone rerun at the same 250 ms setting and the REVIEWER run passed. The cause is unconfirmed. DevOps owns follow-up in F04. No load qualification is implied.

Current limits are 32 KiB, 100 rows, 16 columns and a 15-minute preview. Same-name and same-phone ambiguity remains blocked. F05A owns filtering the Leads list to the last import.

## F03 acceptance criteria

A manager imports a fictional list from Leads, reviews each row and confirms only eligible records. Use [PRD §9.2](../01-product/PRD.md#92-lead-entry-and-import), [BR-ENQ-004](../02-domain/BUSINESS_RULES.md), [API design](../04-engineering/API_DESIGN.md) and [integration boundaries](../04-engineering/INTEGRATIONS.md). Keep this rehearsal inside the existing local demo. Eligibility here means eligible for import only.

| ID | Evidence required |
|---|---|
| C1 | Only an active manager of the business can upload, inspect, correct or commit its batch. Check access on every request. Explain file limits, required headers and synthetic-only data. Offer a template and a ten-row example. |
| C2 | Validate source identifier, date obtained, offer and purpose. Keep source record references and relevant evidence when supplied. Reuse F02 phone, name, language and objective checks. Flag incomplete or uncertain identities for staff. Test UTF-8 Telugu and Hindi, quoted fields, malformed input, oversized files and missing columns. Never treat uploaded cells as executable content. |
| C3 | A read-only preview shows masked rows, reasons and reconcilable counts. The sample shows eight ready, one stopped and one missing a source. Support corrections and recheck, owner selection within the business, cancel and explicit confirmation. No contacts change on preview or cancel. |
| C4 | Deduplicate within the file and across imports. Scope stable source keys to the business, source account and object type. Preserve original attribution and manual changes. Never use row position, a masked suffix or phone alone as identity. Resolve ambiguous matches through staff review, preserving separate household histories. Keep same-name and same-phone cases blocked pending review. |
| C5 | Commit only reviewed, valid rows. Recheck stops, permissions, roles, matches and versions at commit. Stopped, conflicting and unresolved rows stay out. A new stop after preview must win. Keep raw numbers and file contents out of receipts, logs and shared evidence. Create no permission, scheduled action, message, payment or provider request. |
| C6 | Repeated, concurrent and lost-response submissions yield one effect. Test key conflicts, rollback and retry on memory and disposable PostgreSQL 17. Confirm summary counts and records after refresh. Demonstrate tenant isolation, desktop and mobile workflows, and passing F01 and F02 regressions. |

## Completed F03 assignments

| Chat | Deliverable | Handoff |
|---|---|---|
| UI/UX Designer | Upload, template, field mapping, preview, correction, matching, confirmation, results and accessible mobile states | F03-UX.md for SWE and QA |
| Legal Compliance | Source fields, evidence, retention, masking, shared phones, stops and safe import copy | F03-COMPLIANCE.md for SWE and REVIEWER |
| DevOps Engineer | Local size limits, memory and transaction boundaries, logging, isolation, replay, cleanup and recovery | F03-OPS.md for SWE and QA |
| SWE | Implement the import workflow, shared validation, source tracking, replay and tests. Include a fictional CSV fixture and walkthrough. | Report implementation, checks and known gaps in SWE |
| QA testing | Independently test C1–C6 with mixed files, reimports, races and regressions. Own dedicated CSV acceptance tests. | F03-QA.md with results and pending cases for REVIEWER |
| REVIEWER | Maintain scope and compare delivered work against C1–C6. Record blockers and Stage A decision after QA. | This board |

The F03 handoffs are archived above.

## F02 review decision

**Accepted for Stage A · A1–A6 passed.** All five chats completed their handoffs. The [independent QA report](F02-QA.md) records 20 automated and 13 browser checks. REVIEWER reran lint, dependency boundaries, build, 20 automated tests and all 16 current browser tests, including three brand checks, with no failures. Browser checks used installed Chrome, isolated loopback ports and an in-memory API. A fresh PostgreSQL 17 run passed migration replay, concurrent saves, suffix isolation, stops, F01 history, restart, forced rollback and exact retry.

- [Design](F02-UX.md) and [compliance](F02-COMPLIANCE.md) review confirmed that manual entry is separate from scheduling. Manager checks cover lookup and creation. Full normalized numbers are scoped to the business. Shared contacts inherit stops.
- The risks in the [operations brief](F02-OPS.md) are addressed for this demo by explicit fixture aliases, masked output, hashed lead fingerprints, locked match checks and reuse of the original request key after an uncertain save.
- **Nonblocking limitation.** Two people with the same normalized name and phone cannot be distinguished. The demo warns staff and prevents a duplicate. F03 must retain this safeguard. Before a pilot, resolve ambiguous identity and collect original acquisition dates and source evidence separately from manual entry timestamps.

This decision covers fictional local use only. No live operations are approved.


## F02 acceptance criteria

A manager at reachOut can record a fictional enquiry about Weekend Excel from Leads, find it again after refresh, and see its owner and next step. Saving a lead never schedules contact.

| ID | Evidence required |
|---|---|
| A1 | An active business manager can create an enquiry with a name, synthetic phone, Telugu or Hindi, objective, current offer, manual source, timestamp and accountable owner. Use the manager as default owner. Until grants are decided, limit creation to managers in this demo. Enforce this in the API and UI. |
| A2 | Normalize supported Indian phone formats per business. Reject invalid input. Different numbers with the same final digits stay distinct. Mask phone values in views, audit and errors. |
| A3 | Show potential matches for staff review. A phone alone never identifies a person. Allow a distinct household member on the same phone with separate history. Prevent a second active enquiry for a known contact and offer. |
| A4 | Existing phone stops apply to new associations in the same business. Neither matching nor stopping crosses business boundaries. No permission, callback, booking, dial, message or usage charge is created. |
| A5 | Retrying a lost response with the same request key creates one record and one audit entry. Reject conflicting key reuse. Concurrent submissions cannot silently duplicate an active enquiry. Confirm memory and disposable PostgreSQL behavior. |
| A6 | Exercise success, cancel, invalid input, conflict, shared phone and stopped number on desktop and mobile. Keep F01, booking and callback regression tests passing. |

Scope follows BR-ID-001, BR-ACL-002/004 and BR-ENQ-003–005. Manager-only creation and default ownership are provisional Stage A choices. CSV, live verification, calling consent and callback scheduling are separate work.

## Completed F02 assignments

| Chat | Work to deliver | Handoff |
|---|---|---|
| UI/UX Designer | Specify Leads → Add lead, matching and review choices, blocked states, mobile layout, keyboard focus and validation copy. | Write F02-UX.md here for SWE and QA. |
| Legal Compliance | Check minimum fields, disclosure, masking, stop inheritance and the distinction between storing a lead and permission to call. Flag decisions needing human review. | Write F02-COMPLIANCE.md here for SWE and REVIEWER. |
| DevOps Engineer | Review compatibility of existing snapshots, scoped receipts, rollback, failure handling and a disposable PostgreSQL verification procedure. | Write F02-OPS.md here for SWE and QA. |
| SWE | Implement A1–A6 across the web app, contracts, API, domain, fixtures and persistence as needed. Own implementation tests and the walkthrough. Check the three briefs before handoff. | Report files, test results, limitations and reproduction steps in SWE. |
| QA testing | Prepare independent positive, rejection, retry, concurrency, privacy and regression cases. Verify against the implemented feature when available. | Write F02-QA.md here, including evidence and pending cases. Own separate F02 acceptance tests. |
| REVIEWER | Own this board and scope. Compare the delivered code, design, risk notes and independent tests against A1–A6. | Record findings by severity, request fixes for blockers and decide Stage A acceptance. |

Each chat owns only its listed outputs. Keep existing work intact. Report blocked cases as pending with the dependency and the next owner. No chat grants live release approval. Only REVIEWER changes this board.

## Feature queue

[Roadmap and progress](../../PROGRESS.md#phases) is the only queue. Keep F01–F05 in regression coverage.

## Review record

This table records technical decisions. See [personal test results](../../PROGRESS.md#manual-test-results) for user approval.

| Feature | Evidence and decision |
|---|---|
| F01 | QA reported 11 automated tests, five browser tests and PostgreSQL 17 integration passing. See [reassignment regression](../../e2e/reassignment.spec.ts). |
| F02 | [Accepted for Stage A](#f02-review-decision) after independent QA and REVIEWER verification. |
| F03 | [Accepted for Stage A](#f03-review-decision) after QA and independent verification. |
| F04 | [Accepted for Stage A](#f04-review-decision) after QA and independent review. |
| F05 | [Accepted for Stage A](#f05-review-decision) after independent QA and review. |
| F05A | [Lead pipeline and timeline](#f05a-acceptance-criteria) paused. |
