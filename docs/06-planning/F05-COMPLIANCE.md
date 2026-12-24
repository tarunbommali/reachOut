# F05 · Durable records and opt-outs

**Stage A compliance handoff · 23 December 2026 · For SWE, QA and REVIEWER**

A clear stop requires immediate protection of the business phone. **Show “Sales calls stopped” only when the primary transaction and independently recoverable evidence agree.** A queue can be empty even after a restore has lost every recent stop.

This brief applies [D1–D7](TEAM_ASSIGNMENTS.md#f05-acceptance-criteria) and the [F05 roadmap assignment](../../PROGRESS.md#assignments-by-feature). Use synthetic records, isolated local fixtures and mock submissions only. Live dispatch stays closed throughout. The controls below are project policy. Legal sources and unresolved pilot questions are listed separately.

## Scope of a stop · D1–D3

Apply [BR-ELG-001–008](../02-domain/BUSINESS_RULES.md#7-eligibility-consent-and-suppression), BR-ID-001 and BR-ENQ-004. Use the trusted business and **full normalized phone** as the scope. The contact provides a route to the phone record. A name, contact ID alone or displayed suffix cannot identify the target.

| Situation | Required result |
|---|---|
| Clear request to stop sales calls | Interrupt the pitch immediately. Accept without caller identity proof or a second confirmation. Continue protection after disconnect. Block sales calls across all offers, staff and current or later contacts sharing that number in this business. |
| Shared household | A stop through Ravi also protects Kavya on the same business phone. Keep their histories, appointments and preferences separate. Keep other businesses and unrelated numbers with the same displayed digits unchanged. |
| Outstanding work | Invalidate unsent sales authorizations and cancel queued sales work. Hold optional confirmations under the project’s stricter default. Preserve bookings, inbound help, cancellation assistance and necessary reconciliation. No alternate channel, number or staff workaround. |
| New association or replay | F02 may save a distinct contact with the stop inherited. F03 excludes stopped rows, including a stop received after preview. Recheck on commit. A new request, import, payment, timer, reassignment, scenario reset or restored snapshot cannot clear a stop. |
| Offer refusal, wrong number, complaint or temporary unavailability | End the refused objective, quarantine the disputed link, hold affected outreach for complaint review or record temporary unavailability, as applicable. Preserve prior restrictions. Escalate ambiguity without resuming a pitch. |
| Trusted business and phone but no contact | Protect the phone without inventing a person. If the binding itself is uncertain, capture a minimal protected incident, pause the narrowest provably safe scope and close the environment when scope is unknown. Never guess the household. |

No F05 role can restore permission. A future restoration would require scoped renewed permission, appropriate proof, independent authorized review and an audited reason under BR-ELG-002. It cannot revive historical jobs.

## Evidence and visibility · D1, D2, D4, D7

Follow BR-AUD-001–005, BR-PRV-002/003 and the [F04 access matrix](F04-COMPLIANCE.md). The [baseline stop helper](../../packages/domain/src/leads/index.ts) updated matching contacts and returned a success message. That pattern alone cannot reconstruct a missing phone after restore. The [database design](../04-engineering/DATABASE_DESIGN.md) calls for a business phone record independent of any one association.

| Record | Minimum needed | Access and retention |
|---|---|---|
| Primary stop and history | Business and phone references, scope, stable operation ID, trusted UTC intake time, source, actor or system reference, authority, policy version, reason code, state transitions and linked corrections | One authoritative business write path. Preserve original time and attribution through upgrade and replay. Keep restrictions independently of contact edits, closed enquiries and the limited activity feed. |
| Independent journal | Environment, business, protected recoverable phone reference, operation ID, ordered position, producer, source and trusted time for normal **and** emergency intake | Restricted recovery access. The mapping must survive loss of primary rows created after backup. A stale database key or masked suffix is insufficient. Cover the restore and replay horizon, including gaps and late arrivals. |
| Pending barrier and emergency delivery | Opaque pending ID, generation, protected scope reference and delivery state. Link the same ID to the journal, recovery queue and dead-letter handling | Only recovery components need this data. Remove a delivery after verifying the matching durable receipt. Clear the barrier only after protection and independent evidence agree and delivery cleanup is reconciled. |
| Receipt and audit | Opaque status reference, initial outcome, current verified state, effective time, revision, masked actor, cause and linked cancellation or reconciliation references | Append recovery outcomes without rewriting the original response. An exact retry must not create another stop or cancellation. Preserve a distinct later request’s provenance without duplicating the block. |
| UI and shared evidence | Masked phone, business scope, state, time, short reason and next action. Use synthetic case IDs and aggregate counts in reports | Exclude raw numbers, names of requesters, household lists, recordings, transcripts, uploaded rows, credentials and recoverable mappings from logs, errors, screenshots, tickets and ordinary receipts. |

**Role boundaries.** Managers and the operational demo owner may record a stop and inspect masked history in their business. Representatives may record it from an assigned record and see its protection status only. Never disclose another contact or who requested the stop. QA sees masked samples. Billing and platform access alone confer no customer or journal access. Recheck current membership, assignment and business on every request, including status and receipt replay. A revoked staff session remains denied. Preserve a separate trusted stop intake path without granting record access.

**Retention decision.** Keep sufficient synthetic evidence for restart, restore and repeatable verification. Restrict access, audit reads and exports, then dispose of isolated drill copies under the test cleanup plan. Keep pending evidence through reconciliation. Reapply deletions and restrictions during restore. Never silently convert missing or expired evidence into permission. No production retention period or indefinite retention is approved.

## What staff may be told · D2, D4–D6

Use the [API outcome rules](../04-engineering/API_DESIGN.md) and [stop protocol](../04-engineering/SYSTEM_DESIGN.md#43-stop-requests). Use the [F05 UX wording](F05-UX.md) with “Simulation only” visible. The examples below assume a trusted stop request. Access denials must not disclose whether a phone exists.

| Evidence at response time | Suggested staff copy | Required action |
|---|---|---|
| Saving, no verified result yet | “Recording stop… Do not call this number.” | Keep the action in progress. Retain the original operation ID. |
| **200 · Saved** — primary stop, enforcement and independent evidence verified for the same scope and operation | **Sales calls stopped** · “Unsent sales callbacks to this number are cancelled. Bookings stay unchanged.” | Show masked history. If a previous attempt is uncertain, show the separate warning below. |
| **202 · Pending** — durable emergency capture verified and containment active, primary outcome unresolved | **Protection pending** · “Sales calls are on hold. We’re still saving the stop.” | Provide status lookup only. Reconcile using the original ID. Do not claim final success or a cancellation count. |
| **503 · Unverified** — missing or inconsistent evidence, including a local commit without verified independent capture | **Stop unconfirmed** · “We couldn’t verify the stop. Do not call. Check the status or ask a manager for help.” | Preserve every existing restriction. Close the gate, alert operations and verify independent containment. Never claim a pause succeeded without evidence. |
| Response lost | **Stop unconfirmed** · “Do not call. Check the status or ask a manager for help.” | Look up the original ID under current authority. Reconcile an uncertain commit before replay. Never manufacture a success receipt. |
| Confirmed failure with no durable capture | **Stop not saved** · “Do not call. Retry the stop and alert a manager now.” | Require affirmative failure evidence. Under current authority, retry only the stop against the trusted binding with the original key. Keep containment and the incident active. |
| Earlier attempt may have left the worker | “An earlier attempt needs review. Do not retry the call.” | Keep the phone and reservation protected. Attempt mock cancellation only if supported. Never claim retraction or submit a second attempt. |

## Failure and recovery checks · D1–D7

SWE and QA should record masked before/after evidence, operation references, outcomes and unresolved gaps. Track independent results in the [QA report](F05-QA.md). This brief does not certify implementation.

1. **D1 · Upgrade.** Migrate a populated F04 copy twice. Preserve existing stops, separate household links, enquiries, attribution, bookings, audit, receipts and revoked memberships. Label inherited restrictions with their actual available provenance. Never invent a request time or requester. If earlier independent evidence is missing, keep the restriction and report the gap. Compare memory behaviour with disposable PostgreSQL 17 after restart and rollback.
2. **D2–D3 · Competing work.** Register durable pending protection before another authorization can pass. Under the [ordered lock plan](../04-engineering/DATABASE_DESIGN.md), recheck stop, association, callback revision and worker authority. Race a stop against a new link, callback change and mock authorization. A winning stop permits zero new submissions. Test exact replay, a later import, suffix isolation and both businesses.
3. **D4 · Partial writes.** Use module-owned transaction views. Commit the primary restriction, unsent cancellations, audit, receipt and outbox together. Inject an outbox failure and prove rollback. Preserve independent capture and the barrier. Conversely, attempt primary protection when the journal fails. Keep dispatch closed and reconcile the missing side with the original ID. An outbox alone proves no independent recovery.
4. **D5 · Pool outage.** On acquisition failure close the shared gate, advance its generation and register the pending ID before fallback delivery. Test verified and failed fallback under saturation. Keep the independent mock stop switch engaged if local control is uncertain. Record waits, timeouts and released permits by process without including customer data.
5. **D6 · Restore.** Follow the [isolated drill plan](F05-OPS.md) and [recovery runbook](../05-operations/RUNBOOK_RECOVERY.md). Fence old workers and restore a pre-stop primary with both queues empty. Account for a normal stop, an already-drained emergency stop and a phone added after backup. Reconcile all producers from the last proven checkpoint through the latest journal position. Replay restrictions once and verify actual enforcement even when a receipt exists. Retain gaps, unknown attempts, unbound evidence and dead letters for review.
6. **D6 · Fresh verification.** Missing journal positions, unavailable storage, stale leadership, failed deletion or fresh fallback keep mock readiness closed. Verify new arrivals through the final check. At the [local defaults](../05-operations/CONFIGURATION.md#10-emergency-recovery-settings), require seven complete samples across 180 seconds at 30-second intervals after the last fault. Check visible, in-flight and delayed counts on both queues. A missing or nonzero sample restarts the window. Even a clean window requires complete evidence, current leadership and generation. Only mock eligibility may resume.
7. **D7 · Regression.** Rerun F01–F04, revoked-session checks, status transitions and masked desktop/mobile history. Verify the shared-phone stop after restart, scenario reset and recovery. Report exact passes, failures, retries and untested paths. Never use a shared database for restoration.

## India pilot questions · outside Stage A

The following sources inform future review. They do not prescribe this demo’s status codes, storage design or observation window.

- **Telecom counsel and carrier.** TRAI describes consent in relation to a sender and a specific purpose, product or service. Its guidance directs customers to their telecom provider for revocation information. [TRAI, Manage Your Consent](https://trai.gov.in/manage-your-consent). Determine which sender, route, preference and revocation records apply. Verify how a local stop relates to carrier records before making any claim about external registration or renewed consent.
- **Privacy counsel.** India’s DPDP Act addresses withdrawal of consent for processing and erasure, including an exception for retention necessary to comply with law. [Act §§6(4)–(6) and 8(7)](https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf#page=9). The commencement notification schedules these provisions for 18 months after Gazette publication. [G.S.R. 843(E), clause (c)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf#page=2). Confirm the rules in force at rollout. Decide how to distinguish a sales stop from a broader withdrawal or deletion request and what minimal suppression reference may be retained, for what purpose and for how long.
- **Business, privacy and operations.** Agree on authorized reviewers, notices, retention by store, evidence protection, deletion across backups, independent recovery coverage and staffing for unresolved cases. Require measured recovery and a separately proven external stop before any live proposal. Record scoped decisions under BD03, BD04, BD05 and BD14 in the [evidence log](BUILD_READINESS.md#5-evidence-log).

This handoff supplies design guidance only. No pilot or production approval is granted.
