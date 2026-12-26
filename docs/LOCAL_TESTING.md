# Local walkthrough and database checks

[Back to reachOut](../README.md) · [Current status](../PROGRESS.md)

Use synthetic data on loopback. Stage A scenarios describe the earlier simulation. See the current project status before using them as acceptance evidence.

## Start

Use Node 24 and npm from the directory containing this file. On Windows with PowerShell script execution disabled, use `npm.cmd` in place of `npm`.

```sh
npm ci
npm run dev
```

Open [the web app](http://127.0.0.1:5173). The compiler builds the shared packages before starting the web app, API and worker. Stop all processes with Ctrl+C. No email provider is needed to test password login. Without `DATABASE_URL`, accounts, memberships and sessions are in memory and disappear when the API restarts. Configure PostgreSQL to test durable identity and sign-in after restart.

**Current access.** The local [role comparison](../FEATURE_LIST.md#current-access-and-planned-roles) distinguishes password sign-in and saved drafts from the [planned role checks](../PROGRESS.md#role-permissions-by-phase). Test chat matches saved text locally. Connector settings do not authorize external actions.

**Test chat today.** In a paused draft, save a fictional FAQ and ask for its exact wording. Inspect the citation, then ask a follow-up that depends on the previous turn. The local matcher uses only the new message. A stop flag in this view does not establish a saved opt-out. Follow the [planned acceptance cases](06-planning/MANUAL_TESTING.md#chat-acceptance) for model, knowledge and booking evidence.

**Phase 4 baseline.** Test chat currently reads TXT, Markdown and CSV files up to 64 KiB and keeps the first 4,000 characters as a note. The Training form keeps PDF names and URL references. The UI shows source names and types. The server returns a short preview from the start of a match. The first verified passage is a [Stage 3 target](../PROGRESS.md#phase-4-rag-subtasks). Original storage, crawling and indexing are still missing. Use the [17 knowledge checks](06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks) when those services are available.

**AI employees.** The default API saves employee drafts in embedded PostgreSQL (PGlite) under `.local-employees/` at the project root. Keep this directory across restarts and use one API process per local directory. With `DATABASE_URL` configured, run `npm run db:migrate` before starting the API. The two databases are separate. Switching storage does not copy records. See [employee schema and relationships](../docs/04-engineering/DATABASE_DESIGN.md#saved-employee-configurations).

For a [local access check](../docs/06-planning/MANUAL_TESTING.md#local-access-checks), create a test business through **Sign up**. As Owner, open **Team & Roles** and add a Manager and Staff member. [Hire an employee](http://127.0.0.1:5173/app/employees/new) and save a draft. The Manager should see it after login. Staff and another business must not. Use separate browser profiles for different identities. Saving does not enable calls, messages or billing.

| Process | Purpose |
|---|---|
| [apps/web](../apps/web/src/app/main.tsx) | React, Vite, TanStack Query and responsive business and platform views |
| [apps/api](../apps/api/src/server.ts) | Fastify, scoped local sessions, Zod contracts and [OpenAPI 3.1](http://127.0.0.1:3100/v1/openapi.json) |
| [apps/worker](../apps/worker/src/main.ts) | Separate process with dispatch permanently closed. In PostgreSQL mode it acknowledges simulation events only. |
| [packages/domain](../packages/domain/src/index.ts) | Shared use case, visibility rules, scheduling, calendar and phone-level stops |
| [packages/db](../packages/db/src/index.ts) | Embedded PostgreSQL for employee drafts, in-memory demo data and optional standalone PostgreSQL |
| [packages/contracts](../packages/contracts/src/index.ts) | API, browser and domain payload types and validation |
| [packages/fixtures](../packages/fixtures/src/index.ts) | Two fictional businesses, six initial accounts, two invitation candidates and a shared household number |
| [packages/providers](../packages/providers/src/index.ts) | Pure calendar fixture and closed dispatch gate |
| [packages/config](../packages/config/src/index.ts) | Local environment validation and pool limits |

## Try the walkthrough

**Historical Stage A walkthrough.** The examples in this section use an older test session. The current login opens Team & Roles and AI Employees. The account picker, demo invitations, task transfers and lead exercises below do not establish current access or privacy. Use the [current test guide](../docs/06-planning/MANUAL_TESTING.md#local-access-checks) instead.

1. Open the dashboard as Meera. Select Kavya → **View customer** → **Simulate inbound call**. Choose the fictional verified result and confirm a slot. Return to the dashboard. Three callbacks become two and two bookings become three.
2. **Scenario → Demo + fees** resets this tenant for all demo users. Repeat the booking. The fee question still needs a callback. Scenario reset is a fixture replacement, never a production permission-restoration path.
3. Try **Simulate calendar timeout**. The slot stays held and the callback pauses. Use the calendar confirmation fixture to reconcile it.
4. Try the [shared-phone stop](#shared-phone-stop-in-stage-a) on a fresh fixture. Kavya and Ravi share one business phone.
5. Switch accounts at the foot of the sidebar or under **More**. Use Anil for billing, Neha for platform operations and Arun for the other business. Admin, reports, billing and campaign data are read-only examples. The rehearsal uses fixed dates and illustrative times in IST.
6. As Meera, open **Today’s work → Ravi Teja → Reassign task**. Choose Diya Patel and **Specialist review**, then confirm. Switch to Diya and acknowledge the request. The review stays due at 4:30 pm IST and no callback is added. Open **Assignment history** to see the handoff.

The [brand guide](../docs/03-design/UX_DESIGN.md#13-brand-assets) maps the four SVGs to their screens. Use **Collapse sidebar** to see the compact mark. For a printable sample, open **Settings → Billing and usage** as Anil or **Payments** as Neha. Choose **Invoice** or **Receipt**, then **Print or save PDF**. The sample remains labelled as a simulation in the printout.

### Shared-phone stop in Stage A

1. As Meera, open Ravi Teja’s **Review request** and choose **Stop sales calls**. On **Sales calls blocked**, follow **View stop history**. The history shows the time in IST without naming other household members.
2. Open Kavya Reddy in Leads and reload. **Sales calls stopped** stays disabled. The stop covers the business phone, including later enquiries on that number. Existing bookings remain. Asha Singh’s unrelated phone still has its own control.
3. If you see **Protection pending** or **Result unknown**, use **Check status**. If you see **Stop unconfirmed**, treat the result as unresolved and follow the [recovery runbook](../docs/05-operations/RUNBOOK_RECOVERY.md). Keep mock work paused while evidence is missing. The [browser cases](../e2e/stop-protection.spec.ts) exercise these failures using controlled fixtures.

A browser refresh uses the running API. Restarting a memory-mode API loses the simulation. Follow the [independent QA report](../docs/06-planning/F05-QA.md) for the separate migration and restore drills.

### Staff access and invitations in Stage A

Use a fresh local simulation with fictional identities only. The chooser simulates identity. It sends no invitation and creates no external account. The owner's billing example sets no seat restriction.

1. Switch to **Anil Kumar**. Open **Settings → Team** or **More → Settings → Team** on mobile. Only the business owner can manage access. Select **Invite staff → Tara Sen → Representative → Create invitation**. Pending invitations expire after 24 hours of server time. Use **Withdraw invitation** to close a pending offer.
2. Open **Switch demo account** and choose **Tara Sen**. Review the offer, accept, then choose Tara again to start a fresh session. She has no assigned work yet. For a second tab open [the chooser](http://127.0.0.1:5173/sign-in) independently.
3. As **Meera**, open Ravi's review and use **Reassign task** to give it to Tara. Check Tara's view and the original 4:30 pm IST deadline. Only managers can create leads or import CSV. Representatives see assigned records. QA reviewers see masked samples.
4. As Anil, refresh **Team** and choose **Manage access for Tara Sen**. Review open items and backup duties. Use **Remove access**, a reason and a new owner to confirm a planned transfer. A move to QA also needs coverage for any open work. A stale plan requires fresh review. Every access change requires the affected person to sign in again.
5. To rehearse an emergency instead, choose **Revoke immediately**, a reason and **Revoke access now**. Meera and Diya are each other's designated backups. Tara has none. Anil can use **Work awaiting assignment → Review work** to assign all queued items to one eligible manager or representative. The original timing, holds, source details and stops stay intact. No outreach is scheduled.
6. Check the affected tab. The next protected request, tab return or five-second access check clears revoked access. Check **Access history** as Anil. Reinviting a removed colleague requires new acceptance. **Scenario** resets work while retaining access, invitation outcomes and history. It routes regenerated open work away from unavailable operators.

**Session and storage behavior.** Bearer tokens stay in memory. Reload uses a non-secret tab selector and an HttpOnly, same-site cookie to recheck the original one-hour session against current membership. Pending offers cannot resume a workspace. Sign-out clears the selector. Server restart requires fresh sign-in. Unsaved CSV drafts stay local to the issuing API process. PostgreSQL retains the scoped team, role revisions and access history inside the existing business snapshot. Legacy snapshots initialize the missing section on their first successful write. F04 itself required no schema change. The F05 upgrade is separate.

**Interfaces and tests.** See [team contracts](../packages/contracts/src/team.ts), [access checks](../packages/domain/src/identity/membership.ts), [handoff logic](../packages/domain/src/identity/team.ts) and [Team UI](../apps/web/src/features/team/TeamPage.tsx). GET and POST `/v1/demo/team` are owner-only. POST `/v1/demo/invitations/accept` requires a separate recipient session. Send one `Idempotency-Key` per decision and reuse it on uncertain results. Run `npm run check` and `npm run test:e2e` with free loopback ports. For [the two-pool test](../tests/team-lifecycle.postgres.mjs), use a fresh disposable PostgreSQL 17 instance at 127.0.0.1 with an empty `reachout_local` database. Set job-local `DATABASE_URL` and `REACHOUT_DISPOSABLE_DB=true`. Run `npm run db:migrate` twice, then `node tests/team-lifecycle.postgres.mjs`. It constructs a populated F03 snapshot and forces an outbox failure. Never run this against shared data.

### CSV lead import in Stage A

Use synthetic fixtures only. Import saves enquiries for staff review. It gives no permission to contact anyone and creates no callback, booking, message, payment, provider request or charge.

1. In a fresh demo as Meera, open **Leads → Import CSV**. Download the template and [ten-row example](../packages/fixtures/csv/ten-leads.csv). Choose the example, confirm the mapped headings, **Training centre** source account and **Lead** object type, then **Preview rows**.
2. Expect **8 ready, 1 stopped, 1 missing source**. Every row counts once. Try **Review source** on row 10, enter `walkin` as the fictional source ID and **Recheck rows**. Nine are now ready. Choose Diya as owner, check the confirmation and **Cancel import**. No lead has changed.
3. Load the original example again. Choose **Review import → Save 8 leads → View leads**. Refresh and search for Kiran Bose. Check the manager owner, original date, CSV source, objective and **Review enquiry** next step. Earlier callback, appointment and stop records stay intact.
4. Reimporting the same file in any order skips the eight previously saved records. A changed source record is held for review. For a distinct name sharing a phone, use **Review match → Different household member** and verify the rechecked row. Identical normalized names on the same phone stay blocked. A matching name on a different phone also requires resolution. Stopped numbers are excluded from CSV import even for a new person.
5. If records change during review, recheck before confirming. Use **Retry import** after an uncertain response. It keeps the same intent and key. If you left the screen, check the latest import summary in Leads before starting again.

**File contract.** One UTF-8 CSV, optional BOM, maximum 32 KiB, 100 data rows, 16 columns and 512 UTF-8 bytes per cell. Use a comma delimiter and double quotes for fields containing commas. Map unique headers to the required fields below. Unmapped columns are ignored. The app does not execute formulas or follow uploaded links.

| Fields | Accepted values |
|---|---|
| `name`, `phone`, `language`, `objective` | Same fictional inputs as [manual creation](#manual-lead-creation-in-stage-a). Telugu or Hindi. Demo or Fees. |
| `source_id`, `date_obtained` | Original source such as `form`, and an actual date in YYYY-MM-DD no later than today in IST. |
| `offer`, `purpose` | Exact current offer, e.g. Weekend Excel, and `Staff review`. |
| Optional `source_record_id`, `evidence_ref` | Stable source reference and inert fictional evidence code such as `EV-01`. Leave absent references empty. Never include a phone as a reference. IDs must start with an ASCII letter or digit, use letters, digits, dots, underscores, colons or hyphens, and contain at most 64 characters and eight digits. |

**Scope and recovery.** Source account (`centre` or `events`) and object type (`Lead` or `Enquiry`) are demo choices for the whole batch. Stable IDs are unique within that business, source account and object type. No key is inferred from a name, position or phone. Previews are scoped to the manager and business and held in the API process for 15 minutes after the last check, up to 16 open batches. Cancellation, sign-out, expiry, reset and server shutdown discard drafts. A process restart requires a new preview for unsaved work. PostgreSQL retains committed summaries and receipts. Memory mode loses them on restart.

**API.** Under `/v1/demo/leads/imports`, POST the mapped CSV string, source account, object type and owner for a preview. GET a batch by ID, PUT the corrected file with current revision and explicit household decisions to recheck, or DELETE to discard. POST to `/{id}/commit` with `Idempotency-Key`, current revision, workspace version, owner ID, selected row numbers and explicit confirmation. See the [typed contracts](../packages/contracts/src/csv.ts) and local [OpenAPI](http://127.0.0.1:3100/v1/openapi.json). Commit validates the reviewed selection under the business lock. It writes one workspace revision, one audit summary, one receipt and one simulation event in PostgreSQL. No schema migration beyond 001 is needed.

**Verification.** Run `npm run check` and `npm run test:e2e` with free test ports. The [domain checks](../tests/csv-workflow.test.ts) and [browser scenarios](../e2e/csv-workflow.spec.ts) cover parsing, household decisions, correction, rollback and retry. Run [the PostgreSQL check](../tests/csv-workflow.postgres.mjs) only on its own empty PostgreSQL 17 instance on loopback. Set job-local `DATABASE_URL` for `reachout_local` and `REACHOUT_DISPOSABLE_DB=true`. Run `npm run db:migrate` twice followed by `node tests/csv-workflow.postgres.mjs`. It injects an outbox failure for one test key and verifies full rollback before retrying. Do not use the shared demo database.

### Manual lead creation in Stage A

1. Sign in as Meera Rao and open **Leads → Add lead**. Use fictional names and the demo set only. The two local prefixes are `9000000` and `9000001`. Append three digits. An optional `+91` prefix and spaces or hyphens after the country code and fifth national digit are accepted. These patterns are application fixtures, with no guarantee about carrier assignments. Never dial them.
2. Try a fictional name, the second prefix ending in **482**, Telugu and **Discuss fees**. Choose **Check number → Save lead**. The new Weekend Excel enquiry belongs to Meera. Check its manual source, IST timestamp and **Review enquiry** next step. Reload, return to Leads and search by name. The callback agenda and bookings stay unchanged.
3. Use the first prefix ending in **482** with a different name. Review Kavya and Ravi. Select a known person to open their current enquiry, or choose **Someone else shares this number → Save as new lead** for a distinct person. The same name and number together require review of the existing record. The first prefix ending in **023** exercises Priya’s existing sales stop. New household members inherit that business-wide stop. Check the other business as Arun to see its independent records.
4. **Edit details** discards the previous decision. **Cancel** before saving writes nothing. If a response is lost, **Retry save** reuses the request key and draft while the form stays open. After leaving the form check Leads before starting again. A changed workspace requires a new review. A reset discards manual records and can leave old receipts. The UI checks the refreshed list before opening a saved lead.

Only active managers can check or create. The current simulation has one offer per business and no terminal enquiry closure evidence. A fulfilled booking, a cancelled callback and a sales stop do not establish closure. It supports one active enquiry per contact. Same-name household members on one number require separate identity review outside this demo. The synthetic phone range is small and the internal digests are for comparison only. Never use this store for private data.

**API** — Both POST operations require the demo bearer token. `/v1/demo/leads/preview` receives `name`, `phone`, `language` and `objective`. `/v1/demo/leads` also needs the preview's `version`, `reviewedIds` in preview order (empty for no matches), `decision` (`new` for no matches or `distinct` after explicit review), and an opaque `Idempotency-Key` header. The server derives owner, business, offer and timestamp. A 201 receipt identifies the contact. Recheck workspace state on replay. Review changes after a 409. No changes to migration 001 are required.

**Implementation checks** — Run `npm run check` and `npm run test:e2e` with the local dev ports available. [Lead browser checks](../e2e/manual-lead-recovery.spec.ts) use synthetic fixtures and disable traces. For [PostgreSQL lead checks](../tests/manual-lead.postgres.mjs), use a separate empty disposable PostgreSQL 17 database on loopback named `reachout_local`, with explicit job-local `DATABASE_URL` and `REACHOUT_DISPOSABLE_DB=true`. Run `npm run db:migrate` twice and `node tests/manual-lead.postgres.mjs`. The test temporarily adds a constraint to force rollback. Keep it separate from the existing PostgreSQL integration job and any shared database.

### Task reassignment in Stage A

The demo owner and managers can transfer open callbacks, staff reviews and pending calendar work to another active manager or representative in their business. The contact ID also identifies its single task in this simulation. The fixture roster initializes each business. Subsequent decisions check its current membership. The snapshot stores the assignment history until a scenario reset. Representatives see their assigned contacts and refresh every five seconds while the workspace is visible. The API checks current access on every request, including retries.

`PATCH /v1/demo/tasks/{id}` requires a demo bearer token, an `Idempotency-Key` and a JSON body such as `{"version":1,"assigneeId":"rep","reason":"Specialist review"}`. Use the current workspace version. A conflict returns 409 and requires reviewing the latest assignment. An exact retry with the original key returns the receipt while the sender retains access.

## Optional PostgreSQL

Copy `.env.example` to `.env` in the root and uncomment its local DATABASE_URL. With Docker running, start the database, apply the registered migrations including authentication and memberships and launch the workspace.

```sh
npm run db:up
npm run db:migrate
npm run dev
```

Set a dedicated absolute `STOP_EVIDENCE_DIR` for each isolated database experiment. Keep that directory across API restarts and primary restores. The default is `.local-stops/<environment>` relative to the API working directory. Never replace missing history with an empty directory. See [local configuration](../docs/05-operations/CONFIGURATION.md).

The migration targets only the local `reachout_local` database. The development password is for this loopback-only disposable environment. The API seeds absent workspaces on startup. The worker reads only `simulation.recorded` events. Use `npm run worker:once` for one pass and `docker compose stop db` to stop the database while retaining its local volume.

The [migration runner](../packages/db/src/migrate.ts) registers [001](../packages/db/migrations/001_simulation.sql) and [002](../packages/db/migrations/002_records.sql). The F04 baseline stored a workspace snapshot, a scoped receipt and an outbox event together. F05 separates phone, contact and enquiry records and adds stop evidence. See [F05 operations](../docs/06-planning/F05-OPS.md) for the restore exercise. Memory mode has no durable outbox. Keep the local rehearsal isolated from real customer records.

## Checks

- `npm run check` runs lint, module boundaries, Vitest, TypeScript and the web build.
- `npm run typecheck` forces a complete TypeScript project build.
- `npm run openapi` prints the current API contract.
- `npx playwright install chromium` then `npm run test:e2e` runs browser checks. Alternatively set `$env:PW_CHANNEL='chrome'` in PowerShell for installed Chrome. Stop the dev processes first. Tests start isolated servers on ports 3100 and 5173.
- The migration test uses embedded PostgreSQL (PGlite). CI also applies migrations twice on a fresh PostgreSQL 17 service and runs `tests/postgres.integration.mjs` to check concurrent mutation replay and worker acknowledgement. That test assumes an empty outbox and resets fictional data. Keep it isolated from your development database. See [F05 QA](../docs/06-planning/F05-QA.md) for the individual fault and recovery results.

### Isolated F05 database checks

Use a private checkout or copy with dependencies installed, Docker running and `postgres:17-alpine` already cached. The [drill](../tests/records.postgres.mjs) creates its own loopback PostgreSQL targets with temporary storage and a dedicated evidence directory. In PowerShell, run each command separately and check the exit code before continuing.

```powershell
npm.cmd run compile
$env:REACHOUT_DISPOSABLE_DB = 'true'
node tests/records.postgres.mjs capacity
node tests/records.postgres.mjs warm
node tests/records.postgres.mjs qa
node tests/records.postgres.mjs restore
```

Keep Chrome and other load separate from the first two runs. Compare cold startup with pre-opened connections at the same 250 ms deadline. The QA mode checks rollback, retry, suppression and pool admission. Restore uses an older primary and retained evidence. See [engineering](../docs/06-planning/F05-SWE.md) for additional modes and prerequisites.

## Scope and next engineering work

The [documentation index](../docs/README.md) links the product, domain, design, engineering, operations and planning documents. [V1 scope](../docs/01-product/V1_SCOPE.md) and [business rules](../docs/02-domain/BUSINESS_RULES.md) take precedence over archived plans and broader screen concepts.

| Source | Scaffold decision | Still open |
|---|---|---|
| [PRD](../docs/01-product/PRD.md) and [screens](../docs/03-design/STITCH_SCREENS.md) | Task-first dashboard and selected D01–06 scenarios with the established typography | Complete all required screen states, native review and accessibility checks |
| [Entity model](../docs/02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md) | Business-scoped contact, phone and objective examples | Production recovery verification, verified identity evidence, funding and full state transitions |
| [ADR 001](../docs/04-engineering/ADR_001_MODULAR_MONOLITH.md) and [system design](../docs/04-engineering/SYSTEM_DESIGN.md) | Modular monolith with independent API and worker | Production validation of locking, recovery capacity and restart behavior |
| [API design](../docs/04-engineering/API_DESIGN.md) | Fixture-only commands under /v1/demo, session-scoped workspace and request receipts | Email OTP, authenticator app MFA, recovery, verification, authorization of real actions and provider contracts |
| [Operations](../docs/05-operations/RUNBOOK_RECOVERY.md) and [readiness](../docs/06-planning/BUILD_READINESS.md) | Mock adapters, no outbound path, no real customer data | Production validation of ARC07–10, provider approvals, independent recovery, BD19 economics and sign-off |

Start with the [user roles](../FEATURE_LIST.md#user-roles) and [permissions by phase](../PROGRESS.md#role-permissions-by-phase). The local account picker demonstrates only part of the proposed access rules. The sample platform account does not verify separate Operations and Finance permissions.

Use the [Platform Admin](../FEATURE_LIST.md#platform-admin-by-phase) and [Business Admin](../FEATURE_LIST.md#business-admin-by-phase) sections for the two workspaces. See [admin settings by phase](../docs/05-operations/CONFIGURATION.md#who-controls-each-setting) for editable limits, business choices and values that must come from saved records. The proposed [language schema](../docs/04-engineering/DATABASE_DESIGN.md#46-language-schema) allows platform configuration. The current local build still uses Telugu and Hindi.

Use [the twelve delivery phases](../PROGRESS.md#phases) and [the feature checklist](../PROGRESS.md#when-a-feature-is-complete). Local examples and the internal dashboard snapshot describe a test build. Use the Scope links in Progress to find the detailed requirements. Follow the row order in Progress. Record a [manual result](../PROGRESS.md#manual-test-results) for each feature ID, including features that share a screen.
