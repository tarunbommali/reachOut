# Assigning and reviewing work packages

[All packages](README.md) · [Reusable template](TEMPLATE.md) · [Feature register](../../FEATURE_LIST.md#master-feature-index) · [Delivery order](../../PROGRESS.md#work-packages-in-build-order)

Check [WP01 progress](wp01-verify-progress-snapshot.md) first. Use the same candidate for independent review of [WP02 callback privacy](wp02-callback-privacy.md). Follow package dependencies in the index for delivery and use the feature register for product scope and status.

## Status and ownership

| Status | Meaning |
|---|---|
| Ready | The brief can be assigned. If a dependency is unavailable and part of the package can start using synthetic fixtures, keep it Ready and record the pending dependency. |
| Blocked | The package cannot start because a required prerequisite, approval, or schema/feature dependency is missing. Name the blocker in `Depends on` and `Open risk / blocker`. |
| In Progress | An engineer has taken the task or a verification step remains open after work began. Record blockers in the brief. |
| Verified | All tasks and browser checks passed on the recorded build, with independent QA, technical review and the user’s personal sign-off. |

Keep the brief and [index](README.md) in sync when status changes. An index entry alone grants no approval to start work. Use [the template](TEMPLATE.md) as an editing checklist inside the existing brief. Do not create Markdown files. Expand a task under its owning feature. Keep deferred work in the existing register and case index until assigned.

## How to assign the 44 tasks

A small team can use **one end-to-end engineer, one independent tester and one reviewer**. The owner labels in the index identify responsibilities and can all refer to the same engineer. Keep the [six project responsibilities](../06-planning/TEAM_ASSIGNMENTS.md) visible. Design supplies the screen and blocked states, Compliance confirms field and role limits, SWE owns DB through UI, and DevOps provides the disposable database, schema and recovery evidence. QA reproduces the workflow independently. REVIEWER checks the same build and hands it to the user for personal testing.

- **Avoid overlapping changes.** WP07 owns global limit and reason-policy definitions. WP03 owns business reason lists and the wider membership workflow. Reuse WP02 handoff and session revocation on both membership routes. WP04 owns the language catalog and business choices. WP05 owns lead classification. WP02 owns assignment privacy and coverage. Its [14 regression IDs](../06-planning/MANUAL_TESTING.md#wp02-regressions) stay under six base cases. TC-WP01-01 stays with tooling. Consumers agree on example responses first and use synthetic fixtures while a dependency is unavailable. Record that dependency as pending until the integrated test passes.
- **Work one feature at a time.** Split each card at its numbered tasks. Give each task one responsible engineer and an independent QA contact. Agree on shared route schemas and any edits to [schema.sql](../../backend/db/schema.sql) before implementation. Keep separate evidence and user decisions for each feature ID. A clip may demonstrate several related checks.
- **Scope boundary.** WP01 verifies tooling. WP02–WP13 own 90 product cases. The other 32 remain [deferred](../../PROGRESS.md#deferred-packages). Follow build order and resolve dependencies per feature. Isolated examples can test a denied state. Delivery, model output, payments and calendar confirmation need evidence from the corresponding authorized integration. No task grants production access or permission to spend.

## Test setup

### Repeat WP01 and WP02 locally

For the [manual walkthrough](../06-planning/MANUAL_TESTING.md#wp01-and-wp02-manual-testing), use a dedicated test business in the local app on port 5173 with PostgreSQL on 5440. Finish that walkthrough before the separate automated run below. The runner does not prepare accounts for the manual workspace.

Use Docker Desktop, installed npm dependencies and a Playwright browser. From the root in PowerShell, run the following in sequence. Omit the first line if Playwright Chromium is installed.

```powershell
$env:PW_CHANNEL = "msedge"
npm.cmd run review:wp01-02
npm.cmd run check
```

The [review runner](../../scripts/review-wp01-02.mjs) starts only the disposable Compose service `reachout-wp-review/test-db` on loopback port 5441. Keep that port free before the first run. It checks the published port, creates `reachout_review` if needed, enables vector, initializes the schema twice, runs the restart and replay drill, builds the web app and runs both signed-in specs serially. Vitest uses separate schemas in `reachout_test` on the same container. If your shell sets `TEST_DATABASE_URL`, check that it points to this test database before running `check`. Run the checks sequentially because both build the web bundle.

The test container uses temporary storage. For a fresh review, stop it with `docker compose -p reachout-wp-review stop test-db` after collecting evidence. Stopping it discards its synthetic data. The normal app and its volume on 5440 are separate.

### Other isolated checks

Run from the repository root in an isolated checkout. Before installing the schema, seeding data or running PostgreSQL or browser tests, confirm `DATABASE_URL` targets a disposable local PostgreSQL database. Only then set `REACHOUT_DISPOSABLE_DB=true`. Give each run its own stop evidence directory and unused loopback ports. Keep all examples synthetic.

- The application command `db:init` always selects the Docker app database on 5440, even with a different shell URL. For disposable checks use the runner above or call `initializePostgres` with a verified isolated client as in the [schema tests](../../tests/integration/db/schema.test.ts). Verify checksum replay and rejection of incompatible populated schemas. Follow the [development rules](../../CONTRIBUTING.md#database-changes-during-development).
- Start the [separate Vitest database](../LOCAL_TESTING.md#checks) and use `npm run check` for generator, lint, Vitest, boundary and build checks. For focused Vitest cases run `npm run compile` first.
- Run `npm run test:e2e -- tests/e2e/<spec>.spec.ts --workers=1` with the actual spec path. The [signed-in browser fixture](../../tests/e2e/stop-fixture.ts) requires a disposable database. Record each command and exit code separately.
- For proposed routes and screens, add focused tests as part of the task. Mark missing dependencies as pending even when a fixture passes. Include the role, view width and expected result in the browser record.

## Before implementation

For each operation, choose a [direct repository call or application use case](../04-engineering/ADR_001_MODULAR_MONOLITH.md#choosing-a-use-case). Record the feature owner and which effects must commit together. Add feature folders only as work begins.

1. Choose one ID from [build order](../../PROGRESS.md#work-packages-in-build-order), its task and [acceptance case](../06-planning/MANUAL_TESTING.md#acceptance-cases). State the actor, preconditions, intended result and blocked dependencies. Check the nearest denied role and the second business.
2. Walk through happy path, validation, concurrent change, lost reply, retry, lost access and recovery. Decide which screens, permissions, contracts and data change. Agree on the [API decision](../04-engineering/API_SPECIFICATIONS.md#contract-review) and [storage decision](../04-engineering/DATABASE_DESIGN.md#review-before-a-schema-change) in the brief.
3. Implement the full slice only when requested. Keep the case pending until the same build proves UI, server authorization, validation, persistence, recovery and any required provider action. Record residual risks, owner and containment.

## Definition of done for a task

1. **Data and contracts.** Start from the [existing schema](../04-engineering/DATABASE_DESIGN.md) and [registered routes](../04-engineering/API_SPECIFICATIONS.md#registered-routes). Extend the authoritative record once. Verify fresh installation, repeat execution, restart and recovery on disposable data where storage changes. Define request and response schemas in [contracts](../../shared/contracts/src). Explain any layer that needs no change.
2. **API and tests.** Fastify checks the current session, membership and role. Business scope comes from the session. Platform actions require an explicit grant and target. Apply CSRF checks on authenticated writes. Test successful, invalid, stale, repeated, revoked and cross-business requests in Vitest. Check serialized data and stored results. Proposed routes in these cards require implementation and contract tests before registration.
3. **UI and browser.** Follow the [React and TanStack Query conventions](../04-engineering/FRONTEND_ARCHITECTURE.md). Handle loading, empty, failed and retry states. Clear protected data on access loss. Use 403 for denied operations, a non-identifying 404 for inaccessible records, and 409 for stale writes where applicable. Test keyboard use, narrow and desktop layouts, reload and account changes. Run `npm run check` and the relevant Playwright cases on the same isolated build.
4. **Two-minute demo.** On the isolated loopback build, normally `http://127.0.0.1:5173`, show the starting role and action, reload to verify the result, then repeat as the nearest denied role. For a read-only page show parity and denied access. Capture only synthetic, redacted content. Keep credentials, cookies, private notes and tokens out of recordings and logs.
5. **Acceptance.** Attach the test summary, clip and open gaps. Independent QA → technical review → user’s personal pass on that build. Until then keep the task pending in the [manual results](../../PROGRESS.md#manual-test-results). A failed case reopens that task.

## Copy into a team handoff

| Field | Fill in before review |
|---|---|
| Task and scope | WP number, task letter, feature IDs, case IDs and excluded actions |
| People | Engineer, independent QA, reviewer and supporting role checks |
| Build | Revision, schema checksum, local origin, synthetic business and roles |
| Result | Expected and actual result, reload, denied role and recovery |
| Evidence | Test commands and totals, redacted clip, risks or blockers |
| Decisions | QA pending · technical review pending · personal approval pending |
