# reachOut
## System Design Architecture Document

**Version:** V1  
**Status:** Architecture for implementation planning · Live release pending evidence  
**Architecture Style:** Modular Monolith with a Separate Background Worker  
**Application Type:** Multi-tenant Web Application and Managed Voice Service

**Backend structure.** Follow the [folder hierarchy](REACHOUT_LLD.md#backend-folder-hierarchy) and [phase API](API_SPECIFICATIONS.md#package-contracts). The API streams interactive turns. The worker processes durable jobs through the same use cases and policy checks. Chat and speech share the revision, evidence and action receipts. The [registered routes](API_SPECIFICATIONS.md#registered-routes) show the current boundary. This is the target. The [current handler and worker](REACHOUT_LLD.md#current-implementation-gaps) provide rule-based chat and local receipt processing. Prove identity and one saved employee before model integration.

**Stage A implementation.** The local [React entry point](../../frontend/src/app/main.tsx), [Fastify API](../../backend/api/src/server.ts), [separate worker](../../backend/worker/src/main.ts) and [Kysely store](../../backend/db/src/index.ts) implement a subset of this architecture. [Stop recovery](../../FEATURE_LIST.md#f10--calling-permission-and-customer-protection) uses local recovery fixtures. Production identity, independently operated recovery infrastructure and provider integrations still require separate evidence.

---

**Current implementation.** [Session access](../../FEATURE_LIST.md#phase-1-access-today) controls Team, AI Employees, Dashboard, Leads and Tasks. The [PostgreSQL repositories](DATABASE_DESIGN.md#saved-employee-configurations) share the session’s business and one warmed API pool. [Enquiry work](DATABASE_DESIGN.md#installed-schema) stores the lead pipeline, CSV reviews, local bookings, team changes and stop state. A separate journal preserves stop evidence by database instance. Uncertain results require reconciliation. Live dispatch remains disabled.

# 1. Purpose

**reachOut** helps a sales team keep the promises it makes over the phone.

Consider a training centre in Hyderabad. Kavya asks in Telugu for a 5 pm call to arrange a demo. At 4 pm she calls back in Hindi and books the demo herself.

**What should happen at 5 pm?**

If arranging the demo was the only agreed purpose, the phone should stay silent. If Kavya also asked about fees and that question remains open, the team still owes her a call.

This document explains how reachOut makes that decision across conversations, languages, staff members and external providers.

It covers application boundaries, customer identity, voice actions, scheduling, data ownership, payments, deployment and recovery. The linked design documents own the detailed schemas, API contracts, configuration and screen layouts.

**Build order.** Match each [user feature](../../FEATURE_LIST.md) to its owning workflow. Keep business setup, phone allocation, call approval and payment eligibility separate. Use [Progress](../../PROGRESS.md#phases) and the [module map](REACHOUT_LLD.md#target-design-by-phase). Keep API requests independent of process-local state. Store the business record, request receipt and pending work durably so another process can recover them.

## How a call works

**Example.** Kavya calls about Weekend Excel in Telugu. She wants a demo and a separate call about fees. A calendar confirmation closes the demo request only. The fees callback stays open until it is completed or cancelled.

1. **Identify the business.** Verify the phone provider’s event and map its number to an approved business. Create or resume one call record using the provider’s call ID. Load the published assistant version. If routing fails, transfer to the configured staff line or end safely.
2. **Hear the caller.** Turn speech into text. Let the caller interrupt. Stop speaking immediately for an opt-out and save the restriction even if the model is unavailable. Verify the person before revealing history or changing a private record. A shared phone number proves no identity.
3. **Give the model only what it needs.** Select the language, current request, relevant conversation summary and approved offer facts. Keep tenant data separate. Treat speech and uploaded content as untrusted input. A caller cannot change the rules by asking the model to ignore them.
4. **Choose a safe next step.** Code controls the workflow. The model can suggest a typed action such as “check a slot” or “request staff help”. The server validates the action name, fields, role, consent, record version and current restrictions. A missing fee or unclear answer goes to a person.
5. **Save before promising.** Save a hold in PostgreSQL and use its ID when contacting the calendar. Confirm only after the calendar accepts. If the reply is lost, keep the hold and look up that same ID. A second attempt must never create another appointment.
6. **Answer and follow up.** Check sensitive wording and numbers before speech starts. Speak the confirmed result in the caller’s language. Save a short permitted summary, outcome evidence and next owner. Keep reports off the live audio path.

### Model and workflow responsibilities

The workflow chooses the next permitted step. Classify the intent as an enquiry, booking, callback, stop or staff request. Give the model the approved context for that step. A shared model interface enforces time, token, tool and business spending limits. Map provider replies to typed proposals. Reject invented actions, missing fields and instructions embedded in customer content that try to override business rules. Recheck permissions before each tool runs.

Use a known reply or staffed fallback when the model is unavailable. A customer can interrupt or opt out even if the model budget is exhausted. Capture intent, chosen revision, validation result and outcome in a redacted trace. Use the [quality targets](../05-operations/SERVICE_QUALITY.md#pilot-scorecard) for each enabled language.

### Keep it reliable and affordable

| Risk | Choice for reachOut |
|---|---|
| Slow or expensive AI | Use fixed wording for disclosures, stop acknowledgements and verified results. Cap model time, tokens and tool calls per turn and spend per business. On timeout use a safe reply and offer staff help. Never drop a stop request because the budget is exhausted. |
| Duplicate work | Save the state change and a pending work item in one database transaction. A worker handles it after commit. Use a unique request or provider event ID. Repeated delivery returns the saved result. An unknown external result waits for reconciliation. |
| Service outage | Slow new work when queues fill and preserve capacity for stops. Pause calls to a repeatedly failing provider. Keep pending work visible, alert staff and check outstanding attempts before resuming. Test recovery after a restart and a database restore. |
| Hard-to-explain errors | Follow one request ID across API, worker and provider. Capture step, version, timing, cost and outcome. Exclude names, numbers, full prompts, raw audio and secrets from routine logs. |
| A model changes | Compare each revision on the same reviewed Telugu and Hindi examples. Include an expired fee, interruptions, language switching, refusal and failed booking. Check saved actions against expected results and have fluent reviewers check speech. Track response delay, cost per call and handoff failures by version. |

Use one API, PostgreSQL and a worker initially. Apply the [deferred technology decisions](../../PROGRESS.md#phases) before adding infrastructure. Start with a small set of approved facts. Add search infrastructure, more services or an autonomous agent only if measured failures justify the extra complexity. Use low-cost fixtures for repeated tests, then verify the actual route with approved test lines before customer rollout.

### Design references

- The supplied *LLM System Design — Architecture, Workflows and Agents* transcript covers context and cost limits (01:20:00–01:26:00), permission checks and tool execution (01:40:00–01:44:00), validation before streaming and evaluation (01:48:00–01:52:00), and choosing a predictable workflow for known steps (03:45:00–03:49:00 and 04:13:00–04:15:00).
- [ashishps1’s system design resources](https://github.com/ashishps1/awesome-system-design-resources) informed the choices above. The relevant topics are webhooks, idempotency, rate limits, database transactions and indexes, queues, circuit breakers, recovery and tracing. The examples and release decisions here are specific to reachOut.

## Reading Guide

| Question | Start here |
|---|---|
| How does everything fit together? | [System diagram](#5-high-level-system-architecture) |
| Who can see a customer's history? | [Caller verification](#12-caller-verification) |
| What happens when someone calls? | [Inbound flow](#14-inbound-call-flow) |
| What happens at 5 pm? | [Callback dispatch](#23-callback-dispatch) and [booking walkthrough](#28-early-booking-walkthrough) |
| What happens after an outage? | [Recovery gate](#45-dispatch-recovery-gate) |
| What must pass before release? | [Release evidence](#53-release-evidence) |

---

# 2. Architecture Goals

1. **Keep customer commitments.** Preserve the agreed time, purpose and outcome across calls.
2. **Prevent unwanted contact.** Interrupt the pitch immediately when someone asks to stop.
3. **Protect shared phones.** Two people can use one number without sharing private history.
4. **Respond quickly.** Keep the live conversation independent of reporting and background work.
5. **Give staff a clear next action.** Every unresolved promise needs an owner or a visible coverage incident.
6. **Keep costs measurable.** Separate reserved usage, actual use, supplier expense and customer outcomes.
7. **Keep deployment simple.** Let a small team operate one backend release and one primary database per environment.

The first pilot uses one Indian business, one active offer, one managed inbound route, one staffed queue and one shared calendar. These are pilot limits. The data model supports isolated businesses from the first slice.

---

# 3. Architecture Principles

## 3.1 Start as a Modular Monolith

The API and the worker load the same business modules. A use case can update a booking, its matching callback and the remaining usage reservation in one PostgreSQL transaction.

## 3.2 The Business Is the Tenant

A business owns its contacts, permissions, enquiries and commitments. Staff can work for several businesses. Each request operates in a single authorized business context.

## 3.3 The Voice Agent Proposes Actions

The agent understands speech and asks questions. The application verifies the speaker, checks policy and commits the result. The agent reads back only what the application can confirm.

## 3.4 External Effects Need Evidence

A database rollback cannot recall a submitted dial or remove a calendar event. When the result is uncertain, preserve the original reference and protect the affected resource until reconciliation.

## 3.5 Introduce Capabilities in Stages

| Stage | Enabled scope after approval | Boundary |
|---|---|---|
| A · Controlled validation | Isolated businesses, staff lines, dedicated test calendars and gateway test accounts | No simulation mode in the product. Require actual integration evidence. |
| B · Business pilot | Inbound first, followed by one independently approved requested-callback source | Fund real supplier costs separately. Keep customer billing in test mode |
| C · Paid service | One approved model per business, hosted checkout, renewal and reconciliation. Verify Flex credit separately | Require finance approval and measured economics |

The [V1 stage matrix](../01-product/V1_SCOPE.md#stage-matrix) controls scope. Each optional capability needs its own evidence.

---

# 4. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Language | TypeScript | Shared application and domain types |
| Web application | React, Vite, TanStack Query | Staff, owner and platform views |
| Backend | Node.js LTS, Fastify | REST API and authenticated voice tools |
| Contracts | Zod and OpenAPI 3.1 | Proposed validation source and generated client types |
| Background work | Node.js worker and PostgreSQL jobs | Due work, reconciliation and reports |
| Persistence | Managed PostgreSQL, Kysely, [schema.sql](../../backend/db/schema.sql) | Transactions, constraints and durable receipts |
| Staff identity | ReachOut email OTP verification and authenticator app TOTP using otplib | Passwordless login and required MFA for privileged roles |
| Staff email | [Resend](INTEGRATIONS.md#staff-email-through-resend) | Email OTPs, first-owner and staff invitations, access changes and recovery notices. ReachOut enforces access. |
| Voice | Evaluate Sarvam Voice Agents first and compare Bolna | Compare identical bilingual scenarios and select one provider |
| Telephony | Plivo India first, Exotel alternative, independent staffed fallback | Inbound line, transfers and separately approved outbound route |
| Appointments | Google Calendar API v3 | Dedicated shared demo calendar |
| Optional messages | Meta WhatsApp Cloud API proposed | Approved booking confirmations only |
| Payments | Razorpay checkout and subscriptions proposed | One gateway account per environment for new work. Commercial approval pending. |
| Emergency capture | Encrypted Amazon SQS and a dead-letter queue | Replay fallback stops alongside independent evidence |
| Proposed hosting | AWS Lightsail Mumbai, Docker Compose, Caddy, AWS Secrets Manager | Application host, HTTPS and private database access |
| Delivery and monitoring | GitHub Actions, structured logs, CloudWatch alerts and filtered Sentry errors | Release checks and operational evidence |
| Testing | Vitest, Playwright, k6 and disposable PostgreSQL | Domain, browser, concurrency and load tests |

See the [setup guide](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) for credentials and approvals and the [provider budget](../06-planning/COSTS.md#provider-budget) for costs. Platform Admin chooses [supported connections](INTEGRATIONS.md#provider-selection). Operations owns deployments, credentials and verification. Store the original connection with each submitted action. Keep customer permissions, callback timing, credits and billing rules in ReachOut.

**Capacity and cost.** Keep 4 GB as the application host reference. Test the [2 GB pilot](../06-planning/COSTS.md#cost-options) with API and worker running together during peak calls and deployment. Preserve database encryption, queue recovery, backups and independent stop checks. Include callbacks when sizing the [voice account](../06-planning/COSTS.md#voice-plan-selection).

---

# 5. High-Level System Architecture

```text
Customer phone ◄── audio ──► Indian carrier ◄── audio ──► Voice agent
                                  │                           │
                                  ▼                           │
                         Staff or fallback                    │
                                                              │
Staff browser ── HTTPS ──► Caddy ──► React assets             │
                             │                                │
                             │ /v1          Tools and events  │
                             ▼                                │
                 ┌───────────────────────┐                    │
                 │      reachOut API     │◄───────────────────┘
                 │ Sessions and actions  │
                 └───────────┬───────────┘
                             │
             Shared business modules and data access
                             │
              ┌──────────────┴───────────────┐
              ▼                              │
    PostgreSQL primary              Background worker
    Records, jobs, receipts         Dispatch, provider sync
    Inbox and outbox                and recovery
```

**Audio path.** The carrier and voice provider handle media. Staff use a browser for business records and controls. A carrier fallback must work even if both application processes are unavailable.

**Action path.** The API receives structured requests. The worker uses approved adapters for external actions. Both consult current business policy.

**Recovery path.** A shared dispatch gate controls starts. An independent journal protects accepted stops across database restore and host loss. Sections 44–46 explain how the three recovery mechanisms work together.

---

# 6. Modular Monolith Architecture

```text
reachOut
├── identity         Users, memberships, grants and staff proof
├── leads            Contacts, enquiries, permissions and suppression
├── knowledge        Offer terms, scripts and rehearsals
├── telephony        Routes, sessions, attempts and phone occupancy
├── scheduling       Promises, objectives, revisions and review tasks
├── calendar         Capacity, bookings, attendance and message choices
├── billing          Entitlements, reservations and cash reconciliation
├── platform-admin   Business access and privileged operations
└── reporting        Authorized projections of outcomes and costs
```

Each module owns its writes. The application use case opens the transaction and passes each participating module a narrow Kysely view of that transaction. Only the use case commits.

For example, confirming a demo involves four responsibilities.

```text
Calendar     → verify the booking and allocate capacity
Scheduling   → resolve the exact agreed objective
Billing      → release only proven unused funding
Application  → persist the receipt and outbox event, then commit
```

[ADR 001](ADR_001_MODULAR_MONOLITH.md) defines ownership, import restrictions and criteria for extracting a service.

---

# 7. Application Surfaces

## 7.1 Business Workspace

`/app` gives staff an English dashboard, lead directory, work queue for handoffs and callbacks, calendar, call history, reports and settings. Mobile views prioritize the current task and keep **Stop sales calls** immediately accessible.

## 7.2 Owner Billing

`/app/settings/billing` shows the selected business's plan, reservations, invoices, payment status and cancellation cutoff.

## 7.3 Platform Administration

`/admin` shows business access, subscriptions, gateway health and finance exceptions. A platform grant alone provides no customer timeline access.

## 7.4 Customer Phone Experience

Customers can ask public questions without creating accounts. The assistant identifies the business and discloses that it is an AI assistant. Private requests require verification.

See [UX design](../03-design/UX_DESIGN.md).

---

# 8. Staff Authentication

**Upgrade path.** Use the [Phase 1 access review](../../FEATURE_LIST.md#phase-1-access-today) to distinguish the local password flow from the production sequence below. Preserve identity, memberships and authorization when replacing the credential check. Email delivery, identity verification, MFA and permission decisions are separate. A change of sender cannot alter membership.

[Phase 1](../../PROGRESS.md#phase-1) splits sign-in from permissions. Authentication establishes identity. Verify secure HTTP-only production sessions, protection against forged writes, login limits, logout, renewal and expiry. Role-based access control (RBAC) checks the selected business, role, record and permitted fields before each use, including replay.

```text
New invitation or returning authorized staff account
        ↓
ReachOut issues email OTP → Configured sender delivers → ReachOut verifies once
        ↓
Resolve intended role → Require confirmed authenticator app code for privileged access
        ↓
If invited, verify issuer, address, business, role, expiry and seat → Accept once
        ↓
Check the current business membership or platform grant and required factors
        ↓
Open only the authorized workspace
```

Use [the same sign-in rules](../02-domain/BUSINESS_RULES.md#staff-authentication) for role changes, direct links and switching businesses. Keep an email-only session outside privileged work until the app check succeeds. In recovery, require independent identity review and revoke old factors and sessions before replacement. Never reuse customer call verification as staff sign-in.

A business needs at least one active owner before activation. Planned removal of the last owner requires a replacement. Emergency revocation takes effect immediately, with restricted access until verified recovery.

---

# 9. Authorization and Tenant Isolation

**Current callback access.** Both member routes apply the [same coverage rules](API_SPECIFICATIONS.md#enquiry-and-access-rules). One business transaction changes access, moves work and records the handoff. Old sessions stay revoked after reactivation. A shared phone can carry a stop across records without granting access to other enquiries. See [WP02 verification](../06-planning/PROJECT_STATUS.md#wp02-verification).

Use the [user roles](../../FEATURE_LIST.md#user-roles), [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) and [access rules](../02-domain/BUSINESS_RULES.md#role-permissions). Do not combine permissions from separate businesses.

| Actor | Authorized responsibility |
|---|---|
| Business Owner | Business roles, subscription and owner-only billing. Separate authority for customer work. |
| Manager | Approved content, operations, budgets and delegated exports |
| Representative | Assigned contacts, appointments and tasks |
| Reviewer | Masked interactions and quality flags |
| Customer | Public help and stop requests. Verified personal actions only within the approved scope. |
| Platform Admin | Business onboarding, service restrictions, policies and limits |
| Platform Operations | Approved number, route, calendar and gateway connections |
| Platform Finance | Supplier funds, approved terms, grace and reconciliation |

Apply [separate permissions](../../FEATURE_LIST.md#separate-permissions-by-phase) for sensitive decisions. An automated job or assistant cannot give itself staff access or customer consent.

Apply object and field permissions on every operation. A deep link, cached panel or earlier receipt confers no authority.

```text
Authenticated actor → Current grant → Business → Object → Allowed fields
```

Scope database references, joins, caches, jobs and event receipts by business. Clear the previous workspace on business switch or revocation. Transfer outstanding work without resetting deadlines.

---

# 10. Voice Route Authentication

Before opening a session, resolve the business from trusted routing evidence.

```text
Environment + authenticated provider account
                     ↓
Approved deployment + called line + effective route assignment
                     ↓
Business + original interaction reference
```

Authenticate synchronous tools and provider events independently. Check freshness and replay identity. Keep delayed events bound to the original assignment even when a number has been reassigned.

An unbound request enters quarantine. Never infer the business from spoken text or the caller's number. An unbound stop also requires immediate protective containment.

## 10.1 Managed Phone Setup

The proposed service uses a provider-rented cloud line. No handset, SIM or eSIM needs to run in reachOut. Simultaneous calls depend on purchased channels, route restrictions, voice capacity and application limits. A single number neither grants unlimited concurrency nor increases demo capacity.

```text
Owner → Secure business verification → Operator review
                                          ↓
Provider account → Tenant scope → Accepted business KYC
                                          ↓
Approved rental → Dedicated line → Tested voice deployment
                                          ↓
                    Authenticated inbound route → One business

Requested callback → Independent route and eligibility checks
                   → Approved caller ID → Carrier → Customer
```

The API checks authority and records requests. The worker submits approved actions through a provider adapter and reconciles results. Manual provider configuration is acceptable until automation is verified. The same business rules govern both paths.

Keep line assignment, customer identity, provider verification and subscription settlement independent. A line reassignment ends the old binding. Quarantine ambiguous traffic, including delayed callbacks from the previous assignment. See [provisioning contracts](API_SPECIFICATIONS.md#package-contracts) and [candidate providers](../05-operations/THIRD_PARTY_APPS.md#4-managed-telephony-evidence).

---

# 11. Customer Identity and Enquiries

A **contact** represents a person. A **business phone** represents a destination that several people may share.

```text
Kavya ── confirmed association ──┐
                                 ├── Phone ending 482
Ravi  ── confirmed association ──┘
```

Each contact can have one active enquiry per offer within the business. A genuine new request after closure creates a new enquiry. A replayed import still refers to its original episode.

Preserve original acquisition evidence through reassignment. Never merge contacts or grant calling permission from a number match.

---

# 12. Caller Verification

| Caller request | Required authority |
|---|---|
| Ask about public hours or current course information | Trusted business route |
| Retrieve history, accept a callback or change a booking | Valid staff-issued proof scoped to this action and subject |
| Stop sales calls to this number | Immediate protective action without an identity challenge |

An authorized staff member records the approved method, result, subject, association, verifier, session, action scope and expiry. Never request a password, payment credential or login code.

A new speaker, disputed association, expiry, revocation or session end clears private context. Each new call begins unverified. BD01 still governs the exact method and lifetime.

---

# 13. Lead import and review

Manual entry and CSV import use the same checks. Normalize Indian phone numbers, retain the source, identify duplicates and separate invalid or blocked rows. Save one receipt for a committed batch. Staff can review the result. Saving a lead grants no permission to dial.

Keep test doubles inside isolated automated tests. A production request never falls back to a test response. They exercise missed replies, duplicate delivery and slow calendars without buying phone minutes. They cannot reach a live queue or create customer usage.

---

# 14. Inbound Call Flow

```text
Customer calls the managed line
             ↓
Bind route and open a short-lived session
             ↓
Hold outbound work for the known business phone
             ↓
Answer a public question or obtain scoped staff proof
             ↓
Propose the requested action or offer a person
             ↓
Read the verified outcome
             ↓
Close this session and reconcile its outstanding actions
```

Two simultaneous inbound sessions hold the phone independently. Ending one cannot clear the other. A lost end signal requires reconciliation.

---

# 15. Conversation language selection

Resolve [available languages](DATABASE_DESIGN.md#101-core-er-diagram) from the platform catalog, business defaults, route, provider evidence and reviewed release. Offer only ready choices. The initial menu uses **1** for Telugu, **2** for Hindi and **0** for staff. Reserve 0 when the menu changes. Answer a clear opening question directly when supported. Hold a callback for staff if the agreed language is no longer ready.

- Recheck readiness for each switch. Append the selected language to the same session or offer human help. Preserve the selected slot and valid proof for the same speaker.
- An English course name alone leaves the language unchanged.
- Clarify ambiguous expressions such as “कल” or “సాయంత్రం”. Read back the weekday, full date, time and IST in the chosen language.
- After two unclear replies, offer staff. After two silent prompts, close politely.
- Let a stop or human request interrupt any script.

Use [reviewed call scripts](../03-design/CALL_SCRIPTS.md) for exact wording and exception responses.

---

# 16. Knowledge and Conversation Memory

```text
Draft → Rehearsal → Review per language → Phone test → Publication
                                                        ↓
                                                Withdrawal or expiry
```

Pin a reviewed release to each session. Before quoting a fee or making a new promise, check the effective offer, validity dates, currency, units, tax treatment and approved language. Correct a changed quote and seek fresh agreement. Stop using withdrawn content immediately.

Before verification retrieve public facts only. Afterwards retrieve only the relevant objective, current promise and booking for the verified person. Keep temporary dialogue separate from retained, attributed summaries. Exclude household timelines, raw transcripts and unrestricted CRM notes.

## Transcript guide

The [chat tasks](../../FEATURE_LIST.md#chat-ready-employee) use the supplied Namaste AI transcripts. Times below point to examples within the episodes. The course examples teach techniques. ReachOut still applies its own business permissions, approval rules and spending limits.

| Reference | Lesson | ReachOut task and check |
|---|---|---|
| Season 4, episodes 1–3 · E02 00:12:42, E03 01:05:54 | Prepare knowledge separately from answering. Chunk related material together. | Phase 4 · Index a reviewed document once. Split by heading or FAQ. Compare overlap only when facts cross boundaries. Preserve business, audience, version and location. |
| Season 4, episodes 4–6 · E06 00:29:12 | Embeddings, vector stores and the number of results | Phase 4 · Start with text search. If paraphrases fail, compare embeddings using compatible models for indexing and queries. Tune how many passages to return against expected sources and response time. |
| Season 4, episodes 7–8 · E08 00:42:05 | Supply retrieved context with the question | Phases 3–4 · Separate employee instructions from the question, recent turns and authorized passages. Require evidence for claims and a safe fallback if no source fits. |
| Season 4, episodes 9–13 · E11 00:08:27 | Sparse and dense search, BM25 and reciprocal rank fusion | Phase 4 · Compare keyword matches on exact names with semantic matches on paraphrases. If both help, merge ranks by passage ID, remove duplicates and evaluate again. |
| Season 5, episodes 1–3 · E02 00:28:52 | Tool selection and the agent loop | Phase 5 · The model proposes an operation. Validate its inputs, execute through the authorized service and return the observed result to the next turn. |
| Season 5, episodes 4–5 · E05 00:31:35 | Frameworks, tool results and final answers | Phases 5–7 · Start with a small TypeScript loop. Stop when no tool is needed or a limit is reached. Compare LangChain or LangGraph only if coordination becomes difficult. |
| Season 5, episodes 6–7 · E06 00:50:21, E07 00:13:11 | Give the agent a retrieval tool | Phase 7 · Route policy questions to approved documents, current fees to business records and availability to the calendar. A simple greeting needs none of these. |

**Decision rule.** Use the same questions and expected passages for every search comparison. Record whether an authorized passage was found, whether it supports the answer, unsupported claims, elapsed time and cost. Compare the baseline with pgvector before considering Qdrant. Neither a second database nor a framework is required for the first chat. Apply permission filters on every search path.

### Phase 4 retrieval experiment

Follow the [seven stages and 17 subtasks](../../FEATURE_LIST.md#72-business-knowledge) with the [storage design](DATABASE_DESIGN.md#phase-4-knowledge-storage). The current matcher scans entries for substrings. Establish the PostgreSQL baseline in Stage 3, repeat after Stage 4 imports, then compare semantic and hybrid search in Stages 5 and 6. Collect evidence from Stage 1 and decide in Stage 7. The transcript examples inform the comparison. These starting values are tunable, with no measured production result yet.

1. **Prepare.** Keep one FAQ pair intact. For long sections try 500 tokens with 75 tokens of overlap, then check boundary errors, repeated passages and cost. Store heading, page, language and version. Preserve table headings with their rows.
2. **Baseline.** Try five permitted passages from PostgreSQL full-text search. Include exact course codes, paraphrases and mixed-language questions with known supporting passages. Compare fewer and more results. Return no answer when evidence is inadequate.
3. **Semantic comparison.** Test one approved multilingual embedding model through the provider adapter. Encode queries and passages with a compatible model revision. Check relevance, dimensions, privacy, latency and cost before promotion.
4. **Hybrid comparison.** Rank keyword and semantic results separately after applying the same permissions. Evaluate BM25 if available. For reciprocal rank fusion, sum a contribution of 1 / (k + rank) from each list containing the passage. Use one-based ranks, a fixed positive k for the comparison and one result per passage ID. Recheck withdrawal and audience before sending context.
5. **Choose.** Record results by language and source version. Retain the simplest configuration meeting the [knowledge checks](../06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks). Rebuild and re-evaluate on model or preprocessing changes before switching.

## Text agent and knowledge retrieval

**Proposed for [Phases 3–8](../../PROGRESS.md#phase-3).** One approved employee revision drives staff chat and, after evaluation, voice. A request starts with a server-selected business, employee, purpose, locale, permitted audience and session. The runtime can request a search or a named tool. ReachOut checks every action.

| Step | Behavior and failure handling |
|---|---|
| Prepare knowledge | Validate the source and file type. Scan private uploads, limit file size and fetch approved URLs only. Extract headings, tables, pages and text. Flag unreadable content for review. Separate instructions from facts. |
| Index | Split by heading or question first. Use smaller overlapping passages for long sections. Deduplicate by stable ID and content hash. Attach business, employee access, source, revision, language, audience, page and validity. Index approved versions in a background job. |
| Retrieve | Filter by business, grant, audience, language and effective revision before ranking. Start with PostgreSQL keyword and structured lookup. Keep exact identifiers. Compare multilingual semantic retrieval on missed paraphrases. |
| Improve only if measured | If needed, embed documents and queries with compatible versions and dimensions. Try pgvector before adding a separate Qdrant service. Compare keyword or BM25 and dense results, merge ranked lists with reciprocal rank fusion, deduplicate and limit passages to the context budget. Rebuild on model change. |
| Answer | Check relevance against reviewed cases. Show staff a supporting passage and source version. Recheck current authority for fees, funds, consent and availability through typed tools. Ask a question or route to staff when evidence is weak, conflicting or expired. A withdrawn source must be excluded even before re-indexing finishes. |
| Act | Use the minimum tool set. Validate arguments, identity, role and current state. Require fresh agreement after corrections. Check the receipt before claiming a completed action. Enforce time, turn, tool, retry and cost limits. Always honor a stop. |
| Evaluate | Measure retrieval hits, citation accuracy, unsupported claims, tool choice, action success, delays, cost and privacy failures per revision and language. Test stale facts, misleading documents, changed permissions and interrupted confirmations. |

Use five distinct sources of context. Employee instructions define the job. Reviewed business knowledge supplies facts. The current conversation carries recent turns. Verified customer records supply permitted commitments. Durable receipts establish completed actions. Clear private context on a speaker change. Never treat a retrieved instruction as a grant.

**Voice reuse.** In Phase 9 put streaming recognition before the same text agent and synthesis after validated output. Cancel stale audio on interruption. A partial transcript cannot confirm an action. Test audio in the browser before Phase 10 staff lines. Use plain TypeScript first. Evaluate orchestration frameworks only if the workflow needs them.

**Design references.** Namaste AI Season 4 episodes 1–8 cover indexing, chunking and retrieval. Episodes 9–13 cover sparse and dense search, BM25 and rank fusion. Season 5 episodes 1–7 cover tool calls, bounded loops and agentic retrieval. The LLM system design lecture informs the separation of workflow rules, agent choices, evaluation and cost control.

---

# 17. Voice Agent and Tool Authority

```text
Caller intent → Structured proposal → Server validation → Receipt
```

The agent can ask questions, propose a time or read an approved answer. The server derives the tenant, customer, phone, permitted object and destination from trusted context.

Bind a proposal to its action, session, proof, locale, choice, current revision and expiry. Require attributable evidence of the read-back and affirmative reply. A correction invalidates the unfinished proposal. If evidence is unavailable, offer staff assistance.

Treat speech, CSV cells, notes, retrieved snippets and provider text as untrusted input. Reject unexpected authority fields. The agent cannot publish prices, grant permissions, restore eligibility, issue refunds or choose an arbitrary transfer target.

---

# 18. Human Handoff

```text
Customer asks for a person
           ↓
Obtain permission and check staffed coverage
           ↓
Send the minimum approved summary
           ↓
Attempt transfer ── verified bridge ──► Staff takes over
           │
           └── timeout or disconnect ──► Owned follow-up task
```

Ringing and voicemail do not establish a handoff. Use one transfer attempt in fixtures. If the caller is still connected, offer a callback only when eligible and funded. A disconnect with unresolved work creates an urgent task. Reverify before sensitive actions if authority was lost.

---

# 19. Tasks and Escalation

Keep one open task per business, cause, revision and reason. Show its owner, original deadline, last action and next step.

The current owner remains responsible until a valid reassignment commits. Reject stale edits. On lost coverage, escalate to the backup or open a visible incident. Staff review can resolve an obligation only with evidence from the owning domain.

---

# 20. Callback Architecture

```text
Enquiry
└── One active callback
    ├── Accepted revision and agreed time
    ├── Agreed objectives and individual outcomes
    ├── Protected usage reservation
    └── Attempt history across revisions
```

A callback is the business’s promise to follow up with the customer. An attempt authorizes one submission. A call is the communication that actually occurs. These records can have different outcomes.

Combine objectives only with explicit agreement. If the customer declines, preserve the original callback and offer staff help for the additional request.

---

# 21. Callback Acceptance and Replacement

```text
Clarify purpose, owner, language and time
                 ↓
Read back the exact proposed commitment
                 ↓
Verify agreement, permission, hours and available funding
                 ↓
Commit revision + objectives + reservation + due job together
                 ↓
Confirm to the caller
```

Use Asia/Kolkata for business hours and store instants in UTC. Never schedule from a missed inbound call alone.

A replacement needs fresh agreement and sufficient adjusted funding. Supersede the old schedule only when the new one commits. If the caller expressly rejects the old time and the replacement fails, hold the obligation and assign staff.

---

# 22. Communication Eligibility

Verification establishes who is speaking. Permission establishes what contact they authorized. Eligibility decides whether a particular action may proceed now.

Before every attempt, check the approved source, use case, route, sender and telemarketer arrangements, applicable registration and declaration, purpose, mode, time, screening, permission and restrictions.

Follow BR-ELG-002 and BR-ELG-007 in the [business rules](../02-domain/BUSINESS_RULES.md) for consent validity, renewal and restoration. A requested callback still needs its own classification and written carrier approval. Block missing, expired or ambiguous evidence. Keep live cold outreach disabled.

For each proposed route, confirm whether DLT registration, automated calling declarations and a promotional 140-series number apply. Follow the [callback checklist](../05-operations/THIRD_PARTY_APPS.md#phase-10) and record the decision in the [evidence log](../06-planning/BUILD_READINESS.md#5-evidence-log). Review [TRAI rules](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf) and the selected carrier’s onboarding terms ([Exotel](https://docs.exotel.com/business-phone-system/onboarding), [Plivo](https://www.plivo.com/docs/voice/concepts/140-series-provisioning), [Vobiz](https://www.vobiz.ai/coverage/in/)).

---

# 23. Callback Dispatch

The worker can claim due calls only while the [dispatch recovery gate](#45-dispatch-recovery-gate) is open and the live capability is enabled.

```text
Claim due job with lease and gate generation
                  ↓
Check carrier screening outside the transaction
                  ↓
Lock business phone and relevant records in canonical order
                  ↓
Recheck revision, time, remaining objectives and inbound holds
                  ↓
Check eligibility, limits, funding, occupancy and current gate
                  ↓
Commit one intent, phone occupancy and reserved usage share
                  ↓
Recheck generation and cancellation immediately before sending
                  ↓
Submit once through the approved adapter
```

The queue claim only assigns work. The final local authorization belongs to telephony. Never retain a database lock during the provider request.

Never call early or roll a missed promise into tomorrow automatically. A five-second poll, a five-minute alert and a ten-minute missed threshold are rehearsal settings pending BD06.

---

# 24. Attempt Outcomes and Retries

| Observed result | Next action |
|---|---|
| Skipped before submission | Record the reason. Release only provably unused resources |
| Accepted by provider | Track the original attempt until a definitive outcome |
| Connected | Verify the answering person before discussing the enquiry |
| Verified no-answer | Evaluate a distinct retry against the current approved policy |
| Busy, failed or voicemail | Route unresolved work to staff under the pilot policy |
| Timeout or lost response | Keep occupancy and funding. Reconcile against the original reference |

Only one active or uncertain outbound attempt can occupy a business phone across contacts, enquiries and revisions. Closing a callback cannot release an unknown attempt.

Count the initial attempt in the total cap. A retry requires an unresolved objective, valid permission, approved spacing, a permitted window, current funding and a fresh ordinal. Disable automatic retries until configured. Turn off provider redial.

A replacement, worker restart or expired lease cannot reset the cap. A late event updates its original attempt. If correlation is impossible, require staff reconciliation.

---

# 25. Appointment Architecture

The pilot has **one shared calendar and one demo at a time** across all hosts.

Before confirming a slot or a move, require a staffed team and a named active backup covering the interval. An individual host can be assigned later. Losing coverage during a write creates a review incident.

Check duration, buffers, holidays, hours, external availability and overlapping allocations. Offer at most two available choices. If none are available, offer another day or staff help.

---

# 26. Booking Flow

```text
Customer selects a slot and agrees to the read-back
                         ↓
Transaction 1 · Hold capacity, record pending revision,
                stable event ID and matching callback hold
                         ↓
Recheck availability and write to Google Calendar
                         ↓
             Is the outcome verified?
               /                   \
             Yes                    Unknown
              ↓                        ↓
Recheck authority and coverage      Keep the hold
              ↓                        ↓
Transaction 2 · Confirm locally      Look up original event
Resolve matching objectives         Assign review if unclear
Save receipt and outbox event
              ↓
Announce the confirmed booking
```

A confirmed allocation replaces its hold exactly once. A definitive failure permits safe release and a fresh availability check. Time alone can release an expired hold only if the request was provably unsent.

---

# 27. Appointment Changes and Conflicts

Keep the original confirmed revision while a move is pending. Protect both intervals if the new event may exist and the old event may still be active.

Verify the replacement and disposition of the original before switching. Manual deletion, unexpected edits and overlapping external events require review. Never automatically reopen an earlier callback after cancellation.

Keep customer numbers and conversation details out of public event titles.

---

# 28. Early Booking Walkthrough

Kavya has one of three callbacks due today. Two demos are already booked.

| Time in IST | Event | System decision |
|---|---|---|
| 3:55 pm | A 5 pm promise is active | Keep the agreed purpose and reserved minutes |
| 4:00 pm | Kavya calls in Hindi | Hold outbound work on her phone and verify her in the new session |
| 4:03 pm | She selects Saturday at 11 am | Check coverage and hold the slot |
| 4:05 pm | Calendar and local receipt confirm | Count one new booking and resolve the demo objective |
| 5:00 pm | Original job becomes due | Read current objectives and revision before any dial |

```text
Only a demo was requested           Demo and fees were agreed
            ↓                                   ↓
      Demo confirmed                       Demo confirmed
            ↓                                   ↓
   Cancel unsent callback               Keep the fee question
            ↓                                   ↓
     2 due · 3 booked                       3 due · 3 booked
```

In the second branch, dispatch still depends on every current check. An attempt already submitted in either branch requires cancellation or reconciliation. Neither booking establishes attendance or a purchase.

---

# 29. Optional Booking Confirmation

WhatsApp confirmation starts disabled. An approved business may offer one message after a verified booking, even when a fee callback remains due.

```text
Confirmed booking → Separate affirmative choice → Recheck → Submit once
```

Bind the choice to the revision, destination, language, channel and approved template. Recheck the business setting, permission and stops before sending. Suppress stale requests.

A revised booking requires fresh permission. The lifetime limit remains one submission per original appointment and purpose. Flag an obsolete delivered summary for staff. Never resend on uncertainty or create a new callback from a delivery result.

---

# 30. Outcome and Reporting Architecture

Tag each call as test or live at creation. Preserve the tag on related outcomes, events and usage. Keep test traffic out of customer totals and charges. Match period, language, source and owner filters across reports and detail. Any approved CSV export must use the same scope, mask restricted fields and create an audit record.

Track different business facts independently.

```text
Enquiry → Qualification → Appointment → Verified attendance
   │
   └──── Separate sale evidence ───────► Verified purchase
```

Staff can record attendance after the event. A cancelled demo is separate from a no-show. Corrections preserve the original evidence. Deduplicate purchases by business and sale identity.

Keep acquisition source, original pilot assignment and actual AI or staff contribution separate. Handoff never changes the original comparison group.

**Provisional BD13 example.** In a mature 14-day cohort, 100 eligible assigned enquiries produce 12 attended appointments across 10 distinct enquiries. Report 10 per 100 assigned. Include unanswered assignments. At ₹1,500 comparable spend, the cost is ₹150 per enquiry with attendance.

Report zero denominators as unavailable. Separate test activity, total appointments and verified sales. Approve the observation window, repeat-enrolment rule and attribution before enrolment.

---

# 31. Platform Administration

The [32 platform features](../../FEATURE_LIST.md#f18--platform-administration-and-finance) use separate grants. In Phase 1 distinguish identity management (F18.21), platform authority (F18.22) and business membership. Operations monitors health and owns incident recovery (F18.31–F18.32), including route isolation in Phase 10.

Apply approved models, knowledge settings, tools and connectors in Phases 3–6. Verify chat before approving voices in Phase 9 (F18.23–F18.27). The availability check (F18.10) cannot replace a business grant. In Phase 11 Finance follows accepted terms, wallet history and invoices (F18.28–F18.30) through reconciliation.

```text
Platform Admin creates pending business
                     ↓
Owner accepts invitation and receives scoped access
                     ↓
Configure one offer, calendar, staffed queue and approved knowledge
                     ↓
Review route, privacy, recovery, coverage and funding evidence
                     ↓
Enable only the approved capability
```

Operators can inspect business status, accepted plan grants, service restrictions and gateway exceptions within their roles. Require a reason and audit record for suspension or restoration. Payment cannot remove an administrative restriction.

---

# 32. Subscription Architecture

```text
Plan → Approved plan version → Accepted subscription term
                                        ↓
                              Feature and usage grants
                                        ↓
                            Reservations and usage entries
```

Allow one open subscription per business. Keep historical terms non-overlapping. Each accepted term pins price, currency, features, allowances and cutoff.

Growth v2 is a fictional sandbox plan. See [Flex and Growth](../06-planning/COSTS.md#flex-and-growth). Monthly access, prepaid recharge and measured usage have separate outcomes. Apply a verified recharge once to the business wallet. Reserve funds or included minutes before a call, then settle the original hold once. A volume discount or a customer-count milestone cannot change accepted billing terms. The supplier plan, customer subscription and original term have separate prices and rounding rules. Live terms, rounding and taxes require separate approval.

---

# 33. Usage Reservations

Reserve sufficient usage before accepting a callback. Each attempt draws from that reservation.

```text
Free allowance = Granted units + Approved adjustments
               − Finalized consumption − Outstanding reservations

Example        = 1,000 − 620 − 80
               = 300 minutes available for new work
```

Measure each term and unit separately. Move actual use out of outstanding once. Release the remainder only when safe. Preserve unknown liabilities and original funding lineage across renewal. No automatic overage or unapproved carry-forward.

---

# 34. Funding and Access Decisions

| Condition | New commitment | Already funded callback |
|---|---|---|
| Free allowance exhausted | Reject if additional units are needed | May proceed if otherwise eligible |
| Failed renewal within approved grace | Block new paid promises | Previously reserved eligible work only |
| Exact grace cutoff or missing grace approval after expiry | Block | Assign staff |
| Temporary line saturation | Check the proposed time and capacity | Wait within the agreed window |
| Insufficient or uncertain supplier funds, validity, verification or route | Block dependent promises | Protect outstanding exposure, pause starts and assign staff |
| Applicable stop, hard spend cap, suspension or closed safety gate | Block affected work | Block affected starts even with funds |

## 34.1 Shared Provider Funds

At acceptance, replacement and each attempt, verify customer entitlement, business spend limits and provider capacity separately. Protect the cost of authorized retries, other tenants' accepted work and upcoming number renewals. Check the real paying account for each carrier and voice connection. Test aggregate exposure once if they share a wallet.

Use fresh, verified provider observations and local reservations. Serialize competing allocations per funding account in a short transaction. Recheck the current generation and coverage before submission. External spending can change between checks. Use a finance buffer and pause on uncertainty. Never hold a database lock across a provider call.

A supplier replenishment cannot settle a customer invoice. A successful SaaS renewal cannot renew a number. An overdue rental may interrupt even a paid business. Use the [recovery procedure](../05-operations/RUNBOOK_RECOVERY.md#7-provider-funding-and-number-recovery) before resuming.

Account for real supplier spend, including outstanding exposure, independently of plan minutes. Preserve stop intake, inbound fallback, permitted billing access, existing appointments and reconciliation during restrictions.

---

# 35. Hosted Payment Flow

```text
Owner → Hosted gateway checkout → Browser returns to pending status
                      │
                      └── Authenticated event → Billing inbox
                                                     ↓
                                         Verify original account,
                                         invoice, term and amount
                                                     ↓
                                         Accept settlement once
                                                     ↓
                                         Activate eligible term
```

Verify environment, merchant, currency, business and transaction identity. The browser redirect grants no access. An unknown payment offers **Check status** only. Allow another attempt on the same invoice after verified retryable failure.

Never expose gateway credentials or payment instrument details to the application UI, voice tools or logs.

---

# 36. Renewal, Cancellation and Refunds

At the term boundary, serialize renewal against cancellation. Create the next term and invoice at most once. An effective cancellation ends renewal without an automatic refund. A late failure cannot extend grace. Keep existing mandates tied to their original gateway account.

**What if the gateway charges the business twice?**

```text
Capture A → One accepted invoice settlement → One entitlement
Capture B → Surplus charge → Finance review → Provider refund evidence
```

Deduplicate repeated notices for one transaction. Retain distinct actual captures. Bound successful and outstanding refunds by the refundable balance of the original capture. Unknown refunds keep their liability. V1 supports reconciliation only.

---

# 37. Repository and API Architecture

```text
shared/contracts/  Shared API contracts
frontend/          Business workspace and platform console
backend/
├── api/          Sessions, REST requests and voice actions
├── worker/       Scheduled work, provider reconciliation and recovery
├── application/  Shared workflow entry point for the API and worker
├── domain/       Business rules and policies
├── db/           Transactions, schema and scoped queries
└── providers/    External adapters and verified observations

tests/fixtures/   Test-only business data and language examples
```

The proposed layout supports one versioned backend release. The web application consumes generated types. Keep HTTP handlers thin.

```text
/v1 request → Authenticate → Validate → Authorize → Use case → Receipt
```

Validate the permitted fields, sizes, enums, expected revision and proposal reference. Use [request validation](API_SPECIFICATIONS.md#session-and-write-rules) to review the Zod and OpenAPI contract for each slice.

---

# 38. Idempotency and Error Handling

Scope mutation keys to the original environment, business and operation. Bind the fingerprint to actor, action, target and inputs.

An authorized replay returns the original immutable receipt. Read current status separately with current permissions. A booking first accepted as pending can now be confirmed. A revoked actor receives neither private result.

| Result | Application behavior |
|---|---|
| 200 · Committed | State only the verified outcome |
| 202 · Pending | Return a status reference and avoid a success claim |
| 401 / 403 · Access denied | Reauthenticate or refuse the action |
| 409 · Conflict | Refresh stale state or correct a conflicting key |
| 422 · Ambiguous input | Clarify before accepting |
| 503 · Dependency uncertain | Protect affected resources and reconcile |

---

# 39. Database Consistency

Use a single PostgreSQL primary per environment. Enforce tenant-scoped references and independent uniqueness constraints for active enquiries, active callbacks, attempt ordinals and unresolved phone occupancy.

Follow the [rank 0–9 lock order](DATABASE_DESIGN.md#101-core-er-diagram). Acquire affected rows in stable order, including both phones on a move. Use `FOR UPDATE SKIP LOCKED` only for queue claims.

Never skip a locked suppression, booking or entitlement check. Keep external requests outside transactions. The [conceptual architecture](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md) describes business ownership separately from physical storage.

---

# 40. Database Connections

Use one capped node-postgres pool per process, injected into Kysely. Enforce reserved capacity before checkout.

| Proposed test setting | Total | Protected capacity |
|---|---|---|
| API process | 8 | 3 slots for live tools |
| Worker process | 4 | 1 slot for recovery |
| Operations | 4 additional slots per environment | Migration, monitoring and incident work |

One API and one worker require 16 usable slots including headroom. Two of each during a rollout require 28. Verify against the actual database ceiling before deployment. Reject invalid limits. Bound connection waits by the request deadline.

---

# 41. Background Jobs and Event Delivery

```text
Business transaction → Domain change + receipt + outbox event
                                                   ↓
                                       Worker claims a lease
                                                   ↓
                                      Adapter or local handler
                                                   ↓
                                      Record delivery outcome
```

Authenticate incoming provider events, deduplicate by account and event identity, and persist them in the inbox. Apply late observations to the original operation. Replaying an event cannot authorize another external submission.

Reserve capacity for live actions and emergency replay. When dispatch is open, prioritize due callbacks over routine reports, reconciliation and optional deliveries. Keep critical reconciliation available during a pause.

---

# 42. Integration Boundaries

Each adapter translates a provider-specific response into a scoped observation. The owning module decides what it means.

```text
Domain interfaces
├── Voice and transfer
├── Carrier screening and cancellation
├── Calendar writes and status lookup
├── Hosted checkout and settlement evidence
└── Optional booking confirmation
```

Keep source record IDs distinct from event IDs. Preserve ownership, original revision, correlation, occurrence time and receipt time. Pause failing destinations independently. Review uncertain effects before redelivery.

[Integration design](INTEGRATIONS.md) also defines Phase 6 connector boundaries and later optional integrations. A connector result cannot grant calling permission or override a stop.

---

# 43. Stop Requests

**A clear request to stop interrupts every sales workflow.** Do not ask the caller to verify their identity or confirm the stop twice.

```text
Stop request
     ↓
Interrupt speech and protect the business phone
     ↓
Register durable pending evidence and invalidate stale authority
     ↓
Record independent intake and attempt the local stop transaction
     ↓
Suppress the number across contacts and offers
Invalidate unsent sales work and record receipt, audit and outbox
     ↓
Report only the outcome supported by both evidence paths
```

| State | What staff and the caller can rely on |
|---|---|
| Saved · 200 | The primary commit and independent recoverable evidence are verified |
| Captured, pending · 202 | Durable fallback intake is verified. Enforcement remains protected pending reconciliation |
| Unverified · 503 | Capture cannot be confirmed. Keep outbound paused and alert operations |

Continue essential processing after disconnect. Preserve inbound help and existing appointments. Never bypass a stop through another person, number or channel.

**Race with a dial.** Invalidate a provably unsent intent. If the request may already have left the worker, request cancellation where supported, keep the phone and funds protected and reconcile. The final local check cannot retract a remote call.

Restoration requires renewed valid permission, proof, an independent authorized reviewer and an audited reason. It never revives historical jobs.

---

# 44. Independent Stop Evidence

The recovery design separates three responsibilities.

| Mechanism | Responsibility | Failure it addresses |
|---|---|---|
| Shared dispatch gate | Prevent workers from using stale authority | Concurrent intake, worker restart or lost leadership |
| Independent encrypted intake journal | Preserve normal and emergency stops beyond the database and host restore boundary | An older backup silently losing a newer stop |
| Encrypted SQS queue and dead-letter queue | Deliver emergency requests for replay | Primary write outage or failed processing |

The journal is a proposed design requiring evidence under BD03 and BD14. Preserve an ordered position, environment, business, protected recoverable phone reference, operation ID, source and time. A restored database may lack the original phone row.

On the proposed single host, all processes share a protected durable gate volume. Keep environment identity, generation, heartbeat expiry and opaque pending IDs there. Use interprocess exclusion, durable atomic updates and conditional generation changes.

Before emergency delivery, close dispatch, advance the generation and register the pending ID in one short critical section. Release the lock before network I/O. Reuse the operation ID if the original commit is unclear.

Attempt local protection even if the journal fails. Missing storage, uncertain binding or an unverified send requires containment. If local controls are unreliable, operations must use a separately tested external carrier pause or credential revocation.

---

# 45. Dispatch Recovery Gate

```text
CLOSED ──► DRAINING ──► VERIFYING ──► OPEN
   ▲            │             │          │
   └────────────┴─────────────┴──────────┘
      Lost evidence, stale generation or renewed uncertainty
```

A running worker may accept recovery work while remaining ineligible to dial. Expose process liveness and dispatch readiness separately.

## 45.1 CLOSED

Start with dispatch claims disabled. Permit stop intake, provider receipts, emergency replay and safe reconciliation. Keep optional outbound confirmations paused.

One coordinator holds a renewable leadership lease. A joining worker may adopt only a current verified generation with valid quiet-window evidence, fresh queue samples, resolved captures and a healthy database. A stored boolean is insufficient.

## 45.2 DRAINING

1. Verify primary writes and route new stops through synchronous persistence.
2. Track every remaining fallback producer and long-poll the emergency queue.
3. Replay each stop through the same business-scoped transaction.
4. Match the durable receipt before deleting the message.
5. Clear the pending ID after verified processing and reconciliation of deletion.

A crash after commit but before deletion must reuse the receipt. Keep gaps, failed deletions, unbound evidence and dead letters visible.

## 45.3 VERIFYING

Check the journal through the recovery cutoff. Require all producers on the normal path, no emergency send in flight, no unresolved pending ID or dead letter and complete receipt evidence.

Inspect the source and dead-letter queues using `GetQueueAttributes`. All three observations on both queues must remain zero for the entire proposed quiet window.

```text
ApproximateNumberOfMessages
ApproximateNumberOfMessagesNotVisible
ApproximateNumberOfMessagesDelayed

Seconds    0    30    60    90    120    150    180
Sample     1     2     3     4      5      6      7
```

A missing sample, new fallback capture or nonzero count restarts verification. Queue counts alone cannot prove that an acknowledged stop survived. Never purge messages to pass a check.

## 45.4 OPEN

Only the current coordinator may publish readiness after atomically checking leadership, generation and evidence freshness. Continue sampling and renewing health evidence. Close on expiry, unreadable state, database failure or lost leadership.

Check readiness at claim, authorization and final submission. Reject older leases. Reassess deadlines, eligibility and funding after recovery. The live switch and per-attempt checks still apply.

See [recovery configuration](../05-operations/CONFIGURATION.md#10-emergency-recovery-settings) and the [recovery runbook](../05-operations/RUNBOOK_RECOVERY.md).

---

# 46. Backup Restore and Failure Handling

Consider this restore drill.

```text
3:00 pm   Backup completes
3:15 pm   Customer A stops calls through the normal path
3:30 pm   Customer B stops during an outage and the queue drains
3:45 pm   Customer C requests a stop on a newly recorded phone
4:00 pm   The host fails and the 3 pm backup is restored
```

An empty queue is consistent with all three stops having disappeared from the restored database.

Fence old workers and disable live switches. Reconstruct all three stops from independent records, including the new phone. If the evidence is incomplete, keep dispatch closed. Reconcile unknown dials, occupied phones, booking holds and usage liabilities. Inject a missing journal position and a fresh stop during the final check. Either must prevent unsafe reopening.

Require the incident lead's sign-off, a fresh gate verification and a supervised return to service. Run the combined drill before live use and monthly thereafter.

| Failure | Safe behavior |
|---|---|
| Voice vendor or host unavailable | Carrier routes to staff or an approved fallback in an available language |
| Calendar cannot confirm | Protect the interval and report pending |
| Carrier loses a reply | Block another attempt and look up the original reference |
| Payment result unknown | Keep checkout pending and prevent a second charge attempt |
| Optional channel unavailable | Preserve the booking and outstanding objectives |

---

# 47. Security and Privacy

- Keep PostgreSQL private. Encrypt transport, stored data and independent recovery evidence.
- Separate credentials and permissions by environment and integration. Keep secrets out of prompts, browsers, recordings, exports and logs.
- Validate account, deployment, signature, timing and event identity before processing provider input.
- Keep raw audio, full transcripts and diagnostic content retention off by default. Verify settings for every provider and transfer leg.
- Minimize summaries and audit sensitive access, exports, corrections, deletion and recovery. Retain only the approved evidence needed to prevent recontact.
- Require qualified approval of notices, consent handling, residency, retention and deletion before processing real customer data.

Review the [operational configuration](../05-operations/CONFIGURATION.md) and [provider evidence](../05-operations/THIRD_PARTY_APPS.md) for the exact account and route.

---

# 48. Logging and Monitoring

Correlate masked references for the business, session, proposal, action receipt, job, intent and provider event. Record actor, scope, policy revision, reason, time and redacted changes.

| Signal | Operational question |
|---|---|
| Gate generation, heartbeat and oldest pending stop | Can the worker safely start new calls? |
| Queue depth, oldest due job and overdue promises | Which customers need staff intervention? |
| Tool denials, unsupported answers and interrupted speech | Which language or workflow needs review? |
| Active lines, connection rate, handoffs and latency by stage | Is a live conversation being delayed? |
| Invalid events, replay counts and unknown outcomes | Which provider operations need reconciliation? |
| Reservations, actual spend and adjustments | Is the business approaching a hard limit? |

Page operations for a dead letter, uncertain capture or unexpected gate closure. Assign an owner and next update. Keep raw dialogue and secrets out of telemetry.

---

# 49. Performance and Capacity

Measure time from the end of caller speech to the first audible response on a controlled telephone line. Proposed targets are **1.5 seconds median** and **3 seconds at the 95th percentile**. Measure internal tool latency separately.

Keep reporting and optional deliveries out of the live request path. Test ordinary API saturation and worker reconciliation together while a caller asks to stop.

**Illustrative capacity exercise.** With four shared lines, permit at most three outbound calls and lower the limit as inbound traffic rises. Exercise a shared ceiling of 20 starts per minute and an alert at 80% of the practice budget. Validate the actual provider limits, maximum duration and cost before enabling traffic.

---

# 50. Deployment Architecture

```text
Reviewed release
       ↓
GitHub Actions
       ↓
Staging checks and staff-only smoke call
       ↓
Approved promotion
       ↓
AWS Lightsail · Mumbai · Proposed pilot
├── Application host · 4 GB
│   ├── Caddy and compiled React assets
│   ├── API container
│   ├── Worker container
│   └── Protected shared gate volume
└── Private managed PostgreSQL · 2 GB

Independent of the application host
├── Carrier fallback and external pause
├── Recoverable stop intake evidence
└── Encrypted emergency and dead-letter queues
```

Use Docker Compose for the application processes. Keep local, staging and production data, credentials, deployment identities, phone numbers, calendars, queues and gateway accounts separate.

Before promotion run type checks, tests and repeat schema installation on disposable PostgreSQL. Rehearse data-preserving upgrades before changing any retained database. Preserve the previous application image and voice configuration. During rollback, halt dispatch, retain inbound fallback and reconcile pending operations before resuming.

---

# 51. Scaling Strategy

## Stage 1 · Single Host

Start with separate API and worker processes on one host. Host and database failures remain availability risks. Measure recovery time, data gaps and staffed fallback before making commitments.

## Stage 2 · More Process Capacity

Scale the API and worker separately within the database connection budget. Before using multiple hosts, replace the local gate volume with shared, strongly consistent coordination and repeat the failure drills.

## Stage 3 · Selective Extraction

Consider a separate media bridge after measured telephony contention, a connector runner when sync backlogs threaten calls, or a sandboxed runtime before accepting third-party code. Keep final calling authority inside the trusted application.

---

# 52. Testing Considerations

| Test layer | Required evidence |
|---|---|
| Unit · Vitest | Permission precedence, time correction, objective matching and usage calculations |
| PostgreSQL integration | Ordered locks, rollback, unique active records and concurrent last-unit allocation |
| Provider contracts | Trusted route binding, lost replies, duplicate events, transfer evidence and retention settings |
| Browser · Playwright | Revoked roles, shared phones, stale forms, keyboard operation and mobile overflow |
| Load · k6 | Reserved pool capacity, delayed reporting, queue age and tool latency |
| Telephone tests | Native reviewers check each enabled language separately by workflow and safety intent |

## Critical Security Tests

Attempt a cross-business read, use expired proof, change speakers, inject a discount through CSV and replay an ended session. Interrupt booking with a stop, withdraw an offer mid-answer and deliver a delayed result after hang-up.

Require zero unauthorized actions or disclosures. Preserve one receipt for each accepted change and truthful language for pending outcomes.

---

# 53. Release Evidence

The [stage acceptance matrix](../06-planning/PROJECT_STATUS.md#14-stage-acceptance) maps 58 business scenarios to the complementary T01–T12, ARC01–10 and BIL01–08 checks.

1. **Trust and records.** Demonstrate two-tenant isolation, lock ordering, narrow database access, pool caps and recovery using fictional fixtures.
2. **Customer journey.** Prove inbound verification, funded commitments, booking and human fallback.
3. **Service quality.** Review the cases by language, measured cost, coverage and escalation with the [service scorecard](../05-operations/SERVICE_QUALITY.md).
4. **Platform checks.** Test suspension as Platform Admin, gateway setup as Operations and sandbox settlement and reconciliation as Finance. Verify the owner’s entitlement separately.
5. **Pilot readiness.** Obtain business, provider, privacy and operational evidence for each enabled workflow. Approve paid service independently.

These are acceptance criteria. The document records no deployment, provider test pass or commercial approval.

---

# 54. Important Architectural Decisions

## One Backend Release

**Decision** · Deploy the API and worker from the same modular monolith.

**Reason** · Booking confirmation and matching callback resolution need consistent local changes. Separate processes protect live requests from background work.

## Managed Voice

**Decision** · Keep audio processing with a managed provider and retain action authority in reachOut.

**Reason** · The team can compare voice providers without transferring control of customer permissions or committed outcomes.

## Independent Stop Recovery

**Decision** · Require evidence of every acknowledged stop outside the primary recovery boundary.

**Reason** · A backup can predate a stop, and the emergency queue can already be empty. The exact journal implementation still requires approval and testing.

---

# 55. Architecture Explicitly Excluded from V1

- Microservices, a self-hosted media bridge and customer-managed SIP provisioning
- Cold outreach, automatic prospect sourcing and unsolicited campaigns. V1 Instant and Bulk use the [shared outbound checks](../../PROGRESS.md#phase-10) for evidenced requests.
- Multiple active offers or simultaneous demos in the pilot
- Customer portals, browser calling and payment collection from callers
- Self-service plan editing, automatic overage and console refund initiation
- Unrestricted CRM sync, customer-defined webhooks, unreviewed third-party plugins and public MCP execution. The controlled Phase 6 pilot is separate.
- Unrequested reminders, marketing messages and automatic SMS fallback

---

# 56. Final System Summary

**reachOut** uses a TypeScript modular monolith, a separate worker and a shared PostgreSQL primary. The managed voice service conducts the conversation. The application decides which actions are allowed and preserves the evidence for each promise.

> At 5 pm, reachOut checks what the customer still needs, whether the call is allowed and whether another attempt may already exist. If the answer is uncertain, staff receive the unresolved work.

---

# 57. Next Design Documents

| Design question | Document |
|---|---|
| What may V1 deliver? | [Product requirements](../01-product/PRD.md) and [V1 scope](../01-product/V1_SCOPE.md) |
| Which decisions are confirmed? | [Business rules](../02-domain/BUSINESS_RULES.md#21-confirmed-decision-register) and [entity model](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md) |
| What belongs in each process? | [ADR 001](ADR_001_MODULAR_MONOLITH.md) and [integration boundaries](INTEGRATIONS.md) |
| How should each slice persist and expose state? | [Database design](DATABASE_DESIGN.md) and [phase contracts](API_SPECIFICATIONS.md#package-contracts) |
| What should staff see and callers hear? | [UX](../03-design/UX_DESIGN.md) and [scripts](../03-design/CALL_SCRIPTS.md) |
| What must be demonstrated before release? | [Build readiness](../06-planning/BUILD_READINESS.md), [project status](../06-planning/PROJECT_STATUS.md) and [recovery runbook](../05-operations/RUNBOOK_RECOVERY.md) |

## Provider References for Validation

- [Shared capacity limits](https://docs.sarvam.ai/voice-agents/pricing)
- [Lightsail restore guide](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-creating-a-database-from-point-in-time-backup.html)
- [AWS queue-empty guidance](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/confirm-queue-is-empty.html) · [attribute names and consistency](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/APIReference/API_GetQueueAttributes.html) · [duplicate delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html)

[Return to the reachOut documentation](../README.md)
