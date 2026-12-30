# WP10 · Calling permission, stops and bookings

| Field | Value |
|---|---|
| ID | WP10 |
| Status | Ready |
| Owner | Protection and scheduling |
| Depends on | WP02 privacy and existing leads for stop checks. WP05 intake for full coverage. Calendar and messaging evidence for external confirmation. |
| Feature IDs | F10.3 → F10.4 → F10.1 → F10.2 → F10.5 → F12.2 → F12.3 → F12.4 → F18.12 → F12.5 → F12.6 |
| Touches | [PostgreSQL schema](../../backend/db/schema.sql), [operations](../../backend/db/src/operations.ts), [stops](../../backend/db/src/stops.ts), [enquiries routes](../../backend/api/src/routes/enquiries.ts), Bookings & Stop Controls |
| Scope | Calling permission/consent, stop recording/recovery, renewed permission, demo bookings, attendance, and confirmation messages. |
| Out of scope | External calendar OAuth sync (deferred `F12.1`), live telephony dialing, and live SMS/WhatsApp delivery. |

[All packages](README.md) · [Completion checks](GUIDE.md)

**Outcome** Calling permission and sales stops are enforced and recoverable on real PostgreSQL, and demo bookings/reschedules/attendance persist cleanly without overlapping holds.

## Baseline & risks

- **Known baseline** Local stop checks, booking holds, and `POST /v1/tasks/:id/reschedule` exist.
- **Open risk / blocker** `recovery.emergency()` (`actorId: "recovery"`) currently violates `business_receipts`'s `memberships` FK on real Postgres (see [TESTING.md](../04-engineering/TESTING.md#9-open-gaps-code-vs-docs)).

## Architecture & LLD alignment

- **LLD sources:** [02-calendar.txt](../04-engineering/lld-sources/02-calendar.txt) (reserve slot in PostgreSQL, release DB locks, then reconcile externally) and [03-queue.txt](../04-engineering/lld-sources/03-queue.txt) (durable stop-recovery drain & quorum sampling).

## Review before implementation

Test stops before permission changes. A callback deadline change is distinct from moving an appointment. Require independent calendar evidence for external confirmation and per-booking consent and a receipt for messaging.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp10) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **10A · Calling permission and consent · F10.1, F10.2, F10.5** Track explicit calling permission, consent proof, and renewed permission separately from lead creation.\
  **Command / check** Verify that creating or importing a lead never grants calling permission and that renewed permission is audited.\
  **Done when** Unconsented numbers cannot become call-eligible and renewed consent records actor, source, and timestamp.

- [ ] **10B · Durable stops and real-Postgres recovery · F10.3, F10.4** Wire stop recovery (`drain`, `sample`) cleanly on real PostgreSQL without violating `business_receipts` foreign keys.\
  **Command / check** Run `npm run test:acceptance -- tests/acceptance/durable-stops.acceptance.test.ts` plus a new real-Postgres stop-recovery integration test.\
  **Done when** Emergency/staff stops survive primary failure, drain idempotently to Postgres, and block all calls to the business phone.

- [ ] **10C · Demo bookings, attendance and messaging · F12.2–F12.6, F18.12** Persist appointment bookings, reschedules, cancellations, attendance outcomes, and local confirmation message templates.\
  **Command / check** Test overlapping slot holds, appointment version conflicts and failed replacements, attendance updates, and booking confirmation payloads.\
  **Done when** Overlapping holds fail safely, reschedules survive restart, and a held slot is never shown as externally confirmed. Verify provider receipts separately before accepting external effects.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/enquiries`, `/v1/tasks/:id` | `exists` | Read enquiry stop status and callback/booking details |
| GET | `/v1/bookings`, `/v1/bookings/:id` | `planned` | List and read persisted demo appointments and attendance |
| POST | `/v1/enquiries/actions`, `/v1/enquiries/stop-status`, `/v1/tasks/:id/reschedule` | `exists` | Record stop/book actions, check stop status, and reschedule callbacks |
| POST | `/v1/leads/:id/consent`, `/v1/bookings`, `/v1/bookings/:id/confirm` | `planned` | Record calling consent/renewal and create/confirm demo bookings |
| PATCH | `/v1/bookings/:id` | `planned` | Reschedule, cancel, or record attendance on a booking |

## Browser acceptance

- [ ] **Manager · stop** Record a stop on one household contact → Shared number is blocked across reload and unrelated contacts remain unaffected.
- [ ] **Manager · booking** Hold, confirm, reschedule, and mark attendance on a demo appointment → Changes persist after reload without overlapping holds.
- [ ] **Access denial** Attempt consent renewal or booking changes as unauthorized Staff or another business → Denied with unchanged state.
- [ ] **Cleanup** Sign out and clear disposable stop-evidence and booking fixtures → Next run starts clean.

## Manual QA steps

1. Log in as **Manager**, open a contact, record calling consent, then trigger a sales stop on the phone number—reload and confirm the stop stays active.
2. Test stop-recovery drain/restart on disposable PostgreSQL and confirm the stop remains enforced across the business phone.
3. Open **Bookings**, hold a demo slot, confirm it, reschedule (`oldDue` → `newDue`), and mark attendance—reload and verify overlapping slot holds are rejected.
4. Log in as **Staff** and another business's **Owner** to confirm unauthorized consent or booking changes are denied.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Stops drained ___ · overlapping holds blocked ___ · bookings persisted ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Stop recovery or booking gap ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
