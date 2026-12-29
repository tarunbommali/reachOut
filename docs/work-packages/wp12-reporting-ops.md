# WP12 · Reporting, notifications and operations

| Field | Value |
|---|---|
| ID | WP12 |
| Status | Ready |
| Owner | Analytics and operations |
| Depends on | WP02 privacy and existing platform authority for isolated checks. WP07 console for full review. |
| Feature IDs | F18.31 → F18.32 → F18.19 → F18.20 → F18.14 → F14.1 → F14.2 → F14.3 → F14.4 → F14.5 → F18.15 → F15.2 → F15.3 → F15.1 |
| Touches | [PostgreSQL schema](../../backend/db/schema.sql), [worker](../../backend/worker/src/main.ts), Reports, Notifications, and Platform Operations |
| Scope | Role-scoped sales/performance reports, notification delivery tracking, provider account settings, service health, and incident response. |
| Out of scope | Live external email/SMS/push delivery and live telephony carrier APIs. |

[All packages](README.md) · [Completion checks](GUIDE.md)

**Outcome** Businesses view accurate role-scoped reports and notification logs, and Platform Operations monitors service health, provider readiness, and incident pauses without seeing customer content.

## Baseline & risks

- **Known baseline** `backend/worker/src/main.ts` currently only cleans up expired `import_reviews`; reporting, notification, and provider routes are not yet registered.
- **Open risk / blocker** Aggregated reports or ops health payloads must never leak private notes, transfer history, or cross-tenant data.

## Architecture & LLD alignment

- **LLD sources:** [03-queue.txt](../04-engineering/lld-sources/03-queue.txt) & [04-event-bus.txt](../04-engineering/lld-sources/04-event-bus.txt) (transactional outbox with per-recipient delivery receipts) and [09-events.txt](../04-engineering/lld-sources/09-events.txt) (event composition over inheritance).
- **LLM / Ops observability:** Track latency, token/cost metrics, and trace health cleanly alongside service incident pauses without exposing customer PII.

## Review before implementation

Verify health, incident pause and provider controls first. Compare reports to independent business evidence and trace alerts to the authorized recipient and final delivery result.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp12) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **12A · Sales and performance reports · F14.1–F14.5, F18.14** Build role-scoped business reports and platform-level masked reporting rollups with original attribution preserved.\
  **Command / check** Compare report totals across Owner, Manager, Staff, and Platform roles on synthetic datasets.\
  **Done when** Counts match source records, attribution never shifts on reassignment, and Staff see only permitted metrics.

- [ ] **12B · Notifications and delivery tracking · F15.1–F15.3, F18.15** Record notification preferences, quiet hours, delivery receipts, and failed-alert retries via outbox worker.\
  **Command / check** Simulate a failed delivery, retry once, and verify quiet-hour deferral and delivery log.\
  **Done when** Retries do not duplicate sent alerts and delivery history reconciles per recipient.

- [ ] **12C · Provider controls and operations · F18.19, F18.20, F18.31, F18.32** Manage verified provider account selections, service health checks, and incident route-pause controls.\
  **Command / check** Toggle a simulated route incident and inspect affected health indicators and masked ops views.\
  **Done when** Active incidents pause affected routes cleanly and ops views contain zero customer PII.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/reports/summary`, `/v1/reports/attribution`, `/v1/notifications` | `planned` | Read role-scoped reports and notification delivery history |
| GET | `/v1/admin/health`, `/v1/admin/providers`, `/v1/admin/incidents` | `planned` | Read service health, provider readiness, and active incidents |
| POST | `/v1/notifications/:id/retry`, `/v1/admin/providers`, `/v1/admin/incidents` | `planned` | Retry failed alert, register provider config, and open/pause incident |
| PATCH | `/v1/notifications/preferences`, `/v1/admin/providers/:id`, `/v1/admin/incidents/:id` | `planned` | Update quiet hours, provider selection, and incident resolution |

## Browser acceptance

- [ ] **Owner · reports** Open Reports and filter by date/source → Totals match Leads/Tasks and persist after reload.
- [ ] **Manager · notifications** Trigger a synthetic alert in quiet hours and inspect delivery history → Deferred/logged accurately.
- [ ] **Platform Ops** Open Service Health and pause an affected route during a simulated incident → Route pause reflects immediately.
- [ ] **Access denial** Open `/admin/health` as Manager or supervisor reports as Staff → Denied with zero leaked data.
- [ ] **Cleanup** Sign out and reset synthetic report/incident fixtures → Next run starts clean.

## Manual QA steps

1. Log in as **Owner** and **Manager**, open **Reports**, filter by date/source, and confirm totals match **Leads** and **Tasks**.
2. Log in as **Staff** and confirm supervisor-only metrics, private notes, and transfer reasons are hidden.
3. Configure quiet hours in **Notifications**, trigger a test alert, and check delivery history (confirm quiet-hour deferral and single retry without duplicates).
4. Log in as **Platform Ops**, open **Service Health**, toggle a simulated route incident pause, and confirm zero customer PII appears (and business Managers are blocked from `/admin/health`).

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Report totals ___ · notification retries ___ · incident pause state ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Reporting, delivery, or ops gap ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
