# WP11 · LLM text chat and tool calling

| Field | Value |
|---|---|
| ID | WP11 |
| Status | Ready |
| Owner | AI runtime and chat |
| Depends on | WP04 approved facts and WP06 revisions. WP12 provider verification before external model use. |
| Feature IDs | F18.23 → F18.10 → F07.4 → F18.25 → F18.11 → F07.5 → F06.4 → F08.1 → F08.2 |
| Touches | [Employee routes](../../backend/api/src/routes/employees.ts), [ChatTab](../../frontend/src/features/employees/ChatTab.tsx), proposed `backend/application/src/agent/`, `backend/providers/src/llm/` |
| Scope | Model selection/policies, real LLM text chat, bounded tool calling, escalation/coverage rules, and text evaluations by language and revision. |
| Out of scope | Knowledge RAG (`F07.2`), qualification and outcomes (`F07.6`), external MCP/CRM connectors (`F18.26`), and voice/telephony. |

[All packages](README.md) · [Completion checks](GUIDE.md)

**Outcome** A Manager can test an AI employee in real text chat with approved models, server-validated tool calls, and escalation rules. Results identify what still needs testing.

## Baseline & risks

- **Known baseline** `POST /v1/employees/:id/chat` and `ChatTab.tsx` currently exist using keyword matching.
- **Open risk / blocker** Unbounded tool calls or model responses could bypass RBAC, consent, or spending limits if not validated server-side.

## Architecture & LLD alignment

- **LLD sources:** [01-orchestration.txt](../04-engineering/lld-sources/01-orchestration.txt) (bounded `run-turn` orchestration), [08-interfaces.txt](../04-engineering/lld-sources/08-interfaces.txt), and [10-strategy.txt](../04-engineering/lld-sources/10-strategy.txt) (swappable LLM provider port).
- **LLM architecture pattern:** Prefer deterministic workflows (routing, structured outputs) where predictable and a bounded agent loop only for open-ended tool use; enforce server-side guardrails, human-in-the-loop confirmation receipts for writes, model retry/fallback, latency/token trace observability, and evaluation gates (`F08.1`–`F08.2`) before release review.

## Review before implementation

Start with scoped text and approved variables. Record sources, uncertain answers, denial, confirmation and costs. Use an authorized model for acceptance. Full knowledge and connector checks stay pending until the deferred dependencies exist.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp11) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **11A · Model and tool policy · F18.23, F18.25, F18.10, F18.11** Configure approved LLM models, tool allowlists, and platform/business chat limits.\
  **Command / check** Test selecting disallowed models/tools and exceeding turn/token budgets.\
  **Done when** Only platform-approved models and business-permitted tools can run within configured limits.

- [ ] **11B · Text chat and tool execution · F07.4, F07.5, F06.4** Resolve reusable variables from permitted sources and block unresolved private values. Replace keyword matching with `run-turn` LLM orchestration, server-validated tool calls, confirmation receipts, and escalation/coverage deadlines.\
  **Command / check** Run multi-turn chat tests with an approved model, explicit variable fallbacks, tool confirmations, stop-exit triggers, and escalation handoffs.\
  **Done when** Follow-ups retain conversation context, tools require explicit authorization/receipts, and escalations create accountable tasks.

- [ ] **11C · Text checks and results · F08.1, F08.2** Save individual results against the tested revision, scenario and language.\
  **Command / check** Run an evaluation suite, fail one check, fix the draft, pass and then make a material edit.\
  **Done when** Failed evaluations stay visible. A changed draft needs a retest. Publication belongs to F08.4.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/employees` | `exists` | List stored business AI employee drafts |
| GET | `/v1/chat/sessions/:id`, `/v1/employees/:id/evaluations`, `/v1/platform/models` | `planned` | Read chat history, evaluation runs, and approved models |
| POST | `/v1/employees/:id/chat` | `exists` | Submit a text chat turn to an employee |
| POST | `/v1/chat/sessions`, `/v1/employees/:id/evaluations` | `planned` | Start a chat session and run text evaluations |
| PUT | `/v1/employees/:id` | `exists` | Save employee configuration against expected revision |
| PATCH | `/v1/employees/:id/tools`, `/v1/escalations/rules` | `planned` | Update permitted employee tools and escalation coverage rules |

## Browser acceptance

- [ ] **Manager · chat** Run a multi-turn conversation in Test chat with a tool confirmation → Confirmed action creates one receipt and persists after reload.
- [ ] **Manager · evaluate** Pass a text check and edit the opening → The changed draft needs a retest. Speech and live publication remain unapproved.
- [ ] **Access denial** Attempt model/tool policy changes or publication as Staff → Denied with no state change.
- [ ] **Cleanup** Sign out and discard test chat sessions and model fixtures → No external call or charge occurs.

## Manual QA steps

1. Log in as **Platform Admin** / **Owner** and verify only approved LLM models and allowed tools can be selected on an employee draft.
2. Log in as **Manager**, open an employee's **Test chat**, send multi-turn messages, and trigger a tool call—confirm the tool asks for confirmation, creates one receipt, and persists after reload.
3. Run **Chat Evaluation**, fix a failing prompt, pass all checks, and publish for text; edit the opening prompt and confirm re-evaluation is required.
4. Log in as **Staff** and attempt model/tool policy edits or publication—confirm access is denied.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Turns ___ · tool receipts ___ · eval pass/fail ___ · retest state ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Model, tool, or escalation gap ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
