# F02 · Manual lead creation — independent QA

**Stage A · QA complete · Ready for REVIEWER.** [A1–A6 and ownership](TEAM_ASSIGNMENTS.md#f02-acceptance-criteria) · [Shared phone rule](../02-domain/BUSINESS_RULES.md#5-customer-identity-and-verification) · [Regression scenarios](../../e2e/workspace.spec.ts)

The rehearsal starts in **reachOut → Leads** as Meera Rao. A saved Weekend Excel enquiry must be findable after refresh with an accountable owner and a clear next step. Saving must leave contact permissions and scheduled work unchanged. REVIEWER owns the acceptance decision.

## Fixtures and isolation

- Use only synthetic numbers supported by the implementation. Label two different full numbers with the same displayed suffix **P** and **Q**. Use **P′** for P in a supported alternate format. Keep complete values out of reports and screenshots.
- Use two fictional names for P, a third for Q, and the same P at Nava Learning as Arun Shah. Include an existing stopped fixture and a stop recorded during the test. Capture state before and after each operation.
- Use fresh in-memory fixtures and an empty disposable PostgreSQL 17 instance on loopback. Do not run resets against shared services. Keep all live capabilities closed. Compare contact IDs, enquiries, revision, audit, assignments, pending work, booked slots, usage and simulated events where observable.
- Use separate sessions for races. A request key identifies one command. Test duplicate business intent with **different** keys as well as replay with one key.

## Independent acceptance cases

| Case | Exercise | Required evidence |
|---|---|---|
| A1.1 | Create one Telugu and one Hindi lead, reload, search and open each. | Each has its own stable ID, name, masked phone, language, objective, current offer, manual source, creation time, manager owner and next step. |
| A1.2 | Check manager access against owner, representative, reviewer, platform, no session and a session after logout. Try an out-of-scope business or owner in the request. | Only an active manager can create or review matches in their own business. No unauthorized control, match disclosure, write or audit change. |
| A2.1 | Compare P and P′ with Q. Check supported prefix and spacing variants. | Equivalent formats return the same candidates. Q remains independent through search, review and stop. |
| A2.2 | Try empty or whitespace names, missing or unsupported fields, short or long numbers, letters, invalid prefix and numbers outside the permitted fixture range. | Invalid input cannot save. Check inline focus and error recovery. Check views, match results, receipts, errors and audit for unmasked input or canonical digits. |
| A3.1 | Enter P′ for a second household member. Cancel review, then explicitly create a distinct person. | Review is required. Cancel writes nothing. Both contacts survive reload with separate histories, objectives and IDs. No automatic merge or inherited appointment. |
| A3.2 | Select an existing active contact for the same offer, including with a changed objective. Try saving without resolving a match. | Staff can find the original. No second active enquiry, overwritten history or silent new person. |
| A4.1 | Associate a new person with an already stopped fixture. Stop P after adding two household members, then add another with P′. Compare Q and the other business before and after. | Existing and future associations of P inherit the business stop. Q and Nava do not. Matching never crosses businesses. |
| A4.2 | Compare workspace, work queues, permissions, usage and event effects around a save. | No consent, callback, booking, dial, message or charge. Existing work stays intact. Only expected simulation bookkeeping changes. |
| A5.1 | In both stores replay an accepted request after discarding the first response. Repeat concurrently and change the payload under the original key. | Same receipt, one new record, one audit entry and one revision increment. Changed payload conflicts without mutation. Check scoped receipt and event counts in PostgreSQL. |
| A5.2 | Race two sessions with different keys for the same active enquiry. Re-read and retry after resolving stale state. | One winner, explicit review or conflict for the other, no silent duplicate. Reopen the PostgreSQL store and verify persistence. |
| A6.1 | At desktop and mobile widths run the interaction matrix below. | No clipping or horizontal overflow. Keyboard can reach, correct and cancel the form. A failed save retains recoverable input and a successful one cannot be resubmitted accidentally. |
| A6.2 | Rerun F01, booking, callbacks, held-calendar reconciliation, shared stops and account switching on the F02 build. | Ownership changes preserve deadlines and history. Stale changes fail. Representative access refreshes. Demo-only, fees and calendar holds retain expected behavior. |

## Browser execution matrix

| Scenario | Desktop 1440 × 960 | Mobile 360 × 800 |
|---|---|---|
| Save, refresh, find and open | Pass | Pass |
| Cancel without saving | Pass | Pass |
| Invalid input and correction | Pass | Pass |
| Duplicate or stale save conflict | Pass | Pass |
| Shared number and distinct person | Pass | Pass |
| Stopped number and no outreach | Pass | Pass |

## Execution record · 23 December 2026

**All six acceptance areas passed the exercised Stage A cases.** No blocking defect reproduced. These results cover the local working tree during the F02 handoff. No Git revision was available. REVIEWER decides acceptance.

| Evidence | Observed result |
|---|---|
| [Independent API cases](../../tests/lead-creation.acceptance.test.ts) | **5/5 passed** using Fastify injection and fresh memory stores. When no offer was available, preview and save returned 409 with no workspace change. With an offer, a fresh session could retrieve the saved lead. Telugu and Hindi inputs retained their objectives. No new callback, booked slot or billing change. Booking and rescheduling the unscheduled lead returned 409. Dispatch remained closed. |
| A1–A2 access and masking | Preview and save returned 403 for owner, representative, reviewer, platform, missing session and logged-out session. Invalid fields and attempted business or owner overrides returned 422 without changing the workspace. No full test phone or internal phone ID appeared in checked responses. The [domain tests](../../tests/manual-lead.test.ts) also denied an inactive actor and replay after a role change. |
| A2–A4 identity and stops | P and P′ resolved to the same candidate. Q had an identical mask and no match. Saving without resolving the household conflict returned 409. Different household members kept separate enquiry IDs. Stopping P blocked current members and a later association while Q and Nava stayed unchanged. Priya’s existing stop also carried forward. |
| A5 memory and PostgreSQL 17 | Concurrent identical submissions returned 201 twice with one contact, revision increment, audit entry and, in PostgreSQL, one receipt and one simulation event. Changed input under the original key returned 409. Racing different keys returned 201 and 409. Repeating the known name and number with a changed objective after refresh returned 409. |
| A5 recovery and F01 persistence | Each disposable PostgreSQL job applied the migration twice with one ledger entry. Independent checks used separate pools, reopened the store, raced a stop against creation and verified the shared stop and suffix isolation. A forced outbox insert failure returned 503 with no partial changes. Same-key retry committed once. The [project integration script](../../tests/manual-lead.postgres.mjs) also replayed the F01 handoff and F02 save after reopening, ending with five receipts and five events. All test containers were discarded. |
| [Independent browser cases](../../e2e/lead-creation.spec.ts) | **4/4 passed**. Two tabs initially saw no match. After the first saved, the second required fresh review with nothing preselected and opened the existing lead. Checked invalid phone focus, Escape and focus return, masked text, stopped household, search after reload, owner and next step. The lost-response test discarded a real 201, then observed the same key and body on retry and one row. No creation control for the four non-manager roles. |
| Combined regression | **20/20 Vitest** across four files and **13/13 Playwright** with one worker and no retries. The latter includes the four independent cases, [four recovery cases](../../e2e/manual-lead-recovery.spec.ts) at 1440, 360, 390 and 430 px, [F01 access refresh](../../e2e/reassignment.spec.ts) and [four workspace cases](../../e2e/workspace.spec.ts). Assignment history and conflicts, callbacks, booking, retained fees, calendar holds, mobile navigation and account switching passed. A legacy in-memory snapshot retained the original stop while showing the current business name. Both QA files passed Prettier and a separate strict TypeScript check. |

### Reproduction and limits

1. With current packages compiled, run `node node_modules/vitest/vitest.mjs run`. The five independent API cases are in `tests/lead-creation.acceptance.test.ts`.
2. Use isolated memory servers for Playwright. On a clean machine with both default ports free, run `npm run test:e2e` with `PW_CHANNEL=chrome`. This run used Node 26.13.1 and installed Chrome. The default ports were occupied, so temporary copies of the test launcher, Vite config and compiled API origin list used loopback ports 15173 and 13100. Traces were disabled. The original servers and application files were left alone.
3. Follow the [disposable database procedure](F02-OPS.md) on a fresh isolated PostgreSQL 17 instance. Run the migration twice, then `node tests/manual-lead.postgres.mjs`. Use a separate empty instance for any additional integration script. The deliberate failure should produce one request error and a successful retry.

**A3 limitation for REVIEWER.** After the combined run, all eight F02 browser cases passed again with the updated warning. At 1440, 360, 390 and 430 px, choosing **Someone else shares this number** with the same normalized name and phone showed a warning and hid **Save as new lead**. Different names on a shared number saved separately. If the demo must support two people with the same name on one phone, product and SWE need a way to distinguish them.

**Pending checks.** None for the A1–A6 matrix above. Physical mobile keyboards, full accessibility and native-language review, restoration of a historical deployment, provider operations and live release remain outside this local run.
