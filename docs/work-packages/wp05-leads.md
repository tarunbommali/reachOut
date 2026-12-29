# WP05 · Leads, household numbers, sources, purposes and closure

| Field | Value |
|---|---|
| ID | WP05 |
| Status | Ready |
| Owner | Leads and enquiries |
| Depends on | WP02 privacy, WP04 offers and WP07 source policy. |
| Feature IDs | F04.7 → F04.8 → F04.1 → F04.2 → F04.4 → F04.5 → F04.6 |
| Touches | [Lead and CSV routes](../../backend/api/src/routes/enquiries.ts), `lead_sources`, `enquiry_purposes`, Add Lead, CSV review, List, Stages and Enquiry Timeline |
| Scope | Classify leads, review shared numbers, inspect one enquiry and close it with accountable follow-up. |
| Out of scope | Creating permission, scheduling callbacks on save, clearing stop evidence or executing outreach. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** A manager can distinguish people sharing a phone, inspect one enquiry and close it without losing commitments. An opt-out applies across the business phone.

## Baseline & risks

- **Known baseline** The enquiry routes already provide preview, save, CSV and record detail. `POST /v1/leads/preview` is the starting point for match review.
- **Open risk / blocker** A shared phone is insufficient proof of identity. A stop may arrive between preview and commit. Closing an enquiry can hide outstanding work.

## Architecture & LLD alignment

- **LLD sources:** [05-rule-engine.txt](../04-engineering/lld-sources/05-rule-engine.txt) (shared source/purpose classification across manual & CSV) and [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (recheck stops, offers, and identity at commit).

## Review before implementation

Preserve person, phone and enquiry identity separately. CSV lifecycle belongs to WP09. An import must apply the same source, match, permission and stop rules as manual entry.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp05) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **05A · Sources and purposes · F04.7–F04.8** Add business-scoped choices with stable references, supported record types, evidence rules and approved actions or staff review.\
  **Command / check** Compare Add Lead and CSV dropdowns. Retire a used source and purpose and attempt to submit their IDs again.\
  **Done when** Both workflows enforce the same rules. Historical labels and existing promises survive. Retired choices are rejected on new records.

- [ ] **05B · Add and match · F04.1–F04.2** Normalize Indian numbers. On a match, require selection of an existing contact or confirmation of a distinct household member.\
  **Command / check** Recheck business, identity, open offer and stops at manual and CSV commit. Simulate a lost reply and retry with the same key.\
  **Done when** Each person has at most one open enquiry per offer. Replay creates no duplicate, stop restrictions hold and saving grants no permission or callback.

- [ ] **05C · Directory and timeline · F04.4–F04.5** Keep List and Stages on the same filtered page. Preserve batch, view, search, filters and return focus.\
  **Command / check** Compare counts and page `/v1/leads/records/:id` across two people sharing a number. Inspect Staff responses.\
  **Done when** Totals agree. Only the selected enquiry’s events appear, with IST or a missing-time indicator. Shared restrictions appear separately and WP02 fields stay private.

- [ ] **05D · Closure · F04.6** Show open obligations and require resolution, explicit cancellation or accountable reassignment.\
  **Command / check** Exercise proposed `POST /v1/enquiries/:id/close` before and after reassignment, then record renewed interest.\
  **Done when** Unsafe closure fails. A valid close stores reason, evidence, actor and time, preserves tasks and history and leaves renewed interest in a new enquiry.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/enquiries`, `/v1/leads`, `/v1/leads/:id`, `/v1/leads/context`, `/v1/leads/records/:id` | `exists` | Visible leads/enquiries, permissions, and timeline detail |
| GET | `/v1/leads/imports/files/:kind`, `/v1/leads/imports/:id` | `exists` | Download CSV sample/template and read import review |
| GET | `/v1/leads/sources`, `/v1/leads/purposes` | `planned` | List business-scoped lead sources and enquiry purposes |
| POST | `/v1/leads/preview`, `/v1/leads`, `/v1/leads/search` | `exists` | Preview household matches, save lead, and search pipeline |
| POST | `/v1/leads/imports`, `/v1/leads/imports/:id/commit`, `/v1/enquiries/actions`, `/v1/enquiries/stop-status` | `exists` | Review/commit CSV batches, apply actions, and check stop status |
| POST | `/v1/leads/sources`, `/v1/leads/purposes`, `/v1/enquiries/:id/close` | `planned` | Create sources/purposes and close an enquiry with obligations checked |
| PUT | `/v1/leads/imports/:id` | `exists` | Recheck CSV edits against the current review revision |
| PATCH | `/v1/leads/sources/:id`, `/v1/leads/purposes/:id` | `planned` | Update or retire business sources and enquiry purposes |
| DELETE | `/v1/leads/imports/:id` | `exists` | Discard an un-committed CSV import review |

## Browser acceptance

- [ ] **Manager** Add Kavya and then Leela with synthetic `+91 90000 00482`. Choose a distinct household member on the second preview → Two contacts appear with separate timelines.
- [ ] **Directory · reload** Filter by source, switch List ↔ Stages, open a timeline and return. Refresh → Filters, page and counts agree and return focus works.
- [ ] **Shared stop** Apply a sales stop on one person → Both show the restriction without sharing personal history. A second business is unaffected.
- [ ] **Access denial** As Staff open an out-of-scope enquiry link → No protected details or other household history appear.
- [ ] **Closure** Try closing with an unresolved Staff task. Reassign it, close with a reason and reload → The first save is blocked. The second preserves the task, owner and audit.
- [ ] **Retirement** Retire a source used by Kavya and retry manual and CSV creation → Kavya retains the historical source. Both new entries reject it.
- [ ] **Cleanup** Sign out and switch to a fresh disposable business → Stored stops remain intact.

## Manual QA steps

1. Log in as **Manager**, open **Add Lead**, enter name (`Kavya`), phone (`+91 90000 00482`), source, and purpose, preview, and save.
2. Add a second person (`Leela`) with the same phone (`+91 90000 00482`), choose distinct household member on preview, and verify both contacts have separate timelines.
3. Filter **Leads** by source/purpose, switch **List ↔ Stages**, open a timeline, return, and reload—confirm filters, counts, and focus persist.
4. Trigger a sales stop on one contact—confirm the shared phone is blocked for both without leaking personal history, and check a second business is unaffected.
5. Try closing an enquiry with an open Staff task (blocked), reassign it, close with a reason, and retire a used source/purpose; then log in as **Staff** to confirm out-of-scope enquiries are hidden.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Contacts ___ · list / stage totals ___ · restricted contacts ___ · tasks and owners after closure ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Match, stop or closure exception ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
