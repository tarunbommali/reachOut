# WP07 · Platform console, policy and redacted audit

| Field | Value |
|---|---|
| ID | WP07 |
| Status | Blocked |
| Owner | Platform administration |
| Depends on | WP09 platform grants and MFA, WP10 stop recovery before suspension, WP03 invitation acceptance for onboarding and WP12 health for the overview. |
| Feature IDs | F18.6 → F18.8 → F18.9 → F18.2 → F18.1 |
| Touches | [Local admin seed](../../backend/api/src/seed-admin.ts), platform grants, business lifecycle, limits, Overview, Businesses and Audit |
| Scope | Manage local businesses and shared policy with a redacted activity trail. |
| Out of scope | Real onboarding, first-Owner verification, OTP, MFA, customer content and live finance or provider metrics. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** Authorized platform staff can inspect service totals and manage a synthetic business without reading its customer records.

## Baseline & risks

- **Known baseline** The repository includes a local admin seed and [platform checks](../06-planning/MANUAL_TESTING.md#platform-console-checks). The management routes below are proposed. Check effective grants independently of sign-in.
- **Open risk / blocker** An admin session alone cannot establish permission. Block suspension if stops cannot be recorded. Keep audit payloads free of customer data.

## Architecture & LLD alignment

- **LLD sources:** [06-limits.txt](../04-engineering/lld-sources/06-limits.txt) (versioned platform caps/expiry limits), [05-rule-engine.txt](../04-engineering/lld-sources/05-rule-engine.txt) (mandatory policy rules), and [09-events.txt](../04-engineering/lld-sources/09-events.txt) (redacted audit event composition).

## Review before implementation

WP09 owns login and platform grants. Include the first Owner invitation and acceptance evidence from WP03 and WP09 before clearing F18.2. Suspension also needs WP10 stop recovery. Use WP12 health evidence for the overview.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp07) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **07A · Access and audit · F18.6** Verify F18.21 and F18.22 prerequisites ([WP09](wp09-access-imports.md)) and add a read-only viewer over proposed `GET /v1/admin/audit`.\
  **Command / check** Filter by business reference, time, event and outcome. Compare allowed and denied events and inspect serialized fields.\
  **Done when** Events show actor, effective time, controlled reason and outcome. No customer identifiers, leads, notes, transcripts, secrets or credentials reach the client.

- [ ] **07B · Limits and rules · F18.8–F18.9** Version invitation and CSV expiry, byte and row caps under proposed `GET/PATCH /v1/platform/limits`. Supply source types, minimum evidence and mandatory reasons to [WP03](wp03-team.md) and [WP05](wp05-leads.md).\
  **Command / check** Test at and above each cap using synthetic limit/CSV boundary fixtures. Raise limits after a CSV review expires (invitation-expiry enforcement is verified in [WP03](wp03-team.md) `03A`). Compare business labels with platform rules.\
  **Done when** New requests obey current policy, expired items stay expired and business labels cannot weaken mandatory rules.

- [ ] **07C · Business lifecycle · F18.2** Add listing, pending creation, suspension and restoration under proposed `/v1/admin/businesses`. Preview impact and collect a reason.\
  **Command / check** Check effective grant, revision, audit and stop availability on a separate synthetic active business. Try a stale write and an unavailable stop path.\
  **Done when** Stale changes and unsafe suspension are blocked. Authorized changes are audited and stops remain recordable during suspension.

- [ ] **07D · Overview · F18.1** Replace placeholder totals with permitted business counts, readiness and recent redacted events.\
  **Command / check** Compare against pending, active and suspended fixtures and remove a health input.\
  **Done when** Counts reconcile with authorized records, unavailable health is explicit and no customer content appears.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/admin/audit`, `/v1/admin/overview`, `/v1/admin/businesses` | `planned` | Read redacted audit trail, service totals, and business list |
| GET | `/v1/platform/limits` | `planned` | Read versioned invitation, CSV, and policy limits |
| POST | `/v1/admin/businesses`, `/v1/admin/businesses/:id/suspend`, `/v1/admin/businesses/:id/restore` | `planned` | Create pending business and suspend/restore with stop check |
| PATCH | `/v1/platform/limits` | `planned` | Update versioned platform limits and mandatory rules |

## Browser acceptance

- [ ] **Platform Admin** After verifying [test setup](GUIDE.md#test-setup) and isolated synthetic credentials, run `npm run db:seed:admin` and sign in with the required grants → The console opens with permitted data only.
- [ ] **Businesses** Create a pending test business and reload → It appears once in the list and Overview. Keep a separate active fixture for suspension.
- [ ] **Limits** Lower the CSV row cap to 10. As business Manager preview 10 and 11 otherwise eligible rows → Ten meets the cap. Eleven is rejected.
- [ ] **Suspension** As authorized admin suspend the active fixture with a reason. Record a test stop through the permitted path, then restore service → The stop persists and both transitions appear after reload.
- [ ] **Audit** Filter the trail by business, date and outcome → Matching changes and denials appear with redacted fields.
- [ ] **Access denial** Open the console as a business Manager and customer detail as a platform-only admin → The Manager is blocked. The admin receives no leads or transcripts.
- [ ] **Cleanup** Sign out and reset only the disposable admin and business fixtures → The shared environment remains unchanged.

## Manual QA steps

1. Run `npm run db:seed:admin` and log in as **Platform Admin** (with required platform grants).
2. Open **Businesses**, create a pending test business, reload, and verify totals in **Overview** match.
3. Open **Limits**, set the CSV row cap to `10`, then log in as a business **Manager** and preview `10` rows (succeeds) vs. `11` rows (rejected).
4. As **Platform Admin**, suspend an active test business with a reason, verify a stop can still be recorded, then restore it; filter **Audit** and confirm zero customer PII appears.
5. Log in as a business **Manager** and try opening `/admin` (blocked), and verify Platform Admin cannot open business customer details.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Pending / active / suspended totals ___ · CSV boundary ___ · stop retained ___ · audit outcomes ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Missing grant or stop-path blocker ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
