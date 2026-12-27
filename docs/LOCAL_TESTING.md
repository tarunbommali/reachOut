# Local walkthrough and database checks

## Start

Follow [setup](../README.md#quick-start). Use a private local database with test data only. Run `npm run db:init` to install [schema.sql](../packages/db/schema.sql). Run it again to verify repeat setup. The API and worker require a matching `schema.sql` checksum. For older databases and schema edits, follow [database changes during development](../CONTRIBUTING.md#database-changes-during-development). The application never opens a sample business on startup.

## Optional local stop recovery

Set `STOP_EVIDENCE_DIR` to the same absolute directory for both processes. For an existing database, use the directory already holding its evidence. Start the API first so it opens the instance journal. After compilation run `npm run start -w @reachout/worker`. Without this setting the worker only cleans expired import reviews.

The local worker retries queued stops and checks evidence every 15 seconds. A second worker stays on standby while the leader holds its lease. Verification requires three continuous minutes with no gap over 30 seconds. A single `npm run worker:once` cannot establish that window. Verification leaves the outbound pause in place. If the worker reports review or missing evidence, check the database instance and original journal before retrying.

## Try the walkthrough

1. Sign up as an owner and add a Manager and Staff member in Team & Roles. Use separate browser profiles for the two sign-ins.
2. As the manager create a callback with a private note, initially assigned to yourself. Check Dashboard, Leads and Today’s work. Staff should see an empty list.
3. Reassign it to Staff with a reason. Check the staff lists, lead and task details and timeline. The manager note, previous owner, reason and assignment history must stay private.
4. Return it to the manager while the staff detail is open. Confirm the record disappears on refresh and after reopening its URL. Return work to Staff and follow the [WP02 walkthrough](06-planning/MANUAL_TESTING.md#callback-privacy-review). Check rejected removal without coverage, successful removal with a successor, old-session denial after reactivation and the overdue counts.
5. Create an employee draft and save a change. Restart the API, sign in and check the draft revision, last assignment and history. Confirm an unrelated business cannot see them.
6. Record the build, database version and actual observations in [manual results](../PROGRESS.md#manual-test-results). Avoid names, secrets and customer data in evidence.

## Checks

- For Vitest, use `docker compose up -d --wait test-db`. Its temporary pgvector database is `reachout_test` on loopback port 5441. For a different isolated test database set `TEST_DATABASE_URL`. Keep this separate from the application database. Each PostgreSQL fixture installs the schema in its own namespace.
- `npm run typecheck` forces a TypeScript build. `npm test` runs Vitest. `npm run check` validates the generated view, lint, boundaries, tests and web build.
- For `npm run test:e2e`, point the shell’s `DATABASE_URL` at a **different disposable** PostgreSQL database named `reachout_local` on loopback. Run `npm run db:init` there. Set `REACHOUT_DISPOSABLE_DB=true` only for these disposable browser and PostgreSQL checks. Install Playwright Chromium or set `PW_CHANNEL=chrome`. The [test fixture](../tests/e2e/stop-fixture.ts) opens the real application store for each case and serves the built web client and API together on a dynamic loopback port. It isolates stop evidence for each case. [Account setup](../tests/e2e/business.ts) uses signup, member creation and login with session cookies and CSRF protection.
- To repeat the [66-case Chrome run](06-planning/PROJECT_STATUS.md#wp02-verification), set `PW_CHANNEL=chrome` and `MEASURE_PIPELINE_IDLE=true` in that disposable shell. Run `npm run test:e2e -- --workers=1 --reporter=list`. The default configuration uses one worker and no retries. The idle measurement adds one case. The roadmap check compares frontend labels and statuses with both root documents. The [122-ID register](../FEATURE_LIST.md#master-feature-index) requires a matching generator, snapshot and browser assertion. Keep the parity check enabled.
- On that disposable setup, run `node tests/integration/db/business.postgres.mjs` for the separate [restart and transfer drill](06-planning/PROJECT_STATUS.md#wp02-verification). Check seven transfers after replay and one event after competing transfers. Vitest uses [isolated test schemas](../tests/helpers/postgres-test-db.ts) with automatic teardown.
- Keep failure injection in tests. The signed-in suites use the application routes and PostgreSQL repositories. The [earlier dependency audit](99-archive/PROGRESS_0-15.md#pre-cleanup-dependency-audit) is historical.
