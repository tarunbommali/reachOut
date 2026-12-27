# reachOut · CRM, connectors, plugins and MCP

**Platform controls.** F18.19 and F18.20 select and change verified provider accounts. The [capability settings](../../FEATURE_LIST.md#f18--platform-administration-and-finance) narrow the permitted models, indexing, tools, connectors and voices (F18.23–F18.27). Operations checks masked service evidence and handles incidents (F18.31–F18.32). A connection test grants no access to business content.

**Contract boundaries.** [Tool decisions](API_SPECIFICATIONS.md#package-contracts), [connector authorization](API_SPECIFICATIONS.md#package-contracts) and [telephony events](API_SPECIFICATIONS.md#package-contracts) have separate grants. Resolve provider accounts server-side. A connected account or discovered MCP capability alone cannot authorize execution. Apply the [webhook rules](API_SPECIFICATIONS.md#contract-review) for the configured account. An unsigned provider notification can trigger a verified lookup only. Use approved views for database reads. The [current adapter](../../packages/providers/src/index.ts) has a fixture calendar and disabled dispatch. Verify one authorized calendar and revocation before CRM and MCP connections.

**Architecture decision · 23 December 2026.** Keep V1 independently usable with manual leads, CSV and the required provider adapters. Design stable integration boundaries now. Only implement additional connections against a named customer workflow and a tested provider account. This is a design contract. No connector or MCP server is running.

**Phase 2 boundary.** The [employee editor](../../PROGRESS.md#phase-2) saves preferences for API requests, webhooks, CRM updates, transfers, bookings, WhatsApp and SMS. The current choices are Google Calendar, Gmail, Zoho CRM, HubSpot and a custom HTTPS webhook. No connector is activated by these settings. A training URL is a reference only.

## Phase 6 connection checklist

Start with a dedicated Google Calendar for one test business. Add the pilot CRM and approved read-only MCP checks after the first verified calendar booking. Keep other options disabled until a real workflow, provider account and named support owner justify them. [Business permissions](../../FEATURE_LIST.md#ai-employee-permissions) apply to every connection.

**Phase 4 sources.** Stored URLs are references today. [Stage 4](../../FEATURE_LIST.md#72-business-knowledge) introduces one approved page before a wider crawl. A manager may import a permitted page without a live business-action connector. Restrict page fetches to approved public destinations, recheck each redirect and block private network access. Honor site terms, exclusions and page limits. Snapshot the readable content privately. For later Drive or SharePoint connections, keep the original document permissions and withdraw access immediately on disconnect. See the [17 Phase 4 subtasks](../../FEATURE_LIST.md#72-business-knowledge).

| Possible source or destination | Access boundary |
|---|---|
| PostgreSQL or MySQL | Offer named read-only views with approved rows and fields. The employee cannot issue arbitrary queries. |
| Google Drive, OneDrive or SharePoint | Select approved files or folders. Respect source permissions during indexing and each search. Remove withdrawn passages immediately. |
| Zoho, HubSpot or Salesforce | Map lead fields by purpose. Separate reading an assigned enquiry from writing a change. |
| Google Calendar or Outlook | Separate viewing available times from booking. Hide other attendees. |
| Google Sheets or Excel | Limit files, ranges and columns. Validate data before import or update. |
| Gmail, WhatsApp, SMS or Resend | Limit sender, purpose and recipient. Keep staff login email separate from customer messaging permissions. |
| n8n, Zapier, Make, REST APIs or webhooks | Approve destinations and fields. Check duplicate delivery, failure recovery and rate limits. |
| Reviewed external MCP servers | Review discovered tools and versions. Start read-only. Require fresh review when a tool or its scope changes. |

Connect one account, store its credential securely, test access, approve scopes, map fields and assign tools to a specific employee. Inspect masked execution history, failure reasons, usage limits and audit events. Disconnect and verify queued work cannot reuse a withdrawn grant.

## Provider selection

Use the [account and credential checklist](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) with the [providers by phase](../../FEATURE_LIST.md#providers-by-phase). Keep provider names and supported connections in **Platform Admin → Providers**. The application resolves the verified account for the environment, service and approved scope before starting work. One implemented provider can be replaced by another only after the same contract, privacy and account checks pass.

- F18.19 starts with staff email. Operations prepares the initial verified sender before the first OTP login. Platform Admin can then choose approved senders. Preserve the last working sign-in path during a change. Before considering [Amazon SES](../05-operations/THIRD_PARTY_APPS.md#phase-1), compare actual delivery time and signed events at peak load. Isolate environment credentials and preserve single-use codes, bounce handling and MFA. Never retry an uncertain send through the other service.
- F18.20 records a new choice for future work. Store the actual account and revision with the request. Continue reconciliation through the original account. Do not silently route an unresolved operation elsewhere.
- Add voice, carrier, calendar, messaging, screening, staff alerts and payment options as their phases arrive. A disabled service blocks only affected actions. ReachOut owns consent, scheduling, reports, credits and billing decisions.

## Staff email through Resend

No provider is required for [local password checks](../06-planning/MANUAL_TESTING.md#local-access-checks). The staff sender is planned. Keep account verification and access decisions in ReachOut when the delivery provider changes.

The production plan starts with [Resend](https://resend.com/docs/send-with-nodejs) to deliver one-time email codes, invitations and access notices. ReachOut generates and verifies the email code, validates authenticator app codes and enforces membership and role permissions. Resend never receives the authenticator secret or its codes. Delivery and event handling still need verification.

| Trigger | Email | Access rule |
|---|---|---|
| F01.1 email login | Six-digit code, five-minute expiry and a warning never to share it | Deliver only for an eligible attempt. Replacement cancels the previous code. A delayed delivery cannot extend expiry. |
| F01.5 app MFA and F01.6 recovery | No app code by email. Send a notice after an approved reset. | Require the [privileged role checks](../../FEATURE_LIST.md#f15--notifications-and-delivery). Email alone cannot reset or satisfy app MFA. |
| F18.2 first owner and F02.1, F02.2 staff invitation | Business, intended role, expiry and a single-use link to the approved app origin | Save the invitation first. Opening it or receiving a delivery event grants nothing. Require a matching email OTP, any required MFA and explicit acceptance. |
| F02.1, F02.2 replacement | Send the new invitation after withdrawing the old one | Recheck authority and seats. Invalidate the old link even if the previous email arrives later. |
| F02.1, F02.2 role change and F02.3 removal | Notify only the affected member of the saved change | Apply access changes immediately. Email delays or failures cannot preserve old permissions. |

- For login, record the protected [challenge](DATABASE_DESIGN.md#saved-employee-configurations) and limit requests before sending. Keep the plaintext code out of general event queues, logs, message metadata and tracking links. Never retry an expired or superseded code. A deliberate replacement uses a new message key.
- For invitations and notices, save the change and its email job together. Before sending, skip obsolete invitations and notices. Use one [idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) per message across retries. Keep the recorded result beyond the provider retry window. Resolve uncertain sends before issuing a replacement.
- Use a verified sending domain and a restricted server-side key. Send only the minimum information. Exclude customer records, internal reasons and all credentials except the requested one-time email code in its dedicated message. Disable click tracking on invitation links. Keep link secrets out of logs and analytics.
- Verify [Resend webhook signatures](https://resend.com/docs/webhooks/verify-webhooks-requests) before accepting events. Match the provider message and environment, ignore duplicate events and handle delayed events without overwriting newer evidence. Show queued, sent, delivered, delayed, bounced or failed status separately from membership. A delivery receipt does not prove the person accepted.
- If email is unavailable, show the pending or failed result to the authorized inviter. Never fall back to a local acceptance shortcut. Phase 12 may use the selected sender for permitted staff alerts. Keep customer marketing, booking confirmations and raw reporting events out of this email flow.

## 1. What to build and when

For each [route language](DATABASE_DESIGN.md#101-core-er-diagram), verify recognition, voice, model and approved content on the intended provider account and environment. Show unsupported combinations as unavailable. A missing optional message template affects only that send. Recheck expiry before switching or dispatch.

Use the [twelve phases](../../PROGRESS.md#phases). Connect an approved text model in Phase 3. Add document ingestion and retrieval in Phase 4, then narrow internal tools in Phase 5. Phase 6 connects a calendar and a pilot CRM using isolated accounts and tests a reviewed read-only MCP tool. Phases 7–8 exercise memory, fallback and approval. In Phase 9 reuse the same agent through browser audio. In Phase 10 verify staff calls, numbers and funding before customer routes. Phase 11 reconciles billing and Phase 12 measures outcomes. No phase opens arbitrary webhooks or public developer APIs.

| Stage | Capability | Condition to proceed |
|---|---|---|
| V1 | Managed voice and telephony, required screening, Resend email OTP, authenticator app MFA, staff notices, one Google Calendar, one hosted payment provider, optional booking confirmation. In-process adapters, durable event records, audit and recovery. | Follow [build readiness](../06-planning/BUILD_READINESS.md). No marketplace, arbitrary destinations, unrestricted CRM access or public tools. |
| Phase 6 · First CRM pilot | Use one CRM in a sandbox. Import assigned leads into review, then write masked outcomes to already linked records. Enable each direction separately. | A pilot owner identifies their system of record, grants a sandbox and provides a sample mapping and baseline for manual effort. |
| Additional connectors | Add Sheets, another CRM, selected customer webhooks or workflow tools such as Make, Zapier and n8n through the same delivery contract. | A second workflow justifies maintenance. Establish a named support owner, rate budget, replay tests and disconnect behavior. |
| Staff AI tools | Test ReachOut as a client of one approved read-only MCP tool in Phase 6. Exposing a ReachOut MCP server for staff clients remains a separate future decision. | A specific staff use case passes authorization, data minimization, isolation and revocation tests. |
| Broader platform | Consider curated third-party plugins, multi-offer routing, round-robin queues, other languages, BYOC/SIP, browser audio and expanded channels independently. | Demonstrated demand, independent safety tests, support capacity and a sustainable cost per outcome. No implied release date. |

### Phase 6 adapter checks

Register the provider, supported operations and approved schemas. Connect at business level. Test with a scoped identity, map fields, assign a subset of tools to an employee and review masked receipts. Disable changed tools until reviewed. Revoke access in an open conversation and confirm the next operation fails safely. No tool can issue raw SQL, select an arbitrary destination or inherit the manager’s permissions.

### Connector candidates

Choose by pilot use, sandbox access, supported region, field mapping, account limits, reliable revocation and support cost. Zoho CRM is a candidate for the first technical exercise. If the pilot uses another CRM, start there.

| Candidate | Smallest useful workflow | Specific proof required |
|---|---|---|
| [Zoho CRM](https://www.zoho.com/crm/developer/docs/api/v8/upsert-records.html) | Map a lead by external ID and post a demo result. | Verify unique fields, automation settings and per-row outcomes. An upsert can run a configured cadence. Prove that sync cannot trigger unsolicited calls or messages. |
| [LeadSquared](https://apidocs.leadsquared.com/create-lead-and-activity/) | Attach a booking result to a known prospect. | Prove the matching key cannot update a different family member or duplicate an activity. |
| [HubSpot](https://developers.hubspot.com/docs/api-reference/latest/crm/objects/contacts/guide) | Map a known contact and update an approved status property. | Confirm property IDs, linked records, app permissions and how to handle a merged or deleted contact. |
| [Google Sheets](https://developers.google.com/workspace/sheets/api/guides/values) | Read a selected tab into import preview or export masked results to a controlled sheet. | Retain a stable row identifier. Never rely on row order. Write literal text and reconcile unknown writes before appending. |
| [Google Calendar](https://developers.google.com/workspace/calendar/api/guides/sync) · V1 | Reconcile edited or deleted events with appointment holds. | Persist the last completed sync token. On token invalidation rebuild the calendar projection before trusting changes. Never wipe the sales history. |

## 2. V1 implementation boundaries

Keep the modular monolith and existing worker. No additional message broker, public API gateway or plugin runtime is required for this plan.

```mermaid
flowchart LR
  UI[Staff UI] --> Core[Authorized business services]
  Phone[Trusted voice session] --> Core
  Core --> Policy[Access, consent and usage checks]
  Policy --> Live[Required call and calendar operations]
  Policy --> DB[(PostgreSQL records and outbox)]
  Live --> DB
  DB --> Worker[Background worker]
  Worker --> Adapter[Approved destination adapter]
  Adapter --> Provider[External service]
  Provider --> Inbox[Verified inbox and deduplication]
  Inbox --> Core
  Future[Future staff MCP tools] -.-> Core
```

- Each adapter declares supported actions, input and result schema, timeout, rate budget, reconciliation lookup, safe error reason and health check. Separate credentials by environment and account. Keep test doubles inside isolated automated tests. A product action requires a configured provider and actual evidence.
- Keep immediate stop persistence, verification, required eligibility checks and calendar confirmation in the controlled action path. Never wait for CRM, analytics, optional messaging or third-party automation before answering a caller.
- Persist the business change and its outbox event together. A worker handles each destination independently. Track attempt, receipt and reconciliation status. A lost acknowledgement may mean the action already happened.
- Use server-resolved business, actor and target references. Recheck access, relevant permissions, disclosure rules, purpose and connection status at delivery. Never allow a CRM or plugin to dispatch directly to the phone provider.
- For manual/CSV input retain the source identifier and optional source record key. A CRM source ID never proves calling permission. Leave the new fields empty when the source has no record ID.

## 3. CRM ownership and conflicts

| Record | Authoritative writer | Import and write-back policy |
|---|---|---|
| External lead ID, original source, imported name | Selected CRM for mapped source fields | Stage changes. Preserve original evidence, manual corrections and local contact IDs. Review ambiguous matches. |
| Contact and phone link | Application after verification | Separate people may share one number. Never merge identities or expose history on a phone match alone. |
| Permission and suppression | Local policy service plus current route evidence | Accept restrictive signals immediately from trusted mapped sources. Uncertain identity or permission blocks outbound pending review. A positive CRM field cannot unblock a number. |
| Task owner and deadline | Local work queue | Map external owner to active membership. Unknown staff go to review. Reject stale changes to an open promise. |
| Appointment slot | Confirmed calendar event | The application owns the booking workflow. Export confirmed changes. A CRM edit cannot confirm a slot, change attendance or resurrect a callback. |
| Call result and attendance | Verified provider result and staff attendance respectively | Allowlist structured fields. No recording, full transcript, raw credentials or unverified personal details. |
| Purchase and revenue | Business’s verified sales record | Link a verified outcome with source and date. Never derive sales from a booking or software invoice. |
| Subscription and spend | Platform billing and usage ledgers | Keep Flex INR credits, Growth minutes and supplier balances separate. Match signed results to the original invoice or recharge order. No CRM, plugin or MCP write access. |

**Example.** A business links contact C17 to its CRM record L42. Kavya books before her callback. The confirmed demo satisfies the only agreed objective. The local transaction records confirmation, closes this promise and releases proven unused funding. If the CRM is unavailable, staff still see the confirmed slot. Once restored, publish one outcome to L42. An older “callback due” update cannot reopen the promise or create a dial.

## 4. Connection lifecycle and future data model

An owner chooses the provider and environment, reviews requested access and disclosed data, authorizes, selects a module and maps fields. Show ten fictional or approved sample rows with exclusions, matching confidence and affected counts. Require explicit confirmation before the first real sync. A test connection makes no customer changes.

Use Settings → Connections in a future release. Show connected account, access scope, last successful sync, pending count, oldest pending age, safe error, test, pause, reauthorize and disconnect. Separate direction controls. On disconnect stop new work, invalidate queued deliveries, revoke credentials where supported and retain only permitted audit and suppression evidence. Reconnecting a different account requires a fresh mapping.

These are logical records for the first external connector. Reuse existing inbox, outbox and audit tables. Avoid creating empty future tables in V1.

| Record | Keys and invariant |
|---|---|
| connector_definitions | Provider key, reviewed version, capabilities, scopes, supported entities and compatibility. Platform-owned catalogue. |
| connections | Business, definition version, environment, account reference, state, credential reference and authorizing member. One explicit account binding per installation. |
| field_mappings | Connection, object type, local key, external field, direction, conversion, writer and revision. Reject conflicting writers. |
| external_links | Unique business + connection + external object type + external ID → one typed local ID. Enforce a real tenant-scoped foreign key per supported object. Review competing local links. |
| sync_cursors | Business, connection, direction and stream → last completed cursor, page and timestamp. Advance only after durable processing. |
| deliveries | Unique business + connection + event ID + action. Track revision, attempts, next attempt, provider receipt, status and safe error. Multiple destinations have independent delivery state. |
| sync_conflicts | Business, connection, object link, source revision, reason, assignee, resolution and audit reference. Never expose unrelated tenant data. |

All tenant references must match the parent business. A global definition grants no access. Key credentials by environment and bound provider account. A disconnected installation cannot reuse another installation’s cursor or delivery history.

## 5. Event and webhook contract

**Current scope.** Phase 12 covers authorized internal delivery history. Customer lead webhooks, public API keys, arbitrary actions and customer-defined destinations are deferred. Before enabling them, require scoped, revocable credentials, signed events, replay checks and destination validation that rejects private network targets and unsafe redirects.

**V1 lead intake.** F11.10 uses an approved business source and a verified request to call now. A staff member can record the request in ReachOut. F11.11 takes reviewed enquiries or saved batches. Both use the [Phase 10 trigger checks](DATABASE_DESIGN.md#101-core-er-diagram). Neither requires a public developer API.

For the [later Developers step](../../FEATURE_LIST.md#required-workspace-flow), let authorized staff connect an approved source, check the last lead received and inspect masked result delivery status. Disconnecting stops future deliveries. Repeated events must not duplicate an enquiry, call or charge. Keep manual entry, CSV intake and inbound routing independent of this optional setup.

Check current official documentation before integrating a provider. Use isolated adapters for automated tests of telephony, speech, model, email and payment behavior. Verify live provider behavior separately in an approved environment.

The following example is an **internal** event. Future outbound payloads use destination-specific projections with the minimum approved fields. All sample IDs are fictional.

```json
{
  "event_id": "evt_17",
  "type": "appointment.confirmed",
  "schema_version": 1,
  "business_id": "biz_01",
  "aggregate": {"type": "appointment", "id": "appt_17", "revision": 3},
  "occurred_at": "2026-12-23T10:35:00Z",
  "origin": "calendar",
  "correlation_id": "interaction_62",
  "data": {"starts_at": "2026-12-26T05:30:00Z", "status": "confirmed"}
}
```

Use distinct events for call completion, callback changes, appointment changes, attendance and opt-out. Keep opt-out enforcement synchronous and local. Never rely on a webhook to block a dial. Deliver only subscribed event types. Avoid sending one business’s internal identifiers to another business.

| Condition | Handling |
|---|---|
| Duplicate, stale or reflected update | Deduplicate by source account and event ID. Compare object revision, origin and last exported state. Ignore echoes. Never infer ordering from arrival time alone. |
| Timeout after a write | Mark unknown. Look up the provider receipt or stable external key. Retry only after proving it is safe. If lookup is impossible assign review. |
| Throttle or temporary outage | Respect provider retry instructions. Back off with jitter and a per-business limit. Example ceiling of five safe attempts before review. Avoid blocking other tenants. |
| Credential revoked or access denied | Pause that connection. Alert the owner and reauthorize. No silent scope expansion. |
| Mapping error, missing record or partial batch | Keep successful item receipts, quarantine only failed items, inspect transformations and retry corrected items only. |
| Remote deletion or permission withdrawal | Stop the affected sync and apply deletion policy. Preserve minimum suppression evidence. Never silently recreate a deleted contact. |

Verify provider signatures on raw inbound requests using the provider contract and enforce replay controls. If authenticity is uncertain, verify by trusted lookup before any state change. For future customer webhooks require verified HTTPS destinations, connection-time public network checks, no redirects, signed timestamped deliveries, secret rotation and bounded responses. Follow [OWASP webhook guidance](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html).

## 6. Plugins and Model Context Protocol

A **connector** moves approved data between systems. A **plugin** packages a reviewed capability. **MCP** lets an AI client discover and use tools. All three call the same authorized services.

**Plugin policy.** Start with first-party adapters deployed with the application. A future manifest records publisher, version, capabilities, requested scopes, data classes, allowed hosts, supported events, timeouts, retention, test fixtures, rollback and support contact. Require review, owner consent for expanded permissions, per-business disable and an emergency global disable. Do not run arbitrary uploaded code or give extensions database access.

**Phase 6 connection rights.** Platform Admin approves the adapter and scope ceiling. An authorized business Owner consents to a specific account. A Manager assigns only permitted tools and fields to an employee version. Keep the credentials on the server. Disable new work immediately on disconnection and reconcile pending writes separately. A reviewed read-only MCP client test does not open a public MCP server.

**MCP server direction.** An authorized staff assistant may eventually ask our service for a masked work summary. Read-only tools come first. Derive the business from the authorized session. Apply current user permissions on every request.

| Proposed tool | Allowed input | Safe result |
|---|---|---|
| list_my_tasks | Due range and page cursor | Assigned masked tasks and IST deadlines |
| get_call_outcome | Accessible opaque call reference | Structured result, language, time and permitted next action |
| get_usage_summary | Month, owner only | Own business quota and usage without payment details |

**MCP client direction.** Our service may later call a reviewed external server. Pin the approved server, tool names and schemas. Treat returned text as untrusted data. Ignore embedded instructions. Disable changed tools pending review. No arbitrary servers, dynamic privileged actions or unbounded context in a live call.

For remote authorization use scoped credentials bound to the intended resource. Validate audience and current role, reject token passthrough and audit purpose, actor, tool, outcome and correlation ID. Never expose dial, send, charge, refund, unblock, export or permission-change tools in the first release. Any later write requires a separate review, preview, explicit approval, idempotency and fresh policy checks. Follow the [MCP architecture](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture), [authorization specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) and [security guidance](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices).

## 7. First connector exit test

**First calendar check.** Read two available slots, correct the selection and confirm once. Match the event reference and time in the destination calendar. Disconnect before a new action and verify it cannot run. If the lead update fails, recover that update against the existing booking. Keep the broader checks below for connector acceptance. See the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance).

Run against two isolated test businesses. Include duplicated phone formats, two people sharing one phone, a suppressed record, an owner mapping failure, a calendar timeout, stale updates, a revoked credential and a write accepted before timeout. Replaying the same batch must yield no extra actions. A CRM outage must leave direct calling protections and booking integrity intact. Before enabling writes, show the owner the exact fields, downstream automations, cost, last sync, failure queue, rollback and disconnect results.

## 8. Cross-domain event checks for V1

Use one versioned event identity per committed change and a receipt per destination. Assume at-least-once delivery. Reconcile missing revisions from the owning module. Ignore a repeated identity with the same content and quarantine conflicting content. Never use last arrival as authority. Suppression remains restrictive while ordering is unresolved. A delivery retry is not authority to retry a dial, debit, message or booking.

| Owner and fact | Consumer obligation |
|---|---|
| Identity revokes membership or route | Invalidate session and context, reject stale commands, reassign outstanding tasks. Check current owner on every request even if the event is late. |
| Leads restricts a phone | Local cancellation is part of the stop transaction. Notify projections and reconcile submitted attempts separately. No connector can reverse it. |
| Scheduling revises or resolves a promise | Reject obsolete jobs and retain the original objective and cohort. |
| Calendar confirms, changes or deletes an event | Reconcile provider version, suppress obsolete confirmations and preserve historical closures. |
| Billing settles, corrects usage or restricts access | Refresh projections. Check original funding, current term, applicable approved grace and independent suspension. No replay of blocked jobs. |
| Staff verifies attendance or customer sale | Report sourced outcomes separately. A correction updates the aggregate without rewriting the initial assignment. |

Scope every incoming delivery by authenticated account, environment, route and business before resolving source IDs. Distinguish a verified receipt from an untrusted reconciliation hint. If a destination fails, isolate its backlog and page the owner on age or dead letters. Future plugins and MCP receive no direct database, arbitrary HTTP or privileged tool access. Apply [agent limits](SYSTEM_DESIGN.md#17-voice-agent-and-tool-authority) and [business rules](../02-domain/BUSINESS_RULES.md) to every adapter.

### V1.3 correlation boundaries

Do not deduplicate an enquiry by phone, a retry by callback alone, a payment by invoice alone or a verified sale by contribution count. Resolve original source record and source event separately. Preserve enquiry, commitment, revision, objective, distinct attempt and reservation references on relevant internal facts. Receiving the same provider event twice cannot allocate another attempt. A later no-answer cannot schedule work on a superseded revision. Calendar changes resolve only matched objectives. Keep authorization, occurrence and receipt times distinguishable. See [E13–16, E27–40 and E56–68](../02-domain/BUSINESS_RULES.md#172-conceptual-entity-architecture).

### Replay and correction review

Keep a stable internal event identity across deliveries. Distinguish the external account and object identity from the source observation ID and revision. Scope consumer receipts to business, source, event and destination. A correction cites the earlier observation and preserves original acquisition. An objective disposition references the commitment, revision, objective and evidence. Publish callback closure only when authorized by the remaining dispositions.

Quarantine invalid signatures or ambiguous ownership. On delivery exhaustion assign a masked exception to the integration owner with original event, reason and last outcome. Before redrive verify current authorization and destination, reconcile any uncertain external effect and reuse the delivery identity. Never replay a superseded command, unknown dial, charge or notification as new work. Keep customer-facing connector execution disabled in V1.

## 9. Managed phone provider adapter

Keep vendor-specific credentials, IDs, status names and supported operations behind the telephony adapter. The domain authorizes every action. See [assisted provisioning](API_SPECIFICATIONS.md#package-contracts). The following is a Plivo evaluation sequence, subject to account and contract tests.

1. Resolve the approved parent and tenant subaccount. Obtain current India business verification requirements for the actual number class. Use a secure assisted flow and the provider's required fields. Never hardcode a permanent document list.
2. Submit in the tenant's scope, track the application and verify its current status independently. Map draft to incomplete, submitted to under review, accepted to verified, rejected to correction required, expired to reverification and suspended to restricted. Unknown states block service. Customer KYC and calling approval remain independent.
3. Search live voice inventory. Recheck price and availability after operator approval. Bind the purchase to the same subaccount and accepted compliance application. On lost response inspect inventory, original references and charges before any further action.
4. Configure the call application and bind the rented line. Configure the matching provider connection, number and inbound deployment on the voice side. Document any manual steps. Verify called-line identity, authenticated tools, late receipts, transfer and fallback before activation.
5. Observe credit, rental date, validity and usage. Confirm both the renewal and the resulting line status. A rental is renewed in place. Never place a replacement order on a timer.

Validate each operation against [Plivo customer KYC](https://docs.plivo.com/docs/numbers/rent-india-numbers), [number inventory](https://docs.plivo.com/docs/numbers/phone-numbers), [rented lines](https://docs.plivo.com/docs/numbers/account-phone-numbers) and [Sarvam connection setup](https://docs.sarvam.ai/voice-agents/deploy/telephony/plivo). Keep provisioning server-side. Manual provider-console steps use named operators and the same evidence trail. No browser receives provider secrets. No AI tool can rent, release or fund a line.
