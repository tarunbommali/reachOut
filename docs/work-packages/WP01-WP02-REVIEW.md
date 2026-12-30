# WP01 and WP02 implementation review

This review covers the working tree based on `a79b290` after the workspace move. The commit alone does not reproduce the uncommitted changes. The scope is [WP01](wp01-verify-progress-snapshot.md) and [WP02](wp02-callback-privacy.md). Unbuilt capabilities in later packages are outside this assessment.

## What the next engineer can rely on

| Area | Evidence and boundary |
|---|---|
| WP01 snapshot | [Generator](../../scripts/delivery.mjs) and [browser assertions](../../tests/e2e/project-status.spec.ts) compare register and package order, all 122 IDs, titles, statuses and unique short labels. The total includes 32 deferred IDs. It measures register coverage, not feature completion. |
| WP01 access | The [router](../../frontend/src/app/router.tsx) redirects Staff. The Progress data ships as a static client asset. Treat it as public build metadata. Keep internal notes, credentials and tenant records out of the snapshot. |
| WP02 ownership | [Assigned work](../../backend/domain/src/assigned-work.ts) checks current membership, ownership and supervisor scope. The [PostgreSQL adapter](../../backend/db/src/assigned-work.ts) applies business and assignee filters and omits private note and event fields from Staff reads. |
| WP02 handoff | The [team transition](../../backend/domain/src/identity/team.ts) and [transaction](../../backend/db/src/operations.ts) preserve the handoff under the business lock. The [database drill](../../tests/integration/db/business.postgres.mjs) exercised seven transfers, restart, replay, denial after reassignment and a concurrent transfer with one winner and one conflict. |
| WP02 access loss | [Browser tests](../../tests/e2e/assigned-work.spec.ts) cover two tabs, replacement sessions, Back, logout, an overdue callback moving between staff and the former assignee losing access. [Team lifecycle tests](../../tests/integration/api/team-lifecycle.test.ts) cover late responses. |

## Gaps addressed in this working tree

- WP01 previously rechecked only the short labels after reload. The browser spec now repeats the count, labels, status, title and layout assertions and checks for editing controls inside the list at 360, 800 and 1440 px.
- The app initializer forces the development database on 5440. The [review runner](../../scripts/review-wp01-02.mjs) isolates review data on Docker port 5441, checks schema replay and runs both browser suites. Follow the [test guide](GUIDE.md#test-setup).
- The SQL adapter previously decided how a member edit became a removal, role change or reactivation. The [identity planner](../../backend/domain/src/identity/membership-change.ts) now owns those decisions. [Unit tests](../../tests/unit/membership-change.test.ts) cover authority, unchanged edits, successor, version and reactivation. The adapter still loads current membership under lock and persists the transition. No new endpoint, table or permission was introduced.
- [Dependency checks](../../.dependency-cruiser.cjs) now reject backend imports of UI code and direct imports between the API and worker in either direction. Share reusable rules through the domain.

## Open decisions and sequencing

| Package | Gap | Next acceptance evidence |
|---|---|---|
| WP01 / WP09 | Progress currently follows `employees:read`. Future employee grants could unintentionally grant Progress access. | Before broadening that grant, decide whether a dedicated capability is needed. Test a Staff account with employee access. If roadmap details become confidential, serve them from an authorized endpoint. |
| WP02 / WP03 | The member editor uses fixed reason strings. The team and editor entry points must retain matching coverage and revocation behavior. | Start with 03B. Exercise both paths for removal, downgrade, recovery, stale edits and replay. Assert one assignment event per affected callback and the original deadline. |
| WP03 / WP09 | Local staff provisioning and invitation acceptance have different semantics. Delivery is unverified. | For 03A, choose one invitation authority and test replacement, expiry, wrong recipient, revocation and acceptance replay after restart. Keep delivery evidence separate. |
| WP03 / WP07 | Business reasons and mandatory platform reasons have different owners. WP07 also depends on later grants and operational evidence. | For 03C, model business reasons separately and retain historical labels. Verify mandatory policy once available. Keep WP07 blocked for dependent actions. |
| WP05 / WP12 | Callback lists and some business snapshots read all matching rows. Current checks do not establish large-tenant performance. | Measure representative synthetic volumes before pagination. Preserve tenant and owner filters in SQL and repeat access-loss checks across page boundaries. |
| Release review | A fresh disposable database does not demonstrate a retained installation upgrade. Automated checks cannot supply the three approval decisions. | Identify a review build, repeat the independent walkthrough, verify the target schema separately and record QA, technical review and personal sign-off in each brief. |

## Verification record

[Manual account setup](../06-planning/MANUAL_TESTING.md#prepare-business-accounts) · [WP01](../06-planning/MANUAL_TESTING.md#wp01-progress-walkthrough) · [WP02](../06-planning/MANUAL_TESTING.md#callback-privacy-review) · [Pending decisions](../06-planning/MANUAL_TESTING.md#record-wp01-and-wp02-results)

See the [test setup](GUIDE.md#test-setup) for reproducible commands. Historical evidence in the briefs belongs to the earlier build.

| Local check | Result |
|---|---|
| `npm.cmd run check` | Exit 0. Generator, lint, dependency checks, 125 Vitest tests in 25 files, transaction boundary tests and production build passed. Vite flagged the main bundle above 500 kB. |
| `npm.cmd run review:wp01-02` with `PW_CHANNEL=msedge` | Exit 0. Repeated schema initialization, PostgreSQL drill and 11 of 11 cases across the Progress and assigned-work specs passed. The Manager snapshot matched at all three widths. |
| Staff redirects | The first run and two repeats logged request failures around navigation despite passing the URL checks. After adding a wait for the scoped dashboard response, the focused case passed twice with HTTP 200 and no such logs. This verifies the settled page. It does not establish the cause of every interrupted request. |

The 11 browser cases are the two focused suites. Other browser suites and live integrations were outside this run.
