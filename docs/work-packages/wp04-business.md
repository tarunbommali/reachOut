# WP04 · Business profile, languages and setup checklist

| Field | Value |
|---|---|
| ID | WP04 |
| Status | Ready |
| Owner | Business settings |
| Depends on | WP03 staff and WP07 grants and audit. |
| Feature IDs | F18.7 → F03.1 → F03.5 → F03.2 |
| Touches | `businesses`, [business operations](../../packages/db/schema.sql), `offers`, `business_languages`, platform catalog, Business Settings and Setup Checklist |
| Scope | Manage enabled languages, business profile, active offer, staffing defaults and setup blockers. |
| Out of scope | Platform grant management, customer preference changes, provider activation and live scheduling. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** A Manager saves a working business profile, selects an allowed opening language and sees exactly what still blocks setup.

## Baseline & risks

- **Known baseline** Existing business and operations records include city and offer data. The [manual plan](../06-planning/MANUAL_TESTING.md#f031--business-profile) distinguishes business settings from platform controls.
- **Open risk / blocker** Conflicting offer records or disabled languages could invalidate existing commitments. A profile save alone cannot establish provider readiness.

## Architecture & LLD alignment

- **LLD sources:** [05-rule-engine.txt](../04-engineering/lld-sources/05-rule-engine.txt) (platform language catalog bounds vs. narrower business defaults) and [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (versioned profile and offer saves).

## Review before implementation

Agree how offers, hours and languages are revised and retired. Show unavailable calendar, employee and line dependencies as separate blockers.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp04) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **04A · Platform catalog · F18.7** Store locale, native name, display name and enabled status under a platform grant.\
  **Command / check** Preview affected businesses, employees and commitments before disabling a language. Check available choices in business setup.\
  **Done when** Only authorized staff can change the catalog. Impact is visible before confirmation, existing records remain readable and disabled choices cannot be newly selected.

- [ ] **04B · Profile and offers · F03.1** Reconcile earlier city and offer values. Save spoken name, service area, IST hours, holidays, transfer number, primary owner, eligible backup, after-hours policy and one active versioned offer with fees, units, taxes and exclusions.\
  **Command / check** Test proposed `GET/PATCH /v1/businesses/:id` in two tabs. Try invalid hours, inactive staff, a stale save and a foreign business.\
  **Done when** Valid data survives restart. Invalid or foreign edits make no changes. A stale revision returns 409 and the UI offers recovery.

- [ ] **04C · Business languages · F03.5** Add language selection and field errors to **Business Settings**.\
  **Command / check** Exercise proposed `GET/PUT /v1/businesses/:id/languages` with zero, one and two defaults and a disabled locale.\
  **Done when** Exactly one enabled, active default persists. Invalid sets fail without changing the customer’s preference or previous settings.

- [ ] **04D · Setup checklist · F03.2** Derive blockers from stored data and link each incomplete step to its responsible role and next action.\
  **Command / check** Compare proposed `GET /v1/businesses/:id/setup` before a save, after it and on reopening the checklist.\
  **Done when** Only satisfied blockers clear. Content, staffing, calendar, inbound and callback checks remain separate. Unavailable providers stay unverified.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/businesses/:id`, `/v1/businesses/:id/languages`, `/v1/businesses/:id/setup` | `planned` | Read business profile, active offer, languages, and setup blockers |
| GET | `/v1/platform/languages` | `planned` | Read platform-enabled language catalog |
| POST | `/v1/platform/languages`, `/v1/businesses/:id/offers` | `planned` | Add platform catalog locales and versioned business offers |
| PUT | `/v1/businesses/:id/languages` | `planned` | Save enabled business languages and single active default |
| PATCH | `/v1/businesses/:id`, `/v1/platform/languages/:locale` | `planned` | Update business profile/hours and enable/disable catalog locales |

## Browser acceptance

- [ ] **Platform Admin** Enable Telugu and Hindi and inspect the disable preview for an in-use language → Affected records are listed before any change.
- [ ] **Manager** Save a fictional centre open 09:00–17:00 IST, a holiday, Weekend Excel offer, primary and backup → Business Settings displays the saved profile and one active offer.
- [ ] **Manager · reload** Enable Telugu and Hindi, select Hindi as default and reopen Setup Checklist after refresh → The selection persists. Only relevant blockers clear and the next incomplete step opens.
- [ ] **Validation** Try invalid hours, two defaults and a disabled language → Field errors identify each problem and saved data remains intact.
- [ ] **Staff and second business** Attempt a Staff write and open a different business by ID → Both are denied. The other business is unchanged.
- [ ] **Cleanup** Sign out and restore the isolated catalog and business fixtures together → The next run starts with matching settings and choices.

## Manual QA steps

1. Log in as **Platform Admin**, enable Telugu and Hindi in the language catalog, and check the disable preview on an in-use language before confirming.
2. Log in as **Manager**, open **Business Settings**, enter spoken business name, service area, IST hours (`09:00–17:00`), holiday, primary/backup owner, and active offer (`Weekend Excel`), then save and reload.
3. Enable Telugu and Hindi, set `Hindi` as default, save, and reopen **Setup Checklist** after refresh—confirm only completed steps clear.
4. Test invalid hours, two default languages, and a disabled language—confirm field errors appear and previously saved data stays intact.
5. Log in as **Staff** and as another business's **Owner**—confirm Business Settings edits are blocked and other business records remain unchanged.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Active offers ___ · default locale ___ · blockers before / after ___ · denied edits ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Unverified readiness items ___ · responsible role ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
