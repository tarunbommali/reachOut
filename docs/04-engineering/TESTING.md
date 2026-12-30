# reachOut · Testing Standard

Single testing standard for this repository. See [package.json](../../package.json), [vitest.config.ts](../../vitest.config.ts), [playwright.config.ts](../../playwright.config.ts), [CI checks](../../.github/workflows/checks.yml), and [Local Testing](../LOCAL_TESTING.md).

---

## 1. Test Types & Selection Rule

**One rule for choosing:** `integration/` checks a technical behaviour (auth, idempotency, schema setup, outbox, DB constraints); `acceptance/` checks a product requirement (such as `F13.4` or `F04`). If you cannot decide quickly, merge them under `integration/`.

| Type | What belongs here | Command |
|---|---|---|
| **Unit** | Pure `@reachout/domain`, `@reachout/contracts` Zod schemas, validation helpers (no DB, no HTTP) | `npm run test:unit` |
| **Integration** | Fastify API routes, PostgreSQL setup, repositories, worker tasks | `npm run test:integration` (requires `test-db` on `:5441`) |
| **Acceptance** | Cross-layer product requirements mapped to `F*` IDs in [FEATURE_LIST.md](../../FEATURE_LIST.md) | `npm run test:acceptance` |
| **E2E** | Real browser flows against built web + API + Postgres (`reachout_local` on `:5440`) | `npm run test:e2e` |
| **Boundaries** | Architecture & module import rules via `depcruise` and [check.mjs](../../tests/boundaries/check.mjs) | `npm run check` |

---

## 2. Folder & File Naming

Current layout

```text
tests/
├── unit/                 # *.test.ts — domain/, contracts/, and module-scoped tests (e.g. progress)
├── integration/          # *.test.ts — api/ (incl. route inventory), db/ (schema, *.postgres), worker/
├── acceptance/           # *.acceptance.test.ts — product requirements (e.g. F13.4, F04, F05)
├── e2e/                  # Browser specs and signed-in setup
├── boundaries/           # Architecture checks (check.mjs, invalid.ts, transaction.ts)
├── drills/               # Capacity helper and browser drill setup
├── fixtures/             # Business examples and CSV inputs
└── helpers/              # Shared setup (e.g. postgres-test-db.ts)
```

- Unit/integration files end in `.test.ts`; acceptance files end in `.acceptance.test.ts`; Playwright files end in `.spec.ts`.
- The [business drill](../../tests/integration/db/business.postgres.mjs) runs separately against a disposable database. [Pipeline measurements](../../tests/integration/db/pipeline.test.ts) and [capacity checks](../../tests/integration/db/capacity.test.ts) run in Vitest.

---

## 3. How to Write a Test

1. **Structure:** Follow **Arrange / Act / Assert** with clear separation.
2. **Scope:** Test **one behaviour per test**. Split unrelated assertions into separate `it(...)` blocks (for example, keep route inventory checks separate from `F13.4` privacy checks).
3. **Naming:** State the expected outcome and include the requirement ID when one exists:
   - Good: `it("F13.4 protects every signed-in callback view, including retries and open sessions", ...)`
   - Bad: `it("works for callbacks", ...)`

---

## 4. Real vs. Fake Dependencies

- **Schema checks** use [schema.test.ts](../../tests/integration/db/schema.test.ts) against an isolated PostgreSQL namespace. Employee tests use both a separate PostgreSQL pool and the pool shared with authentication. Restart tests close and reopen the employee pool.
- **Real PostgreSQL (`createPostgresTestAuth`):** Required for concurrency, row/advisory locking, transaction isolation, `pgvector`, and auth/RBAC persistence (see [postgres-test-db.ts](../../tests/helpers/postgres-test-db.ts)).
- **Signed-in acceptance tests** use [business-server.ts](../../tests/helpers/business-server.ts), real credentials, cookies, CSRF checks and scoped PostgreSQL repositories. Direct domain tests use isolated state for fault injection. They expose no HTTP routes.

---

## 5. Edge Case Checklist

Every new endpoint, domain rule, or workflow must cover applicable items:
- [ ] **Input validation:** invalid types, empty strings/arrays, boundary values, oversized payloads/CSVs.
- [ ] **Auth & tenant isolation:** unauthenticated (`401`), wrong role (`403`), cross-tenant/wrong business (`404`/`403`).
- [ ] **Idempotency:** duplicate `idempotency-key` replays return the original receipt without double-writing.
- [ ] **Concurrency:** stale `version` conflicts, concurrent transfers/writes on real Postgres.
- [ ] **Failures & recovery:** timeouts, bounded retries, partial failure rollback, worker/outbox restart.
- [ ] **Time & expiry:** time zones (IST/UTC), token/session/hold expiry boundaries.
- [ ] **Data privacy:** no private notes, transfer reasons, actor history, or internal IDs leaked in staff/error responses.

---

## 6. Test Data, Isolation, Cleanup & Flaky Policy

- **Isolation:** [createPostgresTestAuth](../../tests/helpers/postgres-test-db.ts) creates a unique schema per test (`test_<uuid>`) and drops it on `close()`. Never share mutable DB state across tests.
- **Cleanup:** Always wrap `app.close()`, `pg.close()`, and temp directories (`mkdtemp`) in `try ... finally`.
- **E2E environment:** Run `npm run test:e2e` only against disposable `reachout_local` with `REACHOUT_DISPOSABLE_DB=true`.
- **Flaky tests:** [playwright.config.ts](../../playwright.config.ts) enforces `workers: 1` and `retries: 0`. Never mask flakiness by raising retries—fix the race/teardown and keep the failure visible until it passes.

---

## Case evidence

Use [manual case IDs](../06-planning/MANUAL_TESTING.md#acceptance-cases) in package order. The 122 product case IDs are stable when tasks move. TC-WP01 checks tooling only. For WP01 and WP02, [prepare separate profiles](../06-planning/MANUAL_TESTING.md#prepare-business-accounts), compare [WP02 responses](../06-planning/MANUAL_TESTING.md#wp02-response-checks) with the screens and [record results](../06-planning/MANUAL_TESTING.md#record-wp01-and-wp02-results) separately from approval. Preserve test suite IDs such as A1, C1 and S1 in their original files. A short ID alone is ambiguous. Identify the test by file, exact title and feature case. One case may need multiple tests.

| Check | Evidence required when applicable |
|---|---|
| Happy path | Sign in with the allowed role, complete the flow and reload. Confirm exactly what was committed and what remains pending. |
| Access | Anonymous, wrong role, another business, revoked access and stale tab. Verify direct requests, response fields and cached views. |
| Input and display | Empty, malformed, boundary and oversized input. Check local time, currency, language, keyboard, mobile, focus and retry states. |
| Race and recovery | Two actors, stale versions, repeated key with changed payload, lost reply, restart, restore and interrupted provider confirmation. Verify one effect or a visible unresolved outcome. |
| Privacy and operations | Redacted logs and exports, retained history, safe pause, stop precedence, alert owner, query budget and service failure. Avoid real customer data. |

For each variant record role, setup, input, expected and observed result, durable state, environment, build and schema checksum. Give a reason for any inapplicable check. Keep blocked checks open. An automated pass covers only the named behavior. Independent QA, reviewer and user decisions are recorded separately in [Progress](../../PROGRESS.md#manual-test-results).

## 7. Keeping Docs and Code in Sync

- Any PR that changes API routes, feature status, or behaviour **must** update its tests, [API_SPECIFICATIONS.md](API_SPECIFICATIONS.md), [FEATURE_LIST.md](../../FEATURE_LIST.md), and [PROGRESS.md](../../PROGRESS.md) together.
- **Automated CI checks** in [checks.yml](../../.github/workflows/checks.yml) and `npm run check` verify: `scripts/delivery.mjs --check` (122-ID register parity), ESLint + `depcruise`, Vitest, `tests/boundaries/check.mjs`, OpenAPI/route inventory parity, and Vite build.

| Requirement ID | Primary test file(s) | Scope of existing automation |
|---|---|---|
| `F01.3` | [auth-rbac.test.ts](../../tests/integration/api/auth-rbac.test.ts), [staff-access.spec.ts](../../tests/e2e/staff-access.spec.ts) | Covered (RBAC & sessions) |
| `F02.1`–`F02.3` | [team-lifecycle.test.ts](../../tests/integration/api/team-lifecycle.test.ts), [team-lifecycle.spec.ts](../../tests/e2e/team-lifecycle.spec.ts) | Covered (local team lifecycle) |
| `F04.1`–`F04.5` | [manual-lead.test.ts](../../tests/integration/api/manual-lead.test.ts), [lead-creation.acceptance.test.ts](../../tests/acceptance/lead-creation.acceptance.test.ts), [lead-pipeline.acceptance.test.ts](../../tests/acceptance/lead-pipeline.acceptance.test.ts) | Partial (closure/sources/purposes open) |
| `F05.1`–`F05.3` | [csv-import.acceptance.test.ts](../../tests/acceptance/csv-import.acceptance.test.ts), [csv-workflow.test.ts](../../tests/integration/api/csv-workflow.test.ts) | Covered (local import & recovery) |
| `F06.1`–`F06.3`, `F13.4` | [assigned-work.acceptance.test.ts](../../tests/acceptance/assigned-work.acceptance.test.ts), [staff-privacy.acceptance.test.ts](../../tests/acceptance/staff-privacy.acceptance.test.ts), [assigned-work.spec.ts](../../tests/e2e/assigned-work.spec.ts) | Covered (local privacy & transfers) |
| `F07.1` | [employees.test.ts](../../tests/integration/api/employees.test.ts), [employees-auth.test.ts](../../tests/integration/api/employees-auth.test.ts), [employee-detail.spec.ts](../../tests/e2e/employee-detail.spec.ts) | Covered (draft persistence & auth) |
| `F10.3`–`F10.4` | [durable-stops.acceptance.test.ts](../../tests/acceptance/durable-stops.acceptance.test.ts), [stop-recovery.test.ts](../../tests/integration/api/stop-recovery.test.ts), [durable-stops.spec.ts](../../tests/e2e/durable-stops.spec.ts) | Covered (local stop recovery) |

---

### Where to look for evidence

| Package and cases | Test sources | Limit |
|---|---|---|
| WP01 · TC-WP01 and TC-WP01-01 | [Order](../../tests/unit/progress.test.ts), [browser parity](../../tests/e2e/project-status.spec.ts), [logout and Back](../../tests/e2e/assigned-work.spec.ts) and [route inventory](../../tests/integration/api/route-inventory.test.ts) | Tooling only. Keep product decisions separate. |
| WP02 · TC-F01.3, TC-F13.4, TC-F04.3, TC-F06.2, TC-F06.3, TC-F06.1 | [14 regression IDs and expected outcomes](../06-planning/MANUAL_TESTING.md#wp02-regressions), [transfers](../../tests/e2e/reassignment.spec.ts), [privacy](../../tests/integration/api/staff-response.test.ts) and [restart drill](../../tests/integration/db/business.postgres.mjs) | [Automated checks passed](../06-planning/PROJECT_STATUS.md#wp02-verification). Repeat independently with separate accounts. |
| WP03 and WP09 · membership and identity | [Staff](../../tests/e2e/staff-access.spec.ts), [identity](../../tests/integration/api/auth-rbac.test.ts) | Password sign-in does not prove OTP delivery, MFA or global grants. |
| WP05 and WP09 · intake and CSV | [Lead recovery](../../tests/e2e/manual-lead-recovery.spec.ts), [navigation](../../tests/e2e/pipeline-navigation.spec.ts) and [CSV recovery](../../tests/e2e/csv-workflow.spec.ts) | Check new policies, retention and cross-business filtering as they are added. |
| WP06 and WP11 · TC-F07.1 and TC-F08.1 | [Employee directory](../../tests/e2e/employee-directory.spec.ts), [saved configuration](../../tests/integration/api/employees-auth.test.ts) and [schema constraints](../../tests/integration/db/schema.test.ts) | Keywords and draft persistence do not establish model, RAG or tool quality. |
| WP10 · stops and appointments | [Stop protection](../../tests/e2e/stop-protection.spec.ts), [booking holds](../../tests/e2e/workspace.spec.ts) and [capacity](../../tests/integration/db/capacity.test.ts) | Verify external calendar and message outcomes independently. |
| WP08 and WP13 · TC-F17.1 | [Print preview](../../tests/e2e/brand.spec.ts) | Branding evidence only. No charge, invoice settlement or refund is demonstrated. |

Where there is no matching assertion, keep the case open. This includes proposed platform operations, reporting and provider workflows. A suite count does not count passed feature cases.

## 8. Repo Example & PR Checklist

**Good example:** [assigned-work.acceptance.test.ts (`F13.4`)](../../tests/acceptance/assigned-work.acceptance.test.ts) — uses real Postgres via `createPostgresTestAuth()`, exercises signed-in HTTP requests across roles, and asserts both allowed views and private-field redaction.

**PR checklist:**
- [ ] New/changed behaviour has unit, integration, or acceptance tests matching the selection rule.
- [ ] Edge cases from Section 5 checked; no unauthenticated/cross-tenant leaks.
- [ ] `npm run check` passes locally (`test-db` running on `:5441`).
- [ ] Docs ([FEATURE_LIST.md](../../FEATURE_LIST.md), [API_SPECIFICATIONS.md](API_SPECIFICATIONS.md), [PROGRESS.md](../../PROGRESS.md)) updated if scope or routes changed.

---

## 9. Open Gaps (Code vs. Docs)

1. The PostgreSQL restore test checks emergency receipts and independent stop evidence. With a shared local evidence directory the worker can drain and verify stops. Production recovery and restore drills remain open.
2. The pipeline tests exercise 25 and 1,000 enquiries with one checkout and at most four SQL reads per request. Measure larger business datasets before scaling.
3. Run the [standalone business check](../../tests/integration/db/business.postgres.mjs) on a disposable database in addition to Vitest. The pipeline script runs inside Vitest.

---

## 10. Missing Tests (Ordered by Risk)

1. **High · Auth & privilege escalation (`F01.2`, `F01.5`, `F01.6`, `F18.21`–`F18.22`):** Business switching, MFA/TOTP enforcement, MFA recovery, and platform-admin grant revocation.
2. **High · Concurrency & outbox worker (`@reachout/worker`):** Real Postgres tests for concurrent worker ticks, retries, and stale-version races.
3. **Medium · Leads lifecycle (`F04.6`–`F04.8`):** Enquiry closure, custom lead sources, and enquiry purposes.
4. **Medium · Business setup (`F03.1`, `F03.2`, `F03.5`):** Spoken profile, setup checklist persistence, and platform-enabled language restrictions.
5. **Low/Deferred · Billing, RAG & Voice (`F07.2`, `F11.*`, `F16.*`, `F17.*`):** Deferred until prerequisite work packages are enabled.
