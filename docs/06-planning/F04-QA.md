# F04 · Staff access and invitations · Independent QA

**Independent verdict · PASS for S1–S6 in Stage A · 23 December 2026.** [S1–S6](TEAM_ASSIGNMENTS.md#f04-acceptance-criteria) · [QA assignment](../../PROGRESS.md#assignments-by-feature) · [Tenant and access rules](../02-domain/BUSINESS_RULES.md) · [Regression baseline](F03-QA.md)

The final build passed 60/60 Vitest checks and 31/31 Chrome cases. All three timed PostgreSQL reruns passed. One earlier standalone database startup hit the 250 ms pool timeout. Its cause remains open for DevOps. No unresolved functional blocker or pending acceptance case remains. REVIEWER owns the Stage A decision.

Anil administers the fictional team. The intended recipient accepts separately. Meera assigns work. Removing staff must end access while preserving commitments, attribution and phone stops. Only the local simulation is in scope. No external account, delivery, identity service or provider action.

## Independent cases

| ID | Exercise | Required outcome |
|---|---|---|
| S1.1 | Open Settings → Team as Anil. Compare pending and active identities against a second business. Repeat reads and mutations with manager, representative, reviewer, platform and missing sessions. | Only the business owner administers the team. No foreign members, invitations or audit records are exposed. |
| S1.2 | Attempt owner removal or demotion, self-promotion, platform or owner grants, a foreign subject and a foreign successor. | Reject at the service boundary without changing either business. Check direct requests as well as controls. |
| S2.1 | Invite a synthetic representative. Inspect issuer, recipient, business, role and expiry. Try to sign in or act before acceptance. Try the wrong recipient and wrong business. | Invitation alone confers no access. Only the intended identity may accept in a separate action. |
| S2.2 | Accept at or after expiry and after withdrawal. Race two acceptances with different keys, retry the successful request and attempt reuse after revocation. | At most one current membership and one acceptance event. A closed invitation cannot grant or restore access. |
| S3.1 | Keep two staff sessions open. Save an allowed action, prepare a lead and a CSV draft, change or revoke the role, then read, submit and replay old requests. | Re-evaluate authority on each request. Reject stale tokens, including receipt replay. Invalidate the CSV action. A fresh sign-in after reinstatement cannot revive a previous session. |
| S3.2 | Observe a stale tab through its next refresh and navigate back to a protected route. | Cached customer details, drafts and privileged controls disappear when the UI learns of denial. |
| S4.1 | Assign a callback, timed staff review, calendar hold, manual lead and CSV enquiry. Record the work count before planned removal. Try no successor, self, inactive, unauthorized or foreign successor, then choose a valid teammate. | Reject unsafe transitions. Transfer every open item once with its original due time, slot, source, evidence, history and phone restrictions. No new outreach. |
| S4.2 | Revoke immediately with and without an eligible backup. Repeat with a stopped shared number. | Deny the next request, route work to a valid backup or explicit recovery, preserve booked and stopped state. Check that recovery is actionable. |
| S5.1 | Inspect masked staff history. Retry with the same key, alter the intent, race competing edits and try stale versions. | Scoped actor, subject, business, role transition, reason and time. One durable effect and no raw phone, credential or invitation secret in shared evidence. |
| S5.2 | Inject a pre-publication failure in memory and a failed outbox insert in an empty disposable PostgreSQL 17 instance. Retry and reopen. Load an F03 snapshot with no staff state. | No partial membership, transfer, audit, receipt or event. Retry once. Roles, revocations, history and older commitments survive reopening. |
| S6.1 | Exercise desktop and narrow mobile team flows, keyboard focus, empty and pending lists, confirmation, denial, stale views and recovery. | Reachable labelled controls, clear errors and no clipping. Compare assigned-only work, masked review, manager creation and import, owner billing and platform scope. |
| S6.2 | Rerun the F01–F03 browser and automated suites on the delivered build. | Preserve task handoff, callback and booking behavior, manual leads, CSV deduplication, stops and recovery. |

## Evidence and isolation

- Compare snapshots and counts before and after each operation. Use fresh in-memory stores, two sessions for races and separate businesses for scope checks. Keep invitation material and full synthetic numbers out of reports and traces.
- Run browser and PostgreSQL suites **separately**. Record pool configuration, failures and retries against the [F03 observation](F03-QA.md#findings-and-handoff). Use isolated loopback ports and new disposable PostgreSQL 17 storage. Never reset shared state or interrupt existing services.
- Reference baseline from F03 is 37 Vitest and 24 Chrome cases. These counts are not evidence of F04 execution.

### F03 pool diagnostic · 23 December 2026

The F03 timeout **did not recur in three standalone trials** at the original 250 ms acquisition limit. The cause remains open. These results characterize the local comparison run only.

QA repeated its F03 CSV drill sequentially before the F04 browser tests. Each trial used a new empty PostgreSQL 17.12 container, two migration passes, two application pools and two replacement pools after reopening. Node 26.13.1 and pg 8.23.1 served 22 checkouts per trial. All 66 completed and were released. Peak observed waiters per pool were one. A forced outbox error produced the expected 503 each time. Rollback, exact retry, reopen and competing writes passed. No browser suite ran during these trials.

| Trial | Launch and migrate ms | First checkout ms | Slowest checkout ms | Seed and preview ms | Fault ms | Same key ms | Reopen and replay ms | Race ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 4754 | 17.74 | 18.38 | 542 | 54 | 60 | 141 | 65 |
| 2 | 4574 | 12.09 | 12.09 | 358 | 36 | 36 | 74 | 35 |
| 3 | 3913 | 18.59 | 18.59 | 459 | 37 | 36 | 72 | 43 |

Timings were collected around the local test operations and pool checkouts. They do not measure provider latency or certify capacity. [Operations follow-up](F04-OPS.md) remains with DevOps if the timeout repeats.

### Independent PostgreSQL 17 drill · PASS · 23 December 2026

QA ran this drill before the later browser session restoration changes. Two API instances used separate pools on one new loopback-only container with temporary storage and a 250 ms acquisition limit. Two migration passes left one ledger entry. The starting snapshot came from the F03 simulation with no team section, nine contacts, version 6 and five audit entries. Initializing staff preserved that business and its existing F01 assignment, calendar hold, prior shared-number stop, manual lead and CSV enquiry.

- The same invitation request replayed once. Changing its role under the same key conflicted. Two Tara sessions accepting through different instances with different keys returned one 200 and one 403. Meera assigned Imran to the new representative.
- A test constraint rejected the outbox insert for Tara’s planned removal to Diya. The API returned 503. The snapshot, three receipts and three events were unchanged. Tara retained access. Once the constraint was removed, the identical retry committed once. The second instance denied the old session with 403 and the owner could replay the removal receipt.
- A CSV preview on the second instance could no longer commit after the first instance revoked Meera. The commit returned 403. All six actionable items reached Diya with times, holds, bookings, attribution and stops intact.
- Tara accepted a distinct new invitation. The original offer and old session stayed invalid. Six masked staff events were visible. After both stores closed and a new instance opened, fresh sign-in, membership, work, history and replay of the committed removal were correct. Revoked Meera could not sign in.
- The final counts were seven receipts and seven simulation events. Checked receipts contained no phone, bearer or CSV marker. QA disposed of this container before starting Chrome. This was a one-off synthetic drill. No shared database was reset.

### PostgreSQL rerun after session restoration · PASS

QA ran the supplied [team lifecycle drill](../../tests/team-lifecycle.postgres.mjs) on the updated private build, in a second fresh PostgreSQL 17.12 container. The local 250 ms limit was unchanged. Migrations succeeded twice. The expected outbox failure rolled back, the same key recovered, and competing acceptances and revocation passed across two API pools. Reopening preserved the pending invitation, eight history records and six queued items. Recovery handed all six to Tara and left the queue empty. Final count was 11 receipts and 11 events. The container was stopped before Chrome restarted.

### Final package rebuild and pool follow-up

One further standalone run **did hit the 250 ms acquisition timeout**. PostgreSQL was ready and both migrations had passed. The first API opened. The second API failed in `openStore` during its initial insert at [drill line 100](../../tests/team-lifecycle.postgres.mjs#L100), before login, lead creation, staff changes or fault injection. The error was “Connection terminated due to connection timeout” from pg-pool. QA had no browser suite running. This is separate from the intentional 503. The failed trial did not measure client counts or PostgreSQL wait events, so the cause remains open.

QA repeated the same F04 drill three times in sequence on the rebuilt packages. Each used a new disposable PostgreSQL 17.12 instance and two migration passes. Test-only timers surrounded pool checkout and drill phases. No timeout was raised. All three reached the expected 11 receipts and 11 events, including reopen and recovery. All 216 checkouts were released. Each of the four pools per trial created one client against a cap of five and observed at most one waiter. The table gives elapsed milliseconds except where indicated. Seed covers opening both APIs. Race covers competing acceptance with distinct keys.

| Trial start UTC | Start and migrate | Seed | First checkout | Slowest checkout | Fault | Retry | Race | Reopen | Host CPU | Free GB at start | Max event loop delay |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 17:21:42 | 8549 | 753 | 17.86 | 17.86 | 36 | 26 | 24 | 72 | 60% | 0.8 | 687 |
| 17:21:53 | 6510 | 781 | 18.75 | 54.79 | 39 | 36 | 31 | 112 | 96% | 0.9 | 713 |
| 17:22:13 | 14825 | 967 | 24.91 | 101.67 | 45 | 28 | 37 | 155 | 85% | 0.8 | 891 |

Trial starts refer to the instrumented Node process after migration. Host CPU and event loop delay include module loading. No causal link to the failed run was established. DevOps should retain the [pool diagnostic](F04-OPS.md) as an open reliability follow-up and capture server waits during any recurrence. The Stage A result covers local behavior only.

## Execution evidence · 23 December 2026

QA used [independent service tests](../../tests/staff-access.acceptance.test.ts) and [independent Chrome tests](../../e2e/staff-access.spec.ts). The original 45-case run passed. A later 59/60 run paired the new stale emergency assertion with an outdated copy of the domain package. QA rebuilt contracts and domain from the current nested source files and compared the private source copy against the workspace. **60/60 Vitest cases passed in nine files**, including nine independent F04 cases. The stale emergency request against a replacement grant now returned 409. Strict TypeScript and Prettier checks passed for both QA files.

The private build compiled the API and local packages from source. The browser used the current [router](../../apps/web/src/app/router.tsx) and [Team page](../../apps/web/src/features/team/TeamPage.tsx) on 127.0.0.1 ports 16618 and 13618. External font links were omitted in the test copy. F04 browser cases each used their own synthetic store. Independent cases forwarded requests to a new loopback API on a dynamically assigned port, preserving session cookies and tab selectors. Chrome used one worker with traces and retries off.

| Criterion | Result | Observed behavior |
|---|---|---|
| S1 | PASS | Only the owner could list and change staff. Missing, non-owner, other-business and platform requests were refused. Owner removal, self-promotion, foreign subjects and forbidden grants left the roster intact. A denied manager deep link preserved ordinary manager access. |
| S2 | PASS | A pending invitation carried recipient, business, issuer, role and expiry. Invitation-only sessions could not work. Wrong recipients, another business, withdrawal and the exact expiry boundary failed. Competing accepts created one membership and event. Revocation prevented old acceptance replay. |
| S3 | PASS | Revocation blocked both prior manager sessions, saved receipts, lead preview and CSV commit. Restoring the role did not restore old sessions. Tara lost her open record and action on a focused denial. Back, reload and a direct link did not recover the record. Demotion cleared Meera’s open CSV review. A second tab had first reloaded successfully, then left the app before the change. Re-entry returned 403. A fresh representative session had neither creation nor import controls. |
| S4 | PASS | Unsafe successor choices failed. Six open items moved once, including manual and CSV work. The held 11:00 am slot, 4:30 pm staff review, shared-number stops, existing bookings and attribution survived. Emergency loss used Diya, then explicit recovery after the last operator left. Anil reassigned Ravi from recovery to Meera without moving the deadline. |
| S5 | PASS | Concurrent owner edits at one version returned 200 and 409. Duplicate keys replayed identical results and rejected changed intent. History masked actor, subject and business with role, reason and time. Staged memory failure and the PostgreSQL drills above verified rollback, replay and reopening. |
| S6 | PASS | Desktop invitation and stale-tab checks, the 360 px owner-only state, keyboard focus, cancellation and denial passed. Representative, masked reviewer, owner billing and platform boundaries passed in the service checks. All 24 baseline browser cases passed, including F01–F03. |

### Regression findings and rerun

The first matched private build of the reorganized frontend passed 19 of 30 cases. All six F04 cases in that run passed. These 11 baseline failures were recorded for SWE.

- [Brand](../../e2e/brand.spec.ts) captured `header` at 360 px after Settings. The locator matched both the top bar and the page heading. Playwright stopped on the ambiguous screenshot target.
- [Held booking](../../e2e/workspace.spec.ts) clicked the text “Review hold” after returning to the dashboard. The actual link is “Open call” next to that text. The test remained on the dashboard and timed out waiting 30 seconds for “Simulate calendar confirmation”.
- [CSV workflow](../../e2e/csv-workflow.spec.ts) lost return focus on “Import CSV” after cancellation at 390 and 430 px.
- [Manual lead](../../e2e/lead-creation.spec.ts) found inconsistent invalid-phone focus, two validation alerts and a save flow that remained at “Check number”. [Manual recovery](../../e2e/manual-lead-recovery.spec.ts) waited for superseded phone validation text at all four widths.

**Resolved on rerun.** After the [SWE updates](F04-SWE.md), all 11 previously blocked cases passed. The suite gained a fourth independent browser case for a live CSV review and a second tab returning after demotion. The updated suite passed 31/31 in 4.9 minutes. After rebuilding the nested packages and comparing sources again, the final run passed **31/31 in 4.4 minutes with zero retries**. This included 24 baseline, three SWE lifecycle and four independent staff cases. The QA changes are confined to this report and the two linked staff tests.
