# F05 · Durable records and opt-outs

**D7 ready for QA retest · 5/5 PostgreSQL regressions passed.** QA and engineering reproduced the old [manual lead regression](../../tests/manual-lead.postgres.mjs) failure after reopen. The test now checks the absence of a recovery field before close, requires exactly `{state: "checking"}` after reopen, compares every other field to the pre-close workspace and compares the complete post-fault workspace with the reopened baseline. Application behavior stayed unchanged. The complete `node tests/records.postgres.mjs regression` rerun exited 0 at 02:29 IST. Use the current test source and disposable flag.

**Engineering candidate ready for independent QA · 24 December 2026.** The D5 cold and warm drills passed. The D6 pre-coordinator regression passed. Real dispatch remains closed. All evidence here uses synthetic local fixtures. QA and REVIEWER own acceptance.

## Reproduce in a private copy

Use a clean working copy without a shared .env, database, evidence directory or existing server. This run used Node 26.13.1, pg 8.23.1, PostgreSQL 17.12 and Chrome on Windows. The [database runner](../../tests/records.postgres.mjs) uses a cached postgres:17-alpine image, creates fresh tmpfs containers on dynamic loopback ports, validates the database and version, and stops only the containers it created. Dumps stay in memory and restore into separate empty databases. Run serially to keep timing comparisons meaningful.

```powershell
npm.cmd ci --offline --no-audit --no-fund
npm.cmd run check
$env:REACHOUT_DISPOSABLE_DB='true'
node tests/records.postgres.mjs capacity
node tests/records.postgres.mjs warm
node tests/records.postgres.mjs qa
node tests/records.postgres.mjs upgrade
node tests/records.postgres.mjs restore
node tests/records.postgres.mjs races
node tests/records.postgres.mjs regression
# Only with the accepted compiled F04 copy in ../swe-f04b
node tests/records.postgres.mjs archive
$env:PW_CHANNEL='chrome'
$env:REACHOUT_TEST_WEB_PORT='32725'
node_modules\.bin\playwright.cmd test --config tests/stops.playwright.config.ts
```

The [Chrome launcher](../../tests/stops.playwright.config.ts) serves the compiled web build on the specified unused port. It starts a private memory API, disables traces and runs with one worker and no retries. The [stop fixture](../../e2e/stop-fixture.ts) isolates sessions and stops per case, including secondary tabs. The CI job runs project and boundary checks, PostgreSQL integration, the default upgrade/restore/races/capacity group and the existing browser suite. Local runs do not establish a hosted CI result.

## D5 · Connection limits and timing

[Admission code](../../packages/db/src/pool.ts) · [Saturation barriers](../../tests/stop-capacity.mjs) · [Delayed checkout test](../../tests/stop-recovery.test.ts)

The application checks elapsed time both before checkout and before invoking work. The deadline includes the wait for a permit and is bounded by 250 ms or the shorter caller limit. Startup can retry an empty acquisition up to twice. A business command never runs on an expired client. The warm comparison primes each pool one connection at a time before its measured contention. It asserts no extra connections opened during workload. The normal app primes one API connection on startup.

Three final serial trials each exercised API alone, worker alone, both together and two of each during rollout. Peak ordinary/total sessions were **5/8 per API** and **3/4 per worker**. The paired run used 12 distinct PostgreSQL backends and rollout used 24. Four operations slots give budgets of 16 and 28. Checks reject absent and inadequate budgets and invalid reserves. The harness simulates processes with separate pools in one Node process. Production sizing requires separate measurements.

All timing columns are milliseconds. The four values in each rollout cell follow API 1, worker 1, API 2, worker 2. Overall waits include the deliberate expiries and cancellation. Cold timings include new client setup. Reuse took at most 1 ms in every trial.

| Trial | Cold checkout max | Overall p95 | Overall max |
|---|---|---|---|
| Cold 1 | 27 / 16 / 36 / 16 | 252 / 252 / 252 / 253 | 252 / 252 / 252 / 253 |
| Warm | 27 / 16 / 18 / 12 | 38 / 251 / 28 / 251 | 251 / 251 / 251 / 251 |
| Cold 2 | 22 / 13 / 23 / 19 | 254 / 254 / 254 / 254 | 254 / 254 / 254 / 254 |

- Each process had **two intentional queue expiries**, one cancellation and zero checkout failures, late callbacks, outstanding permits or waiters. Clients returned on success and throw. The harness verifies no clients remain after close. While all leases were held, the trusted fallback registered a resolved stop independently, closed eligibility, queued it and enforced it after drain.
- QA’s unchanged independent PostgreSQL case passed via `qa`. API and worker cold maxima were 18 and 29 ms, reuse at most 1 ms and overall maxima including expiries 259 and 261 ms. Each recorded two queue expiries and zero failed checkouts.
- A deliberately stalled loopback connection simulates a cold startup failure. It registered one cold failure, zero queued timeouts and zero leftover clients or permits. The callback never ran. The new diagnostics distinguish a failure opening a connection from a request waiting for a permit.
- Earlier independent runs and one engineering run hit admission timeouts before phase counters existed. The exact cause of those runs remains unproven. One cold launch also failed before checkout when Docker’s local pipe was unavailable. The later disposable runs passed. Initial rollout timings reached 305 ms when synchronous emergency persistence delayed other timers in the same process. The final harness lets all deadlines fire with leases still held before that write. Observed timer delivery can exceed 250 ms. Work remains barred at the deadline. A repeat failure should retain the printed phase counts, idle and waiting counts, cold and reuse timings and role before retrying.

## D1–D4 · Records, user flow and races

- [Migration 002](../../packages/db/migrations/002_records.sql) extracts tenant-qualified phones, contacts, links, enquiries, callbacks and bookings, suppressions and audit rows. The workspace header retains version, business, access, imports and activity. [Projection](../../packages/db/src/records.ts) rebuilds migrated fields from the normalized tables. Inherited stops have unknown original times.
- A malformed booking forced the 001 upgrade to roll back before recording 002. Repair, two migrations, reopen and restoration to a separate comparison database passed on the frozen two-business fixture and the archived F04 workflow. The latter retained 11 receipts and 11 events. An authorized owner replayed the original removal receipt after upgrade, and the revoked manager remained denied.
- [Ordered locking](../../packages/db/src/locks.ts) discovers both sides of a move, locks parents before children and checks the plan again. A separate mock claim precedes locked authorization. The PostgreSQL race drill passed a competing calendar hold, a winning household stop, a prior unknown submission with no resend, rescheduling versus a two-phone move, and a new association during stop discovery. The shared-number stop also covers subsequent manual associations and excludes CSV rows.
- [Scoped repositories](../../packages/db/src/repositories) commit the primary restriction, unsent cancellations, audit, receipt and event together. Injected outbox failure rolled back the primary while independent protection remained. An earlier concurrent retry returned one pending and one confirmed reply. The final path rechecks a peer’s committed receipt and scope before fallback. The local policy lock wait was changed from 500 ms to 2 seconds, separately from the unchanged pool deadline. Both simultaneous retries then confirmed the same receipt with one event. [Boundary checks](../../tests/boundaries/check.mjs) verify a valid write and forbidden tables, raw SQL, root access and private imports.
- To walk through the UI, open Meera’s dashboard, choose **Review request** for Ravi and press **Stop sales calls**. Kavya’s unsent callback disappears. Ravi’s quote review remains. Open Kavya from Leads, reload, expand **Stop history** and compare Asha. The business and masked number identify the scope. Try the dashboard and inbound simulation on fresh fixtures. Scenario reset retains restrictions. Representatives see effective protection only on assigned records.
- [Stop controls](../../apps/web/src/features/stops/StopControls.tsx) use an independent request key. **Check status** reads the original operation under current authority. Only a verified absence on the unchanged workspace offers the same-key retry. A 202 means pending protection. A 503 or lost reply cannot confirm success. Existing bookings and uncertain earlier attempts remain separate.

## D6 · Recovery procedure

The [journal](../../packages/db/src/journal.ts), control and independent pause use separate local SQLite files outside the PostgreSQL dump. Supply a unique private STOP_EVIDENCE_DIR per rehearsal and keep the same files through restore. Never replace missing evidence with an empty directory. Local filesystem separation models the protocol only. The memory adapter is ephemeral unless a private journal directory is supplied.

1. Reopen the isolated primary with the original evidence files. Startup revokes old leadership, advances the generation and engages the pause before exposing the store. This fixed QA’s stale permit before coordinator restart. Missing control or switch prevents startup. Review access generations separately. An old backup cannot resurrect a removed manager.
2. Keep the pause engaged. Inspect the protected checkpoint, expected positions, pending operations, both queues and receipt consistency. Resolve missing, conflicting, unavailable or dead-letter evidence before proceeding. Avoid logging payloads or identifiers.
3. Use [recovery.drain()](../../packages/db/src/stops.ts) to reapply restrictions with their original operation IDs. Recheck the actual restriction, cancellations and receipt before acknowledging. Repeat safely after a lost acknowledgement. The PostgreSQL pre-stop backup with empty queues rejected stale work and missing middle or tail evidence. Replay twice produced three exact effects including a phone absent from backup.
4. The local coordinator requires seven clean samples 30 seconds apart over 180 seconds under a renewed 60-second lease. A new intake or fault resets the window. Only the current generation can reach the [mock counter](../../packages/db/src/mock.ts), and the independent pause still vetoes it. No public route releases the switch. Never resend an unknown attempt.

## D7 · Regression evidence

The project check passed **78 tests in 11 files**, lint, 79 modules and 254 dependencies, transaction fixtures and the production web build. The five disposable regressions passed for manual creation, CSV import, team lifecycle, concurrent replay and independent durable stops. The last independent case recorded 20 ms API and 26 ms worker cold maxima, 1 ms reuse, zero checkout failures and zero remaining permits. The upgrade and restore rechecks also exited 0.

Both isolated Chrome runs passed **39/39**. The final checked-in launcher completed in 3.3 minutes with no retries. Coverage includes the 31 earlier cases, QA’s household case and seven [stop cases](../../e2e/stop-protection.spec.ts) covering keyboard and history at 360, 390, 430 and 1440 px, the complete pending-to-verified observation window, a lost reply and an inbound journal failure. Desktop and mobile dashboard screenshots showed masked phones. The final test logs were checked for raw fixture numbers and credentials. These checks cover the exercised paths only.

Only the Stage A simulation was exercised. The trusted emergency fixture requires a previously resolved business and phone. Unresolved HTTP requests cannot create a stop from a suffix. No real providers, external messages, cloud queues, billing, deployment or shared database were used.
