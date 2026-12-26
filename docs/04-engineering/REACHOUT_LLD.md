# reachOut · Low-level design

[Roadmap and progress](../../PROGRESS.md#phases) · [Call workflow](SYSTEM_DESIGN.md#how-a-call-works) · [Open fixes](../06-planning/LLD_CHANGES.md)

**Access rule.** [Employee permissions](../../FEATURE_LIST.md#ai-employee-permissions) apply to chat, voice and background work. Intersect the current business, version, actor, assignment, purpose and tool scope. Filter sources before ranking. Recheck before returning private data, executing or retrying. Expire confirmations when the request or speaker changes. Keep a masked audit decision for both success and refusal.

**Design rule.** The browser or voice assistant asks for an action. The server checks who is asking and which changes are allowed. PostgreSQL records the decision. The worker handles follow-up work that can wait.

**First text turn.** Resolve the allowed employee revision and conversation. Ask the model to answer or request a named tool. Validate and execute through the backend, then supply the observed result to the next turn. Stop for confirmation, a final answer, handoff or a configured limit. Use one calendar request per confirmed choice. Follow the [transcript guide](SYSTEM_DESIGN.md#transcript-guide) for retrieval and loop decisions.

**F05E processing.** Follow the [seven stages](../../PROGRESS.md#phase-4-rag-subtasks). Prove a complete FAQ lookup before adding file parsers. Implement refresh and retry handling before the first PDF or web import. Validate and snapshot the source. A worker extracts and chunks each changed version, prepares search data and reports failures. A separate review makes content eligible for authorized use. Resolve the employee release, active grants and audience before each query. Check them again when opening a citation. Reuse the same [storage design](DATABASE_DESIGN.md#phase-4-knowledge-storage) for chat and voice.

For example, when Ravi opts out, stop pending sales calls to the shared business phone immediately. Keep Kavya’s appointment and her private history intact. Reporting can catch up later.

## Target design by phase

The product uses persisted records and real provider responses. Keep the local simulation described below outside deployed workflows. In Phase 1, Identity issues and verifies email OTPs, checks authenticator app codes for privileged roles and controls recovery. RBAC checks the current grant and required factors before every protected action. [Resend](INTEGRATIONS.md#staff-email-through-resend) delivers email codes, invitations and notices. A delivery event can never grant or restore access.

Resolve [provider choices](INTEGRATIONS.md#provider-selection) through one shared lookup for the current scope and environment. Check [account approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) before use. Record the connection and revision with each action. Provider changes affect new work only. A price change alone cannot reroute an action. Never alter an unresolved operation’s account during replay.

Separate the [platform decision and business choice](../../PROGRESS.md#admin-responsibilities-by-phase). Platform authority sets the approved range. The selected business owns its narrower choices. Verify both when the action runs. Use one [effective policy](../05-operations/CONFIGURATION.md#who-controls-each-setting) for each decision. Access owns invitation lifetime. Leads owns source and purpose choices. Calendar computes free appointments. Scheduling computes callback choices from approved windows, holidays and retry rules. Each owner checks the current version even after a successful preview. Operations and finance keep control of their own approvals.

Follow the [role permissions by phase](../../PROGRESS.md#role-permissions-by-phase) for each action. Resolve business membership, assignment, caller proof and any extra permission separately. Review flags, corrections and restoration decisions have different authority. Recheck it when work resumes.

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
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Inbound | Telephony checks number assignment, supplier funds, route, [language readiness](DATABASE_DESIGN.md#46-language-schema) and caller verification. Calendar owns holds, bookings and changes. Staff record attendance. History shows permitted outcomes and reviews. Optional messaging cannot change a booking. | The shared calendar cannot accept overlapping active holds for different staff. A timeout keeps the original hold until its outcome is known. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | Scheduling owns requests, changes, individual purpose resolution and pause. F06H maps an approved source event to an Instant employee. F08B maps each reviewed campaign entry to a Bulk employee. Both use the existing callback checks. Preview and dispatch share eligibility rules. Telephony rechecks before each attempt and retry. A provider adapter translates a carrier’s reply into a known result or an unknown outcome. | Only one attempt can occupy the business phone at a time. After a pause, recheck every request against current permissions and stops. A late reply cannot update a newer callback. |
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

## 1. What runs today

The local app uses email and password. It separates the older in-memory demo workflows from current Team & Roles and [durable employee storage](DATABASE_DESIGN.md#saved-employee-configurations). Employee changes update the current settings and append a revision in one transaction. Stale writes are rejected. Embedded PostgreSQL is the local default for employees. A configured PostgreSQL server uses the same migrations. The [provider gate](../../packages/providers/src/index.ts) is closed. The [worker](../../apps/worker/src/main.ts) only acknowledges simulation events. F05A is a paused candidate. This document makes no QA, personal acceptance or release decision.

**Phase 1 upgrade.** Let the login method prove identity. Resolve the active membership and applicable permissions in one place before calling a business operation. Replace password verification with OTP and required MFA while keeping this same boundary. Apply record masking in the server response. See the [Phase 1 access review](../../PROGRESS.md#authentication-and-rbac).

```mermaid
flowchart LR
  UI["React workspace"] --> API["Fastify routes and Zod contracts"]
  API --> S["service · current actor and use case"]
  S --> I["Team and membership"]
  S --> L["Leads, imports and pipeline"]
  S --> C["Scheduling and calendar"]
  C --> F["CalendarFixture"]
  I --> D["Store interface"]
  L --> D
  S --> D
  D --> P["protectedStore"]
  P --> J["Independent stop evidence"]
  P --> M["Memory store"]
  P --> DB["PostgreSQL transaction"]
  DB --> O["simulation_outbox"]
  W["Worker tick"] -->|claim and acknowledge| O
```

| Responsibility | Concrete entry point | Contract |
|---|---|---|
| Authenticate and validate | [buildServer](../../apps/api/src/server.ts) | Resolve the actor from the session. Validate request shape. Recheck current business membership for protected reads and mutations. |
| Coordinate one command | [service](../../packages/domain/src/index.ts) and [Store](../../packages/domain/src/model.ts) | Supply a scoped command, an authorization function and an update function. Authorization precedes receipt replay. |
| Decide ownership and visibility | [Membership](../../packages/domain/src/identity/membership.ts) and [team actions](../../packages/domain/src/identity/team.ts) | An old membership generation cannot read an enquiry after access loss. A transfer changes responsibility while preserving its deadline. |
| Handle records and restrictions | [Lead intake](../../packages/domain/src/leads/manual.ts), [CSV batches](../../packages/domain/src/leads/import.ts) and [phone rules](../../packages/domain/src/leads/index.ts) | Keep each enquiry’s history private. Apply a sales stop to the business phone and later associations. Importing grants no permission to call. |
| Resolve commitments | [reserve](../../packages/domain/src/calendar/index.ts) and [resolveDemo](../../packages/domain/src/scheduling/index.ts) | Hold a slot on uncertain confirmation. On confirmation remove only the demo objective. Keep an agreed fee callback due. |
| Persist and recover | [openStore](../../packages/db/src/index.ts), [protectedStore](../../packages/db/src/stops.ts) and [journal](../../packages/db/src/journal.ts) | Commit related primary records together. Retain separately recoverable stop evidence. A restored primary must be verified before mock eligibility resumes. |

## 2. Identity and storage boundaries

All keys below are scoped to a business. The [first migration](../../packages/db/migrations/001_simulation.sql) defines the workspace, receipts and outbox. The [second](../../packages/db/migrations/002_records.sql) separates the operational records.

```mermaid
erDiagram
  CONTACTS ||--|| CONTACT_PHONES : uses
  PHONE_NUMBERS ||--o{ CONTACT_PHONES : shared_by
  CONTACTS ||--o| ENQUIRIES : identifies
  ENQUIRIES ||--o| CALLBACKS : schedules
  PHONE_NUMBERS ||--o| SUPPRESSIONS : blocks_sales
  PHONE_NUMBERS ||--o{ STOP_AUDIT : records
  PHONE_NUMBERS ||--o{ MOCK_ATTEMPTS : guards
  SIMULATION_RECEIPTS ||--o| SIMULATION_OUTBOX : accompanies
```

- **Contact and enquiry.** The current schema permits one enquiry per contact. A phone can have several contacts. A displayed suffix is never an identity key. For multiple offers per person, introduce explicit enquiry references in callbacks and routes before lifting the unique contact constraint.
- **Command.** The receipt key is `(business_id, actor_id, request_key)`. An identical authorized retry returns its stored result. A changed payload with that key conflicts. A workspace version guards competing updates.
- **Reservation.** A nonempty slot is unique within the business. The local fixture stores booking state on the callback. A stop blocks sales work and preserves existing appointments. Booking confirmation alone provides no attendance evidence.

## 3. Stop versus a callback

The sequence shows the normal PostgreSQL path and two failure outcomes. The independent capture and primary commit have separate failure boundaries.

```mermaid
sequenceDiagram
  actor M as Manager
  participant A as API and domain
  participant J as Independent evidence
  participant P as PostgreSQL
  participant W as Simulation worker
  M->>A: POST /v1/demo/actions with stop and request key
  A->>P: Authorize and resolve current business phone
  A->>J: Register protection and capture operation
  A->>P: Lock affected rows and revalidate
  alt Primary commit and evidence agree
    P->>P: Save restriction, cancellations, audit, receipt and outbox
    A->>J: Verify receipt and finish capture
    A-->>M: Confirmed
    W->>P: Claim recorded events and mark processed
  else Capture retained but primary write failed
    A->>J: Retain protection and queue recovery
    A-->>M: Pending if durably queued
  else Protection cannot be verified
    A->>J: Keep mock activity paused
    A-->>M: Unconfirmed
  end
```

1. Follow [the lock plan](../../packages/db/src/locks.ts) in order from access through phones, contacts, links, enquiries, callbacks, suppressions, attempts and receipts. Rediscover under lock. If the affected set changed, retry the local transaction against fresh state.
2. On a lost response, check `POST /v1/demo/stop-status` using the original request key and action. Never claim confirmation from an empty recovery queue. Reconcile missing evidence as described in the [recovery runbook](../05-operations/RUNBOOK_RECOVERY.md).
3. The [mock attempt](../../packages/db/src/mock.ts) checks claim generation, owner, revision, phone and protection again before submission. A winning stop cancels an unsent authorization. Reservation writes `unknown` before the separate submission check. An uncertain attempt needs reconciliation and must never be automatically repeated.
4. The worker claims up to 25 pending `simulation.recorded` rows with `FOR UPDATE SKIP LOCKED`. A processed row only records local acknowledgement. It says nothing about a call reaching a person.

## 4. F05A read path

Review these existing reads across F03A import receipts, F05A pipeline, F05D timeline and F01B daily work. Repeat F04 privacy checks on each response.

The [candidate API](../../apps/api/src/server.ts) uses the [pipeline contract](../../packages/contracts/src/pipeline.ts), [domain projection](../../packages/domain/src/leads/pipeline.ts) and [PostgreSQL read](../../packages/db/src/lead-slice.ts).

| Request | Result and checks |
|---|---|
| `GET /v1/demo/pipeline/context` | Current role and business, plus the importing manager’s latest summary when available. Avoid downloading the full contact directory. |
| `POST /v1/demo/pipeline` | Apply current access, optional owned batch, search and stage before totals. Return one page, groups, filtered total and optional continuation. Default 25 rows, maximum 50. |
| `GET /v1/demo/pipeline/enquiries/:id?page=0` | Check visibility of the linked contact. Return a scoped summary and at most 50 timeline events. An inaccessible or missing record yields the same 404. |

**Trace one household import.** In the [five-row fixture](../../tests/fixtures/lead-pipeline-demo.csv), approve Leela as a different household member and exclude row 3. Only Leela and Uma should be saved. Both views should show two. Leela’s timeline excludes Ravi’s transfer and Kavya’s booking. A representative without Leela’s assignment must see neither her detail nor the importing manager’s batch shortcut.

Order by creation time descending, missing times last, then enquiry key ascending. Bind continuation to actor, membership generation, filters, page size and revision. A stale cursor requires a fresh first page. Keep date-only acquisition evidence untimed. Derive stage from recorded facts and show restrictions separately, including on a booked enquiry.

**Review still open.** The [QA record](../06-planning/F05A-QA.md) and [engineering notes](../06-planning/F05A-SWE.md) contain timing findings. Evaluate the shared-phone and mixed-record cases separately against the [operations budget](../06-planning/F05A-OPS.md). Page the matched keys before expanding display data. Never trade tenant filtering for a faster query.

## 5. Callback decisions

| Step | Required input | Result |
|---|---|---|
| Check eligibility | Business, actor, enquiry, callback version, purpose and time | Allow, hold or deny with a reason. Check permission, stop, due window, remaining work, phone availability and funding. A preview cannot authorize a call. |
| Reserve | Current job, business phone, worker, expiry and funding reference | Save one attempt ID. On expiry, release an attempt only if it is proven unsent. Keep stop intake available even when call capacity is full. |
| Submit | Attempt ID and approved session settings | Recheck eligibility immediately before sending. Record accepted, rejected or unknown. Unknown keeps the phone reserved for investigation. |
| Apply result | Verified provider event, attempt ID and callback version | Handle the event once. Only a definitive eligible result can lead to a bounded retry. A late event stays attached to its original attempt. |

**Example.** Kavya asks for a demo and a fees call. Her demo is confirmed at 4 pm. The fees call remains due at 5 pm. If she withdraws sales permission at 4:55 pm, the 5 pm call is blocked. The confirmed demo remains on the calendar.

## 6. Further detail

[Business rules](../02-domain/BUSINESS_RULES.md) · [Database constraints](DATABASE_DESIGN.md) · [Frontend behavior](FRONTEND_ARCHITECTURE.md) · [InterviewReady source index](lld-sources/SOURCES.txt) · [Original extracts](lld-sources/reachOut-reference-extract.zip)
