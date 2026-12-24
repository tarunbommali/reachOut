# F04 · Staff access and invitations

**SWE handoff for Stage A** · [Walkthrough](../LOCAL_TESTING.md#staff-access-and-invitations-in-stage-a) · [Independent QA](F04-QA.md) · [Criteria](TEAM_ASSIGNMENTS.md)

Use fictional identities on loopback. This feature does not send messages, provision accounts or change the dispatch gate.

| Area | Delivered behavior and evidence |
|---|---|
| S1–S2 | Anil manages active staff, pending offers and withdrawal in [Team](../../apps/web/src/features/team/TeamPage.tsx). Tara Sen and Nikhil Roy are synthetic candidates. The [contracts](../../packages/contracts/src/team.ts) allow only manager, representative and QA reviewer grants. The recipient must separately accept and then sign in. Each offer lasts 24 hours of server time. The existing billing fixture sets no seat limit. |
| S3 | [Session handling](../../apps/api/src/server.ts) checks current role, active status, business and membership generation. [Domain checks](../../packages/domain/src/identity/membership.ts) run against the read snapshot and inside the write lock before receipt lookup. [CSV drafts](../../packages/domain/src/leads/import.ts) bind the same generation. Reinstatement requires a new offer and fresh sign-in. |
| S4 | [Team operations](../../packages/domain/src/identity/team.ts) reuse F01 eligibility. Open callbacks, staff reviews, pending holds and manual or CSV enquiries move once. Confirmed bookings and stops stay intact. Planned removals with work require an eligible successor. Emergency decisions accept newly arrived work but reject changes to the subject's grant since review. Meera and Diya cover one another when eligible. Anil manages the fallback queue and assigns its outstanding work together. |
| S5 | [Storage](../../packages/db/src/index.ts) uses the existing snapshot, receipt and simulation outbox transaction. An absent team section initializes on the first successful write. An empty or invalid section never restores fixture authority. Access history has masked actor, subject and business references and survives scenario reset separately from the operational feed. |
| S6 | [Router](../../apps/web/src/app/router.tsx) and [API client](../../apps/web/src/shared/api/client.ts) hold the bearer in memory. Reload combines a non-secret tab selector with an HttpOnly, same-site cookie. The API validates the original session before returning a workspace. Old-account responses cannot invalidate a new session. The owner screen supports keyboard cancellation, focus restoration, controlled reasons, retry and narrow widths. |

## Reproduction and verification

1. Follow the [local walkthrough](../LOCAL_TESTING.md#staff-access-and-invitations-in-stage-a). Use separate tabs for Anil, Tara and Meera. Observe the representative's assigned-only view before and after transfer. Revoke with that record open and inspect the next request, the recovery queue and owner history.
2. Run `npm run check` from an isolated copy. The [implementation tests](../../tests/team-lifecycle.test.ts) cover delayed 401 and 403 responses, session re-entry, reinstatement, acceptance versus withdrawal, malformed and legacy snapshots, stale handoffs and reset. QA owns its [separate cases](../../tests/staff-access.acceptance.test.ts).
3. Use a fresh empty PostgreSQL 17 instance on 127.0.0.1 with `reachout_local`, job-local `DATABASE_URL` and `REACHOUT_DISPOSABLE_DB=true`. Run the migration twice and `node tests/team-lifecycle.postgres.mjs`. The [drill](../../tests/team-lifecycle.postgres.mjs) creates a populated F03-shaped snapshot, uses two pools and injects one test-key outbox failure. A 503 for that one request is expected. Verify exact retry, revocation, races, reopen, recovery and receipt counts. Dispose of this database before running Chrome.
4. Run `npm run test:e2e` with free default ports and Chrome available. For an isolated launcher on a different loopback web port, set `NODE_ENV=test` and `REACHOUT_TEST_WEB_PORT` to that port in the test process. Run one worker with traces off. [Lifecycle scenarios](../../e2e/team-lifecycle.spec.ts) use separate memory stores. The [independent browser cases](../../e2e/staff-access.spec.ts) start their own loopback APIs.

## Refactored web application

The baseline tests now target the current metric grid, customer rows, assignment form, CSV editor, brand elements and top bar. The held-booking case asserts the review notice and follows **Open call**. The manual lead tests check both the validation summary and the field error. Lead and CSV controls restore focus after React mounts the enabled trigger. The manual phone field stays stable during a button press.

## SWE verification · 23 December 2026

The isolated copy used the refactored [app router](../../apps/web/src/app/router.tsx), the current shared API client and the feature pages. No running demo server or shared database was reset.

| Check | Result |
|---|---|
| Project | `npm run check` passed lint, dependency boundaries, TypeScript, **60 tests in 9 files** and the Vite build. Both new TypeScript test files also passed a standalone strict check. |
| PostgreSQL | **Passed twice** on fresh PostgreSQL 17.12 instances with 250 ms pool acquisition and two migration passes each. The final drill verified 11 receipts and 11 events, intact F03 work and summaries, one forced 503 with no partial state, exact retry, two acceptance races, removal, re-entry denial, reopen and queue assignment. |
| Chrome | **31/31 passed** in one four-minute run with one worker and zero retries on 127.0.0.1 port 32692. All 24 F01–F03 cases, three lifecycle cases and four independent F04 browser cases passed. Manual and CSV recovery passed at 360, 390, 430 and 1440 px. The browser run started after the disposable database stopped. |
| QA regression follow-up | Brand capture selects the top bar. Calendar reconciliation follows the adjacent link. CSV cancellation restores focus after remount. Manual validation checks both alerts and the current synthetic-number error. Masking no longer moves the pressed submit button before the click. The unchanged QA staff tests exercised re-entry, denial and visible-tab clearing. |

## Limits

The demo chooser is open to local users. The one-hour session and uncommitted CSV drafts belong to one API process. Restart requires local sign-in. A revoked tab clears its protected UI on the next request, focus, visibility return or five-second visible-tab check. A different process cannot use an old draft. It discards its own inaccessible draft on the next failed check or expiry. The snapshot and event model are for synthetic simulation only.
