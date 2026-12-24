# F02 · Manual lead creation · Compliance review

**Stage A only · 23 December 2026 · For SWE, QA and REVIEWER.** This is a design review. Implementation evidence and acceptance are pending. No legal opinion or live approval is granted.

**Saving an enquiry records staff work. It grants no permission to contact anyone.** Use fictional data on loopback. Keep dispatch, messaging, recording, provisioning and payments disabled. The next step is staff review. Saving, matching and retrying must never schedule a callback, book a slot, initiate verification, submit a dial or message, reserve minutes or create a charge.

## Project rules for this feature

The [F02 assignment](TEAM_ASSIGNMENTS.md#f02-acceptance-criteria) defines A1–A6. Apply the [V1 stage matrix](../01-product/V1_SCOPE.md#stage-matrix) and [business rules](../02-domain/BUSINESS_RULES.md). Manager-only creation and default ownership are provisional demo choices.

| Area | Expected behaviour |
|---|---|
| Minimum input · A1 | Collect a fictional display name, synthetic Indian phone, Telugu or Hindi and one defined objective for the current Weekend Excel offer. A demo or fees objective describes interest only. |
| Attribution · A1 | Bind the business and active manager to the session. Record the current offer, manual source, creation timestamp and accountable owner. Default to the creating manager. Preserve original source, time and actor across later changes. Show owner and next step after refresh. |
| Authority · A1 | Limit the create flow, including its match lookup, to active managers in their own business. Check both UI and API. Recheck on submission and replay before returning any result. Reject foreign IDs and inactive access without disclosing whether a match exists. |
| Visibility · A1–A3 | Managers see their business. Representatives see assigned records only. Owners cannot create even where demo reads are available. QA, finance and platform roles gain no lead access from F02. A shared number never expands access to another person's history. Apply BR-ACL-002/004. |
| Phone handling · A2 | Reject invalid input. Normalize supported formats within the business using the complete number. Mask the phone in returned views, matches, audit and errors. Two numbers with identical visible digits must remain distinct. |
| Match decision · A3 | A phone suggests possible contacts. Require staff review before linking. Allow a separate household member with independent history, preferences and appointments. For a known contact with an active enquiry for this offer, open the existing enquiry or report a conflict. Preserve closed history. See BR-ID-001 and BR-ENQ-001–005. |
| Stops · A4 | Apply any existing business-wide sales stop for that phone to every new association across offers. Saving a separate contact remains possible with the stop intact. Never copy another person's permission or clear a stop. Preserve inbound help and existing bookings. Do not disclose or propagate matches or stops across businesses. See BR-ELG-001–004. |
| Retries · A5 | An identical authorized retry returns the original result with one enquiry and one creation audit entry. Reject changed input under the same key. Concurrent saves must preserve active-enquiry uniqueness and the latest stop. A stale match preview cannot override either. |

## Design recommendations

**Two baseline risks to check before acceptance**

1. The [fixture helper](../../packages/fixtures/src/index.ts) originally derived phone IDs from the displayed suffix. [Stop handling](../../packages/domain/src/leads/index.ts) compares those IDs. Bind fixtures to explicit synthetic full-number identities on the server. Never infer an old record's identity from its mask. If a legacy association is ambiguous, pause linking for review.
2. The [demo access helper](../../packages/domain/src/identity/index.ts) groups owners and managers for some operations. Use a dedicated active-manager check for creation and candidate lookup. Keep existing read and reassignment grants separate. Confirm owner read scope before real use.

**Limit collection and disclosure.** Use controlled objectives and server-set attribution. Omit free text, identity documents, birth dates, addresses, email, recordings, payment data and consent controls. Reject client-supplied permission, verified status, stop overrides and scheduling fields. Show only the minimum candidate label, masked phone and relevant enquiry state. An unresolved match can be cancelled without writing anything.

Keep the full synthetic phone confined to input and internal matching. Exclude it from URLs, response payloads, request logs, analytics, receipts and browser storage. Clear the form on cancel, success or account switch. Use opaque IDs in audit entries with business, actor, authority, action, subject, source, timestamp and outcome. Avoid names or phone digits in identifiers. Recheck the phone stop and active enquiry during the same protected write. Read current restrictions after replay.

### Suggested staff copy

| Moment | Copy |
|---|---|
| Before entry | Simulation only. Use a fictional name and a test number. Saving adds an enquiry for staff review. It gives no permission to call or message. |
| Invalid phone | Enter a supported Indian test number. |
| Possible match | Someone else may share this number. Review the matches, add a different person or cancel. |
| Active enquiry | This person already has an open Weekend Excel enquiry. View the existing enquiry. |
| Stopped phone | Sales calls are blocked for this number across this business. Saving keeps the block in place. |
| Saved | Enquiry saved for staff review. No contact scheduled. |
| Save outcome unknown | We couldn’t confirm the save. Retry this request to check the result. |

Avoid “verified”, “consented”, “eligible” or “ready to call” as a result of entry. Never show who requested a stop. A phone without a recorded stop still has no calling permission from F02.

## Evidence for Stage A review

SWE and QA should provide redacted results to REVIEWER. All items below are pending verification.

- [ ] **A1–A2** Show a manager save and refresh with owner, source, time and next step. Exercise direct API denials, role change before retry and cross-business IDs. Inspect success, validation, conflict, audit and log output for phone exposure.
- [ ] **A2–A4** Test equivalent formats, two different full numbers sharing a suffix and the same number in another business. Add a household member to a stopped phone. Confirm separate histories, inherited stop, unaffected unrelated records and unchanged bookings, queues, permissions and usage.
- [ ] **A5** On memory and disposable PostgreSQL, replay a lost response, change the payload under the same key, race two saves for one known contact and race a stop against creation. Check final records, audit count and stop state after refresh.
- [ ] **A6** Capture desktop and mobile success, cancel, invalid input, conflict, shared-phone and stopped-phone outcomes. Confirm F01 reassignment, booking and callback regressions pass. Keep raw form values out of shared evidence.

## Before any future live use

These decisions remain open. Record dated, scoped evidence and responsible reviewers in the [evidence log](BUILD_READINESS.md#5-evidence-log). A successful Stage A test cannot authorize use of real records or outreach.

| Decision owner | Evidence to obtain |
|---|---|
| Indian privacy counsel and business owner · before collecting real leads | Confirm law in force at rollout, parties’ responsibilities, permitted source and purpose, basis for processing, handling of minors, notice language and delivery, correction, deletion, complaints and retention. Resolve how to preserve minimum suppression evidence when a lead is deleted. Review Telugu and Hindi notices with native speakers. |
| Privacy, engineering and operations · BD01/03/05/09 | Approve real role grants, identity and shared-phone checks, access logs and vendor data flows. Verify actual recording, transcript, diagnostic, location and deletion settings. Demonstrate a stop survives restoration of an older backup and that uncertainty keeps outbound disabled. |
| Telecom counsel, business and carrier · BD04 | Assess inbound and requested callbacks separately. Document scenario classification, sender, route, applicable registrations, screening and carrier approval. Obtain independent evidence of recipient, channel, purpose, origin, time, validity and withdrawal of any permission relied upon. Recheck before each attempt. Keep first contact simulated. |

**Primary sources checked for counsel review.** India's DPDP commencement notification and the 2025 Rules specify phased commencement. Confirm applicable provisions on the actual rollout date. See [G.S.R. 843(E), clauses (a)–(c)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf#page=2) and [DPDP Rules, rules 1 and 3](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=24). TRAI describes a framework addressing the intended recipient and customer preferences. See [TRAI’s TCCCPR overview](https://www.trai.gov.in/tcccpr) and [official regulation register](https://trai.gov.in/node/3199). No particular call classification, consent duration or carrier entitlement is assumed here.
