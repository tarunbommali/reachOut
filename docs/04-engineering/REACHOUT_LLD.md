# reachOut · Low-level design

[Roadmap and progress](../../PROGRESS.md#work-packages-in-build-order) · [Call workflow](SYSTEM_DESIGN.md#how-a-call-works) · [Open fixes](../06-planning/LLD_CHANGES.md)

**Access rule.** [Employee permissions](../../FEATURE_LIST.md#ai-employee-permissions) apply to chat, voice and background work. Intersect the current business, version, actor, assignment, purpose and tool scope. Filter sources before ranking. Recheck before returning private data, executing or retrying. Expire confirmations when the request or speaker changes. Keep a masked audit decision for both success and refusal.

**Design rule.** The browser or voice assistant asks for an action. The server checks who is asking and which changes are allowed. PostgreSQL records the decision. The worker handles follow-up work that can wait.

**Current consistency boundary.** [Operations](../../backend/db/src/operations.ts) reads use a repeatable snapshot. Writers lock the business operations aggregate before loading the shared version, audit and stops. Per-enquiry writes still need independent revisions before they can safely bypass that lock. Callback rescheduling already uses task and membership locks.

**Current recovery boundary.** [Local recovery](../LOCAL_TESTING.md#optional-local-stop-recovery) retries only queued stops from the independent journal. Staff receipts retain their membership constraint. Emergency stops use `stop_recovery_receipts`. A general PostgreSQL job queue, transactional outbox and external calendar reconciliation remain planned.

**First text turn.** Resolve the allowed employee revision and conversation. Ask the model to answer or request a named tool. Validate and execute through the backend, then supply the observed result to the next turn. Stop for confirmation, a final answer, handoff or a configured limit. Use one calendar request per confirmed choice. Follow the [transcript guide](SYSTEM_DESIGN.md#transcript-guide) for retrieval and loop decisions.

**F07.2 processing.** Follow the [seven stages](../../FEATURE_LIST.md#72-business-knowledge). Prove a complete FAQ lookup before adding file parsers. Implement refresh and retry handling before the first PDF or web import. Validate and snapshot the source. A worker extracts and chunks each changed version, prepares search data and reports failures. A separate review makes content eligible for authorized use. Resolve the employee release, active grants and audience before each query. Check them again when opening a citation. Reuse the same [storage design](DATABASE_DESIGN.md#phase-4-knowledge-storage) for chat and voice.

For example, when Ravi opts out, stop pending sales calls to the shared business phone immediately. Keep Kavya’s appointment and her private history intact. Reporting can catch up later.

## Backend folder hierarchy

**Target design.** Keep [one backend and a worker](ADR_001_MODULAR_MONOLITH.md). The API accepts requests. Both processes call the same use cases and policies. Introduce the folders when their phase starts. The [registered routes](API_SPECIFICATIONS.md#registered-routes) and [current implementation](#1-what-runs-today) describe the local build.

Today [server.ts](../../backend/api/src/server.ts) registers [auth and team](../../backend/api/src/routes/auth.ts) alongside [assigned work](../../backend/api/src/routes/assigned-work.ts), [enquiry operations](../../backend/api/src/routes/enquiries.ts) and [employee routes](../../backend/api/src/routes/employees.ts). Employee storage lives in [db](../../backend/db/src/employees.ts). The [worker](../../backend/worker/src/main.ts) removes expired import reviews and can retry queued local stops. The [invitation workflow](../../backend/application/src/identity/invitations.ts) uses the [invitation store](../../backend/db/src/invitations.ts) for scoped locking, deadline enforcement, grant activation and receipts. The [application workspace](../../backend/application/src/index.ts) is available to the API and worker. It exports the [membership workflow](../work-packages/wp03-team.md#phase-3-roles-and-removal). Both staff editing routes call it through the [API adapter](../../backend/api/src/routes/membership.ts). The [PostgreSQL adapter](../../backend/db/src/operations.ts) locks the business and loads the session, members and obligations inside the same transaction as the handoff, audit and receipt. Follow the [use-case decision rules](ADR_001_MODULAR_MONOLITH.md#choosing-a-use-case) when adding an operation.

```text
shared/contracts/src/                shared Zod inputs, outputs and errors
frontend/                            React and Vite web client
backend/
  api/src/
    main.ts                          process startup
    server.ts                        register plugins, dependencies and routes
    openapi.ts                       publish registered contracts
    auth/                            existing sessions, tokens, password and middleware
    middleware/                      business scope, grants, limits, request IDs and errors
    routes/index.ts                  register feature modules and migration paths
    modules/
      auth/  businesses/  users/  roles/  platform/  audit/
      employees/  chat/  knowledge/  tools/  connectors/  evaluations/
      leads/  tasks/  appointments/  stops/  campaigns/
      voice/  numbers/  calls/  wallet/  subscriptions/  billing/  analytics/
  worker/src/
    main.ts  registry.ts
    jobs/
      knowledge/  conversations/  evaluations/  connectors/
      campaigns/  calls/  billing/  analytics/
    scheduling/                      source refresh, expiry and retry schedules
  application/src/                   @reachout/application workspace
    index.ts                         public workflow and transaction types
    identity/                        membership change and transaction interfaces
    employees/  knowledge/  chat/  agent/  tools/  connectors/  evaluations/
    leads/  scheduling/  telephony/  billing/  reporting/
  domain/src/                        pure rules, policies and ports (NO Fastify, DB, or vendor SDKs)
    agent/                           run-turn.ts, prompt-builder.ts, tool-policy.ts, guardrails.ts, ports.ts
    knowledge/                       access-policy.ts, chunker.ts, rrf.ts, ports.ts
    telephony/                       session-state.ts (verification, language switch, handoff)
  db/src/repositories/               scoped PostgreSQL + pgvector queries (chat-repo, knowledge-repo, search-repo)
  db/schema.sql                      single development schema for PostgreSQL
  providers/src/                     external adapters implementing domain ports + registry.ts
    llm/                             text model adapters (OpenAI, Gemini)
    embeddings/                      multilingual embedding adapters
    extraction/                      pdf.adapter.ts, docx.adapter.ts, web-crawler.adapter.ts
    storage/                         s3.adapter.ts, local-fs.adapter.ts (private originals)
    voice/                           sarvam.adapter.ts, bolna.adapter.ts, plivo.adapter.ts
    connectors/                      google-calendar.adapter.ts, crm/, mcp-client.adapter.ts
  config/src/                        environment settings and secret references
tests/                               route, policy, repository, worker and journey checks
```

**A multi-step request.** Fastify checks the request shape, session, business scope, permission and CSRF where applicable. The controller passes a trusted actor and validated input to a use case. The use case checks domain policy, reads or writes scoped records and returns an allowed response. Save the audit event and durable job with the state change. Release database locks before provider calls. Resolve an uncertain result using its original operation reference before retrying.

**Dependencies.** Keep transport and provider types out of domain rules. Define the required store and provider interfaces next to their use cases or in the domain. Wire the PostgreSQL and provider adapters at startup. The worker claims durable jobs and calls the same use cases directly. It rechecks grants and eligibility before work or disclosure. Start with PostgreSQL jobs. Use the worker for extraction, large imports, re-indexing, summaries, delivery and reconciliation. Keep interactive turns and permission checks in the API.

### Employee and chat files

Use one feature entry point and group related operations. A small module can keep one controller until the responsibilities separate. Follow the existing TypeScript file convention.

```text
backend/api/src/modules/
  employees/
    index.ts  employees.routes.ts  employees.controller.ts
    configuration/   configuration.routes.ts  configuration.controller.ts
    modes/           modes.routes.ts          modes.controller.ts
    scripts/         scripts.routes.ts        scripts.controller.ts
    knowledge/       assignments.routes.ts    assignments.controller.ts
    tools/           permissions.routes.ts    permissions.controller.ts
    connectors/      assignments.routes.ts    assignments.controller.ts
    outcomes/        outcomes.routes.ts       outcomes.controller.ts
    voice/           voice.routes.ts          voice.controller.ts
    revisions/       revisions.routes.ts      revisions.controller.ts
    releases/        releases.routes.ts       releases.controller.ts
  chat/
    index.ts  chat.controller.ts
    sessions.routes.ts  messages.routes.ts  citations.routes.ts  confirmations.routes.ts
  knowledge/
    index.ts
    sources/  documents/  uploads/  websites/  versions/
    approvals/  permissions/  processing/  search/
backend/application/src/
  employees/  list-employees.ts  get-employee.ts  create-employee.ts  update-employee.ts
  chat/       create-session.ts  send-message.ts  stream-message.ts
              get-history.ts  confirm-action.ts  close-session.ts  clear-session.ts
  agent/
    run-agent.ts  run-turn.ts  agent-loop.ts
    context/     load-employee.ts  load-conversation.ts  resolve-variables.ts  build-instructions.ts
    reasoning/   select-capability.ts  plan-response.ts  validate-response.ts
    knowledge/   retrieve-facts.ts  attach-citations.ts
    tools/       resolve-tools.ts  validate-tool-call.ts  execute-tool.ts  verify-receipt.ts
    memory/      session-memory.ts  conversation-summary.ts  customer-context.ts
    safety/      check-permissions.ts  check-consent.ts  check-budget.ts  check-stop-request.ts
    response/    generate-response.ts  stream-response.ts  handle-fallback.ts  capture-outcome.ts
```

In each knowledge subfolder use a route file and controller, for example `sources.routes.ts` and `sources.controller.ts`. Keep changes to assignments in the employee HTTP module. Delegate every grant and revocation to the knowledge policy. The library owns shared documents. Removing an assignment leaves other employees’ grants intact.

**Shared turn.** Text and later voice both call `run-turn.ts`. Bind an employee revision, audience, language and session. Honor stops immediately. Use approved passages for stable facts and a scoped tool for current records. Limit steps, time and cost. Recheck evidence before responding. Save only permitted history and outcomes. A tool proposal needs authorization, any required confirmation and a verified receipt before claiming completion. See the [registered routes](API_SPECIFICATIONS.md#registered-routes).

### Knowledge files by stage

All seven stages belong to [F07.2](../../FEATURE_LIST.md#72-business-knowledge). Use the [registered routes](API_SPECIFICATIONS.md#registered-routes) for the external boundary. Upload and refresh return a job reference. Retrieve processing status through the job endpoint and check approval and assignment separately. Paths in the middle column are under `backend/application/src/knowledge/`. Store source and release evidence as described in the [database design](DATABASE_DESIGN.md#phase-4-knowledge-storage).

| Stage and subtasks | Use cases and files | Data and worker responsibilities |
|---|---|---|
| 1 · 1, 7, 2, 3 | `sources/{create,update,remove}-source.ts`, `versions/{approve,withdraw}-version.ts`, `permissions/{assign-source,revoke-source,resolve-access}.ts` | Sources, documents, immutable versions, grants and release selections. Store originals privately. Preserve employee draft provenance during migration. |
| 2 · 4, 8 | `ingestion/ingest-{faq,text,csv}.ts`, `chunking/{chunk-document,chunk-faq,chunk-table,build-metadata}.ts` | Keep FAQ pairs and headings together. Preserve language, position and input hash. Report rejected content. |
| 3 · 9, 14 | `retrieval/{retrieve-knowledge,keyword-search,build-context}.ts`, `citations/{create,resolve}-citation.ts` | Filter before PostgreSQL ranking, return the exact passage to the Phase 3 model and recheck visibility on citation open. |
| 4 · 15, 5, 6 | `indexing/{index-document,reindex-document,detect-changes,remove-index}.ts`, `ingestion/ingest-{document,website}.ts`, `extraction/extract-{pdf,docx,html,ocr}.ts` | Run extract-document, crawl-website, chunk-document, reindex-source and cleanup-source jobs. Keep only permitted versions available through retries and failed refreshes. |
| 5 · 10, 11, 12 | `embeddings/{generate-embeddings,embed-query,reuse-embeddings}.ts`, `retrieval/semantic-search.ts` | Generate passage embeddings in the worker. Embed queries on demand with a compatible model. Compare pgvector with text. |
| 6 · 13 | `retrieval/{hybrid-search,reciprocal-rank-fusion}.ts` | Merge permitted ranks by passage ID. Compare cost, relevance and latency. |
| 7 · 16, 17 | `evaluation/{evaluate-retrieval,compare-strategies,measure-cost}.ts` | Start checks and usage records in Stage 1. Record the final choice and manual evidence in Stage 7. |

### Tools, storage and providers

```text
backend/application/src/tools/
  registry.ts  executor.ts  permissions.ts  confirmation.ts  idempotency.ts  receipts.ts
  knowledge/      search-knowledge.ts
  leads/          get-lead.ts  create-lead.ts  update-lead.ts
  calendar/       get-availability.ts  book-appointment.ts  cancel-appointment.ts
  tasks/          create-callback.ts
  communication/  send-whatsapp.ts
  compliance/     record-opt-out.ts
backend/db/src/repositories/
  employees/      employees, scripts, revisions, releases, outcomes
  knowledge/      sources, documents, versions, chunks, embeddings, permissions, citations, indexing-jobs
  conversations/  sessions, messages, memory
  tools/          tools, grants, executions
  connectors/  evaluations/  calls/  billing/  analytics/
backend/providers/src/
  registry.ts
  llm/  embeddings/  storage/{s3,local}/  extraction/{pdf,docx,html,ocr}/
  connectors/{google-calendar,gmail,zoho-crm,hubspot,webhooks,database}/
  connectors/mcp/  client.ts  discovery.ts  adapter.ts  transport.ts
  speech/{stt,tts}/  telephony/  email/resend/  payments/
```

Use `*.repository.ts` for new scoped queries, `*.policy.ts` for decisions, `*.job.ts` for worker entry points and `*.test.ts` for checks. Reuse existing repositories where they own the data. A connector supplies an approved account. An adapter implements a narrow capability. Plugins group capabilities and MCP can expose them. The registry limits tools to the intersection of platform, business, actor and employee permissions. Restrict database access to approved views and operations. Platform Admin manages model and provider choices. Business Admin assigns permitted accounts. Keep account secrets server-side.

### Backend delivery sequence

These phase boundaries describe the target design. Follow [package order and prerequisites](../../PROGRESS.md#work-packages-in-build-order) for execution. Check the [installed schema](DATABASE_DESIGN.md#installed-schema) and [registered operations](API_SPECIFICATIONS.md#registered-routes) before extending either one. Use the [same case ID](../06-planning/MANUAL_TESTING.md#acceptance-cases) from UI through persistence and recovery.

| Phase and contracts | First implementation boundary |
|---|---|
| [1 · Foundation](API_SPECIFICATIONS.md#package-contracts) | [WP02](../work-packages/wp02-callback-privacy.md) passed automated checks. Both membership routes use the same [transition rules](../../backend/domain/src/identity/team.ts) and [transaction](../../backend/db/src/operations.ts). Independent review remains open. Share identity, active business and permission checks across staff, leads and tasks. |
| [2 · Employees](API_SPECIFICATIONS.md#package-contracts) | Preserve the existing list, hire and full-draft update. Extract scoped detail reads and revision-safe edits. Keep one mode per employee. |
| [3 · Text](API_SPECIFICATIONS.md#package-contracts) | Move chat out of employee configuration. Add sessions, model adapter, streaming and a follow-up test. |
| [4 · Knowledge](API_SPECIFICATIONS.md#package-contracts) | Deliver the seven stages above. Prove one cited FAQ before broader imports. |
| [5 · Tools](API_SPECIFICATIONS.md#package-contracts) | Start with reads, then confirmation, receipts and controlled changes. |
| [6 · Connections](API_SPECIFICATIONS.md#package-contracts) | Verify accounts and scopes separately from draft settings. Test revocation. |
| [7 · Agent](API_SPECIFICATIONS.md#package-contracts) | Add bounded tool selection, memory, qualification and evidence-based outcomes to the same turn. |
| [8 · Evaluation](API_SPECIFICATIONS.md#package-contracts) | Pin test evidence and approval to one revision. |
| [9 · Voice](API_SPECIFICATIONS.md#package-contracts) | Add speech input and output around the tested turn. Verify interruption and language changes. |
| [10 · Telephony](API_SPECIFICATIONS.md#package-contracts) | Publish an approved release. Verify numbers, inbound routing, Instant, Bulk, callbacks and booking receipts. Only dispatch can dial. |
| [11 · Billing](API_SPECIFICATIONS.md#package-contracts) | Enforce funded reservations, subscriptions or Flex, caps, verified settlement and reconciliation before paid traffic. |
| [12 · Reporting](API_SPECIFICATIONS.md#package-contracts) | Project verified records into masked reports and alerts. Retrying delivery cannot repeat a business action. |

Keep existing endpoints available while moving one feature at a time. Check the old and new paths against the same revision, isolation and replay tests. Remove a compatibility path only after consumers migrate. Keep the existing QA, reviewer and manual gates.

## Target design by phase

The product uses persisted records and real provider responses. In Phase 1, Identity issues and verifies email OTPs, checks authenticator app codes for privileged roles and controls recovery. RBAC checks the current grant and required factors before every protected action. [Resend](INTEGRATIONS.md#staff-email-through-resend) delivers email codes, invitations and notices. A delivery event can never grant or restore access.

Resolve [provider choices](INTEGRATIONS.md#provider-selection) through one shared lookup for the current scope and environment. Check [account approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) before use. Record the connection and revision with each action. Provider changes affect new work only. A price change alone cannot reroute an action. Never alter an unresolved operation’s account during replay.

Separate the [platform decision and business choice](../../FEATURE_LIST.md#platform-admin-by-phase). Platform authority sets the approved range. The selected business owns its narrower choices. Verify both when the action runs. Use one [effective policy](../05-operations/CONFIGURATION.md#who-controls-each-setting) for each decision. Access owns invitation lifetime. Leads owns source and purpose choices. Calendar computes free appointments. Scheduling computes callback choices from approved windows, holidays and retry rules. Each owner checks the current version even after a successful preview. Operations and finance keep control of their own approvals.

Follow the [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) for each action. Resolve business membership, assignment, caller proof and any extra permission separately. Review flags, corrections and restoration decisions have different authority. Recheck it when work resumes.

These are proposed responsibilities within the [existing application](ADR_001_MODULAR_MONOLITH.md). The [local baseline](#1-what-runs-today) below shows what exists today.

| Phase | Who owns the decision | Rule to protect |
|---|---|---|
| [1 · Business foundation](../../PROGRESS.md#phase-1) | Authentication verifies who signed in. Role-based access control (RBAC) checks their current membership and permitted actions. Platform Admin manages setup, suspension and the language catalog. Managers choose a subset and one default per business. Staff recovery preserves ownership. Leads checks field privacy, permission restoration, sales stops and outstanding work before closure. CSV preview and save share manual entry rules. Scheduling manages task transfers and checks callback eligibility. | A transfer changes the owner once and keeps the deadline. A lead never grants permission to call. A booking cannot hide a separate fees callback. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | Employee management | Keep employee identity, original hire and revision separate. Save the current configuration and history together. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | Text model and conversation | Use one text model adapter. Bind each session to a business, employee, revision and language. Measure first response, total time, tokens and cost. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | Knowledge ingestion and retrieval | Use metadata filters and approved search results. Track source and chunk versions. Test keyword retrieval before vectors and hybrid search. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | Tool execution and staff tasks | Use typed tools with server-side permissions, confirmation, idempotency and durable receipts. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | Connection registry and adapters | Keep credentials server-side. Pin allowed tool names and schemas. Check revocation at execution. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Context selection and memory | Bound retrieval, tool calls, retries and spend. Keep business, conversation, customer and action records separate. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | Chat evaluation and approval | Store versioned cases, expected results and redacted evidence. Invalidate affected approvals on change. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | Speech adapter | Stream recognition and synthesis around the text workflow. Cancel interrupted playback and unconfirmed actions. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Inbound | Telephony checks number assignment, supplier funds, route, [language readiness](DATABASE_DESIGN.md#101-core-er-diagram) and caller verification. Calendar owns holds, bookings and changes. Staff record attendance. History shows permitted outcomes and reviews. Optional messaging cannot change a booking. | The shared calendar cannot accept overlapping active holds for different staff. A timeout keeps the original hold until its outcome is known. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | Scheduling owns requests, changes, individual purpose resolution and pause. F11.10 maps an approved source event to an Instant employee. F11.11 maps each reviewed campaign entry to a Bulk employee. Both use the existing callback checks. Preview and dispatch share eligibility rules. Telephony rechecks before each attempt and retry. A provider adapter translates a carrier’s reply into a known result or an unknown outcome. | Only one attempt can occupy the business phone at a time. After a pause, recheck every request against current permissions and stops. A late reply cannot update a newer callback. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Usage | Billing reserves money for Flex or minutes for Growth. Pin usage to the original term and rate. | Two workers cannot spend the same unit. Hard spending limits override reservations. Keep actual duration, supplier cost and customer deductions distinct. Exhaustion cannot create an extra invoice. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Checkout | Billing owns the invoice. The gateway adapter verifies events. | One accepted settlement per invoice. A redirect grants no access. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Renewals | Subscriptions decide whether to renew. Finance matches refunds and resolves extra charges. | Cancellation and renewal must agree at cutoff. Late payments cannot reopen an ended term. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) | Reports preserve original attribution and compare quality and costs over matching periods. Delivery tracks receipts and retries per recipient. Alerts apply quiet hours. | Retrying a delivery cannot repeat the original action. |

### How to choose a pattern

Use the smallest TypeScript interface that lets the caller do its job. Keep rules in the owning module, inject replaceable providers and run the same contract tests against each implementation. Reuse validation between entry points. This applies SOLID and avoids duplicate rules without requiring a class for every action.

| Phase | Practical choice |
|---|---|
| [1 · Business foundation](../../PROGRESS.md#phase-1) | Use a command for each change and a storage interface for persistence. Share ordered checks for current access, inputs and version. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | Use the same employee ID across draft changes. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | Use one text provider interface and one conversation service. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | Separate background indexing from request-time retrieval. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | Validate tool arguments and return typed results. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | Adapt each provider to the same permitted operation. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Use one bounded agent loop. Keep consent, funding and bookings deterministic. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | Keep evidence per revision and scenario. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | Use streaming audio adapters around the existing text session. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Inbound | Keep an explicit state for each hold, booking and handoff. A coordinator asks each owner for the next allowed change. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | The scheduler produces due work. A worker claims it and rechecks the rules before calling. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Usage | Record changes in a usage ledger. Link each entry to its source and funding period. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Checkout | Track pending, failed and settled attempts separately. Process a repeated gateway event once. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Renewals | Lock the subscription when deciding renewal or cancellation. Match each refund to a captured payment. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) | Publish saved events from the outbox. Each subscriber acknowledges its own delivery. |

A factory helps when several configured providers are actually needed. Introduce a facade, repository or additional handler chain only when it makes the responsibilities clearer. See [the earlier implementation findings](../06-planning/LLD_CHANGES.md).

## When two actions compete

| Situation | Decision and saved evidence | What the user sees |
|---|---|---|
| Two people transfer the same task | Check current access, expected task version and eligible owner in one transaction. Commit one change, history entry and receipt. Reject a conflicting change. | The second person reloads the new owner before deciding again. A former assignee loses access. |
| Staff accept while a backup takes over | Both actions must match the same open task and version. Only the winning transition sets the owner. Preserve the original deadline. | One task with one owner, or a visible coverage issue if nobody is available. |
| Two callers request overlapping times | Reserve the interval against the business calendar in PostgreSQL before contacting the provider. Commit the hold, then make the network call without holding database locks. | One caller gets a hold. The other is offered fresh options. Only a verified calendar event earns “Confirmed”. |
| A stop arrives during dispatch | Recheck the current phone restriction before submission. Cancel a known unsent attempt. If submission may have happened, block further attempts and reconcile the same ID. | Show the stop status and any unresolved attempt separately. Never promise that a submitted call was recalled. |
| A worker crashes after saving a result | Save the business change and pending event together. Record delivery by business, event and recipient. Each recipient must recognize a repeated event. | Show which delivery failed. Retry that recipient only. The original call, booking or payment remains unchanged. |

For any repeated command, check access again before returning a saved result. The same request key and same input return the original receipt. A changed input needs a new decision. Enforce shared rules in PostgreSQL so separate API and worker processes agree.

## Reference choices

[Awesome Low Level Design](https://github.com/ashishps1/awesome-low-level-design) supplied examples for [task ownership and history](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/task-management-system.md), [competing reservations](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/concert-ticket-booking-system.md), [event subscribers](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/pub-sub-system.md) and [transaction history](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/digital-wallet-service.md). The checks above adapt those ideas to reachOut. Keep the existing TypeScript modules, database transactions and worker. A single in-memory manager cannot coordinate several processes.

## Platform access

The [platform features](../../FEATURE_LIST.md#f18--platform-administration-and-finance) belong in the existing modular backend. Reserve `/v1/admin` for proposed platform operations. The [live API inventory](API_SPECIFICATIONS.md#registered-routes) remains authoritative.

- Resolve the current platform grant, MFA, environment and permitted action before selecting a target. F18.21 changes identity status. F18.22 grants or revokes platform authority. Neither creates a business membership. Protect the last authorized administrator and keep local bootstrap separate from normal account management.
- Validate the target and expected version, preview impact and require a reason. Check CSRF on authenticated writes. Save the decision, audit record and receipt together. Recheck access on retries. Return only permitted fields.
- F18.23–F18.27 define the available capabilities. Check business selection, employee revision and action authority again at use. F18.28–F18.30 read commercial evidence with Finance permission. F18.31–F18.32 use masked operational evidence.
- The current business lookup requires active status. Before enabling suspension, provide a restricted way to capture stops without granting ordinary workspace access. Test suspension and restoration separately from disabled identities and unpaid subscriptions.

## 1. What runs today

[The application server](../../backend/api/src/server.ts) registers 45 versioned operations covering authentication, team access, assigned work, enquiries, CSV, stops, employees and the schema. The [route list](API_SPECIFICATIONS.md#registered-routes) is checked against Fastify. The [application store](../../backend/db/src/index.ts) opens one PostgreSQL pool. The [test dependency audit](../99-archive/PROGRESS_0-15.md#pre-cleanup-dependency-audit) identifies earlier handlers and test adapters.

### Current implementation gaps

The [feature register](../../FEATURE_LIST.md) owns current scope and status. A saved employee draft is editable across sign-ins. Chat matches text. Signed-in manual intake, CSV review, staff stops and booking holds use the [core workflow schema](DATABASE_DESIGN.md#installed-schema). Calling, calendar writes, spoken stops and provider dispatch still need integration and evidence.

## 2. Identity and storage boundaries

Resolve the user and active business from the session. Check the current role, permission and membership before each operation. The Team repository uses business membership IDs. Dashboard, Leads and Tasks share the [same callback records](DATABASE_DESIGN.md#installed-schema). The pipeline reads business enquiry references. Recheck membership, assignment and review revision before accepting a change. [Operations](../../backend/db/src/operations.ts) store receipts by business, actor and key. Employee saves use the same business identity and preserve revision authors.

## 3. Stop versus a callback

A requested callback alone grants no right to dial. Before enabling dispatch, require current permission and suppression checks for every associated number. A stop must win over any pending attempt. Preserve independent evidence, reconcile unknown results by request key and keep calling blocked on uncertainty. See [recovery](../05-operations/RUNBOOK_RECOVERY.md).

## 4. Lead read path

Resolve the visible task set in PostgreSQL before returning a summary, detail or timeline. Staff can access only current assignments. Restrict manager notes and transfer history to authorized managers and owners. Recheck scope when refreshing an open page or retrying a mutation.

## 5. Callback decisions

| Step | Required input | Result |
|---|---|---|
| Check eligibility | Business, actor, enquiry, callback version, purpose and time | Allow, hold or deny with a reason. Check permission, stop, due window, remaining work, phone availability and funding. A preview cannot authorize a call. |
| Reserve | Current job, business phone, worker, expiry and funding reference | Save one attempt ID. On expiry, release an attempt only if it is proven unsent. Keep stop intake available even when call capacity is full. |
| Submit | Attempt ID and approved session settings | Recheck eligibility immediately before sending. Record accepted, rejected or unknown. Unknown keeps the phone reserved for investigation. |
| Apply result | Verified provider event, attempt ID and callback version | Handle the event once. Only a definitive eligible result can lead to a bounded retry. A late event stays attached to its original attempt. |

**Example.** Kavya asks for a demo and a fees call. Her demo is confirmed at 4 pm. The fees call remains due at 5 pm. If she withdraws sales permission at 4:55 pm, the 5 pm call is blocked. The confirmed demo remains on the calendar.

## 6. Concurrency, Reliability & Testing Standards

| Pattern | Application in reachOut |
|---|---|
| **Ordering by key (PostgreSQL)** | Run related work in strict order and unrelated work in parallel. Enforce ordering in **PostgreSQL** (not just in-process memory) keyed by `business_id` or `phone_id` (`phone_numbers → contacts → callbacks`, `phone_occupancy`) so API replicas and workers coordinate safely across processes. |
| **Retries & Dead-Letter Queue (DLQ)** | For `jobs`, `indexing_jobs`, and `outbox`: always use bounded **exponential backoff + jitter**, an explicit `max_attempts` ceiling, and a terminal **`dead_letter`** state (DLQ) for permanently failed items so poison jobs never starve active queues or loop indefinitely. |
| **Request collapsing (Single-Flight)** | Coalesce simultaneous `GET /v1/availability` / `freeBusy` requests for the same `(business_id, calendar_id, dateRange)` into **one** in-flight Google Calendar API call, sharing the resolved result across concurrent callers. |
| **Clock injection for tests** | Inject a `Clock` (`now: () => Date`) into domain services and workers instead of calling `Date.now()` / `new Date()` directly. This makes callback windows, calling-hour boundaries, OTP/invite expiries, and the 180 s dispatch-gate quiet window deterministic to test. |
| **Code-size review checklist** | When a class, module, or function grows beyond a single clear responsibility, split it by domain boundary (e.g. separating HTTP validation, policy check, persistence, and provider adapter) before adding new features. |

## 7. Correctness-First Scaling Playbook

Fix correctness first, then measure, then scale. Do not add Redis, Kafka, or extra hosts until measured bottlenecks require them.

### 1. Before Real Traffic
- **Short transactions & bounded locks:** Never call an external API while holding a PostgreSQL lock. Set `lock_timeout`, `statement_timeout`, and `idle_in_transaction_session_timeout`, and retry deadlocks (`40P01`) / serialization failures (`40001`).
- **No duplicate calls:** Persist `dispatch_intents` (`pending`) and commit **before** calling the telephony provider. On timeout, mark it `unknown` and reconcile with the provider before retrying.
- **Atomic opt-outs:** Check `suppressions` in the same transaction that transitions the job to `dispatching`. If an opt-out arrives after that, attempt provider-side call cancellation.
- **Webhooks:** Verify provider signatures over raw body + timestamp and deduplicate via `UQ (provider_account_id, external_event_id)` in `webhook_inbox` / `gateway_events`.
- **No double-booking:** Hold the slot in `slot_holds` (enforced by a PostgreSQL `btree_gist` exclusion constraint on `(business_id, calendar_id, occupied_range)` for `held`/`uncertain`/`confirmed` states, with automatic hold expiry), recheck Google `freeBusy`, then create the event with a deterministic client-generated ID.

### 2. Before Onboarding More Businesses
- **Fairness:** Cap concurrent active jobs per `business_id` and reserve worker + call slots that Bulk campaigns cannot consume.
- **Recovery:** Enable point-in-time recovery (PITR) backups and run scheduled restore drills.
- **Outages:** Provide an inbound carrier fallback (staff forwarding or message intake) and alert immediately when the host or readiness probe fails.

### 3. Load Test, Then Fix What's Slow

| Symptom | Action |
|---|---|
| Long pool waits | Shorten queries and transactions, then raise pool size or database plan |
| Slow voice turns | Time each step, cache/collapse `freeBusy` availability, and use a filler ("let me check") |
| Slow RAG | Inspect `pgvector` / GIN indexes and verify `business_id` pre-filtering |
| Reports hurting live calls | Precompute summaries, then offload `reports` queries to a read replica |

### 4. Only When Needed
- Add a second host only when downtime costs exceed the extra server. Move the dispatch gate (`dispatch_gate`) into PostgreSQL first and ensure workers claim jobs exclusively via `FOR UPDATE SKIP LOCKED`.

## 8. Further detail

[Business rules](../02-domain/BUSINESS_RULES.md) · [Database constraints](DATABASE_DESIGN.md) · [Frontend behavior](FRONTEND_ARCHITECTURE.md) · [InterviewReady source index](lld-sources/SOURCES.txt) · [Original extracts](lld-sources/reachOut-reference-extract.zip)
