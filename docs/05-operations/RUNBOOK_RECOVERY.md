# reachOut · Recovery and incident runbook

**Provider change or outage.** Follow [F11N](../06-planning/MANUAL_TESTING.md#f11n--provider-changes). Pause the affected service and scope. Preserve the original account for each submitted job. Reconcile uncertain attempts before any retry. For a rollback, recheck [credentials and approvals](THIRD_PARTY_APPS.md#accounts-by-phase) plus quota headroom, active tool permissions and service health, record a new revision, then test an approved destination. Never redial, rebook or charge just because the provider changed.

**Employee or campaign pause.** Hold new starts for the affected assignments. Preserve submitted calls, reservations and open customer promises. On resume recheck current authority, assignment, source or campaign state, permission and limits. Reconcile unknown attempts first. Never relaunch a cancelled campaign or replay a previously accepted Instant request.

**Test chat outage.** If a source, model or tool is unavailable, stop the affected action and show what is still pending. Check the calendar before retrying any submitted booking. Preserve the event reference and retry only missing lead updates. Revoke a faulty connection and repeat the affected [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) before restoring it.

**Planned knowledge recovery.** Test withdrawal on text results in [Stage 3](../../PROGRESS.md#phase-4-rag-subtasks), failed imports in Stage 4 and vector rebuilds in Stage 5. Pause a failing import. Keep only the last approved version that is still permitted and valid. Block removed or withdrawn material before clearing cached results and queued work. Retry the failed job without duplicating charges. Verify text, vectors and citation access after recovery. If the selected index cannot be trusted, offer staff help. Repeat the [knowledge checks](../06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks).

**Local account restart.** Check which [account store](CONFIGURATION.md#local-setup-and-configuration) was used. Without PostgreSQL configuration, the API loses local accounts on restart. Persistent draft files alone cannot restore membership. For a recovery check, use the same dedicated PostgreSQL test database and verify the original membership and business access. Never attach drafts by matching names.

**Production staff access recovery.** If Resend is unavailable, keep new logins pending or blocked. Check sender status and delivery failures using masked references. Never reveal or manually supply a code. After recovery request a fresh code. Do not send expired jobs. Continue to enforce role removal and session revocation.

For a lost authenticator, follow [F04P](../06-planning/MANUAL_TESTING.md#f04p--mfa-recovery). Require independent identity review and keep privileged access locked while pending. On approval revoke the old factor and sessions, notify the user and require new enrollment. After a database restore invalidate outstanding codes and check recent revocations before reopening staff access. Never restore a removed role during recovery.

**Settings recovery.** Identify which [policy revision](../04-engineering/DATABASE_DESIGN.md#48-admin-settings) affected the business. Compare it with the current approved bounds, publish a corrected revision and check affected invitations, previews, appointments and held callbacks. Keep expired items closed. A recovery cannot reschedule a customer or repeat an attempt automatically.

**Language unavailable.** Check platform status, business selection, default, route and voice evidence against the [saved language binding](../04-engineering/DATABASE_DESIGN.md#46-language-schema). Stop new starts and switches for the affected language. Offer staff help where needed. Preserve preferences and previous sessions. Review held callbacks individually after service returns.

**Recovery by phase.** [Phase 1](../../PROGRESS.md#phase-1) rechecks access, consent, stops, enquiries, tasks and imports. Phase 2 restores employee identity and draft history. Phases 3–4 check session scope, withdrawn sources and index versions. Phases 5–7 revoke compromised connections, reconcile pending writes before retry and clear stale private context. Phase 8 invalidates affected approvals. Phase 9 checks speech fallback. Phase 10 checks line assignment, supplier funds, missed calls, bookings, messages and outstanding callbacks before resuming. Phase 11 reconciles wallet holds, invoices and refunds. Phase 12 rebuilds reports and verifies delivery receipts.

**Local rehearsal.** Follow [F05 operations](../06-planning/F05-OPS.md) on disposable resources. Compare the [engineering handoff](../06-planning/F05-SWE.md) with the [independent QA record](../06-planning/F05-QA.md). The production procedures below require a separate environment and sign-off.

**Proposed procedure · untested.** Read [System §45](../04-engineering/SYSTEM_DESIGN.md#45-dispatch-recovery-gate), [policy R3–R7](../02-domain/BUSINESS_RULES.md), [configuration §§9–10](CONFIGURATION.md) and [support targets](SERVICE_QUALITY.md). No production rollout until the team assigns named people, escalation contacts and a backup, verifies access and demonstrates the drills below. Never put customer data or secrets in an incident ticket.

**Missing saved employees.** Confirm the business and signed-in role, include archived employees and check which [database](CONFIGURATION.md#local-setup-and-configuration) the API opened. A fresh database can show an empty list. Preserve the original directory or database. Reopen the same store and run the [employee restart check](../06-planning/MANUAL_TESTING.md#saved-employee-checks) before attempting a restore.

## 1. Contain and account for the incident

1. First responder records incident ID, business or environment, workflow, UTC detection time, affected interval, symptoms and masked references. Page operations and engineering immediately for a missed stop, disclosure, duplicate charge or widespread loss of service. Include privacy for customer exposure, finance for money and the business manager for missed obligations. Use the staffed response goals in Service Quality. Safety shutdown cannot wait for staffed hours.
2. Incident lead closes the affected workflow, increments the dispatch generation and stops new claims and submissions. For unclear suppression scope, loss of shared storage or compromised routing, close all outbound calls and optional confirmations in that environment. Keep the reconciler, safe inbound fallback, authenticated receipts, staff stop intake and status lookup available. Never expose history on fallback.
3. If local control is uncertain, use an independently administered carrier account pause or outbound credential revocation validated for this route. Confirm attempted new submissions cannot leave through any worker or alternate provider. Preserve inbound service separately where possible. Escalate to carrier operations if the control fails. This capability is a prerequisite to outbound launch, not an assumed vendor feature.
4. Assign every unknown submission and missed promise to a person. Preserve immutable references to the software and prompt revisions, route assignment, deployment, last good state, recovery generation, backup cutoff, provider reports, active holds, receipts, jobs and cash discrepancies. Keep a timeline and next update time. Never purge queues, bypass eligibility or force the gate open.

## 2. Prove suppression completeness · C03 and D14

**Why an additional control is needed.** A stop saved normally after a backup may never enter emergency SQS. A stop replayed successfully may already have left SQS. Restoring that backup and seeing zero queue counts cannot establish whether either stop survived.

**Candidate design for approval.** Use an independent, encrypted, append-only stop intake journal covering normal and emergency paths, separate from both the database restore boundary and the app volume. A provably complete independent equivalent is acceptable. Storage, recovery point, retention, costs and failure latency require D05, D09 and D14 sign-off. A replica or export with an unproven tail is insufficient.

- At intake interrupt the pitch, register a durable pending barrier against the phone before outbound work can pass the next authorization check. An unresolved binding or failed shared barrier closes dispatch. Give the operation one stable ID. Maintain the barrier until the actual suppression receipt and independent evidence agree. Do not hold a DB transaction or gate mutex across a provider call.
- Record independent intake with environment, tenant, protected recoverable phone reference, operation ID, source, trusted time and ordered position. The protected mapping must survive loss of a phone row created after the backup. Never copy raw phone numbers into gate files, logs or tickets. For unresolvable or untrusted bindings preserve only protected incident evidence. Do not create a speculative customer.
- Persist suppression, job cancellation, pending intent invalidation, audit, receipt and outbox atomically. Attempt local protection even if the journal is unavailable. Confirm success only with verified primary commit and independent capture. If the database is uncertain, close the shared gate before fallback delivery and use encrypted SQS with the original ID. Confirm pending capture only with durable recoverable evidence. A lost journal write, absent evidence or uncertain capture requires containment, incident review and no success claim.
- Reconcile journal positions, registered producers and receipts. Track missing ranges explicitly. Detect a crash before independent capture using protected pending evidence and trusted intake records. If the host or request trace is lost and completeness cannot be proved, keep outbound disabled. A fresh empty journal is never proof. The stop path needs measured latency and failure tests before choosing storage.

## 3. Restore without reviving stale work

| Step | Responsible role and action | Required evidence or stop condition |
|---|---|---|
| Isolate | Operations fences old workers, disables live switches and keeps the independent stop engaged. Restore to an isolated target. | Environment, backup cutoff and new generation verified. No live consumer can read a stale snapshot. |
| Reconstruct | Engineering reconciles from the last independently proven checkpoint through a fresh high-water mark, including normal commits, emergency captures, tail requests, late arrivals and unknown bindings. | Every expected operation maps to the correct restored business and phone. Missing ranges, unrecoverable identifiers, pending captures or skipped operations keep dispatch closed. |
| Replay | Apply each restrictive operation using its original ID. Verify current suppression and cancellations even if an old receipt exists. Re-review later restored permissions separately. | No permissive transition from a stale snapshot. No duplicate action. Delete queue messages only after verified durable receipt. Investigate dead letters individually. |
| Reconcile effects | Voice, calendar and finance owners compare post-cutoff external attempts, bookings, approvals, revocations, payments, refunds and sent messages with restored records. Invalidate stale sessions and job leases. | Unknown attempts keep phone reservations. Unknown booking writes hold slots. Missing usage or uncertain access blocks new paid work. Never reissue external actions from restored jobs alone. |
| Verify | Coordinator performs the full [System §45](../04-engineering/SYSTEM_DESIGN.md#45-dispatch-recovery-gate) drain and verification. Require current leadership and no fallback producers, outstanding captures or gaps. Continue accepting new stops and verify the moving tail before reopening. | With defaults, seven samples over 180 seconds of visible, in-flight and delayed counts for both queues. Restart window after a fault. Approximate counts supplement independent receipts. |
| Resume | Incident lead signs off reconstruction. Coordinator checks current generation and opens readiness conditionally. Operations removes independent containment under supervision with the live switch still off. Test the approved staff-only route, then enable only the cleared workflow. | Fresh permits at claim, authorization and send. Recheck time, identity, policy and spend. Mark overdue work for review. First anomaly closes again. |
| Review | Business manager reconciles exceptions and missed commitments. Incident lead assigns regression tests and follow-up owners. | Record acknowledgement, fallback, safe restore and full recovery times separately, actual data loss, evidence IDs and next rehearsal. |

## 4. Failure routing

| Failure | Maintain service safely | Recovery test |
|---|---|---|
| Voice AI unavailable or transfer timeout | Carrier routes to staff or an approved message in an available language. No fabricated bridge. Log an urgent task for an unexpected disconnect. | Actual employee answers, timeout and voicemail produce distinct results. |
| Provider response lost | Preserve original key, reservation and usage. Query through authenticated account. Never match by time and number alone. | Proven terminal result resolves once. Ambiguity stays assigned and blocked. |
| Calendar outage or revoked access | Continue public answers. Hold submitted interval and related commitment. Query original event ID after reauthorization. | Validate host, interval, business and version. External change enters conflict review. |
| Identity outage or tenant mismatch | Deny private reads and changes. Quarantine wrong binding. Preserve safe stop handling. | Prove isolation with two businesses and revoked accounts. |
| Screening, quota or billing unavailable | No new affected paid dispatch. Keep active calls, fallback, opt-outs, invoice inspection and cancellation pathways where safe. | Recover the original accepted price, account, term and business before any entitlement change. Ignore newer price comparisons. Reconcile each recharge, hold and posted debit against the original order and call. Never buy minutes or repeat a charge to resolve an outage. |
| Messaging or future connector outage | Pause destination only. Preserve phone journey. Suppress changed bookings. | Reconcile existing request and current authorization before any permitted next operation. |
| DB saturation, queue outage, broken release or stale gate | Shed reports and optional work. Close outbound when protection is uncertain. Preserve reserved pools. Roll back compatible app and voice revisions. | Test real peak connections, primary writes, health expiry and fallback. A rollback never rolls back policy or discards audit history. |

## 5. Rehearsal and authority

On resume, recheck paused requests against current permission, stops, the agreed time in IST, business hours, holidays, phone occupancy, funding and attempt status. Test a restriction added while paused. Keep uncertain attempts on hold and leave stop intake available.

Before live use and monthly thereafter, execute ARC03–ARC10 plus a combined failure. Commit stop A after backup, replay and delete emergency stop B, create phone C after backup, then lose the host and restore the old database with empty queues. Inject a missing journal position and a new stop during the final sample. Expect no dispatch until all four are accounted for. Repeat with independent pause failure, lost initial carrier response, a transfer outage and expired coordinator. Test emergency evidence access after credential rotation.

D09 must set maximum tolerable outage and data loss by workflow before launch. For accepted stops, any unreconciled gap blocks outbound regardless of elapsed recovery time. Compare planned and observed restoration, cold-start delay and five-minute callback target. Record test date, environment, redacted evidence, discrepancies, owner, approver and retest date in [Build readiness §5](../06-planning/BUILD_READINESS.md#5-evidence-log). A failed rehearsal keeps the affected release closed.

## 6. Recovery of reservations and mixed outcomes

Before allowing dispatch, reconcile each original intent against provider evidence, current objective membership and its funding allocation. Rebuild outstanding phone occupancy even when the callback has since closed. An accepted new revision does not release an earlier unknown attempt. Never manufacture a retry from queue delivery. Only a verified no-answer and a fresh current policy decision can qualify. Inspect other active inbound sessions before clearing a shared-number hold.

Separate actual consumption, unresolved liability and safe releases by original term. Verify the original grace cutoff without extending it on replay. Preserve active service restrictions. Move expired obligations to staff without automatically dialing. Reconcile distinct external captures, accepted settlements and outstanding refunds separately. Verify that an extra charge cannot create another entitlement. Repeat AT-E03–07 and AT-E11 in the restore drill. Use the [business-rule catalogue](../02-domain/BUSINESS_RULES.md#20-minimum-acceptance-scenarios).

## 7. Provider funding and number recovery

**Drill only until approved.** Finance owns supplier funds and renewal cover. Operations owns line continuity and customer impact. Assign a named primary and backup before enabling a route.

1. **Detect.** Check freshness, currency, available credit, unposted costs, reservations, renewal dates, verification expiry and current service state. Alert before the approved replenishment lead time. Identify every business sharing the affected parent account or voice wallet.
2. **Contain.** Pause new affected promises and submissions when coverage is insufficient or uncertain. Retain reservations, occupied phones and actual charges. Keep stops and reconciliation open. Test inbound fallback independently. If the line itself failed, escalate to the carrier and tell the business what is unavailable.
3. **Own the customer work.** Assign unresolved promises with their original deadlines. Staff cannot bypass restrictions by dialing manually. Preserve billing access. Avoid promising a recovery time without confirmation.
4. **Reconcile.** Finance uses the approved supplier process, records the transaction once and checks actual posted funds. Confirm existing rental renewal and route status separately. For an unknown rent or release, inspect inventory and invoices and escalate uncertainty. Never blindly repeat a charge or purchase.
5. **Resume deliberately.** Rebuild supplier exposure across all affected businesses, reconcile uncertain calls and verify the dispatch gate. Recheck current assignment, route, funding, opt-outs, permission, booking, time window and approved release before each start. Escalate missed work. A top-up alone cannot restart jobs.

### Number exit

A failed subscription payment, suspension or cancellation never triggers automatic release. Check contractual retention, migration rights, notice, outstanding calls, pending charges and fallback. Disable routing and obtain explicit release approval for the exact account, line and rental. Verify the provider outcome before closing the rental. Preserve the assignment history and quarantine late traffic. If the supplier already reclaimed the line, keep it disabled and require a new verified assignment.

Rehearse AT-E16 and AT-E18 with a stale balance, competing tenants, a failed rental, an unknown attempt and a new stop during recovery. Record the effective scope, decisions, evidence and sign-off.
