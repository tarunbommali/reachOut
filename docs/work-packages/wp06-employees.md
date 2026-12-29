# WP06 · AI employee readiness, section edits and revision comparison

| Field | Value |
|---|---|
| ID | WP06 |
| Status | Ready |
| Owner | Employee editor |
| Depends on | WP04 languages and offers. |
| Feature IDs | F07.1 → F07.3 → F08.3 |
| Touches | [Employee routes](../../backend/api/src/routes/employees.ts), stored drafts and revisions, AI Employees, [directory tests](../../tests/e2e/employee-directory.spec.ts) and [editor tests](../../tests/e2e/employee-detail.spec.ts) |
| Scope | Show mode-specific readiness, edit draft sections, recover conflicts and compare revisions. |
| Out of scope | Retrieval, model requests, publication, provider activation and voice tests. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** An authorized editor can recover a conflicting save, see what changed and understand why an employee is still paused.

## Baseline & risks

- **Known baseline** The existing API lists and hires employees and saves a full draft through `PUT /v1/employees/:id` with an expected revision. Directory and editor browser cases already exist.
- **Open risk / blocker** A stale full-draft save can overwrite an unrelated section. Missing provider inputs must remain visible and drafts must stay paused.

## Architecture & LLD alignment

- **LLD sources:** [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (revision-safe section edits and 409 conflict recovery) and [10-strategy.txt](../04-engineering/lld-sources/10-strategy.txt) (mode-specific readiness strategies for Instant, Bulk, and Inbound).

## Review before implementation

Compare the draft with an actual saved revision. Keep release comparison pending until a reviewed release exists. Saving a mode never starts calls.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp06) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **06A · Profile and readiness · F07.1** Use stored drafts for proposed `GET /v1/employees/:id` and `GET /v1/employees/:id/overview`.\
  **Command / check** Hire one Instant, Bulk and Inbound employee. Compare each overview with saved settings and missing language, content or connection requirements, and verify disabled platform languages cannot be newly selected.\
  **Done when** All three drafts start paused. Each mode displays only its applicable blockers and a next action for each.

- [ ] **06B · Section edits · F07.3** Save one section at a time with the current revision. Keep language-specific openings, disclosure, branching, reorder and undo.\
  **Command / check** Change a Hindi opening, undo a reorder and simulate a failed save. Inspect saving, saved and unsaved states and the stored draft.\
  **Done when** Only intended fields change. Failed input remains recoverable and stop, wrong-person and staff-help exits survive.

- [ ] **06C · Revision drawer · F08.3** Add bounded history via proposed `GET /v1/employees/:id/revisions` and compare fields, including a published baseline only if it exists.\
  **Command / check** Cause a two-tab conflict, inspect the 409 banner and deliberately reload and reapply one edit. Run `npm run test:e2e -- tests/e2e/employee-directory.spec.ts tests/e2e/employee-detail.spec.ts --workers=1` after extending both cases.\
  **Done when** The stale write creates no revision. Unsaved input is available for comparison, only an explicit retry commits, material edits require new review and both specs pass.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/employees` | `exists` | List stored business AI employee drafts |
| GET | `/v1/employees/:id`, `/v1/employees/:id/overview`, `/v1/employees/:id/revisions` | `planned` | Read draft detail, mode-specific readiness, and revision history |
| POST | `/v1/employees`, `/v1/employees/:id/chat` | `exists` | Hire a new AI employee draft and run keyword Test chat |
| PUT | `/v1/employees/:id` | `exists` | Save a full employee draft against `expectedRevision` |
| PATCH | `/v1/employees/:id/sections/:section` | `planned` | Save a single draft section against the current revision |
| DELETE | `/v1/employees/:id` | `planned` | Archive or discard a paused employee draft |

## Browser acceptance

- [ ] **Owner** Hire one employee in each mode under **AI Employees** and reload → Three paused drafts show their respective readiness blockers.
- [ ] **Two tabs** Open one draft twice. Save a Hindi opening in A, then submit an older branch edit in B → B shows a 409 conflict, keeps the edit and offers comparison and reload.
- [ ] **Revision History** Compare fields, load the latest draft and explicitly reapply the branch edit. Refresh → Both changes persist. Revision count increases by two successful saves only.
- [ ] **Directory** Archive and restore from **All employees** → The same draft returns with its history intact.
- [ ] **Access denial** Try the revision link as Staff and as an Owner from another business → Neither account receives the revisions.
- [ ] **Cleanup** Sign out and discard isolated draft fixtures → No employee is published or activated.

## Manual QA steps

1. Log in as **Owner** or **Manager**, open **AI Employees → Hire an employee**, fill Name, Role, Mode (`Instant`, `Bulk`, `Inbound`), Language, and Brief, and save—confirm each starts `Paused` with mode-specific blockers.
2. Open a draft, edit a Hindi opening or branching step, test Undo, and save—reload and confirm only that section changed.
3. Open the same draft in **two browser tabs**. Save an edit in Tab A, then submit an older edit in Tab B—confirm Tab B shows a `409` conflict banner, lets you compare in **Revision History**, load latest, and reapply.
4. Archive and restore the employee in **All employees**, then log in as **Staff** and another business's **Owner** to verify both are denied revision access.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Draft modes ___ · revisions before / after ___ · conflict result ___ · denied reads ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Unresolved comparison or readiness item ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
