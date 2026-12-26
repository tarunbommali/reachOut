# Project progress and team assignments

[Roadmap](FEATURE_ROADMAP.md) · [Phase 4 stages](../../PROGRESS.md#phase-4-rag-subtasks) · [Acceptance tests](LLD_CHANGES.md) · [Decision record](TEAM_ASSIGNMENTS.md) · [Manual results](../../PROGRESS.md#manual-test-results)

**24 Dec 2026 · F04 · Independent QA**

Verify private fields and access loss on the corrected build before technical review and manual testing.

Earlier technical checks passed for F01, F02, F03, F04, F05. Manual approvals recorded for the current builds — none.

Only the current feature has an active assignment. All other responsibilities describe future work or approved history. A delivered handoff records one role’s output. QA, technical review and user approval are separate decisions.

## F04 · Staff privacy · Active

Keep private transfer details out of representative responses. Preserve the full audit for authorized managers.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Delivered | Specify masked history, empty states and access loss on mobile and desktop. |
| Legal Compliance | Delivered | Define visibility for notes, reasons, staff identities, evidence and import references. |
| SWE | Working | Select allowed fields on the server for workspace, directory, detail and replay. |
| DevOps Engineer | Delivered | Reproduce on isolated fixtures and check errors, logs, traces and CI coverage. |
| QA testing | Testing | Inspect serialized responses on refresh, reassignment, revocation, replay and tenant changes. |
| REVIEWER | In review | Check both roles independently, verify the five handoffs and prepare the manual test. |

## F05 · Callback authorization · Queued

Release expired, unsent attempts safely. An unrelated edit must leave another callback valid.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Distinguish expired, waiting and unknown outcomes. |
| Legal Compliance | Queued | Define stop precedence and evidence required before release. |
| SWE | Queued | Persist owner, expiry and callback revision. Reclaim only proven unsent attempts under lock. |
| DevOps Engineer | Queued | Exercise restart, clock boundaries, stale workers and recovery. |
| QA testing | Queued | Race expiry with stop and retry. Check unrelated edits, unknown outcomes and single effects. |
| REVIEWER | Queued | Trace a ticket through restart and reconcile every reservation. |

## F01 · Assignment history · Queued

Show the true transfer count and stable pages, even after more than five changes.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Show total, recent entries and accessible older pages. |
| Legal Compliance | Queued | Define historical attribution and representative masking. |
| SWE | Queued | Extract the reassignment handler. Record actor IDs, labels and safe task revisions. |
| DevOps Engineer | Queued | Check backfill and indexes for ordered history without losing receipts. |
| QA testing | Queued | Verify seven transfers across pages, stale edits, replay and permissions. |
| REVIEWER | Queued | Compare the count, timeline and durable history for one task. |

## F05A · Pipeline and timeline · Queued

Keep open callbacks visible beside bookings and meet the query and latency budgets.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Display booking and remaining work together in both views and on phones. |
| Legal Compliance | Queued | Check shared household privacy, stop visibility and restricted counts. |
| SWE | Queued | Unify stage rules, preserve independent work and bound import and stop reads. |
| DevOps Engineer | Queued | Run both PostgreSQL performance suites in CI and capture query plans. |
| QA testing | Queued | Verify mixed and household fixtures, browser widths, paging, access loss and p95. |
| REVIEWER | Queued | Reconcile counts and remaining work. Check P1–P6 and performance evidence. |

## F02 · Multiple enquiries · Planned

Before multiple offers, give each enquiry its own lifecycle and keep one contact.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Planned | Design an offer picker and separate histories. |
| Legal Compliance | Planned | Define purpose, closure and reopening boundaries. |
| SWE | Planned | Separate enquiry IDs from contacts in APIs and storage. Preserve callbacks and provenance. |
| DevOps Engineer | Planned | Rehearse the migration, rollback and record reconciliation. |
| QA testing | Planned | Check two offers on one contact, shared stops and isolated histories. |
| REVIEWER | Planned | Verify migration evidence and approve the lifecycle rules. |

## F03 · Import membership · Planned

Before larger imports or shared API instances, persist batch membership and isolate drafts.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Planned | Show batch progress, recovery and row results. |
| Legal Compliance | Planned | Define draft ownership, retention and restricted fields. |
| SWE | Planned | Separate parsing, evaluation and persistence. Use shared lead validation and relational membership. |
| DevOps Engineer | Planned | Check draft expiry, restart recovery and batch indexes. |
| QA testing | Planned | Replay commits, compare manual validation and test manager isolation. |
| REVIEWER | Planned | Reconcile batch rows, contacts and receipts after restart. |

## F05B · Agent and knowledge editor · Queued

Configure a single offer, Telugu and Hindi scripts, sample voice choice, allowed answers and escalation. Compare a draft, test both languages, approve a version and roll back.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Script editor, diff and test panel |
| Legal Compliance | Queued | Disclosure, claims and review gates |
| SWE | Queued | Publish immutable script versions with approval, rollback and language strategies. |
| DevOps Engineer | Queued | Rollback and version pinning |
| QA testing | Queued | Both languages, unapproved edits |
| REVIEWER | Queued | Review output and version evidence |

## F06 · Requested callbacks · Queued

Preview time, purpose, permission, stop status and funding. A reschedule invalidates the old attempt. A definitive no-answer can retry within bounds. An unknown outcome cannot redial.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Callback preview and reason copy |
| Legal Compliance | Queued | Purpose and withdrawal checks |
| SWE | Queued | Evaluate eligibility before every reservation and keep an attempt ledger. |
| DevOps Engineer | Queued | Leases, recovery and queue metrics |
| QA testing | Queued | Stop, expiry and retry races |
| REVIEWER | Queued | Verify one authorized effect |

## F07 · Bilingual inbound and booking · Queued

A verified simulated caller switches language and books a demo. A separate fee callback survives. A calendar timeout keeps the hold until reconciled.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Language and booking states |
| Legal Compliance | Queued | Verification and private actions |
| SWE | Queued | Coordinate language, booking and calendar reconciliation by stable IDs. |
| DevOps Engineer | Queued | Calendar outage fixtures |
| QA testing | Queued | Household, holds and collisions |
| REVIEWER | Queued | Verify objective closure |

## F08 · Human handoff · Queued

A failed mock transfer creates one owned task. Its backup and original deadline survive reassignment.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Staff queue and fallback |
| Legal Compliance | Queued | Minimal handoff context |
| SWE | Queued | Enforce one owner, a deadline and one fallback transition. |
| DevOps Engineer | Queued | Alerts and backup drills |
| QA testing | Queued | Failed and repeated transfers |
| REVIEWER | Queued | Check exactly one owner |

## F08A · Conversation history · Queued

Search synthetic call records by language, owner and outcome. A masked summary links to the correct enquiry, script version and next task. No actual audio is retained.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Conversation list and details |
| Legal Compliance | Queued | Masking and retention |
| SWE | Queued | Project masked conversation events under a transcript retention policy. |
| DevOps Engineer | Queued | Indexes and log redaction |
| QA testing | Queued | Role filters and stale links |
| REVIEWER | Queued | Trace outcome to work |

## F08B · Campaign simulator · Queued

Preview audience exclusions, hours, pacing and estimated cost. Pause, resume and cancel the simulation. No live queue, permission grant or supplier spend is possible.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Preview and run controls |
| Legal Compliance | Queued | Source restrictions and exclusions |
| SWE | Queued | Model run states and per-actor limits in the simulator. |
| DevOps Engineer | Queued | Prove isolation and budget limits |
| QA testing | Queued | Pause, cancel and prohibited dispatch |
| REVIEWER | Queued | Confirm zero live effects |

## F09 · Outcome analytics · Queued

Filter by date, language, source and owner. Explain how 12 attended appointments can represent 10 distinct enquiries per 100 assignments. Retain unanswered assignments and verify purchases separately.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Funnel, filters and drill-down |
| Legal Compliance | Queued | Aggregates and export review |
| SWE | Queued | Build masked outcome projections with explicit denominators. |
| DevOps Engineer | Queued | Reconciliation and response times |
| QA testing | Queued | Denominators and missing evidence |
| REVIEWER | Queued | Recompute a sample cohort |

## F09A · Internal delivery history · Queued

Locate a failed synthetic event, see attempts and retry a mock delivery once. Duplicate or late delivery never repeats a booking. No customer-specified destinations or keys.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Event detail and retry state |
| Legal Compliance | Queued | Payload minimization |
| SWE | Queued | Track acknowledgements per event and consumer with bounded retries and a dead-letter queue. |
| DevOps Engineer | Queued | Retry budgets and failure isolation |
| QA testing | Queued | Late and duplicate events |
| REVIEWER | Queued | Verify no repeated business action |

## F10 · Sandbox billing · Queued

Replay checkout and renewal events, reconcile protected callback minutes and show supplier costs separately. A payment event cannot clear a suspension or stop.

| Team chat | Status | Responsibility |
|---|---|---|
| UI/UX Designer | Queued | Usage statement and payment states |
| Legal Compliance | Queued | Test terms and refund scope |
| SWE | Queued | Reconcile a funded credit ledger with idempotent sandbox events. |
| DevOps Engineer | Queued | Recovery and exception alerts |
| QA testing | Queued | Replay, suspension and renewal |
| REVIEWER | Queued | Reconcile usage with charges |

Generated from [the project snapshot](../../apps/web/src/features/project/delivery.json) with `node scripts/delivery.mjs`. See the [review process](../04-engineering/REVIEWER.md).
