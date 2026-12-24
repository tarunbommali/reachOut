# F04 · Staff access and invitations · Operations handoff

> Original F04 brief. The [final QA report](F04-QA.md) records the delivered behavior. Code links follow the current frontend layout.

[Scope and S1–S6](TEAM_ASSIGNMENTS.md) · [Roadmap](../../PROGRESS.md#phase-1) · [F03 QA evidence](F03-QA.md)

**Stage A design review.** These checks defined the initial acceptance plan. Use fictional identities on loopback, local acceptance only and closed dispatch. No accounts, messages or provider actions outside the simulation.

## Blockers and proposed controls for SWE

| Current behavior | Required change |
|---|---|
| [API login and authorization](../../apps/api/src/server.ts) resolve a process-local token against the fixture roster. [Owner and manager](../../packages/domain/src/identity/index.ts) both pass `canManage`. | Use fixtures to identify synthetic people and initialize legacy teams only. Resolve current business membership from the store. Require an active owner for team administration. Deny direct self-escalation, owner removal and owner or platform grants. Keep lead creation and import manager-only. |
| [Sessions](../../apps/api/src/server.ts) retain member ID and expiry. [CSV drafts](../../packages/domain/src/leads/import.ts) check actor and business. Neither records a membership generation. | Bind sessions and drafts to business, immutable identity and a persisted membership generation. Advance it on revocation, access changes and reinstatement. Never reuse a deleted generation. Reject stale tokens on the next request even after reactivation. |
| [Browser state](../../apps/web/src/app/router.tsx) stores the session in sessionStorage and polls only representatives. | Revalidate on tab return and protected operations. On invalid session, cancel pending reads, ignore late responses, clear session, query cache, forms, previews and pending retries, then return to the chooser. Distinguish a valid user's forbidden action from a dead session. |
| [Store replay](../../packages/db/src/index.ts) runs authorization before receipt lookup, but existing callbacks can close over an outdated member. | Resolve the actor from the same snapshot as the read or locked mutation. Recheck current role, scope, generation and access to the requested object **before returning any receipt**. Fail closed on store failure. Never fall back to fixture authority. |

Apply these checks to workspace, Team, task assignment, lead preview/save, every CSV operation including inspect and cancel, owner lists and retries. Derive successor and CSV owner eligibility from current membership. Keep reps assigned-only, QA masked, billing scoped and platform access separate.

**Process boundary.** Bearer tokens and uncommitted drafts work only on the issuing API process. A different process or restart requires local sign-in and a fresh draft. In PostgreSQL mode each process must observe committed membership changes even when its token map is untouched. Invalidate drafts on generation mismatch and discard local copies on logout, revocation or expiry. Memory stores lose all changes on restart and cannot synchronize separate processes. Use a single shared memory store for in-process race tests.

## One transaction per decision · S2–S5

1. Bind a pending invitation to an opaque ID, business, intended synthetic identity, issuer, allowed role and absolute expiry. Acceptance uses a separate identity-only step without workspace privileges. Under the workspace lock check identity, business, pending state, expiry, issuer authority and existing membership. Consume once and create one membership. A replay must never issue a session, create another membership or restore access.
2. Show current open work before planned removal or loss of operational rights. Recompute under lock, including pending calendar holds, callbacks, staff reviews and manual and CSV enquiries. Reject stale plans and missing or ineligible successors. Emergency revocation must not wait for a successor. Disable access and assign to an eligible backup or an explicit staff recovery queue in the same commit. Preserve deadlines, bookings, stops, transfer history and original attribution.
3. Use the existing synchronous memory copy or PostgreSQL `FOR UPDATE` path. Commit membership, invitation outcome, transfers, generation, version, audit and receipt together with one PostgreSQL simulation event per successful change. Hash new command fingerprints while preserving F01–F03 replay. Use masked actor, subject and business references, role transition, reason code and UTC time. Exclude tokens, invite secrets, raw bodies and contact details. The current 15-entry activity feed and scenario reset cannot serve as lasting access history.
4. For an unknown result, retry the same key and payload after current authorization. Conflicting key reuse returns 409. A consumed invite may report its prior outcome to the intended identity only. Never retry a grant by issuing another invitation automatically.

## F03 compatibility, restart and rollback

[Startup](../../packages/db/src/index.ts) inserts only absent businesses. Add an optional versioned team section to the [snapshot](../../packages/domain/src/model.ts). Initialize only a genuinely absent legacy section from business-scoped fixtures, using stable IDs such as `sahaja` and `nava`. Persist on first locked write. An empty roster or revoked member must never trigger reseeding. Reject malformed team state. Preserve optional imports, source keys, prior receipts, manual enquiries, audit and workspace version on read. If SQL is needed, register a new migration in the [runner](../../packages/db/src/migrate.ts) and retain 001 unchanged.

Keep access state separate from [scenario reset](../../packages/domain/src/index.ts). Reset must neither restore revoked staff nor leave regenerated tasks assigned to them. Reopen PostgreSQL with fresh sessions and verify pending expiry, consumed invitations, generations, recovery assignments, audit and F03 summaries. Old tokens must fail.

Before an upgrade drill, retain an isolated populated F03 baseline. Never run old fixture-authorized writers against F04 data. On failure stop only test writers, retain the failed instance for diagnosis and restore the baseline into a separate disposable target for F03 comparison. That copy predates revocations. Keep it isolated and use a corrected F04 build on the latest coherent state to verify access before resuming. Never use scenario reset as rollback.

## QA matrix · Memory and disposable PostgreSQL 17

Use a fresh job-owned PostgreSQL 17 instance, unique loopback port and empty `reachout_local` database. Verify instance identity before migration. Set process-local `DATABASE_URL` and `REACHOUT_DISPOSABLE_DB=true`. Migrate twice. Use two independent pools and separate logins as in the [CSV harness](../../tests/csv-workflow.postgres.mjs). Test legacy data in a separate populated clone. Repeat application races in memory.

| Drill | Pass evidence |
|---|---|
| Race acceptance using identical and different keys. Race acceptance against cancellation and test expiry, wrong recipient and wrong business. | One terminal outcome under lock, at most one membership and one effect for acceptance. No access from an invalid invite. No changes in the other business. |
| Keep a signed-in session on B. Revoke on A, then use B for workspace, prior receipt, lead preview and CSV commit. Reinstate and retry old token. | Every post-revocation operation denied. Only a fresh sign-in can regain authorized access. Stale desktop and mobile tabs clear protected data. |
| Race revocation against task handoff and CSV commit. Exercise planned and emergency paths without a valid successor. | If revocation commits first, stale work cannot commit. If work commits first, removal accounts for it or rejects a stale plan. Emergency removal leaves no orphaned work. |
| Force one test-key outbox failure using a temporary constraint in the disposable database. Remove it in `finally`. In memory throw after staging transfers. | No partial team, invitation, generation, work, audit, version, receipt or event change. Exact retry succeeds once. Reopen and verify F01–F03 regressions and current access. |

## Repeatable 250 ms diagnostic · Cause open

[QA recorded one acquisition timeout](F03-QA.md) during browser overlap. Standalone retry at 250 ms and REVIEWER's run passed. The [browser API](../../tests/browser-server.mjs) uses memory. Overlap alone does not establish database contention. The [pool](../../packages/db/src/index.ts) defaults to five ordinary API clients per process, a 250 ms connection acquisition timeout and a separate 3,000 ms statement timeout. A deliberate outbox failure is an expected 503 in the CSV drill.

1. In a quiet test window, record revision, Node and pg versions, PostgreSQL version, host load and configured pool values. Use QA's original two-pool drill if available. Otherwise label `node tests/csv-workflow.postgres.mjs` as a comparison. It expects an empty migrated database and exactly one migration at the F03 baseline.
2. Compile once in an isolated test copy. Run three sequential trials, each with a fresh verified PostgreSQL 17 target, two migration passes and the same 250 ms setting. Keep browser jobs separate. Record cold startup, seed, first checkout, race, fault and reopen timings separately. Do not raise timeouts or launch competing workloads.
3. In the test harness time each pool checkout with a monotonic clock. Sample pool ID, total, idle and waiting counts before and after checkout, client creation and release counts, elapsed time, error class and sanitized cause. Correlate UTC timestamps with event-loop delay, host CPU/memory and aggregate PostgreSQL session counts and wait types. Exclude connection strings, SQL text, tokens and payloads.
4. A full pool with no idle clients and rising waits suggests queueing. A failed new connection below the cap suggests connection establishment. Slow statements after checkout require separate analysis. Capture the first failure before any rerun. Report failures per trial and stage, peak waits and maximum checkout time. If clean, record “not reproduced in standalone trials” and keep the original cause open. Compare naturally occurring overlap only when evidence exists.
