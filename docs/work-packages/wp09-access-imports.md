# WP09 · Access, recovery and CSV imports

| Field | Value |
|---|---|
| ID | WP09 |
| Status | Ready |
| Owner | Identity and platform access |
| Depends on | WP02 access controls. Verify grants with existing accounts, invitations with WP03 and imports with WP05. |
| Feature IDs | F01.1 → F01.5 → F01.6 → F01.2 → F01.4 → F18.22 → F18.21 → F05.1 → F05.2 → F05.3 |
| Touches | [PostgreSQL schema](../../backend/db/schema.sql), [auth routes](../../backend/api/src/routes/auth.ts), [enquiries/CSV routes](../../backend/api/src/routes/enquiries.ts), [seed-admin](../../backend/api/src/seed-admin.ts), Login, Business Switcher, CSV Import |
| Scope | Email OTP login, business switching, MFA/recovery, global users, platform grants, and CSV import lifecycle. |
| Out of scope | Live email/SMS delivery in local tests and external SSO providers. |

[All packages](README.md) · [Completion checks](GUIDE.md)

**Outcome** Users sign in with verified MFA where required, switch only permitted businesses, platform grants are explicitly managed (unblocking WP07), and CSV imports recover cleanly.

## Baseline & risks

- **Known baseline** Email/password auth, `seed-admin.ts`, and local CSV preview/review/commit routes already exist.
- **Open risk / blocker** Unverified business switching or missing platform-grant revocation can expose cross-tenant or admin actions.

## Architecture & LLD alignment

- **LLD sources:** [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (session-family revocation and MFA recovery lock) and [03-queue.txt](../04-engineering/lld-sources/03-queue.txt) (idempotent CSV batch commit & interrupted-import recovery).

## Review before implementation

Verify identity, privileged MFA, grants and global access first with existing members. Recheck invitation delivery with WP03. Resolve OTP verification, enrollment, recovery approval and session invalidation contracts before closing access cases.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp09) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **09A · Sign-in, switching and navigation · F01.1, F01.2, F01.4** Verify email OTP delivery through the configured provider, permitted business selection, and desktop/mobile navigation checks.\
  **Command / check** Test proposed OTP verification, business-switch session scoping, and mobile/desktop navigation.\
  **Done when** Users only see and switch into businesses where they hold an active membership.

- [ ] **09B · Authenticator MFA and recovery · F01.5, F01.6** Enforce TOTP MFA for Business Owner, Platform Admin, Operations and Finance accounts and provide verified MFA reset recovery.\
  **Command / check** Test TOTP enrollment, challenge failure, recovery lock, and session revocation on reset.\
  **Done when** Privileged actions stay blocked until MFA passes and lost-device reset revokes prior sessions.

- [ ] **09C · Global users and platform grants · F18.22, F18.21** Manage global user status and explicit platform grants separately from business memberships (unblocking [WP07](wp07-platform.md)).\
  **Command / check** Grant, revoke, and suspend platform authority while protecting the last authorized admin.\
  **Done when** Platform grants never create business memberships and revocation takes effect immediately.

- [ ] **09D · CSV lifecycle · F05.1–F05.3** Verify CSV file preparation, masked row review, cancellation, commit, and interrupted-import recovery.\
  **Command / check** Run `npm run test:acceptance -- tests/acceptance/csv-import.acceptance.test.ts` and `npm run test:e2e -- tests/e2e/csv-import.spec.ts tests/e2e/csv-workflow.spec.ts --workers=1`.\
  **Done when** Only reviewed eligible rows commit once per key and cancelled/aborted reviews leave no leads.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/auth/me`, `/v1/leads/imports/files/:kind`, `/v1/leads/imports/:id` | `exists` | Current session identity and CSV import file/review reads |
| GET | `/v1/auth/businesses`, `/v1/admin/users`, `/v1/admin/grants` | `planned` | List permitted businesses, global users, and platform grants |
| POST | `/v1/auth/signup`, `/v1/auth/login`, `/v1/auth/refresh`, `/v1/auth/logout` | `exists` | Local signup, password login, refresh rotation and logout |
| POST | `/v1/leads/imports`, `/v1/leads/imports/:id/commit` | `exists` | CSV row preview and idempotent batch commit |
| POST | `/v1/auth/otp`, `/v1/auth/mfa/verify`, `/v1/auth/mfa/recover`, `/v1/auth/switch` | `planned` | Email OTP, TOTP verification, MFA recovery, and business switch |
| POST | `/v1/admin/grants` | `planned` | Issue explicit platform authority grant |
| PUT | `/v1/leads/imports/:id` | `exists` | Update CSV row edits against current review revision |
| PATCH | `/v1/admin/users/:id` | `planned` | Update global user status independently of business roles |
| DELETE | `/v1/leads/imports/:id` | `exists` | Discard an un-committed CSV review |
| DELETE | `/v1/admin/grants/:id` | `planned` | Revoke a platform grant (last-admin protected) |

## Browser acceptance

- [ ] **Owner · desktop/mobile** Sign in with MFA, switch between two permitted businesses, and navigate core tabs → Only permitted businesses appear.
- [ ] **Platform Admin** Grant and revoke a secondary platform grant and inspect the last-admin guard → Revoked admin loses console access on reload.
- [ ] **Manager · CSV** Preview, edit, cancel, and commit the 10-row CSV fixture → Only 8 eligible rows save once.
- [ ] **Access denial** Attempt business switch or platform grant route without authority → Denied with no state change.
- [ ] **Cleanup** Sign out and reset disposable OTP/MFA/CSV fixtures → Next run starts clean.

## Manual QA steps

1. Sign up/log in using email OTP and TOTP MFA; test a wrong MFA code (blocked), then enter the valid code to open the workspace.
2. Switch between two businesses where the user holds active memberships and confirm unrelated businesses never appear.
3. Log in as **Platform Admin**, issue a grant to a second admin, verify access, then revoke the grant and confirm access ends on reload (and last-admin removal is blocked).
4. Log in as **Manager**, open **Leads → Import CSV**, upload the 10-row sample file, edit/cancel once (0 leads saved), then re-upload and commit—confirm 8 eligible rows save once.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Businesses switched ___ · MFA denials ___ · grants revoked ___ · CSV committed ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Open auth or CSV gap ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
