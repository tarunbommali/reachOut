# reachOut · ADR 001 · Modular monolith with a separate background worker

**Decision D03 · Adopted for V1 planning · 23 December 2026**  
The [local build](../../README.md) implements part of this decision. Follow [Progress](../../PROGRESS.md#phases) for delivery and verification. Related [features](../../FEATURE_LIST.md) can share a module. Preserve one owner for permission rules, active promises and financial decisions. Production readiness remains unverified.

Keep identity verification and permissions in the same application. The verification step can change from password to email OTP and required MFA without changing business identifiers, owners or downstream permission checks. See the [Phase 1 access review](../../FEATURE_LIST.md#phase-1-access-today).


**[Twelve-phase delivery](../../PROGRESS.md#phases).** Keep text chat, knowledge retrieval and tool execution behind the existing API. Use the worker for indexing. Speech reuses the tested text workflow. Split services only after measuring load and failure isolation.
**Implementation evidence.** The [employee module](../../PROGRESS.md#phase-2) uses the same API and shared contracts. Saving a configuration needs a database transaction and no worker or provider job.

**Chat before voice.** Keep the turn processing, retrieval, permissions and tool results in the same application. Use one model adapter and one calendar connection for the [first employee conversation](../../FEATURE_LIST.md#chat-ready-employee). Speech later supplies recognized text and reads the same verified response.

**F07.2 storage decision.** Keep private originals in object storage and use the existing PostgreSQL database and worker for indexing and queries. Use [Stage 3](../../FEATURE_LIST.md#72-business-knowledge) full-text search as the baseline. In Stage 5 compare pgvector within the same permission boundary before adopting a dedicated service. See the [storage design](DATABASE_DESIGN.md#phase-4-knowledge-storage).

## Decision

**Module layout.** Use three logical tiers in one npm workspace repository. The browser is the presentation tier. The API and worker form the application tier. PostgreSQL with pgvector is the primary data tier. The [application package](../../backend/application/src/index.ts) is an internal backend library for workflow coordination. It adds no process, port or service. See the [folder hierarchy](REACHOUT_LLD.md#backend-folder-hierarchy) and [registered routes](API_SPECIFICATIONS.md#registered-routes).

Ship one versioned backend from one repository. Run it as two process types, `backend/api` and `backend/worker`, against one PostgreSQL primary per environment. Both load the same domain modules, policies, provider adapters and schema. Build `frontend` as the staff and platform console. Keep audio on the managed voice path.

The API handles authenticated requests and time-sensitive voice tools. The current worker removes expired import reviews and supports [local stop recovery](../LOCAL_TESTING.md). The planned worker claims durable jobs, dispatches eligible callbacks, reconciles provider results, processes the outbox and prepares reports. Business modules call each other in process. The worker never needs to call an internal API over HTTP to run a business rule.

This keeps related customer actions in one local transaction and lets the team adjust worker concurrency without increasing HTTP concurrency. A synchronous single process would expose voice requests to slow background work. Independently deployed domain services would add cross-service recovery and operational overhead before the pilot has measured a need. The trade-offs are a shared database failure domain, coordinated schema changes and the need to enforce module boundaries in code.

## Choosing a use case

Decide per operation. Keep WP01 and WP02 on their tested paths. Adopt this pattern for new workflows starting with WP03. Move existing code when a change needs the same workflow in another entry point or exposes a consistency problem.

| Operation | Where it belongs | Example |
|---|---|---|
| Scoped read or single-record edit with no coordinated side effects | The API can call a narrow repository method directly. Keep authentication, business scope, permission checks, validation and response filtering. | Fetch a business profile or update a display preference. |
| Decision based on business state | A domain function owns the rule. Pass plain values and return a decision or domain error. | Decide whether a team member can receive work. |
| Coordinated writes, required audit, external effects, retry or replay handling, or behavior shared by API and worker | A feature use case in `backend/application/src/<feature>/` coordinates domain rules and injected interfaces. | Remove a member while handing off callbacks, or request knowledge indexing. |

Group by feature inside each layer. Add a folder with its first implementation. Start with a function and the smallest interfaces it needs. Avoid a generic service, base repository or class per endpoint.

### Dependency direction

| Caller | Dependencies and responsibilities |
|---|---|
| Frontend | Use `@reachout/contracts` for shared request and response schemas, DTOs and enums. Keep new permission decisions and operational defaults on the server. |
| API | Own HTTP, session, CSRF and input validation. Map results to responses. Bind adapters at startup. Use the direct path above only for simple operations. |
| Worker | Claim jobs, recheck current authority and call the same exported use cases in process. Keep HTTP handlers and worker code independent of each other. |
| Application | Import the domain and shared contracts through their public exports. Define narrow store, transaction or provider interfaces next to the consuming feature. Receive implementations from the caller. Keep SQL, HTTP objects, configuration loading and provider SDKs outside. |
| Domain | Own business rules and invariants. Use plain values and pure functions. Keep dependencies on shared value types minimal. Exercise rules without Docker. |
| DB, providers and RAG | Implement the required interfaces. Keep queries, locks, SDK calls and model infrastructure in adapters. Keep tenant checks and concurrency constraints in force. |

For a coordinated write, the use case defines what succeeds together. A database adapter supplies the transaction and locks. Recheck permissions and versions under lock. Commit state changes, required audit and any durable job together. Perform remote calls after commit and reconcile uncertain outcomes before retry. Durable job infrastructure remains planned.

### Review checks

Run `npm run lint` for [import rules](../../eslint.config.js) and [workspace boundaries](../../.dependency-cruiser.cjs). After compilation, run `node tests/boundaries/check.mjs` to verify resolution and representative forbidden imports. These checks also run in `npm run check`. Reviewers still check business ownership, transaction scope and role isolation. For each new workflow test the domain decision, orchestration with fake adapters, then persistence and replay against disposable PostgreSQL.

## Module ownership

| Module | Owns and decides |
|---|---|
| identity | Users, memberships, platform grants and trusted actor context |
| leads | Contacts, phone associations, enquiries, acquisition, source evidence, consent, suppression and eligibility decisions |
| employees | Identity, drafts, mode, localized scripts, revisions and publication decisions |
| knowledge | Published offers, shared documents, versions, retrieval and source grants |
| conversations | Shared agent turns, history, citations and isolated rehearsal evidence |
| tools and connectors | Allowed capabilities, account bindings, confirmations and execution receipts. Business modules still decide and commit actions. |
| telephony | Routes, provider sessions, attempts, exclusive phone occupancy, inbound holds, handoffs and carrier receipts |
| scheduling | Commitments, objectives, revisions, retry policy evaluation, dispatch jobs, deadlines and review tasks |
| calendar | Slot holds, pending bookings, provider event identity, appointment confirmation and attendance |
| billing | Subscription grants, Flex service credit, recharge reconciliation, funded reservations, grace decisions, invoices, actual captures, accepted settlements, refunds and quota checks |
| platform-admin | Business access state and privileged operations, using the owning modules for subscription and staff changes |
| reporting | Masked projections of assignments, verified purchases, contributions and assessments. No authority to change a source record. |

The [13 conceptual contexts](../02-domain/BUSINESS_RULES.md#172-conceptual-entity-architecture) describe responsibility within this deployment. Identity validates scope and staff proof, leads owns subject links and evidence-backed sales facts, knowledge owns offer revisions, scheduling owns matching objectives, and calendar owns attendance. Product operations approve cohort policy and assignments. Authorized staff record verified purchase evidence through leads. Reporting derives metrics without granting eligibility or changing assignments. Optional confirmation remains an appointment-related operation with a separate consent gate.

Place modules under `backend/domain`. Each exposes a narrow public interface and owns writes to its tables. The application use case opens a transaction and passes module-specific views of that transaction and the same trusted business context to each participating module. Modules never commit independently inside a use case. Keep database infrastructure in `backend/db` and provider-specific I/O in `backend/providers`. API routes and worker handlers validate inputs and invoke shared use cases. Enforce import boundaries and reject circular dependencies in CI.

Use tenant-scoped foreign keys and authorization at every entry point. A job resolves current business, subject, purpose and permissions from durable records. A queued payload or platform role alone cannot authorize access to customer data.

### Proposed interfaces by conceptual context

| Context | Authorized decision boundary |
|---|---|
| CTX-01–02 | Identity checks membership, grants and verifier authority. Leads validates the subject association. Telephony supplies the live session. |
| CTX-03–05 | Leads accepts enquiry changes and evaluates permission. Knowledge publishes approved content and offer terms. A session may propose an action only. |
| CTX-06–09 | Scheduling validates promises, tasks and objective evidence. Telephony alone authorizes an attempt after all checks. Calendar confirms coverage, capacity and booking evidence. |
| CTX-10–11 | Billing owns allocation and finance reconciliation. Keep the customer’s accepted term independent of supplier rate revisions and customer-count milestones. Leads accepts sales evidence. Reporting reads frozen assignments and outcomes. |
| CTX-12–13 | Platform administration coordinates restricted recovery through owning modules. Each owner records evidence. Calendar owns optional message choice and submission history, subject to fresh leads eligibility. |

Check the actor and operation at each interface. Use an application-owned transaction for related local changes. A read projection, platform grant or queue claim cannot substitute for a command grant.

## Module-scoped transaction access

The application use case owns one physical transaction. Only the infrastructure runner in `backend/db` holds the full Kysely database type. It passes each repository a narrowed view of that same transaction plus trusted business context. Domain-facing APIs accept commands and return typed results. Cross-module operations compose public interfaces. No nested connection or independent commit is permitted.

Example design for the scheduling repository, using the selected Kysely version’s [transaction table projection](https://kysely-org.github.io/kysely-apidoc/classes/Transaction.html).

```ts
// Inside backend/db only. Export the narrow interface to scheduling.
type SchedulingTables = Pick<Database, 'callbacks' | 'jobs' | 'review_tasks'>
type SchedulingTx = Pick<Transaction<SchedulingTables>,
  'selectFrom' | 'insertInto' | 'updateTable'>

function schedulingView(tx: Transaction<Database>): SchedulingTx {
  return tx.$pickTables<'callbacks' | 'jobs' | 'review_tasks'>()
}
```

Use explicit per-module table and operation lists. Remove access to the root client, transaction lifecycle, arbitrary query execution and table extension helpers. Keep ordered locking, receipt and outbox primitives in the trusted runner. Reporting uses approved read projections. A scheduling query needing a phone decision calls the leads interface with the same transaction context.

Run `tsc --noEmit` with negative type fixtures and dependency-cruiser plus ESLint in CI. Reject private cross-module imports, root schema or driver imports outside approved infrastructure, and escapes via raw SQL, dynamic table names, unsafe casts or explicit any in repositories. Migrations and the trusted lock helper have narrowly scoped exceptions. Type projections are compile-time safeguards. Tenant authorization, composite foreign keys and isolation tests still apply.

## Phase 1 runtime decisions

- Use the [canonical lock order](DATABASE_DESIGN.md) in every competing mutation and keep the queue claim transaction separate.
- Use the [pool budget](../05-operations/CONFIGURATION.md) for all simultaneous API and worker processes, including deployment overlap. Reserve connections for live actions and emergency recovery.
- Start the worker in recovery mode with dispatch closed. Require the [opt-out recovery gate](SYSTEM_DESIGN.md#45-dispatch-recovery-gate) before claiming dispatch jobs and before carrier submission. A health check or an empty poll cannot enable dialing.
- Verify ARC07–ARC10 in [Project status](../06-planning/PROJECT_STATUS.md) before enabling dispatch. These are proposed implementation requirements, not executed tests.

## Consistency boundaries

| Action | Atomic local change | External work and recovery |
|---|---|---|
| Stop sales calls | Serialize on the business phone, persist suppression, invalidate pending jobs and callbacks across linked contacts, save receipt and outbox event. | Acknowledge only after commit and independently recoverable capture. Request cancellation of already submitted legs where supported. On a write outage use the independent emergency capture path and halt outbound until recovery. |
| Replace a callback | Lock affected phones, contact, enquiry and callback in canonical order. Verify agreement for the objective set and fund the new revision before superseding. Check the accepted proposal and current revision, supersede the old job, save one active promise and enqueue one new revision. | Workers reject stale revisions. No call is made by the request handler. |
| Reserve a demo | First commit the pending request, stable calendar event ID and callback hold. After verified success, commit the booking, resolve only matching objectives, close the unsent promise when all agreed purposes are disposed and write the result event together. | Call the calendar between the transactions. On timeout or crash keep the hold, look up the same event and reconcile. On definitive conflict offer fresh slots. Never infer booking from silence. |
| Dispatch a callback | Require dispatch readiness and claim with a generation-bound lease. After external checks, revalidate current local rules, reserve the business phone across active and uncertain attempts, allocate from usage reserved at acceptance and persist one intent for this revision and attempt ordinal. Only a proven no-answer can enable a bounded pilot retry after fresh checks. | Submit outside the transaction. If the carrier outcome is unknown, reconcile before any further attempt. A lease expiry cannot prove the phone never rang. |
| Apply payment | Verify the original account and event. Commit the payment receipt, invoice state, resulting access and audit event once. | Resolve ambiguous responses through the gateway. Payment cannot lift a separate business suspension. |

A provider can accept a request before the application receives its reply. PostgreSQL cannot roll back that external action. Keep transactions short, never hold database locks over network calls and never promise exactly-once external delivery. Use a provider-compatible [Google Calendar event ID](https://developers.google.com/workspace/calendar/api/guides/create-events) and the [dispatch and recovery rules](DATABASE_DESIGN.md).

## Runtime and release checks

- Reserve API database connections and worker capacity for live decisions and due promises. Bound background concurrency per destination and business. Roll out compatible code and additive migrations before removing old fields. Drain in-flight jobs during shutdown.
- Measure speech end to first audible reply over the real phone line. Pilot targets are median ≤1.5 seconds and p95 ≤3 seconds. Trace provider, API, database and tool time separately. Avoid synchronous reporting, CRM or notification calls. See [service quality](../05-operations/SERVICE_QUALITY.md). Repeat these checks with both processes under peak load before accepting [smaller hosting](../06-planning/COSTS.md#cost-options).
- Track overdue jobs, oldest pending outbox item, lease expirations, unresolved external requests, connection pool waits, lock contention and duplicate receipts. Reads that authorize dialing, booking or billing use current primary data. Reserve any future replicas for delay-tolerant reporting.
- Prove rollback on a failed multi-module transaction. Test two workers against one due callback, a stop during dispatch, an inbound booking during a callback hold, a crash after provider acceptance and an outbox replay after a worker restart. See [release evidence](../06-planning/PROJECT_STATUS.md).

## When to revisit

First tune slow queries, cap concurrency and scale API and worker replicas independently within the primary’s connection budget. Keep one domain model and deployment contract. Revisit separation only with an observed bottleneck or a concrete isolation requirement.

| Candidate | Evidence to justify a separate deployment | Boundary to preserve |
|---|---|---|
| Telephony media bridge or dialer | A self-hosted SIP/media workload needs independent compute or real-time isolation after measured contention. | Core service retains permission, suppression and final dispatch authorization. |
| Connector runner | CRM backlog or vendor throttling repeatedly delays due callbacks despite bounded concurrency and isolated queues. | Use scoped event projections and idempotent receipts. Connector failure cannot reopen customer promises. |
| Plugin or MCP execution | An approved third-party workload requires a separate trust boundary. Isolate untrusted execution before enabling it. | No direct access to application tables or billing secrets. Route permitted actions through authorized tools. |

There is no fixed concurrency threshold for splitting services. Record the measurements, data owner, failure behavior, migration and rollback plan in a new decision before changing the deployment boundary. Future feature placeholders alone do not require a service.

## Review addendum · external uncertainty

Apply [BR-CB-001–010 and BR-BIL-001–004](../02-domain/BUSINESS_RULES.md). One active callback per enquiry, one submission per distinct attempt and one unresolved attempt per business phone answer different questions. Admission and dispatch are separate. Failure to reserve funding leaves the proposal unaccepted. Grace can spend only previously protected funding under the approved policy. Keep actual captures independent from settlement.

D03 remains adopted. [Business rules](../02-domain/BUSINESS_RULES.md) define decision ownership. The API and worker invoke the same use cases. The conversational adapter can propose actions only. Identity validates the actor and route, leads owns the stop, scheduling determines promise identity, telephony owns the business-phone reservation, calendar owns the shared interval, billing owns usage and cash receipts. Reporting reads masked projections. No module can grant itself another module’s permissions. Keep dependency checks and narrow transaction views in ARC08. A type restriction cannot replace runtime tenant checks.

Extend ARC02–04 across different contacts on one phone and across revisions. Extend ARC10 to normal stops after backup and loss of the host. A committed intent or empty queue alone proves neither external delivery nor complete recovery. A proposed independent stop journal adds latency and operational cost. Approve the mechanism only after [restore and outage tests](../05-operations/RUNBOOK_RECOVERY.md). Until then fail closed for outbound. Keep the single host only while its measured recovery fits D09. Revisit shared coordination before adding hosts.
