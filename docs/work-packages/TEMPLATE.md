# Checklist for editing an existing brief

Use these fields in the owning work package. Keep the current file, task letters, feature IDs and test IDs. Do not make a new Markdown file.

| Field | Value |
|---|---|
| ID | WPXX |
| Status | Ready *(use `Ready`, `Blocked`, `In Progress`, or `Verified` per [GUIDE.md](GUIDE.md#status-and-ownership))* |
| Owner | [Responsible role or team] |
| Depends on | [None, or prerequisite and its owner] |
| Feature IDs | [Register IDs and regressions, or tooling only] |
| Touches | [Links to the schema, contracts, routes, screens and specs] |
| Scope | [Included workflow and roles] |
| Out of scope | [Explicit exclusions] |

[All packages](README.md) · [Completion checks](GUIDE.md)

**Outcome** [Describe the user-visible result in one sentence.]

## Baseline & risks

- **Known baseline** [State verified facts and link the source or prior evidence.]
- **Open risk / blocker** [Name an unverified assumption, dependency or blocker and who can resolve it.]

## Architecture & LLD alignment

- **LLD sources:** [List relevant `lld-sources/*.txt` patterns, e.g., `07-consistency.txt`, `08-interfaces.txt`]
- **LLM / workflow pattern:** [If applicable: deterministic workflow vs. bounded agent loop, structured outputs, guardrails, observability, evals]

## Review before implementation

- [Case](../06-planning/MANUAL_TESTING.md#acceptance-cases), task, actor, preconditions, intended action and result, forbidden action, dependency and recovery.
- [Contract](../04-engineering/API_SPECIFICATIONS.md#contract-review) and [database decision](../04-engineering/DATABASE_DESIGN.md#review-before-a-schema-change). Explain whether existing rows suffice or the owner needs a new field or relation.

## Tasks

- [ ] **XXA · [First action]** [Describe the change or verification.]\
  **Command / check** [Give an exact command or repeatable check.]\
  **Done when** [State the observable pass condition.]

- [ ] **XXB · [Second action]** [Describe the next action.]\
  **Command / check** [Give an exact command or repeatable check.]\
  **Done when** [State the observable pass condition.]

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/...` | `exists` / `planned` | [Read operation and access scope] |
| POST | `/v1/...` | `exists` / `planned` | [Create/action operation] |
| PUT | `/v1/...` | `exists` / `planned` | [Replace operation] |
| PATCH | `/v1/...` | `exists` / `planned` | [Partial update operation] |
| DELETE | `/v1/...` | `exists` / `planned` | [Delete/revoke operation] |

## Browser acceptance

- [ ] **[Role · viewport]** [Open screen and act on a synthetic fixture] → [Expected visible result.]
- [ ] **Reload** [Refresh and reopen] → [Expected persisted result.]
- [ ] **Access denial** [Try a restricted action or URL as another role] → [Expected denial and unchanged state.]
- [ ] **Cleanup** [Sign out and reset isolated fixtures] → [Expected starting state.]

## Manual QA steps

1. **Setup / Sign-in:** Open the app, fill required fields (e.g., Name, Email, Password, Business Name on Signup), and log in.
2. **Happy path:** Complete the main user flow on screen, submit, and reload to verify persistence.
3. **Role & RBAC check:** Register/log in as each role (Owner, Manager, Staff, Platform Admin, and a second business) and test allowed vs. blocked actions.
4. **Validation & cleanup:** Test invalid/duplicate inputs, then sign out and reset disposable test data.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Case ID, task, actor, test title, expected and actual outcomes, unresolved risks and owner |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | [Role, viewport, totals, persisted values and denial result] ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | [Remaining risk, ticket and owner] ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
