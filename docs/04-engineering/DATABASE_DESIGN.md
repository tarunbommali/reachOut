# reachOut

## Database Design Document

**V1.0 · PostgreSQL · Kysely · Proposed schema**

[Core schema](#31-core-schema-by-workflow) · [Entity relationships](#4-relationships) · [Language schema](#46-language-schema) · [Admin settings](#48-admin-settings) · [Constraints](#6-constraints-and-indexes)

**Migration order.** Deliver each schema change with its [feature](../../PROGRESS.md#phases). Keep the following as design targets until migration and restart evidence exists. The [employee schema](#saved-employee-configurations) has local migration and restart evidence from embedded PostgreSQL. Standalone PostgreSQL and real provider results are still pending.

| Phase | Records to verify together |
|---|---|
| [1 · Business foundation](../../PROGRESS.md#phase-1) | Email OTP, authenticator enrollment, MFA recovery, invitation and import limits, email delivery evidence, provider selections, staff reasons, lead sources and purposes, platform language catalog, business choices and default, business setup, memberships, sessions, staff recovery, suspension and audit history. Preserve scoped permission, refusals, stops, independent restoration reviews, task transfers, attempt expiry, customer corrections, privacy decisions, enquiry closure and import receipts. Keep one active enquiry per person and offer without losing earlier closed enquiries. CSV preview creates no leads. Index the scoped pipeline and timeline. Derive the dashboard from saved work. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | [Employee identity](#saved-employee-configurations), business, creator, original hire, fixed mode, draft status, current configuration and numbered revisions. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | Test conversation, employee revision, model version, ordered turns, language, time, token counts, internal cost and retention deadline. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | [Business library](#phase-4-knowledge-storage), employee grants, private files, approved document versions, indexing jobs, searchable passages, optional vectors and citations. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | Tool schema, employee grant, proposed action, confirmation, idempotency key, staff coverage, receipt and unresolved result. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | Business connection, adapter version, secret reference, allowed operations, external record mapping, grant revocation and receipt. No credentials in drafts. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Verified context scope, purpose, expiring summary, captured answer and action references. Never use a phone match alone as identity. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | Test cases, expected answers, source evidence, masked tool results, comparison, approval scope and invalidation on revision change. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | Voice per language and release, recognition and playback timing, pronunciation review, interruption and staff test evidence. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Inbound | Employee assignment and captured answers, speech capabilities, route languages, session language history, number assignment history, supplier balance and rental evidence, approved route, caller verification, provider call identity, test flag set at creation, language, masked outcomes, missed-call review task, active calendar holds, verified booking revisions, attendance corrections, review decisions and event receipts. Prevent overlapping active reservations for the same calendar. Keep any approved message permission and delivery result separate from booking status. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | Instant source events (F06H), Bulk campaigns and entries (F08B), trigger decisions, route and business callback rules, customer request, agreed purposes and individual resolutions, consent evidence, due window, funding reservation, job revisions, pause history, eligibility decision, worker lease, exclusive phone attempt and retry count. An unknown result retains its reservation. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Usage | Usage entries linked to the original call and reservation, plan versions, seat and spending limits and one open subscription per business. Keep supplier costs separate. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Checkout | Invoice per business and period, checkout attempts, signed event receipts and captured payments. Accept one full settlement per invoice. Keep excess captures for review. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Renewals | Renewal periods, grace cutoff, cancellation history, provider refunds linked to captures and finance review records. Preserve the original term and payment references. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) | Original assignment, observation period, quality review, purchase evidence, authorized export audit, alert preferences, receipts and retry history per business, event and recipient. Group calls by employee, mode and pinned revision. Reuse saved call and attendance records for reports. |

Scope foreign keys and indexes by business for tenant data. Test forward migration, existing records, rollback, competing writes and receipt replay per feature. Add supporting records earlier if needed for safety. Do not require campaign tables for lead import.

**First chat evidence.** Link the isolated test turn to its employee revision, model, source versions and authorized tool attempts. Tie a booking request to the exact confirmed slot and store the destination receipt separately from the lead update. Check one event per confirmed request, including after retries. A new chat must not inherit another session’s private context. These are target records for the [chat tasks](../../PROGRESS.md#chat-readiness).

**Local schema.** [001](../../packages/db/migrations/001_simulation.sql) created workspace snapshots, receipts and an outbox. [002](../../packages/db/migrations/002_records.sql) separates phone numbers, contacts, links, enquiries, callbacks, suppressions, stop audit and mock attempts. The earlier workspace retains demo business and access data. See [current staff sign-in storage](#staff-sign-in-records) for the account and membership schema in migration 004. See the [migration runner](../../packages/db/src/migrate.ts), [store](../../packages/db/src/index.ts) and [F05 QA evidence](../06-planning/F05-QA.md). The broader tables below are design targets. Use the migrations to identify actual relations.

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [Project status](../06-planning/PROJECT_STATUS.md)

---

**V1 delivery boundary.** The [stage matrix](../01-product/V1_SCOPE.md#stage-matrix) governs every example. A uses fictional data. B allows approved pilot operations with test billing and separately funded supplier costs. C gates paid service, one active model per business, separate Flex verification, one gateway and provider refund reconciliation. Console refund initiation and live cold outreach stay outside V1.

# 1. Purpose

Record what a customer requested, which actions were actually completed and whether another call is allowed. See [API Design](API_DESIGN.md) for the operations that change these records.

# 2. Design Principles

- Scope every business record by `business_id`. The first pilot uses one tenant. Platform grants, the language catalog, plan definitions and gateway accounts are global.
- Store phone numbers on their own. A household can share a phone without sharing identity.
- Store timestamps as `timestamptz` and currency as integer paise.
- Keep call results separate from appointment attendance and confirmed purchases.

## 2.1 Conceptual boundary before storage

[Business rules §§17–19](../02-domain/BUSINESS_RULES.md#172-conceptual-entity-architecture) define ownership, cardinality and legal transitions. Sections 3–6 are provisional mappings, not migrations. The diagrams include conceptual children for clarity. Review BD01–BD18 before freezing affected constraints. No separate table per concept is required. Live cold dispatch is outside V1.

| Business constraint | Candidate representation and review test |
|---|---|
| Route, call and verified identity | Retain assignment revision on the trusted session. Ensure one active business per environment, account, workspace, line and deployed configuration. Keep original binding for late events. Check proof against session, phone link, staff membership, action and expiry. Do not require an identified contact for anonymous help. C01–02 |
| Enquiry, contact and measurement | Preserve source keys and enquiry objective across multiple calls. Track original enrollment and arm with immutable evidence and at most one qualifying assignment per agreed cohort unit. A verified sale references its source independently of appointments and subscriptions. H02, H07–09 |
| Promise and resolution | Pin each claim, proposal, receipt and resolution to business, objective, contact-phone link and accepted revision. A nonbooking resolution records reason and evidence without appointment ID. A later revision cannot be closed by an old receipt. H03 |
| Active outbound reservation | Enforce one authorized, submitted, connected or uncertain outbound attempt per business phone under the phone lock, in addition to distinct attempt uniqueness within the agreed revision. Persist across worker restarts and reschedules. Definitive terminal proof or proven pre-send invalidation releases it. C04–05 |
| Calendar and owner | Bind holds and confirmed reservations to the same business calendar resource, including move-in-progress and uncertain writes. Overlapping intervals from different hosts still compete. One open task per cause and revision, with actor and owner history. H04–06 |
| Suppression and incident | Maintain trusted operation evidence outside the restore boundary. Reconstruct post-backup phone references through protected mapping. A restored receipt alone cannot prove a current block. C03 |
| Usage and cash | Usage events measure term units. The cost ledger records monetary reservation, actual cost and adjustment. Link both to the same source but never add their quantities together. Reconcile additional external captures as exceptions with preserved references independent of the one accepted settlement. H12–13, H17 |

# 3. Tables

This is a provisional record inventory. Sections 3 and 4 are read together. Names denote candidate records, with policy and evidence choices still open. Use [concept ownership](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md) and [module ownership](ADR_001_MODULAR_MONOLITH.md) before freezing keys or migrations.

| Owner | Additional records in §4 and required history |
|---|---|
| Identity and platform administration | Users, businesses, memberships, invitations and scoped grants. Preserve effective periods, revocation and owner recovery. Verification attempts and proofs bind session, subject, required association, method, issuer and expiry. Never retain challenge secrets. |
| Leads and knowledge | Offer revisions, enquiries, acquisition, source-event references, assignment history and permission reviews. Bind screening evidence to destination, route, purpose, provider account and validity. Preserve provenance of structured facts, corrections and dispositions. |
| Telephony | Provider accounts, deployments, route assignments, inbound session holds and phone occupancy. Correlate observations to the original environment, assignment and intent. Quarantine unmatched events outside tenant history. |
| Scheduling | Callback revisions, objective membership and resolution facts, task assignments and escalation history. Reject links across commitments. A task retains its original deadline. |
| Calendar | Calendar resources, appointment revisions, interval holds, coverage, provider observations and attendance assessments. Each change has its own reference and evidence. |
| Billing | §§4.2–4.3 own price and plan editions, terms, usage allocations and events, gateway observations, invoices, actual captures, settlements and refunds. Preserve original currency, merchant, term and correction chain. Keep provider costs separate from entitlement consumption. |
| Outcomes and governance | Leads owns sale evidence. Preserve cohort assignments separately from contributions. Reporting reads authorized facts. Retain incident, recovery, privacy and policy references with restricted access. Independent stop evidence must survive database restore. |
| Optional and test | §4.4 keeps actual staff checks separate from customer records. Choices reference a confirmed appointment revision. Original appointment and purpose constrain actual submissions across revisions. |

Require same-business references for every tenant association, including proof-to-subject and revision-to-objective. Global plan versions and shared provider accounts need an explicit applicable term or trusted assignment before use. Reject stale or unbound screening evidence. Review validity windows, correction paths and retention before physical design.

| Tables | Important fields and guarantees |
|---|---|
| `phone_numbers`, `contacts`, `contact_phones` | One normalized phone row per business and number. Allow several contacts to share it. Store suppression independently of identity. |
| `offers`, `knowledge_versions` | Save facts, source, validity and approval evidence by version. Attach wording through release languages. Pin calls to a reviewed version. |
| `permissions`, `policy_decisions`, `suppressions` | Store scope, evidence reference, provider result, policy version, decision, reason, checked time, expiry and revocation. Retain an audit history. |
| `calls`, `sessions`, `call_events` | Keep direction, purpose, internal ID, provider IDs, language changes, duration, outcome and transfer result. Unique provider attempt and interaction IDs when present. |
| `dispatch_intents` | One authorization per business, callback, accepted revision and distinct attempt ordinal. A retry needs a fresh ordinal, never a replayed submission. Retain the request key, policy decision, reserved usage, state and provider reference for recovery. |
| `callbacks`, `jobs`, `review_tasks` | One active enquiry per business, contact and offer. One active sales callback per enquiry including retry waits and holds. Include version, owner, due time, retry class and lease expiry. Index pending jobs by due time and priority. |
| `appointments`, `slot_holds` | Unique calendar event ID. Prevent overlapping active holds and reservations on the shared business calendar, independent of representative. Save confirmation status, provider version, attendance and originating call. |
| `webhook_inbox`, `outbox`, `action_receipts` | Deduplicate deliveries, persist pending work in the same transaction as state changes and preserve immutable original receipts. Authorize every replay and separate current status. |
| `usage_ledger`, `audit_log` | Record tariff versions, reserved and actual paise, billable pulses, staff changes and export events. Keep original entries and post correcting adjustments. |

## 3.1 Core schema by workflow

These are logical PostgreSQL records. Use the [existing migrations](../../packages/db/migrations) to check the local build. The design follows the [normalization](https://github.com/sujeet-agrahari/awesome-database-design#normalization), [relationship modeling](https://github.com/sujeet-agrahari/awesome-database-design#entity-relationship-modeling), [keys](https://github.com/sujeet-agrahari/awesome-database-design#keys-and-relationships) and [multilingual design](https://github.com/sujeet-agrahari/awesome-database-design#multi-language-database-design) topics in Awesome Database Design. Store each fact once. Give a relationship its own row when it carries history or rules. Keep measured results tied to the version that produced them.

**Reading the schema.** PK means primary key, FK means foreign key and UQ means unique. Each business-owned record below has PK `(business_id, id)` unless a different key is shown. A reference to another business-owned record includes the same `business_id`. Match the parent’s ID type. Use text for codes, integers for revision numbers, `timestamptz` for instants and explicit states for pending or unknown results. A question mark marks an optional field.

| Area | Parent and child records | Constraints |
|---|---|---|
| Access | `users(id, login_email, email_verified_at)`, `businesses(name, timezone, access_state)`, `memberships(user_id, role, state)`, `invitations(recipient, role, issuer_membership_id?, issuer_platform_grant_id?, expires_at, accepted_at?)` | Users and businesses have global IDs. One stable user per verified login email. One membership per business and user. Keep Platform Admin, Platform Operations and Platform Finance grants separate. Only the relevant Platform Admin grant controls languages. |
| Identity | `phone_numbers(normalized_number)`, `contacts(name, preferred_locale?)`, `contact_phones(contact_id, phone_id, valid_from, valid_to?)` | UQ number per business. One current link per contact and phone pair. Verification and callbacks reference the actual association. Stops follow the phone, language preference follows the person. |
| Intake | `offers(name, state)`, `enquiries(contact_id, offer_id, acquired_at, original_owner_id, closed_at?)`, `import_batches(creator_id, request_key, saved_at)`, `import_rows(batch_id, row_number, result, enquiry_id?)` | One active enquiry per person and offer. One batch per creator and request key, one result per batch and row. A rejected row creates no enquiry. Preserve the original source reference separately. |
| Permissions | `permissions(phone_id, contact_phone_id, purpose, channel, evidence_ref, valid_from, expires_at, revoked_at?)`, `suppressions(phone_id, scope, started_at, ended_at?)`, `policy_decisions(phone_id, policy_version, checked_at, result, reason)` | The association must match the phone. A stop can exist without an identified contact. A later permission cannot erase it. Retain the decision used by each attempt. |
| Commitments | `callbacks(enquiry_id, owner_id, closed_at?)`, `callback_revisions(callback_id, revision, contact_phone_id, due_at, requested_locale?)`, `objectives(callback_id, purpose)`, `revision_objectives(callback_id, revision_id, objective_id)` | UQ revision per callback. The bridge key covers business, callback, revision and objective. Both composite FKs include the callback. Resolve each purpose separately. |
| Calls | `dispatch_intents(callback_id, callback_revision_id, attempt_ordinal, policy_decision_id)`, `calls(route_assignment_id, dispatch_intent_id?, direction, is_test, started_at)`, `sessions(call_id, knowledge_version_id?, started_at, ended_at?)` | An inbound call needs no dispatch intent. Associate each outbound submission with one attempt. Pin the reviewed version before the assistant speaks. Keep unidentified callers separate from verified sessions. |
| Calendar | `appointments(enquiry_id, calendar_id, current_revision_id)`, `appointment_revisions(appointment_id, revision, starts_at, ends_at, backup_id, state)`, `slot_holds(appointment_revision_id, calendar_id, occupied_range, state)`, `attendance_assessments(appointment_id, result, actor_id, recorded_at)` | The current revision belongs to its appointment. Protect the buffered interval against overlap on the same calendar while held, uncertain or confirmed. Record attendance corrections as additional assessments. |
| Staff work | `review_tasks(reason, due_at, state, owner_id?)`, `task_assignments(task_id, sequence, membership_id, actor_id, reason, assigned_at)` | Link a task to the request and revision that caused it. One open task per request, revision and reason. UQ sequence per task. A transfer preserves the original deadline. |
| Outcome evidence | `pilot_assignments(enquiry_id, cohort_id, assigned_at, original_owner_id, original_locale?)`, `purchases(contact_id, enquiry_id?, source, reference)`, `purchase_evidence(purchase_id, result, observed_at)` | One enrolment per cohort and enquiry. UQ purchase by business, source and reference. A correction does not create another sale. |
| Delivery | `outbox(event_type, subject_id, revision, created_at)`, `deliveries(event_id, recipient_id, state)`, `delivery_attempts(delivery_id, attempt_no, observed_at, result)` | One delivery per event and authorized destination. UQ attempt number per delivery. A retry leaves the original action intact. |

See [usage](#42-subscription-catalogue-contracts-and-usage), [payments](#43-gateways-invoicing-and-settlement), [languages](#46-language-schema) and [supplier funding](#9-managed-line-and-supplier-funding-design) for the remaining keys. The progress dashboard and reports read the underlying records. They do not own a second copy of a booking, payment or contact.

# 4. Relationships

## 4.1 Identity, business boundaries and calling

A business is the tenant. A user can hold different memberships in several businesses. Only a separate platform grant gives access to /admin. Use the [role boundaries](../02-domain/BUSINESS_RULES.md#role-permissions) for business memberships. Keep action, scope, validity and revocation on the [authority grant](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#51-business-and-access-ctx-01). A task owner, review author or platform account has no additional rights through that reference alone. A phone contact may have no login. The diagram shows key relationships. Every tenant-owned row also carries `business_id` even when the parent edge is omitted.

```mermaid
erDiagram
  users ||--o{ auth_sessions : opens
  users ||--o{ authenticator_enrollments : pairs
  users ||--o{ mfa_recovery_requests : requests
  users o|--o{ email_login_challenges : verifies
  invitations o|--o{ email_login_challenges : precedes
  businesses ||--o{ invitations : scopes
  users ||--o{ platform_grants : receives
  users ||--o{ memberships : joins
  businesses ||--o{ memberships : employs
  businesses ||--o{ contacts : manages
  businesses ||--o{ phone_numbers : registers
  contacts ||--o{ contact_phones : uses
  phone_numbers ||--o{ contact_phones : shared_by
  phone_numbers ||--o{ permissions : evidences
  phone_numbers ||--o{ suppressions : blocks
  phone_numbers ||--o{ policy_decisions : screened_for
  businesses ||--o{ offers : sells
  offers ||--o{ offer_revisions : versions
  businesses ||--o{ knowledge_versions : publishes
  businesses ||--o{ ai_employees : owns
  ai_employees o|--|{ knowledge_versions : versions
  contacts ||--o{ enquiries : opens
  offers ||--o{ enquiries : concerns
  provider_accounts ||--o{ provider_selections : selected_for
  businesses o|--o{ provider_selections : limits_scope
  provider_accounts ||--o{ deployments : configures
  deployments ||--o{ route_assignments : activates
  businesses ||--o{ route_assignments : receives
  route_assignments ||--o{ calls : binds
  phone_numbers o|--o{ calls : participates
  contacts o|--o{ calls : identified_on
  enquiries o|--o{ calls : primary_context
  calls ||--o{ sessions : handles
  calls ||--o{ call_events : records
  calls ||--o{ usage_ledger : costs
  sessions ||--o{ verification_attempts : checks
  verification_attempts ||--o| verification_proofs : issues
  enquiries ||--o{ callbacks : requests
  callbacks ||--|{ callback_revisions : versions
  contact_phones ||--o{ callback_revisions : destination
  callbacks ||--|{ objectives : includes
  callback_revisions ||--|{ revision_objectives : specifies
  objectives ||--|{ revision_objectives : included_in
  objectives ||--o{ resolution_facts : records
  callback_revisions ||--o{ jobs : schedules
  callback_revisions ||--o{ dispatch_intents : permits
  dispatch_intents ||--o| phone_occupancy : acquires
  phone_numbers ||--o{ phone_occupancy : protects
  dispatch_intents o|--o| calls : authorized_call
  enquiries ||--o{ appointments : books
  appointments ||--|{ appointment_revisions : versions
  calendar_resources ||--o{ appointment_revisions : constrains
  appointment_revisions ||--o{ slot_holds : allocates
  memberships o|--o{ appointment_revisions : hosts
  memberships o|--o{ appointment_revisions : backs_up_when_confirmed
  businesses ||--o| calendar_resources : configures
  calls o|--o{ appointments : sources
  appointments o|--o{ resolution_facts : supports
  memberships ||--o{ callbacks : owns
  memberships o|--o{ review_tasks : assigned
```

### Staff sign-in records

**Current storage.** [Migration 004](../../packages/db/migrations/004_auth_rbac.sql) defines users with a required password hash, businesses, memberships, auth sessions and audit logs. Business roles are Owner, Manager and Staff. Platform Admin is a separate account flag. OTP, app pairing, recovery, verified invitations and delegated grants are planned. Without [configured PostgreSQL](../../packages/db/src/index.ts), accounts and memberships use memory even though employee drafts can persist.

**Upgrade path.** Preserve user IDs and membership keys. Allow a verified passwordless account without a password hash when OTP is ready. Verify the email before linking an existing account. Extend the existing auth session with factor evidence rather than creating parallel identities. Retire password access and renew sessions under the new rules before customer use. Test existing business links and drafts after migration and restart.

These [Phase 1 checks](../../PROGRESS.md#sign-in-and-team-access) belong to staff identity. Keep customer verification records separate. The following records describe the target design.

| Record | Fields and rules |
|---|---|
| `email_login_challenges` | ID, user or pending invitation, recipient reference, purpose, protected code verifier, expiry, failed attempts, resend time, superseded and consumed times. Bind to the sign-in attempt. Use a keyed verifier with a separately held key. Enforce single use in one transaction. Never persist raw codes in login history. |
| `authenticator_enrollments` | User, protected secret reference, confirmed time, last accepted time step and revocation time. Confirm the pairing before activation. Reject a reused step across concurrent submissions. Retire the old factor on reset. |
| `auth_sessions` (extend existing) | User, protected session reference, verified factors and times, expiry and revocation. Check current membership or platform grant independently. Incomplete challenges confer no workspace session. |
| `mfa_recovery_requests` | User, request time, identity review reference, independent approver, decision and completion time. Record invalidation of prior sessions and enrollment. Keep authentication secrets out of the audit trail. |

### Identity and business constraints

- Keep a stable user ID and a unique normalized login email. Verify the address before use. Preserve provider-specific aliases as distinct addresses. `platform_grants(user_id, role)` has a unique pair. `memberships(id, business_id, user_id, role, state)` has a unique business/user pair. Ensure at least one active owner when transferring ownership. Staff owner fields reference a membership in the same business.
- For [staff email](INTEGRATIONS.md#staff-email-through-resend), identify the inviter by either an authorized membership or the initial platform grant. Store the invitation secret as a digest with expiry, replacement, acceptance and withdrawal evidence. Recheck the verified recipient and available seat in the same transaction as membership creation.
- Link email delivery evidence to the login challenge, invitation or membership change. Use a unique send key and record environment, provider message ID, delivery state and time. Deduplicate signed provider events by environment and event ID. Email status cannot change membership or reopen an invitation. Keep raw acceptance links out of history.
- Use a unique key on `(business_id, id)` for each tenant parent and composite foreign keys `(business_id, parent_id)` throughout. Validate the active membership on every tenant request and scope worker jobs and reads to the same business. Keep platform grants independent from membership roles.
- `phone_numbers` is unique by business and normalized number. Keep at most one current confirmed association per business, contact and phone. Preserve historical episodes. Revisions pin the relevant episode. A disputed link invalidates dependent proof. Use a nullable contact for an unknown inbound call. If identified, match its contact and phone to the same link. A phone-level suppression covers every contact using it in the business.
- Pin each staff check to an offer and script version. Keep provider evidence isolated from customer activity. A real requested callback links to its enquiry and current agreed objectives. Preserve complete revision and assignment history, including earlier resolution evidence. Appointment identity alone cannot resolve an entire callback.
- Provider accounts may be shared. Resolve environment, account, deployment, service line and effective route assignment before any tenant lookup. Deduplicate external attempts within the provider’s actual identifier namespace even across tenant mappings. A conflicting mapping is quarantined. Keep unbound observations outside the tenant call diagram. Its intent-to-call edge represents the single legitimate acceptance. Retain additional real occurrences for incident review.
- Shared capacity defaults to one. Enforce units across overlapping buffered intervals on the same resource. Transition from held to confirmed without double counting. An unknown external operation continues to consume capacity.

## 4.2 Subscription catalogue, contracts and usage

```mermaid
erDiagram
  businesses ||--o{ subscriptions : holds
  plans ||--|{ plan_versions : versions
  plan_versions ||--o{ plan_features : grants
  features ||--o{ plan_features : defines
  plan_versions ||--o{ plan_prices : prices
  subscriptions ||--o{ subscription_terms : binds
  plan_prices ||--o{ subscription_terms : fixes
  subscriptions ||--o{ subscription_changes : schedules
  plan_prices o|--o{ subscription_changes : targets
  subscription_terms ||--o{ usage_events : meters
  features ||--o{ usage_events : counts
  calls o|--o{ usage_events : consumes
  subscription_terms ||--o{ usage_reservations : funds
  callback_revisions ||--o{ usage_reservations : originates
  usage_reservations o|--o{ usage_events : accounts
```

| Table | Keys and meaning |
|---|---|
| businesses | id PK, name, access_state, timezone. Service suspension is independent of invoice state. |
| plans, plan_versions | Unique plan code. Each version has id PK, plan_id FK, revision, draft/published/archived state, trial days, effective time and publisher. Unique (plan_id, revision). Create a first draft with the plan. |
| features, plan_features | Unique stable feature key with kind (flag, seat limit, meter), unit and reset rule. Join PK (plan_version_id, feature_id). Store enabled and a validated integer limit for capped features. Distinguish disabled, zero and explicitly unlimited. Missing grants deny optional features. |
| plan_prices | id PK, plan_version_id FK, currency, interval, amount_paise, unique (plan_version_id, currency, interval). Publish prices and grants together. New pricing or grants require a new version. Never rewrite an existing contract. |
| subscriptions | id PK, business_id FK, status, started_at, ended_at, revision. Preserve history and allow one open subscription including pending checkout, trialing, active, past_due or suspended. Ended subscriptions cannot be reopened by late events. |
| subscription_terms | id PK, subscription_id FK, plan_price_id FK, period_start, period_end, status. One non-overlapping term per billing period, including trials. Access uses the term covering now and the subscription state. Resolve its price → version → grants. Do not store a second plan on businesses. |
| subscription_changes | subscription_id FK, kind, nullable target_price_id FK, effective_at, state, actor and reason. A plan change requires a target. Cancellation has no target. Only one pending change. Apply once at the boundary after rechecking seats and plan availability. |
| usage_events | term_id FK, feature_id FK, optional call_id FK, source key, signed units, event time and adjustment reference. Unique by business, feature and source key. Validate feature against term version. Count active memberships for seats. Sum measured events per term for minutes. Keep currency costs in usage_ledger. |

Use half-open periods [start, end). Lock the subscription while scheduling or applying changes and reject overlapping terms. Fund a callback at acceptance. Allocate its reserved units to each authorized attempt without reserving twice. Reconcile actual use and unused releases separately. Link each adjustment to the original term. Pending liability survives renewal or supersession. Recheck access before dispatch. Role, tenant state, subscription, feature, quota, carrier approval, spend and suppression are independent gates. Opt-outs, identity checks and fallback remain available regardless of tier.

## 4.3 Gateways, invoicing and settlement

```mermaid
erDiagram
  payment_gateways ||--o{ gateway_accounts : configures
  gateway_accounts ||--o{ gateway_customers : maps
  businesses ||--o{ gateway_customers : billed_as
  gateway_customers ||--o{ billing_agreements : authorizes
  subscriptions ||--o{ billing_agreements : renews
  subscription_terms ||--o| invoices : bills
  invoices ||--|{ invoice_lines : itemizes
  invoices ||--o{ payment_attempts : collects
  gateway_customers ||--o{ payment_attempts : routes
  payment_attempts o|--o{ captured_payments : observes
  captured_payments ||--o| payments : accepted_as
  invoices ||--o| payments : settled_by
  captured_payments ||--o{ refunds : returns
  gateway_accounts ||--o{ gateway_events : delivers
  gateway_events o|--o{ billing_audit : records
  users o|--o{ billing_audit : initiates
```

| Table | Keys and meaning |
|---|---|
| payment_gateways, gateway_accounts | Provider code PK or unique key. Account id PK, gateway_id FK, environment, merchant reference, secret reference, supported modes, routing status and health. Unique (gateway_id, environment, merchant_ref). In V1 enforce one active account per environment for new INR checkouts. Keep older accounts for their existing mandates, receipts and reconciliation. |
| gateway_customers | id PK, business_id and gateway_account_id FKs, external customer reference. Unique per business/account and per account/external reference. Never match by email alone. |
| billing_agreements | subscription_id and gateway_customer_id FKs, recurring authorization reference, status and verification time. Keep one active authorization per subscription. Existing renewals retain the original account until a replacement is confirmed. |
| invoices, invoice_lines | Invoice id PK, business_id, term_id FK, invoice number, currency, total_paise, due time and status. Unique business/invoice number and one primary charge per term. Freeze description, quantity, unit price, adjustments and total on each line. Keep historical documents immutable. |
| payment_attempts | id PK, invoice_id and gateway_customer_id FKs, gateway_account_id, request key, external checkout reference, amount, currency and state. Validate tenant and account together. Retry uses a new attempt on the same invoice only after a definitive failure. |
| captured_payments | E61 records external cash by environment, merchant account and distinct provider transaction. Repeated receipt of one capture is idempotent. Preserve each surplus capture and quarantine unmatched evidence. |
| payments | E62 represents accepted settlement only. One full invoice settlement, one use of the capture, verified tenant, amount, currency and term. No second entitlement. |
| refunds | E63 references the actual capture even if unaccepted for settlement. Lock that capture. Successful plus approved, pending and unknown refund obligations cannot exceed its refundable amount. Reconcile provider outcomes only. |
| gateway_events, billing_audit | Deduplicate on (gateway_account_id, external_event_id). Store verification, received time, object reference, processing state and safe error detail. Resolve tenant from trusted mappings before applying. Quarantine unmatched events. Audit actor or system event, scope, target, reason and redacted before/after values. |

Validate account, environment, invoice, currency and amount before settlement. A redirect or pending event cannot activate service. Reconcile out-of-order and unknown results with the same account. Persist verified payment, paid invoice, resulting access and audit/outbox together exactly once. Retain provider references only. Keep raw payment credentials outside this system. A business offer, campaign cost or lead purchase never creates a subscription payment.

**Sandbox only.** The [revised commercial model](../06-planning/COSTS.md#subscription-proposal) does not replace this example. Preserve the accepted version, allowance and price for each term.

**Flex extension for review.** Store the accepted billing model and price revision with the original term. Track recharge orders and payment references separately from its primary monthly invoice. Keep an append-only business ledger in integer paise for credited funds, usage and linked reversals. Track active holds separately from posted deductions. Reserve and settle atomically per business, with unique source references for each payment, order credit and usage event. Preserve the original hold, call, rate and term across changes. Reconcile totals to the gateway and keep supplier expenses separate.

**Worked relationship.** reachOut → subscription SUB-01 → December term → Growth v2 monthly price (249900 paise) → Growth v2 → minutes limit 1,000. Its term has 620 metered minutes. It has 3 active staff memberships out of 5. A sixth staff membership is blocked. The next Growth revision leaves this term and invoice unchanged.

## 4.4 V1 rehearsal and optional confirmation

```mermaid
erDiagram
  knowledge_versions ||--o{ release_languages : prepared_in
  release_languages ||--o{ script_rehearsals : tested_by
  memberships ||--o{ script_rehearsals : runs
  appointment_revisions ||--o{ confirmation_choices : records
  phone_numbers ||--o{ confirmation_choices : destination
  sessions ||--o{ confirmation_choices : verifies
  confirmation_choices ||--o| booking_confirmations : permits
  appointments ||--o| booking_confirmations : receives
  booking_confirmations ||--o{ confirmation_events : tracks
```

Apply the composite business keys from section 4.1 to all relationships. Use the same contact and verified phone on the session and appointment. None of these rows is a campaign, a sales permit or a new customer interaction.

| Entity | Minimum fields and rules |
|---|---|
| script_rehearsals | Scope by business, immutable draft revision, tester membership, locale and scenario. Distinguish draft output from staff-line evidence and link verified receipts where required. Keep expected/observed action, result, optional duration and timestamp. No raw audio, free-form customer transcript or production usage event. A new revision needs new tests. |
| confirmation_choices | Append the decision, session, appointment, booking revision, verified phone, locale, channel, purpose, evidence reference and time. Preserve refusal and withdrawal. A later stop prevents dispatch. |
| booking_confirmations | Reference the affirmative choice using the same business, appointment and revision. Pin the template revision. Unique (business_id, appointment_id, purpose). Use an outbox row with the same uniqueness key. At most one submission per original booking and purpose, including across revisions. |
| confirmation_events | Provider account, event reference, message reference, status and event time. Deduplicate by account and event reference. Ignore delayed regressions and quarantine unmatched events. |

Lock the appointment on enqueue. Recheck the current revision, verified destination, approval, latest choice and applicable stops before dispatch. Cancel queued delivery if any check fails. Reconcile unknown outcomes without another send. Store message status separately from attendance. Reassignment updates the same task and related owner atomically, retaining the promised time and recording an audit entry.

## 4.5 Integration fields needed in V1

Keep a stable source ID, optional source record key, import reference and provenance on each imported lead association. Scope an external key to its business, source account and object type. Never treat a normalized phone as a unique external person. Missing or ambiguous matches stay in review. Store local entity IDs independently of any vendor.

Use the existing outbox for event ID, business, aggregate type and ID, aggregate revision, event type, payload schema version, origin, UTC timestamp, correlation ID and minimum payload. Unique event IDs survive retries. The inbox deduplicates by trusted source account and event ID. A separate request key guards repeated business mutations. Retain the audit trail without storing credentials or raw conversations.

When an external CRM is approved, map source keys to tenant-scoped links and add delivery records per connection as described in [Integration design](INTEGRATIONS.md). Do not migrate unstaged future connector tables in the first release.

## 4.6 Language schema

The platform administrator controls the [language catalog](../../FEATURE_LIST.md#187-platform-language-catalog). A manager chooses the [business languages](../../FEATURE_LIST.md#35-business-languages). A call can use a selected language only when its approved content, speech services and route are ready. This setting controls spoken conversations and related content. It does not change staff interface translations.

```mermaid
erDiagram
  languages ||--o{ business_languages : offered_to
  businesses ||--o{ business_languages : selects
  languages ||--o{ speech_capabilities : supported_by
  deployments ||--o{ speech_capabilities : provides
  knowledge_versions ||--o{ content_items : contains
  knowledge_versions ||--o{ release_languages : includes
  business_languages ||--o{ release_languages : prepares
  content_items ||--o{ content_translations : localized_as
  release_languages ||--o{ content_translations : approves
  release_languages ||--o{ script_rehearsals : tested_in
  route_assignments ||--o{ route_languages : configures
  release_languages ||--o{ route_languages : required_by
  speech_capabilities ||--o{ route_languages : supplies
  route_languages ||--o{ session_languages : used_in
  sessions ||--o{ session_languages : switches
```

**Keys.** In the table, `B` means `business_id`, `V` means `knowledge_version_id` and `L` means `locale`. These abbreviations only shorten the diagram notes. All columns are required unless marked optional. Keep locale codes as canonical BCP 47 text such as `te-IN` and `hi-IN`. Display names can change. A code keeps its original meaning.

| Record | Key and fields | Relationship and rule |
|---|---|---|
| `languages` | PK L. `display_name text`, `native_name text`, `enabled boolean`, `revision integer`, `updated_by` FK users, `updated_at timestamptz` | Global. Validate and canonicalize the tag before saving. Enforce case-insensitive uniqueness. Only a platform administrator with the appropriate grant can add, enable or retire a language. New entries start disabled. |
| `business_languages` | PK (B, L). `enabled boolean`, `is_default boolean`, `revision integer`, `changed_by` | FK B → businesses, L → languages, (B, changed_by) → memberships. No selected row means unavailable. A manager can select only platform-enabled languages. Default implies selected. |
| `speech_capabilities` | PK id. `deployment_id`, L, `recognizer_ref`, `voice_ref`, `verified_at`, `valid_until?`, `state` | Global provider evidence. FKs to deployments and languages. One verified combination per deployment revision, locale, recognizer and voice. Match the deployment’s environment and account. A new voice or model needs fresh evidence. Never reuse test evidence on a live deployment. |
| `release_languages` | PK (B, V, L). `review_state`, `reviewer_id?`, `reviewed_at?`, `pronunciation_notes?` | FKs (B, V) → knowledge_versions, (B, L) → business_languages and (B, reviewer_id) → memberships. One review for each language in a version. Approval requires reviewer and date. |
| `content_items` | PK (B, V, item_key). `kind`, `source_ref`, `visibility`, `required boolean` | FK (B, V) → knowledge_versions. Define openings, disclosures, steps, FAQ answers and fallback wording once per revision. Fees, permissions and action rules remain in their owning records. |
| `content_translations` | PK (B, V, item_key, L). `wording text`, `review_state` | Composite FKs to the exact content item and release language. Store one wording per item and language. Validate required variables and visibility before approval. Corrections create a new draft. |
| `route_languages` | PK (B, id). `route_assignment_id`, `deployment_id`, V, L, `speech_capability_id`, `menu_digit smallint?`, `active_from`, `ended_at?` | FKs to the business route assignment, (B, V, L) and the verified capability. Enforce matching locale and deployment as described below. End a binding instead of overwriting it. |
| `session_languages` | PK (B, session_id, sequence). `route_language_id`, `started_at`, `reason` | Composite FKs to sessions and route_languages. Sequence 1 records the first language. Append each switch. Match the call’s assigned route and the session’s pinned version. Retain the original events for history. |

**References on existing records.** `contacts.preferred_locale`, `callback_revisions.requested_locale` and `pilot_assignments.original_locale` are nullable FKs to the catalog. A preference can remain valid history even when no longer selectable. Unknown stays empty. Rehearsals reference (B, V, L) and the tested voice when relevant. Optional confirmation choices retain the customer’s agreed locale and require an approved matching template. An unavailable template blocks the message only.

**Integrity and lookup rules**

- One partial unique index on `business_languages(business_id)` where `is_default` allows at most one default. A draft can have none. Serialize default changes per business and require one usable default for live activation. When a global disable removes that default, show the conflict and require an explicit replacement. Never silently promote another language.
- Require matching deployment and language on a route binding. Use a unique parent key on `route_assignments(business_id, id, deployment_id)` and on `speech_capabilities(id, deployment_id, locale)`. Carry `deployment_id` in the binding and use both composite FKs. Verify all referenced evidence again when activating or starting a call.
- For current bindings where `ended_at IS NULL`, require unique (B, route_assignment_id, V, L) and unique non-null (B, route_assignment_id, V, menu_digit). Reserve 0 for staff. A language may have no digit. Prevent ambiguous choices and prefer a spoken choice or staff help over guessing.
- Index ready capability lookups by deployment and locale. Index rehearsal history by (B, V, L, scenario, tested_at descending). Use (B, V, L, item_key) to load a whole translation set if measured reads justify the additional index. The primary keys already cover single item and session history lookups.
- A foreign key proves the relationship. It cannot prove current approval. At activation, new call, switch and callback dispatch, intersect platform enablement, business selection, valid route, current capability, reviewed release and test evidence for that exact language. Derive availability and show the first blocking reason. Never cache a permanent ready flag.
- Recheck after a concurrent edit. Audit the actor, old and new values, reason and time at the correct platform or business scope. Keep platform audit entries separate from tenant history. Use the lock order in §7.1 for catalog, business, release and route changes. Restrict deletion of referenced languages, bindings and releases. Disable instead.

### Example and migration checks

| Situation | Expected result |
|---|---|
| The pilot starts with Telugu (`te-IN`) and Hindi (`hi-IN`) | These are initial catalog records. The pilot business selects them and confirms its default. Other businesses choose independently. |
| An administrator adds another supported language | Add a catalog row, provider evidence and reviewed localized content. No column, hardcoded language list or new business table is needed. An unrelated business gains no new active language. |
| A voice expires or a language is disabled | Block new starts and switches in that language. Offer an approved choice or a person. Hold a promised callback for review if its agreed language is unavailable. Preserve the original promise and session history. |
| A caller switches from Telugu to Hindi | Two session language records, one call and one usage history. Keep the customer’s preference and original reporting group unchanged unless explicitly corrected. |

A single language change does not give a caller a new identity, grant a second booking, consume another billing allowance or change the original attribution. Use the initial spoken language for a single-call breakdown and retain each later switch for detailed review.

The local [contact profile](../../packages/db/migrations/002_records.sql) and [language validation](../../packages/contracts/src/index.ts) predate this design. In a future migration, map known names and codes to the two initial rows. Report unmatched values for review. Do not infer a language from a phone number or rewrite historical receipts. Compare counts and preferences before cutover, check old reads during rollback and test duplicate tags, mismatched businesses, expired evidence and simultaneous default changes. No live language is approved by the data conversion.

## 4.7 Intake, staff work and outcomes

```mermaid
erDiagram
  memberships ||--o{ import_batches : creates
  import_batches ||--|{ import_rows : contains
  enquiries o|--o{ import_rows : saved_as
  review_tasks ||--o{ task_assignments : transferred_by
  memberships ||--o{ task_assignments : receives
  appointments ||--o{ attendance_assessments : assessed_by
  pilot_cohorts ||--o{ pilot_assignments : groups
  enquiries ||--o{ pilot_assignments : enrolled_as
  enquiries ||--o{ contributions : receives
  contacts ||--o{ purchases : makes
  enquiries o|--o{ purchases : attributed_to
  purchases ||--|{ purchase_evidence : supported_by
  outbox ||--o{ deliveries : produces
  deliveries ||--o{ delivery_attempts : records
```

- Keep the original group, language and owner on the enrolment. Record AI or staff work as separate contributions. A purchase may wait for an enquiry match. Count only verified, matched evidence in that enquiry’s totals.
- A saved import row points to its exact enquiry. Later assignments and corrections cannot move it to another batch.
- Index the timeline by business, enquiry, event time and stable event ID. Use the task owner and due time for open work. Index pending deliveries by next attempt time. Verify these access paths with the existing household and mixed-record timing checks.

## 4.8 Admin settings

**Authority and history.** Record platform decisions with the platform grant and environment. Record business choices with the business and active membership. Capture the actor, decision, original value, effective dates and reason. Keep restricted finance and operations evidence separate from the masked status shown to other roles.

**Provider choices (F11M, F11N).** Use existing provider accounts for verified connections. Store service, environment, scope, provider account, approved capability, revision, effective interval, state, selecting grant and reason in `provider_selections`. Match the account to the same environment and permitted business. Use explicit platform scope for global defaults. Prevent overlapping active choices for the same service and scope. A supplier rate change must preserve past usage valuations and accepted customer terms. Keep only secret references for the [credentials required by each service](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase).

Reference the selection revision and actual account on each submitted operation. Resolve late receipts by original account and external ID. Preserve gateway account links on invoices, attempts and mandates. A rollback creates another revision. Never rewrite past evidence.

Use the [owner and limit rules](../05-operations/CONFIGURATION.md#who-controls-each-setting). Keep catalog identity separate from the words staff see. Use the existing offer, calendar, language, route and plan records for their own settings. Keep the E75 policy history with the decision it governs.

```mermaid
erDiagram
  businesses ||--o{ lead_sources : owns
  lead_sources ||--o{ source_references : identifies
  lead_sources ||--o{ import_batches : supplies
  offers ||--o{ enquiry_purposes : defines
  enquiry_purposes ||--o{ objectives : classifies
  businesses ||--o{ staff_reasons : maintains
  staff_reasons ||--o{ task_assignments : explains
  route_assignments ||--o{ route_limit_revisions : constrained_by
  route_limit_revisions ||--o{ callback_policies : bounds_at_save
  businesses ||--o{ callback_policies : sets
  route_assignments ||--o{ callback_policies : constrains
  callback_policies ||--o{ callback_revisions : applied_at_agreement
```

| Phase | Proposed records and references | Checks |
|---|---|---|
| 1 · F11B | Platform `limit_revisions(environment, revision, invite_minutes, preview_minutes, max_bytes, max_rows, effective_from, effective_until?, actor_id, reason)`. Unique revision per environment. Invitations and import previews keep issue time, original expiry and applied revision. | Positive values within tested bounds. No overlapping approved periods. An earlier expiry or revocation wins. Never expose credentials through these settings. |
| 1 · F04N | `staff_reasons(business_id, id, category, label, retired_at?)`. Link transfer and access history to the matching category and preserve the original label. | Owner controls access reasons. Managers with delegation control task reasons. Retain mandatory system reasons independently of optional labels. |
| 1 · F02D | `lead_sources(business_id, id, label, record_type, retired_at?)`. Imports and source references use the source ID. | Match external records by business, stable source ID, supported record type and original record key. Keep acquisition method separate. A rename never changes the match. |
| 1 · F02E | `enquiry_purposes(business_id, id, offer_id, label, action_kind, retired_at?)`. Enquiries and callback objectives keep the chosen purpose and the wording accepted at that time. | Require the same offer and business. Only approved actions or staff review are valid. A meaning change requires a new choice and review of affected work. |
| 10 · F11G | Platform-controlled `route_limit_revisions(business_id, id, route_assignment_id, revision, effective_from, effective_until?)`. Keep the approved time windows, traffic ceilings, attempt cap, minimum spacing and retry period for the assignment. | Scope authority to the route and environment. Keep a single effective revision per route. Changing the platform limit cannot rewrite a prior customer agreement. |
| 10 · F06G | `callback_policies(business_id, id, route_assignment_id, route_limit_revision_id, revision, step_minutes, max_attempts, min_spacing_seconds, retry_window_minutes, alert_minutes, missed_minutes, effective_from, effective_until?)`. Reference the business schedule, holiday exceptions and route limits. | One current approved revision per business and route. Bind the accepted revision to the promise and record current policy on each dispatch decision. A new rule cannot reset the attempt count. |

Record both revisions for each callback decision. Match the limit revision to the same business and route assignment. For example, if the business saved a cap of three under a previous limit and the route now allows two, stop at two total attempts. Keep the saved cap and the original decision in history. A stricter business limit still applies.

Use the existing source, reason, speech, release, calendar, event, reporting and billing records for their [phase controls](../../PROGRESS.md#admin-responsibilities-by-phase). Reference the approved policy revision where the business makes a narrower choice. Do not copy gateway secrets or supplier balances into business settings.

For business tables use the [composite keys](#31-core-schema-by-workflow) throughout. Index active choices by business, category or offer and label. Keep old references readable. Reject duplicate active labels within the same list. Apply the current approved rules under the existing transaction order and record the change in audit history. A rollback creates a new effective revision without changing historical results.

**Existing records.** In a future migration map the local source accounts, Demo and Fees objectives and reason labels to stable choices in their original business. Keep original source keys, historical wording and receipt identities. Send ambiguous matches to review. Confirm old totals, restrictions, caller promises and billing records remain unchanged.

## Phase 4 knowledge storage

**F05E · Proposed PostgreSQL design.** [Current employee training](#saved-employee-configurations) stores entries within each employee draft. A PDF name or URL has no extracted content. Keep the existing migration history unchanged. The [target ER diagram](#101-core-er-diagram) and [business relationships](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#business-knowledge-relationships) support one shared library per business for [17 subtasks](../../PROGRESS.md#phase-4-rag-subtasks).

**Build order.** Stage 1 adds sources, documents, immutable versions, employee grants and release selections. Preserve the original business and draft when importing existing training entries for review. Stage 2 adds chunks. Stage 3 adds full-text search and citations. Stage 4 uses indexing jobs for refreshes and extraction. Stage 5 adds model and vector records. Stage 6 merges results by chunk ID. Track usage and test evidence from Stage 1 for the Stage 7 decision. These records are proposed and absent from the current employee schema.

### Storage boundaries

| Content | Store | Reason |
|---|---|---|
| Original PDF, Word or approved import file and web snapshot | Private S3-compatible objects in production. Use a private local file store for development. | Keep one immutable object per business and content hash. Save an opaque key and checksum in PostgreSQL. Never store public file links or provider secrets in passages. |
| FAQ, note, approved page address, extracted text and page structure | PostgreSQL | Keep readable text, location, language, source and review history even when changing the search model. |
| Search passages and vectors | PostgreSQL full-text search and, when evaluated, pgvector | One passage can be shared by several employees. A separate vector table permits a replacement model to be tested beside the current one. |
| Prices, inventory, lead details, payment and booking state | Authoritative records and permission-checked tools | Refresh live values at the time of the request. Do not index a customer list or rely on a historical snapshot for a commitment. |

### Target keys and indexes

Use the existing business key type. Below, B means `business_id`. Each business table has an opaque ID, primary key (B, id) and timestamps. Every reference to another business record includes B. Add matching unique parent keys for the wider foreign keys below. Use `timestamptz` for times, checks for valid date ranges and nonnegative counters, and bounded enums for states. Index foreign keys in access order. The model catalog is platform-wide and contains no customer data.

| Record | Required fields and links | Uniqueness and access paths |
|---|---|---|
| `knowledge_sources` | Owner membership FK, kind, title, language, audience, state, origin URL when applicable, allowed hosts, exclusions, page and depth limits, schedule, last successful refresh, retention policy | Index (B, state, kind), (B, owner_id) and active next refresh time. Keep crawl settings within platform limits. |
| `knowledge_documents` | Source FK, stable file, entry or canonical page key, title, disabled time | Unique (B, source_id, document_key). A website groups pages under one source. |
| `document_versions` | Document FK, revision, private object key if needed, checksum, extracted text, parser version, language, audience, effective interval, processing state, review decision, reviewer membership FK, decision time and withdrawal time | Unique (B, document_id, revision). Index (B, document_id, review_state, valid_from). Keep content immutable. Record review and withdrawal events in the audit history. |
| `employee_knowledge_access` | Employee, employee release, source and approving membership FKs, allowed audience, grant and revocation times | Match (B, employee_id, release_id) to the same employee’s `knowledge_versions` row. One active grant per (B, employee_id, release_id, source_id). Index (B, source_id) for revocation. |
| `release_documents` | Grant FK and pinned document version FK with source and document IDs | Match (B, grant_id, source_id), (B, source_id, document_id) and (B, document_id, version_id) to their respective parents. Unique (B, grant_id, document_id). Adding a new page or version requires a reviewed selection. |
| `knowledge_chunks` | Document version FK, sequence, section, page or row, offsets, text, language, normalized input hash, chunking revision and `tsvector` | Unique (B, version_id, sequence). GIN index on search text. Index (B, version_id) and (B, input_hash). Preserve distinct locations even when wording repeats. |
| `embedding_models` | Platform ID PK, provider, model name, revision, dimensions, distance metric and availability | Unique (provider, name, revision). Require positive dimensions. Keep credentials in the provider configuration. |
| `knowledge_embeddings` | Chunk FK, model FK, input hash, pgvector value, generation time and measured tokens | Unique (B, chunk_id, model_id). Validate dimensions against the model. Store compatible dimensions together and search only the selected model revision. Start with exact search and add a compatible vector index only after measuring recall. |
| `indexing_jobs` | Source FK, optional matching version FK, request key, step, state, attempts, next retry, error code, pages, bytes, tokens, cost and currency | Unique (B, request_key, step). Scope each request key to the intended refresh, source, page or version and model. Index (state, next_retry_at) for workers and (B, source_id, created_at) for history. |
| `knowledge_citations` | Message FK, release selection FK, chunk FK, rank and retrieval score | Unique (B, message_id, chunk_id). Require the message’s pinned release to match the grant and the selected version to match the chunk. Index (B, chunk_id) for withdrawal review. |

**Names in the ER diagram.** EMPLOYEE_VERSION is the employee-specific E17 release in `knowledge_versions`. DOCUMENT_VERSION is a revision of a single source document. They have different lifecycles. A release can authorize many document revisions through its grants. A model change must not silently switch the approved retriever for a release. Record the tested model and search settings with the evaluation.

### Processing, access and deletion

1. **Import.** Keep the source private. Validate files and pages before extraction. Snapshot originals outside public storage. For existing `employee_training_sources`, preserve employee, business, position and revision provenance. Reuse a source only after confirming ownership and access. Carry forward PDF names and links as unprocessed references. Require review before broader sharing.
2. **Process.** Queue an idempotent job through the worker. Track Uploaded → Processing → Chunking → optional Embedding → Indexing → Review required → Ready. Keep job failures, source disablement and version approval separate. Obtain permission before sending text to an embedding provider. A processing success alone cannot authorize an answer.
3. **Read.** Resolve the current membership or caller scope, business, employee, release, active grant, permitted audience, language and valid approved version before ranking text or vectors. Recheck when serving citations. Search neither stale caches nor withdrawn chunks. Keep exact source location and minimal redacted evidence.
4. **Refresh.** Fetch only approved pages. Compare checksums. Reuse unchanged input only within the same business, model revision and preprocessing rules. Stage new chunks and embeddings separately, validate them and activate the approved selection atomically. A failed refresh may keep the last valid selection. Withdrawn, expired or missing pages must stop serving immediately.
5. **Remove.** Revoke grants or disable sources first and invalidate cached answers and pending jobs. Restrict hard deletion while release or audit evidence is required. Retain only permitted redacted citation references. After retention review, purge dependent citations or detach their permitted audit evidence, remove selections and derived vectors and chunks, then remove version text and unreferenced objects. Never cascade an employee deletion into shared knowledge.

## 4.9 AI employee hiring

### Saved employee configurations

[Migration 004](../../packages/db/migrations/004_auth_rbac.sql) adds local accounts, business memberships, sessions and audit records. See the [local role list](../../FEATURE_LIST.md#current-access-and-planned-roles). The employee revision stores training content and connector selections. A selection is neither an OAuth grant nor a live action receipt. The access relationships below are design targets.

[PostgreSQL migration 003](../../packages/db/migrations/003_employees.sql) contains the executable table definitions, constraints, indexes and delete rules. Apply it after [001](../../packages/db/migrations/001_simulation.sql) and [002](../../packages/db/migrations/002_records.sql). This diagram describes the current storage model. The release and routing design below describes later work.

A workspace is one business. Every reference between business records includes `business_id`. A shared voice code is the only global lookup. The diagram shows keys and important data fields. An employee always has one current script and one voice configuration after a successful save.

```mermaid
erDiagram
  simulation_workspaces ||--o{ workspace_users : identifies
  simulation_workspaces ||--o| workspace_billing : configures
  workspace_users ||--o| workspace_billing : owns
  simulation_workspaces ||--o{ credit_transactions : records
  simulation_workspaces ||--o{ business_lines : has
  simulation_workspaces ||--o{ ai_employees : hires
  workspace_users ||--o{ ai_employees : creates
  business_lines o|--o{ ai_employees : serves
  ai_employees ||--|{ employee_revisions : keeps
  employee_revisions ||--o| ai_employees : current
  workspace_users ||--o{ employee_revisions : writes
  ai_employees ||--|| employee_voice_config : speaks
  voice_catalog ||--o{ employee_voice_config : supplies
  ai_employees ||--|| employee_scripts : uses
  ai_employees ||--o{ employee_training_sources : learns
  ai_employees ||--o{ employee_actions : selects
  ai_employees ||--o{ employee_outcome_rules : defines
  simulation_workspaces ||--o{ employee_campaigns : runs
  ai_employees ||--o{ employee_campaigns : targets
  simulation_workspaces ||--o{ employee_leads : owns
  simulation_workspaces ||--o{ contacts : holds
  simulation_workspaces ||--o{ phone_numbers : stores
  contacts ||--o| contact_phones : links
  phone_numbers ||--o{ contact_phones : reaches
  contacts ||--o| enquiries : requests
  enquiries ||--o| employee_leads : extends
  employee_campaigns o|--o{ employee_leads : groups
  employee_revisions ||--o{ employee_call_logs : handles
  employee_leads ||--o{ employee_call_logs : receives
  business_lines ||--o{ employee_call_logs : carries
  simulation_workspaces {
    text business_id PK
    jsonb snapshot
  }
  workspace_users {
    text business_id PK,FK
    text user_id PK
  }
  workspace_billing {
    text business_id PK,FK
    text owner_id FK
    jsonb billing_settings
  }
  credit_transactions {
    text business_id PK,FK
    uuid transaction_id PK
    numeric amount
  }
  business_lines {
    text business_id PK,FK
    uuid line_id PK
    text masked_number
  }
  ai_employees {
    text business_id PK,FK
    text employee_id PK,FK
    text created_by FK
    int revision FK
    uuid assigned_phone_number_id FK
    text trigger_mode
    text status
    boolean is_taking_calls
    text primary_language
    text[] secondary_languages
  }
  employee_revisions {
    text business_id PK,FK
    text employee_id PK,FK
    int revision PK
    text author_id FK
    jsonb configuration
  }
  voice_catalog {
    text voice_code PK
    text tier
    numeric rate_per_min
  }
  employee_voice_config {
    text business_id PK,FK
    text employee_id PK,FK
    text voice_code FK
    text ambient_preset
    int ambient_volume
  }
  employee_scripts {
    text business_id PK,FK
    text employee_id PK,FK
    text system_prompt
    boolean natural_spoken
  }
  employee_training_sources {
    text business_id PK,FK
    text employee_id PK,FK
    int position PK
    text type
    text status
  }
  employee_actions {
    text business_id PK,FK
    text employee_id PK,FK
    text action_type PK
    jsonb config_json
    boolean is_enabled
  }
  employee_outcome_rules {
    text business_id PK,FK
    text employee_id PK,FK
    text kind PK
    int position PK
    text field_name
    boolean is_hot_lead_trigger
  }
  employee_campaigns {
    text business_id PK,FK
    uuid campaign_id PK
    text employee_id FK
    text trigger_mode FK
    text status
  }
  contacts {
    text business_id PK,FK
    text contact_id PK
    jsonb profile
  }
  phone_numbers {
    text business_id PK,FK
    text phone_id PK
    text masked_number
  }
  contact_phones {
    text business_id PK,FK
    text contact_id PK,FK
    text phone_id FK
  }
  enquiries {
    text business_id PK,FK
    text enquiry_id PK
    text contact_id FK
    text source
  }
  employee_leads {
    text business_id PK,FK
    text lead_id PK,FK
    uuid campaign_id FK
    jsonb captured_data_json
  }
  employee_call_logs {
    text business_id PK,FK
    uuid call_id PK
    text employee_id FK
    int revision FK
    text lead_id FK
    uuid line_id FK
    jsonb extracted_fields_json
  }
```

- **Access.** Owners and managers share saved employees within a business. The authenticated session selects the business. The team record controls access. The user keys only identify authors for history.
- **Save and restore.** Each hire starts paused with a fixed mode. Saving writes a complete revision and updates the searchable current records in one transaction. Separate script and voice rows allow voice catalogue checks without parsing the script. The revision holds all editor settings, including hours, retry rules, training references and the original hiring brief. The editor rejects stale changes. Resetting creates a new revision when the content changes. Archiving preserves history.
- **Calls and billing.** Selecting a draft action or requesting a line does not activate a provider. Use a verified business line separately from the customer's masked number. A call references the exact employee revision. The contact profile, phone link and enquiry provide name, number and source. JSONB stores variable captured answers without adding a column for every business question. The balance view totals signed credit entries. Campaigns, phone assignment, call results and billing have schema coverage only in this change.
- **Local operation.** See [setup](../../README.md) and the [restart and isolation test](../../tests/employees.test.ts). PDF names and links are references. A local sound preview file stays on the device.

### Planned publication and routing

Proposed schema for [Hire an employee](../../FEATURE_LIST.md#create-and-assign-an-ai-employee) and the [entity relationships](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#516-ai-employee-hiring). Use the [business keys](#31-core-schema-by-workflow) and [language keys](#46-language-schema) above. B is business, V is knowledge version and L is locale. Add fields to existing records where shown. Keep one version history for the script, voice and answers.

```mermaid
erDiagram
  businesses ||--o{ ai_employees : owns
  memberships ||--o{ ai_employees : manages
  offers ||--o{ ai_employees : scopes
  ai_employees o|--|{ knowledge_versions : versions
  knowledge_versions ||--o{ release_languages : enables
  knowledge_versions ||--o{ content_items : defines
  knowledge_versions ||--o{ capture_fields : asks
  release_languages ||--o{ script_rehearsals : checks
  speech_capabilities o|--o{ release_languages : selected_voice
  knowledge_versions ||--o{ release_decisions : reviewed_in
  knowledge_versions ||--o{ employee_assignments : deploys
  route_assignments ||--o{ employee_assignments : serves
  lead_sources o|--o{ employee_assignments : feeds
  campaigns o|--o{ employee_assignments : targets
  employee_assignments o|--o{ dispatch_intents : selects
  employee_assignments o|--o{ calls : attributes
  calls ||--o{ sessions : contains
  sessions ||--o{ captured_answers : records
  capture_fields ||--o{ captured_answers : constrains
```

### Phases 2–9 · Draft, knowledge, tools and review

| Record | Key fields | Rules |
|---|---|---|
| `ai_employees` · E91 | `id, manager_id, offer_id, mode, display_name, state, created_at, archived_at?` | Manager references memberships and offer references offers in B. Require one mode from Inbound, Instant or Bulk. Allow multiple employees per B and per mode in V1. Index (B, mode, state, id) for listing. Neither B nor (B, mode) is unique. An AI employee has no user account. |
| Extend `knowledge_versions` · E17 | `employee_id?, revision, publication_state, author_id, template_revision_ref?, brief?, spoken_name?, role?, persona?, goal?, created_at` | Employee FK required for an assistant draft. UQ (B, employee_id, revision). Start with a template or a brief. Keep generated text editable through new revisions. Preserve approved business facts separately. Generic knowledge can omit employee_id. |
| Extend `release_languages` · E88 | `is_default, natural_spoken, speech_capability_id?` | At most one default per (B, V) using a partial unique index. Require one before publication. Each locale must be enabled for B. Natural spoken controls delivery style. It cannot change facts or required wording. A selected voice must match L and the approved deployment when activated. |
| Existing `content_items` and `content_translations` | Add `step_order?, branch_key?, next_item_key?` to the item. Store the reviewed wording by V and L. | Keep opening, AI disclosure, questions, answers, busy, handoff, refusal, stop and closing steps in the same revision. Each next step must exist in that revision. Flag invented prices and unresolved placeholders before approval. |
| `capture_fields` | PK (B, V, field_key). `item_key, purpose, value_type, allowed_values?, required, visibility` | FK to the exact content item. Define allowed answers and who may see them. For example, only an approved question can capture a reason for delay. |
| Extend `script_rehearsals` · E92 | `kind, scenario, tester_id, speech_capability_id?, test_call_id?, evidence_ref?, result, tested_at` | FK to (B, V, L). Follow [staff test rules](#44-v1-rehearsal-and-optional-confirmation). Keep chat, voice preview and a verified staff call distinct. Match any test call to the same business and draft. |
| `release_decisions` · E93 | `V, action, actor_id, scope, reason, decided_at, valid_until?` | FK to the saved version and authorized membership. Append approval, rejection, publication, pause, resume and restore decisions. Keep the published version usable while a new draft is reviewed. |

Create the employee and revision 1 together. Keep the mode fixed once created. A change of mode requires a separate employee. Serialize publication per employee. Check the expected revision, current authority, selected languages, tested voices and approval evidence. Use a unique published revision per (B, employee_id) at a time. Pausing one employee blocks its new starts only. Shared stops and funding holds still apply across the business. Restoring an older revision needs fresh readiness checks and a new decision. Count each unarchived employee once in **All employees** and show a separate active count based on enabled assignments.

### Phases 10–12 · Assignment and results

| Record | Key fields | Rules |
|---|---|---|
| `employee_assignments` · E94 | `id, employee_id, V, route_assignment_id, entry_kind, lead_source_id?, campaign_id?, active_from, ended_at?` | FK (B, employee_id, V) to a unique parent key on knowledge_versions. FK to the same business route. Use a same-business source FK for Instant or a same-business campaign FK for Bulk. Both stay empty for Inbound and requested callbacks. |
| Extend `dispatch_intents` and `calls` | `employee_assignment_id?` on each, plus the existing route, callback revision and attempt references where applicable | Pin the assignment at AI dispatch or inbound admission. Require the outbound call to match its intent. A missed call may have no AI session. A staff test uses rehearsal evidence and cannot consume a customer allowance. |
| Extend `sessions` and `session_languages` | Use the existing pinned V and the actual route language for every switch. | A live AI session must match the call’s assignment, route, revision and selected voice. Reject a foreign business, wrong mode or draft. A call can have several sessions and still counts once. |
| `captured_answers` · E20 | `session_id, V, field_key, sequence, status, value?, observed_at, evidence_ref?, corrects_id?` | UQ (B, session_id, field_key, sequence). Match (B, session_id, V) to sessions and (B, V, field_key) to capture_fields. Store only permitted typed values. Missing answers stay empty. Corrections append to the same question and session. |

Use one active assignment per inbound route, callback route, Instant source or Bulk campaign within B. Prevent overlapping effective intervals for the same entry point, including concurrent activation. Check the employee mode against the entry kind. Inbound accepts a line, Instant requires one source, Bulk requires one campaign. A requested callback uses a separately approved callback assignment and an existing customer promise. It cannot process a source event or launch a batch.

**Assignment constraints.** Validate the employee’s fixed mode, published revision and current route together. For each entry kind, exclude overlapping time ranges within B using the route ID for Inbound or requested callbacks, source ID for Instant and campaign ID for Bulk. Treat an open end as unbounded. Enforce the rule on the entry point even when two managers select different employees. Several distinct sources can share an Instant employee. A second Inbound employee can be prepared without displacing the employee on the pilot line.

For live AI calls, use a composite FK from (B, employee_assignment_id, route_assignment_id) to the matching unique assignment key. Check the session version against that assignment before speech. Use a unique parent key on sessions (B, id, V) for answer references. Index calls by (B, employee_assignment_id, started_at) for employee history.

Keep the original assignment on every attempt, including late events. Close the old assignment and open its replacement atomically. A changed line, voice or script must not rewrite previous calls. Join Calls to Leads through the verified enquiry and to Performance through the pinned employee and version. Aggregate usage once per call before joining answers or language changes. Keep staff tests out of live results. Apply [retention rules](#8-retention) to brief text, answers and review evidence.

### V1 phase 10 · Instant and Bulk

[F06H and F08B](../../PROGRESS.md#phase-10) reuse Phase 1 sources, imports and enquiries, Phase 2 employees and Phase 10 verified phone routes. Use the same permissions, callback revisions, phone locks, dispatch intents and reservations for all outbound work. V1 can accept an evidenced request from an authorized first-party source without public developer credentials.

```mermaid
erDiagram
  lead_sources ||--o{ source_events : receives
  businesses ||--o{ campaigns : owns
  employee_assignments ||--o{ lead_trigger_decisions : decides
  import_batches o|--o{ campaigns : supplies
  campaigns ||--o{ campaign_entries : contains
  enquiries ||--o{ campaign_entries : selected
  source_events o|--o{ lead_trigger_decisions : instant
  campaign_entries o|--o{ lead_trigger_decisions : bulk
  employee_assignments ||--o{ lead_trigger_decisions : evaluates
  callbacks o|--o{ lead_trigger_decisions : resolves_to
  callbacks ||--|{ callback_revisions : versions
  callback_revisions ||--o{ dispatch_intents : permits
```

| Record | Key fields | Rules |
|---|---|---|
| `source_events` · E96 | `lead_source_id, external_event_key, source_reference_id?, received_at, enquiry_id?, request_evidence_ref?, is_test` | UQ (B, lead_source_id, external_event_key). Link the verified intake record or authorized staff submission to its source. Match a stable lead reference separately from an event delivery. Quarantine an ambiguous lead. A form submission alone proves no consent. |
| `campaigns` · E97 | `import_batch_id?, state, created_by, launched_by?, launched_at?` | Use an approved saved batch or selected enquiries. Record explicit launch and audit pause, resume and cancellation. No dialing during preview or import. |
| `campaign_entries` · E98 | `campaign_id, enquiry_id, import_row_id?` | UQ (B, campaign_id, enquiry_id). A linked row must belong to the selected batch and enquiry. Keep exclusions visible. |
| `lead_trigger_decisions` · E95 | `employee_assignment_id, source_event_id?, campaign_entry_id?, enquiry_id?, callback_revision_id?, decision, reason, checked_at` | Exactly one input. Match the assignment’s source for Instant or campaign for Bulk. Store each check. Require the matching enquiry and callback revision on acceptance. A hold or exclusion cannot authorize dispatch. |

**Lifecycle.** Keep the reviewed audience and launch decision together. Move a draft to running only after explicit authorization. Recheck eligibility when resuming a paused campaign. Completion and cancellation close new campaign starts. Reconcile submitted attempts against the original assignment and refer any outstanding customer promise to staff. Index entries by (B, campaign_id, enquiry_id) and decisions by (B, employee_assignment_id, checked_at).

**Prevent duplicate calls.** Make an accepted decision unique per source event or campaign entry using separate partial unique indexes in B. Link an accepted trigger to the agreed callback revision. Require a unique accepted trigger per (B, callback_revision_id) and the same assignment on its originating dispatch intent. If a repeated request arrives through another path, record it as a duplicate linked to the original promise. Lock the phone and enquiry using the [existing order](#71-canonical-row-lock-order). Reuse an existing promise for the same evidenced request, even across sources. Never create a second attempt for a replay, a campaign resume or an unresolved provider result. Only the existing retry rules can authorize another ordinal.

**Before dialing.** Verify an immediate request for Instant or the approved purpose and timing for each Bulk entry. Recheck current assignment, source or campaign state, stops, route, coverage, time, funding and attempt limits at dispatch. Hold work if any check fails. A later requested time goes through scheduling. A test form can reach only an approved staff line. Trace its evidence separately from customer results and charges.

### Phases 11–12 · Billing and reporting

Use the original assignment for employee, mode, source and campaign filters in Phase 12. In Phase 11 sum reservations and settled usage once against the business term, including concurrent calls by different employees. A new employee does not create a staff seat, subscription, wallet, allowance or extra managed number. A refund or plan change keeps the original call attribution.

### Design checks

- Save Inbound, Instant and Bulk employees plus a second Instant employee in the same business. Allow different sources. Reject a second mode on one employee, a cross-business link or overlapping assignments to one source, campaign or inbound route.
- Race an Instant event and a Bulk entry for the same request. Verify one accepted promise, reservation and initial attempt. Pause one employee and confirm unrelated employees stay available within shared limits.
- Change a script or voice after rehearsal. Reject stale approval and verify the previous call still references its original version. Verify that one call with two languages and three answers still contributes one call and one set of charges.
- For legacy records, attach an employee only when the original revision and assignment are provable. Keep unmatched history clearly unattributed. Compare call totals, open promises and balances before and after migration and rollback.

# 5. Example records

## Callbacks

| Field | Example | Reason |
|---|---|---|
| `id` | `cb_17` | Stable promise identifier |
| `contact_id` | `contact_kavya` | Customer matched after verification |
| `due_at` | `2026-12-23T11:30:00Z` | 5 pm IST |
| Enquiry | Weekend Excel enquiry for Kavya | One current callback with one demo objective |
| Commitment outcome | Fulfilled | Confirmed appointment resolves the only agreed purpose |
| Scheduled work | Cancelled before submission | No 5 pm dial and no unresolved attempt |
| Accepted revision | 1 | Fulfilment appends evidence without inventing a reschedule |

## Appointments

| Field | Example | Reason |
|---|---|---|
| `contact_id` | `contact_kavya` | Same customer |
| `starts_at` | `2026-12-26T05:30:00Z` | Saturday at 11 am IST |
| `owner_id` | `membership_meera` | Staff member responsible |
| Coverage | Admissions team and backup Priya | Named active backup for the interval. A host can follow. |
| `status` | `confirmed` | Booking succeeded |
| `attendance` | `pending` | Confirmation does not prove attendance |

# 6. Constraints and indexes

Illustrative migration fragments assume the tables and status values described above.

```sql
CREATE UNIQUE INDEX subscriptions_one_open
  ON subscriptions (business_id) WHERE ended_at IS NULL;
CREATE UNIQUE INDEX subscription_changes_one_pending
  ON subscription_changes (business_id, subscription_id) WHERE state = 'pending';
CREATE UNIQUE INDEX agreement_one_active
  ON billing_agreements (business_id, subscription_id) WHERE status = 'active';
CREATE UNIQUE INDEX invoice_one_unresolved_attempt
  ON payment_attempts (business_id, invoice_id)
  WHERE state IN ('created', 'pending', 'unknown');

CREATE UNIQUE INDEX gateway_event_once
  ON gateway_events (gateway_account_id, external_event_id);
CREATE UNIQUE INDEX usage_source_once
  ON usage_events (business_id, feature_id, source_key);
-- With btree_gist installed and non-null boundaries.
ALTER TABLE subscription_terms
  ADD CHECK (period_start < period_end),
  ADD CONSTRAINT term_period_unique EXCLUDE USING gist
  (business_id WITH =, subscription_id WITH =,
   tstzrange(period_start, period_end, '[)') WITH &&);

CREATE UNIQUE INDEX action_receipts_one_request
  ON action_receipts (business_id, operation_kind, request_key);

CREATE INDEX jobs_ready ON jobs (due_at, priority)
  WHERE status = 'pending';
```

**Constraints to review before physical design.** Replace the former contact-only uniqueness and single intent per revision with the following independent checks. These supersede the original illustrative fragments.

- Enquiry uniqueness covers the active business, contact and offer. Serialize first creation even if no enquiry exists. Active callback uniqueness is per enquiry. Waiting, held and attempting are active. A staff escalation retains the original obligation and prohibits another automated promise until disposition.
- Each business, callback, accepted revision and attempt ordinal has at most one authorization. Also enforce one current or unknown outbound occupancy per business phone. A late status from one ordinal never authorizes a second. Do not use a provider ID returned later as the pre-submission key.
- Protect each effective objective disposition, reservation allocation and usage adjustment against duplicate receipts. Require one accepted settlement per invoice and per capture, independent of the number of observed captures. One merchant capture may have several bounded refunds.
- Preserve attendance, purchase evidence, source acquisition, immutable enquiry enrollment and contributions independently. Use E64–E69 to reconcile reporting. Apply the [V1 campaign rules](#v1-phase-10--instant-and-bulk) before each launch and attempt.

## 6.1 Proposed PostgreSQL uniqueness checks for business records

These examples assume only accepted obligations enter `callbacks`. Open records have a null `closed_at` until final disposition, including retry waits, holds and outstanding staff escalation. An unresolved occupancy has a null `released_at`, even after the callback closes. All indexed identifiers and ordinals must be non-null. Constrain the revision to its own callback and business with a composite foreign key. The database must verify that the phone belongs to the business. Column names are proposed until the record contract is approved.

```sql
CREATE UNIQUE INDEX enquiries_one_active
  ON enquiries (business_id, contact_id, offer_id)
  WHERE closed_at IS NULL;

CREATE UNIQUE INDEX callbacks_one_active_per_enquiry
  ON callbacks (business_id, enquiry_id)
  WHERE closed_at IS NULL;

CREATE UNIQUE INDEX dispatch_intents_one_per_attempt
  ON dispatch_intents (business_id, callback_id, callback_revision_id, attempt_ordinal);

CREATE UNIQUE INDEX phone_occupancy_one_unresolved
  ON phone_occupancy (business_id, phone_id)
  WHERE released_at IS NULL;
```

The attempt index deduplicates one ordinal on its accepted revision. Under the callback lock also enforce a monotonic attempt count and the approved cap across revisions. A new revision never resets the count. Hold the phone through uncertainty and release only on definitive evidence. No index can determine eligibility or provider outcome.

Before adoption, race two transactions for each key in disposable PostgreSQL. Expect one winner within a business and independent success for another tenant. Repeat after genuine enquiry closure, during staff escalation, with a distinct authorized retry and after a timeout followed by rescheduling. Check AT-01–02, AT-08–09, AT-E03 and AT-E11. These examples have not been executed.

# 7. Transactions and recovery

## 7.1 Canonical row-lock order

All API, worker, replay and administrative paths touching the same records use one ordered lock plan in `packages/db`. For phone workflows the relative order remains **phone_numbers → contacts → callbacks**. The expanded review order below includes policy, billing and access paths. Conceptual entries apply to their eventual owning rows. Acquire only touched rows and avoid a business-wide exclusive lock for routine calls. Acquire only needed rows, in the following fixed order. Sort multiple rows of a table by (business_id, immutable primary key), ascending, including both old and new phone IDs during a move.

| Rank | Rows in acquisition order |
|---|---|
| 0 | businesses → users → platform_grants → memberships → limit_revisions → invitations → staff_reasons → lead_sources → languages → business_languages → provider accounts → verification applications → virtual lines → rentals → provisioning operations → route bindings → route_limit_revisions → callback_policies → speech_capabilities → gateway_accounts → gateway_customers |
| 1 | phone_numbers |
| 2 | contacts → contact_phones → enquiries → pilot assignments → offers → enquiry_purposes → ai_employees → knowledge_versions → knowledge_sources → knowledge_documents → document_versions → employee_knowledge_access → release_documents → knowledge_chunks → knowledge_embeddings → release_languages → content_items → content_translations → capture_fields → route_languages → script_rehearsals → release_decisions → employee_assignments → source_events → campaigns → campaign_entries |
| 3 | callbacks → callback revisions → objectives → resolution facts → lead_trigger_decisions |
| 4 | calendar resources → slot_holds → appointments → calls → sessions → session_languages → captured_answers → verification evidence → confirmation_choices → booking_confirmations → confirmation_events |
| 5 | permissions → suppressions → policy_decisions |
| 6 | subscriptions → subscription_terms → subscription_changes → billing_agreements → usage reservations → usage_events → usage_ledger → supplier funding pools → supplier exposure allocations |
| 7 | invoices → invoice_lines → payment_attempts → captured payments → payments → refunds → gateway_events |
| 8 | jobs → indexing_jobs → dispatch_intents → phone occupancy → review_tasks |
| 9 | action_receipts → audit_log → billing_audit → outbox |

Use a single database helper to sort and deduplicate keys, acquire the strongest needed lock first, and reject a request for an earlier rank or lower key. Include implicit writes, foreign-key checks and triggers in lock reviews. Never use a join's query plan as a lock-order guarantee. Lock parent rows before inserting absent children. Constraints remain the final guard for concurrent inserts.

| Operation | Required behavior |
|---|---|
| Stop or emergency replay | After any required access rows, lock the business phone before affected contacts and callbacks in stable order. Block that number, cancel matching jobs and invalidate unsent intents. Do not change a different phone’s promises. |
| Create, replace or cancel | Discover candidate IDs without locks. Lock all affected phones, then the contact, active enquiry and current callback. Recheck links, suppression, proposal and revision. Serialize new enquiry creation by contact and offer, then callback creation on the active enquiry. |
| Inbound hold or booking | After required access rows lock the phone. Lock identified contacts and matching callbacks before appointment or session rows when needed. Reacquire in order after every calendar round trip. |
| Dispatch | Finish the isolated queue claim transaction before taking any business locks. After screening, start a fresh ordered transaction including any access rows before the phone. Revalidate the gate generation, policy, lease and revision before authorization. |
| Access, quota and cash | Discover keys before mutation. Recheck business, seats, term and usage in order. Lock invoice before settlement and the affected capture before refunds. Claim incoming event separately and finish the claim before business locks. |
| QA or staff reassignment | Discover current owner and cause without taking the task lock. Validate memberships and linked records before task mutation. |

Include implicit parent locks for each final storage mapping. If a new write path needs an unranked relation, review its entire acquisition order before acceptance. ARC07 also covers access revocation during dispatch, two seat accepts for one place and refund versus settlement.

If discovery was stale or another earlier key is needed, roll back, rediscover and restart. No job-first transaction can later lock a phone. Never skip policy rows or call a remote service while holding a database lock.

On `40P01` or `40001`, retry the **entire local transaction** at most twice with jitter within the caller deadline and the same operation key. Never replay a provider side effect. For an ambiguous commit check the receipt first. A timed-out lock never implies permission. If an opt-out cannot be confirmed in time, invoke emergency capture immediately. Hold other affected work and record the failure.

See PostgreSQL on [consistent lock order](https://www.postgresql.org/docs/current/explicit-locking.html) and [transaction retry](https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html).

## 7.2 Dispatch and recovery

**Claim work.** For dispatch only, require current [gate evidence](SYSTEM_DESIGN.md#45-dispatch-recovery-gate) and bind the job lease to that generation. In a short transaction, select due work in priority and due-time order using `FOR UPDATE SKIP LOCKED`. Write the lease owner, claim token and expiry before releasing locks. Require the current token on completion. Use [PostgreSQL row skipping](https://www.postgresql.org/docs/current/sql-select.html) only to claim queue entries. Never skip a locked suppression, entitlement or booking row to make a policy decision.

**Authorize one attempt.** External screening runs outside the claim transaction. Before submission, lock the same business phone used for stops. Recheck lease, callback revision, inbound holds, suppression, eligibility freshness, current time, capacity and budget on the primary. Reject a pending stop barrier or another unresolved phone attempt across all revisions. Persist the phone reservation and current gate generation with the distinct attempt authorization and earmark its share of the existing commitment reservation in the same transaction. Check remaining permitted attempts and grace expiry. Never charge the same allowance twice. If any check fails, skip or hold with a reason. Never use the voice provider's later attempt ID as the local uniqueness guard.

**Resolve the race.** A stop committed before authorization blocks the dial. Invalidate pending intents when a stop arrives and check for cancellation immediately before sending. A stop racing with an in-flight submission can require provider cancellation. Keep the number blocked even if cancellation fails. If a worker crashes after a request may have left the process, keep the attempt unknown and reconcile by stable reference. Expired leases do not authorize another submission. If the provider cannot establish the result, assign review.

**Outbox recovery.** Write the event in the same transaction as the change. Deliver after commit, acknowledge with the current claim token and retain the consumer receipt. A crash between delivery and acknowledgement can repeat a message. Use an event and destination key for deduplication and reconcile uncertain side effects. See [transactional outbox guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) and [ADR 001](ADR_001_MODULAR_MONOLITH.md).

**Emergency replay.** Reuse action_receipts with a unique (business_id, operation_kind, request_key) and a trusted phone binding. Reject a mismatched payload for the same key. Commit the suppression, affected cancellations, receipt, audit and outbox atomically. Reconcile the independent recovery record and delete the SQS message only after commit. Replays after an uncertain commit must check the existing receipt and current suppression. Missing or contradictory evidence keeps dispatch closed pending review.

**Stop requests outrank all other actions.** The synchronous opt-out tool saves a business-wide phone block and cancels queued sales jobs in one transaction. Acknowledge only after commit and independently recoverable capture. Attempt to cancel pending carrier legs where supported. In a write outage, block outbound processing, capture the request using an independent durable fallback and alert the manager. If fallback capture cannot be verified, keep dispatch stopped until [independent recovery and reconciliation](../05-operations/RUNBOOK_RECOVERY.md) prove completeness.

**Booking integrity.** Before confirming each revision require the staffed team and exactly one named backup with active membership for the booked interval. The diagram permits no backup on a draft only. Hold both uncertain intervals during a move. Loss of coverage escalates to staff. Acquire a temporary slot hold, recheck free/busy and create the calendar event with a stable client-generated event ID. On timeout, query that ID before another write. Block the related callback while the booking is uncertain. Reconcile externally edited events and escalate conflicts. Avoid exposing the prospect’s phone or conversation in a public event title.

# 8. Retention

**Data safeguards.** Keep database access private, encrypt connections and storage, restrict secrets by environment and mask phone numbers in logs. Default raw recording storage off. Drop unneeded transcript fields on receipt. Require a retention schedule and audited export and deletion procedures. Use an independent encrypted Amazon SQS queue for emergency opt-outs. During outages and on restart follow the shared [dispatch recovery gate](SYSTEM_DESIGN.md#45-dispatch-recovery-gate). Empty polls alone cannot resume dialing. Test restoration before launch and monthly thereafter. AWS documents five-minute restore increments for seven days. The single app host and standard database remain single points of failure. [Lightsail restore guide](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-creating-a-database-from-point-in-time-backup.html)

# 9. Managed line and supplier funding design

These are provisional extensions for [E79–84](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#514-managed-telephony-and-supplier-funding-proposed). Keep them outside the initial migration until the provider contract and retention model are agreed.

| Responsibility | Proposed representation and safeguards |
|---|---|
| Provider scope | Extend provider accounts with supplier, environment, external ID, billing owner, parent reference and optional tenant scope. A tenant child belongs to exactly one business. Restrict platform funding data to platform grants. Store credential references only. |
| Verification | Version submissions with business, provider scope, requirements version, external application ID, outcome, expiry and restricted evidence reference. Never place documents in sales history, job payloads or general logs. |
| Virtual line and rental | Keep provider line identity separate from customer phone_numbers. Track rental periods, billing account, verification, rate, currency, due date, observed status and end evidence. One open rental per resource. A reused number string alone cannot join histories. |
| Assignment | Extend deployments and route_assignments with the managed resource, version, purpose and effective interval. Exclude overlapping inbound assignments for the same provider line and concurrent active pilot inbound lines for one business. Preserve historical versions for original calls. |
| External operation | Unique request per environment, provider account, business, action and key, with immutable fingerprint. Serialize pending acquisitions per business and resource. Keep unknown outcomes in that constraint until resolved. |
| Funding | Keep dated credit or limit observations, replenishment evidence, protected rental/call allocations and actual charge facts distinct. Deduplicate external receipts within supplier, account and environment. Retain separate actual transactions and linked corrections. |

Tenant-owned links require matching business keys. Validate the approved parent-to-tenant relationship separately. A shared funding pool never grants access to another tenant's records. Bind commitments to both their customer reservation and any supplier allocations. Keep original terms on delayed charges.

**Concurrency example** · Lock the relevant funding pools in stable account and currency order under §7.1. Recalculate available headroom including concurrent reservations. For a replacement, preserve unknown prior exposure while reserving only the additional verified requirement. Commit the promise, both funding decisions and work together or decline the change. A stale provider observation blocks dependent work. Use the outbox for external effects and reconcile before safe release. Rebuild exposure after restore before accepting new work.

---

# 10. Target PostgreSQL + pgvector ER Architecture (12-Phase Plan)

This target ER model aligns the PostgreSQL + `pgvector` schema to the 12-phase **reachOut** AI Voice Employee platform, enforcing composite `(business_id, id)` foreign keys, shared-phone household privacy, idempotent credit ledgers, and a single agent engine for text chat and voice.

## 10.1 Core ER Diagram

```mermaid
erDiagram
    BUSINESS ||--o{ MEMBERSHIP : has
    MEMBERSHIP ||--o{ ROLE_GRANT : receives
    ROLE_GRANT |o--o{ ACCESS_DECISION : evaluated_for
    EMPLOYEE_VERSION ||--o{ ACCESS_DECISION : governs
    EMPLOYEE_VERSION ||--o{ EMPLOYEE_KNOWLEDGE_ACCESS : scopes
    EMPLOYEE_VERSION ||--o{ EMPLOYEE_TOOL_PERMISSION : scopes
    USER ||--o{ MEMBERSHIP : holds
    USER ||--o{ REFRESH_TOKEN : rotates
    BUSINESS ||--o{ AI_EMPLOYEE : owns
    BUSINESS ||--o{ LEAD : manages
    BUSINESS ||--o{ CONSENT_OPT_OUT : enforces
    BUSINESS ||--o{ PHONE_NUMBER : leases
    BUSINESS ||--o{ CONNECTOR : configures
    BUSINESS ||--o{ KNOWLEDGE_SOURCE : owns
    MEMBERSHIP ||--o{ KNOWLEDGE_SOURCE : manages
    BUSINESS ||--|| WALLET : has

    AI_EMPLOYEE ||--o{ EMPLOYEE_VERSION : tracks
    AI_EMPLOYEE ||--|| EMPLOYEE_VOICE_CONFIG : uses
    VOICE_CATALOG ||--o{ EMPLOYEE_VOICE_CONFIG : defines

    AI_EMPLOYEE ||--o{ EMPLOYEE_KNOWLEDGE_ACCESS : accesses
    KNOWLEDGE_SOURCE ||--o{ EMPLOYEE_KNOWLEDGE_ACCESS : granted_to
    KNOWLEDGE_SOURCE ||--o{ KNOWLEDGE_DOCUMENT : groups
    KNOWLEDGE_DOCUMENT ||--o{ DOCUMENT_VERSION : retains
    EMPLOYEE_KNOWLEDGE_ACCESS ||--o{ RELEASE_DOCUMENT : selects
    DOCUMENT_VERSION ||--o{ RELEASE_DOCUMENT : pins
    DOCUMENT_VERSION ||--o{ KNOWLEDGE_CHUNK : splits_into
    KNOWLEDGE_CHUNK ||--o{ KNOWLEDGE_EMBEDDING : represents
    EMBEDDING_MODEL ||--o{ KNOWLEDGE_EMBEDDING : produces
    KNOWLEDGE_SOURCE ||--o{ INDEXING_JOB : queues
    DOCUMENT_VERSION |o--o{ INDEXING_JOB : processes
    RELEASE_DOCUMENT ||--o{ KNOWLEDGE_CITATION : authorizes
    KNOWLEDGE_CHUNK ||--o{ KNOWLEDGE_CITATION : supports
    MESSAGE ||--o{ KNOWLEDGE_CITATION : cites

    AI_EMPLOYEE ||--o{ EMPLOYEE_TOOL_PERMISSION : allows
    CONNECTOR ||--o{ CONNECTOR_TOOL : exposes
    CONNECTOR_TOOL ||--o{ EMPLOYEE_TOOL_PERMISSION : assigned_to

    AI_EMPLOYEE ||--o{ OUTCOME_RULE : defines
    AI_EMPLOYEE ||--o{ CAMPAIGN : runs
    CAMPAIGN ||--o{ CAMPAIGN_ITEM : queues
    LEAD ||--o{ CAMPAIGN_ITEM : targeted_by

    AI_EMPLOYEE ||--o{ CONVERSATION : handles
    LEAD |o--o{ CONVERSATION : participates_in
    EMPLOYEE_VERSION ||--o{ CONVERSATION : pins
    CONVERSATION |o--o{ ACCESS_DECISION : records

    CONVERSATION ||--o{ MESSAGE : contains
    CONVERSATION ||--o{ TOOL_EXECUTION : logs
    CONVERSATION ||--o| CALL_SESSION : upgrades_to
    PHONE_NUMBER ||--o{ CALL_SESSION : routes

    WALLET ||--o{ CREDIT_TRANSACTION : records
    CONVERSATION ||--o{ USAGE_EVENT : bills
```

A draft chat or anonymous enquiry can start without a lead. A decision may have no matching grant, for example after revocation. Staff role grants belong to one membership. A caller has no staff membership. Scope document and tool permissions to the same business, employee and revision. Check the current source, audience, operation, grant expiry and connection again before use. Keep the reason, actor, version, time and masked result for each allowed or denied action.

## 10.2 Hardened Table Guarantees

1. **Identity and business membership.** Local sign-in uses a password and session records. The production target uses Resend email OTP, authenticator MFA for privileged roles and verified recovery. Scope each membership grant to the selected business. Keep platform grants separate. Recheck current membership and revoke sessions when required. The diagram represents session renewal logically. It does not require a second session store.
2. **Composite Foreign Keys for Tenant Isolation:** All tenant-scoped parent tables carry `UNIQUE (business_id, id)`. Child and join tables (`employee_knowledge_access`, `employee_tool_permissions`, `conversations`, `tasks`, `campaign_items`, `call_sessions`) carry `business_id` and enforce composite FKs `(business_id, <parent>_id)` to block cross-business linking at the DB level.
3. **Shared Phone Numbers vs. Per-Person Leads:** `leads` has **no** unique constraint on `(business_id, phone_number)` so household members can share a phone without sharing history. `consent_and_opt_outs` suppresses by `(business_id, phone_number, channel)` across everyone sharing that number.
4. **Caller Verification & Test Isolation:** `conversations` includes verification evidence scoped to speaker, action, session and expiry (gating private `customer_memories` and `leads` history on inbound calls) and `is_test_rehearsal (bool)` (keeping test calls out of live `Performance` funnels by default).
5. **Script Variable Linting & Job-Specific Outcomes:** `employee_versions` includes `pre_call_variables_json` (for linting hardcoded amounts like `₹5000`); `outcome_rules` includes `criteria_description` so outcome labels (`Qualified`, `Interested`, `Callback`, `Not interested`) are editable per job.
6. **Campaign Queue & Idempotent Ledger:** `campaign_items (id, business_id, campaign_id, lead_id, status, attempt_count, next_retry_at, skip_reason)` tracks per-lead dialing state with `INDEX (status, next_retry_at)`. `wallets` includes `version` for concurrency, and `credit_transactions` enforces `UNIQUE (business_id, idempotency_key)`.
