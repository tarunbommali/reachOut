# reachOut
## PostgreSQL Schema & Database Design Document

**Version:** V1.0\
**Database:** PostgreSQL (+ `pgvector` for Phase 4 RAG)\
**Query Builder:** Kysely (`backend/db`)\
**Validation:** Zod (`@reachout/contracts`) + PostgreSQL Constraints\
**Primary Tenant:** Business (`business_id`)\
**Development schema** · [backend/db/schema.sql](../../backend/db/schema.sql)

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [API Design](API_SPECIFICATIONS.md) · [Low-level design](REACHOUT_LLD.md) · [Feature List](../../FEATURE_LIST.md)

**Quick navigation:** [Core schema](#31-core-schema-by-workflow) · [Entity relationships](#4-relationships) · [Language schema](#46-language-schema) · [Admin settings](#48-admin-settings) · [Constraints](#6-constraints-and-indexes) · [Row-lock order](#71-canonical-row-lock-order) · [Target ER](#101-core-er-diagram)

---

# 1. Purpose

[schema.sql](../../backend/db/schema.sql) defines the tables, constraints, indexes and seed data installed today. This document also describes planned tables. Extend `schema.sql` incrementally as each [work package](../work-packages/README.md) (`WP02`–`WP13`) is implemented, and check the SQL file for what exists today.

The dev launcher runs `npm run db:init` against the `reachout-db` Docker database before starting the servers. The [installer](../../backend/db/src/setup.ts) takes a transaction lock, installs the schema in an empty namespace and records its SHA-256 checksum in `operations_instance.schema_checksum`. Windows line endings are normalized. Setup rolls back on failure. An identical repeat preserves all rows.

The API and worker require the same checksum. Setup refuses an unknown or different installation. A checksum verifies the installed file version, but cannot detect manual edits to live tables. Back up retained data and plan a separate transfer. Follow the [development reset rules](../../CONTRIBUTING.md#database-changes-during-development) only for disposable databases.

Employee creators, revision authors and billing owners reference the same `memberships(business_id, user_id)` pair. Saving an employee checks the current user, role, business and membership in the transaction. Deactivate a member to revoke access while preserving the original author on every revision. The database rejects a different business’s author and prevents deletion of a referenced membership.

Staff requests use `business_receipts` with a business and membership key. Emergency stop recovery has no staff login. Its `stop_recovery_receipts` reference the business and use a unique request key for each business. Keep independent stop evidence available through database restore. The worker deletes up to 100 expired `import_reviews` per pass and can [recover local stops](../LOCAL_TESTING.md). It never initiates calls.

The target design covers:

- Tenant isolation (`business_id` + composite foreign keys `(business_id, id)`)
- Canonical table names across all 12 phases (check against installed names per package)
- Staff authentication, OTP, MFA, memberships & platform grants
- Shared household phone numbers vs. per-person contacts & enquiries
- Permissions, suppressions (opt-outs), & policy decisions
- AI employees, versions, knowledge base, & `pgvector` RAG storage
- Conversations, call sessions, calendar slot holds, & appointments
- Callbacks, dispatch intents, phone occupancy, & campaigns
- Subscriptions, usage metering, Flex wallets, invoicing, & settlement
- Canonical row-lock ordering, outbox, & recovery

**V1 delivery boundary.** The [stage matrix](../01-product/V1_SCOPE.md#stage-matrix) governs every table. Stage A uses fictional data. Stage B allows approved pilot operations with test billing and separately funded supplier costs. Stage C gates paid service, one active model per business, separate Flex verification, one gateway, and provider refund reconciliation. Console refund initiation and live cold outreach stay outside V1.

---

## Installed schema

The [development schema](../../backend/db/schema.sql) contains 33 tables and one view. These diagrams describe installed foreign keys. A table can exist before a feature is usable. The [conceptual model](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md) describes business rules. Sections 2–11 below describe target constraints and possible storage. Do not create the whole target in advance.

### Accounts and staff work

```mermaid
erDiagram
  operations_instance {
    boolean singleton PK
    uuid instance_id
    text schema_checksum
  }
  users ||--o{ memberships : joins
  businesses ||--o{ memberships : includes
  memberships o|--o{ memberships : backup
  businesses ||--o{ invitations : offers
  memberships ||--o{ invitations : issues
  users o|--o{ invitations : receives
  memberships o|--o{ invitations : recipient
  business_receipts o|--o| invitations : acceptance
  businesses ||--o{ staff_reasons : defines
  memberships o|--o{ staff_reasons : authors
  staff_reasons o|--o{ task_assignment_events : explains
  users ||--o{ auth_sessions : owns
  businesses o|--o{ auth_sessions : active_context
  users o|--o{ auth_audit_logs : actor
  businesses o|--o{ auth_audit_logs : scope
  businesses ||--o| business_operations : settings_and_stops
  businesses ||--o{ business_leads : owns
  business_leads ||--o{ business_enquiries : receives
  memberships o|--o{ business_enquiries : assigned
  business_enquiries ||--o{ business_tasks : requires
  memberships o|--o{ business_tasks : owns
  business_tasks ||--|{ task_assignment_events : versions
  memberships ||--o{ task_assignment_events : actor
  memberships o|--o{ task_assignment_events : previous
  memberships o|--o{ task_assignment_events : next
  business_tasks ||--o{ callback_reschedules : changes
  memberships ||--o{ callback_reschedules : requests
  memberships ||--o{ import_reviews : prepares
  memberships ||--o{ business_receipts : requests
  businesses ||--o{ stop_recovery_receipts : recovers
```

- `memberships.id` identifies a role in a business. One user can have at most one membership per business. An active session alone is insufficient. Recheck the current user, business, membership, permission and assignment.
- Lead, enquiry and task keys are `(business_id, id)`. A pipeline reference is separate from a callback UUID. A deferred foreign key requires the current task event at commit. Reschedules have their own history.
- **WP02 ownership.** Each callback starts with an eligible assignee. During emergency recovery `business_tasks.assigned_to` is null. The matching `task_assignment_events` row has a null `to_id` on entry or null `from_id` on exit. Only a later `Staff coverage` event may have a missing endpoint. The first event has no previous assignee. Pipeline enquiries use `assigned_member`. Recovery is a queue, never a fabricated membership.
- **One transaction.** [Membership changes](../../backend/db/src/operations.ts) use the business access lock shared with [callback writes](../../backend/db/src/assigned-work.ts). Move open work, increment versions, append history, revoke affected sessions and clear that member’s import reviews together. Keep `due_at` unchanged. The business revision invalidates older handoff previews. Assignment retries use the unique business, actor and request key.
- [Invitation storage](../../backend/db/src/invitations.ts) reads and writes `invitations`. A partial unique index permits one pending offer per business and normalized email. Composite recipient and receipt keys prevent cross-business links. The acceptance generation distinguishes a current grant from a historical receipt. [Phase 4](../work-packages/wp03-team.md#phase-4-invitation-lifecycle) uses the business lock for lifecycle changes. Issuance never creates a password, user or membership. Acceptance inserts or reactivates the unique grant, records the actor-scoped receipt and links the invitation to the resulting generation in one transaction. A replacement closes its predecessor before issuing a fresh ID. Legacy JSON is read-only.
- `staff_reasons` seeds four access choices, four transfer choices and protected staff coverage for each business. Assignment events retain the label snapshot alongside the scoped reason ID. The database clears `manage_transfer_reasons` when a Manager loses that role or becomes inactive. No new permission is exposed yet.
- `business_operations` holds changes, stops and import history in JSON. Reviews expire independently. Receipt keys include business, membership and request key for staff, or business and request key for emergency recovery. Recheck authorization before replay.
- `operations_instance` is the single installation record, outside the tenant graph. The independent local stop journal must survive database recovery.

### Employee drafts and money

```mermaid
erDiagram
  businesses ||--o{ ai_employees : owns
  memberships ||--o{ ai_employees : creates
  ai_employees ||--|{ employee_revisions : versions
  memberships ||--o{ employee_revisions : authors
  ai_employees ||--o| employee_voice_config : configures
  voice_catalog ||--o{ employee_voice_config : supplies
  ai_employees ||--o| employee_scripts : scripts
  ai_employees ||--o{ employee_training_sources : drafts
  ai_employees ||--o{ employee_actions : configures
  ai_employees ||--o{ employee_outcome_rules : specifies
  businesses ||--o{ business_lines : holds
  business_lines o|--o{ ai_employees : assigned
  businesses ||--o{ employee_campaigns : owns
  ai_employees ||--o{ employee_campaigns : bulk_only
  businesses ||--o{ employee_leads : owns
  employee_campaigns o|--o{ employee_leads : groups
  employee_leads ||--o{ employee_call_logs : subject
  employee_revisions ||--o{ employee_call_logs : pins
  business_lines ||--o{ employee_call_logs : carries
  businesses ||--o| wallets : holds
  businesses ||--o| subscriptions : subscribes
  businesses ||--o| workspace_billing : settings
  memberships ||--o{ workspace_billing : owner
  businesses ||--o{ credit_transactions : records
```

- Employee identity is `(business_id, employee_id)`. Its fixed mode is `trigger_mode`. The current revision must exist at commit. Store each revision with its original author and keep the current script and configuration in the same transaction. Configuration and script keys allow at most one current row each.
- Campaigns, employee leads and call logs are storage for future routing. A draft creates none of them. `employee_leads.lead_id` is text and has no FK to the UUID in `business_leads`. Establish a verified link before routing. Never join by name, phone suffix or a cast alone.
- Signup creates a wallet and trial subscription. `wallets` uses integer paise. `workspace_credit_balances` is a view aggregating decimal `credit_transactions.amount`. It does not establish spendable INR. Agree on units, rounding and reconciliation before any debit. Never add both balances.

## Storage decisions by package

Use this table before changing a column or adding a table. Each row identifies a decision to verify. Only the [installed schema](#installed-schema) describes current storage.

| Package | Reuse first | Decide and prove with its acceptance cases |
|---|---|---|
| WP01 | Register and generated snapshot | No business schema change. Compare 122 IDs and access. |
| WP02 | Business leads, enquiries, tasks, membership, sessions, assignment events and reschedules | Extended `schema.sql` for recovery and coverage history. [Fresh setup, conflicts, restart and replay passed](../06-planning/PROJECT_STATUS.md#wp02-verification). Verify retained installations separately. |
| WP07 | Businesses and auth audit | Decide how pending status, policy versions and masked change history fit. Prove suspension preserves stop intake. |
| WP03 | Memberships, invitations, staff reasons and assignment events | [Phase 2](../work-packages/wp03-team.md#phase-2-database-foundation) installs relational storage. Follow the [retained upgrade procedure](../../CONTRIBUTING.md#database-changes-during-development) for the supported baseline. |
| WP04 | Business profile and operations | Check locale availability, one default, time zone, staffed hours and offer version ownership. |
| WP05 | Business leads and enquiries | Separate phone identity from people, scope sources and purposes, and preserve obligations and stops through closure. |
| WP06 | Employee revisions, script and child rows | Preserve draft versions. Decide whether a release needs its own immutable approval pointer. |
| WP08 | Wallet, subscription and credits | Reconcile units and holds before extending the ledger. Reject duplicate settlement, overspend and mixed periods. |
| WP09 | Users, sessions, memberships, reviews and receipts | Give OTP, MFA recovery and platform authority explicit lifecycle and expiry. Preserve import selection, revision and replay evidence. |
| WP10 | Operations, stop receipts and task history | Check evidence retention, number scope, overlapping holds and unknown provider results. Appointments need their own identity. |
| WP11 | Saved employee revision, sources, actions and outcomes | Define session ownership, ordered turns, tool decisions, confirmation, receipts and revision-specific evaluations. A draft action grants no execution rights. |
| WP12 | Audit events and verified business facts | Decide how to deduplicate purchases, preserve attribution, mask incidents and retry delivery without duplicate notifications. |
| WP13 | WP08 reconciled ledger and accepted terms | Pin merchant, business, event, currency, amount and original capture. Retain invoice corrections and unmatched provider evidence. |
| Deferred Integrations | Business account grants | Review connector scopes, revocation, calendar event identity and reconciliation before external writes. |
| Deferred RAG | Draft training sources | Follow [knowledge storage](#phase-4-knowledge-storage). Version originals, access, chunks and embeddings. Verify withdrawal across search and citations. |
| Deferred Voice | Employee revisions, lines and routing tables | Check staff-line approval, line assignment, verified caller, occupancy, terminal outcome and charge evidence before live routing. |

### Review before a schema change

1. Walk through creation, reading, editing, cancellation, expiry, deletion or retention, recovery and denied access with two businesses. Identify which record owns each decision and which values are derived.
2. Use a new **row** for another instance of the same fact. Add a **column** for a single value with the same owner and lifecycle. Consider a **table** for repeated facts, independent security, expiry, history, many-to-many links or concurrent updates. Reuse an existing relation when its meaning and guarantees match. A display-only change may need no SQL.
3. In the existing brief, record keys, optionality, uniqueness, deletion behavior, tenant checks, retry key, version, transaction boundary, money/time units, sensitive fields, retention and expected queries. Choose indexes against those queries. Define how a failed write rolls back and how an unknown external result is reconciled.
4. Only when implementing that feature, update [schema.sql](../../backend/db/schema.sql), affected types and repositories, the installed ER diagram, contracts and tests together. Check clean installation, unchanged repeat setup, conflict, isolation, restart and restore. Never reset retained data. A changed checksum requires a fresh disposable target or a separately reviewed preservation plan.

# 2. Database Design Principles

- **Business is the tenant:** Scope every business record by `business_id` with composite keys `(business_id, id)` and composite foreign keys `(business_id, parent_id)`. Platform grants, `languages`, `voice_catalog`, `embedding_models`, `plans`, and `payment_gateways` are global.
- **One owner per fact.** Use installed names in executable queries. Resolve target names and ownership in the package before extending storage.
- **Separate phone numbers from identity:** Store `phone_numbers` independently. A household can share a phone without sharing `contacts`, `enquiries`, or private history; `suppressions` follow `phone_numbers`.
- **Explicit time and money units:** Store timestamps as `timestamptz` (UTC) and monetary amounts as integer **paise** (`amount_paise`). Never store floating-point currency.
- **Separate outcomes from evidence:** Keep `call_sessions` separate from `attendance_assessments` and `purchases`.
- **Persist work with state:** Persist the expected `revision`, `action_receipts`, and `outbox` records together in the same PostgreSQL transaction. Keep external provider calls outside database locks.

## 2.1 Conceptual boundary before storage

[Business rules §§17–19](../02-domain/BUSINESS_RULES.md#172-conceptual-entity-architecture) define ownership, cardinality, and legal transitions. Review BD01–BD18 before freezing affected constraints. Live cold dispatch is outside V1.

| Business constraint | Canonical PostgreSQL representation and review test |
|---|---|
| Route, call and verified identity | Retain assignment revision on `call_sessions`. Ensure one active business per environment, account, workspace, line, and deployed configuration. Check `verification_proofs` against session, phone link, staff membership, action, and expiry. C01–02 |
| Enquiry, contact and measurement | Preserve `source_references` and `enquiry_purposes` across multiple calls. Track `pilot_assignments` with immutable evidence. `purchases` references its source independently of `appointments` and `subscriptions`. H02, H07–09 |
| Promise and resolution | Pin each claim, proposal, receipt, and resolution to `business_id`, `objectives`, `contact_phones`, and `callback_revisions`. A non-booking resolution records reason and evidence without an appointment ID. H03 |
| Active outbound reservation | Enforce one authorized, submitted, connected, or uncertain outbound attempt per business phone in `phone_occupancy`, plus distinct attempt uniqueness in `dispatch_intents`. Definitive terminal proof or proven pre-send invalidation releases it. C04–05 |
| Calendar and owner | Bind `slot_holds` and `appointment_revisions` to `calendar_resources`, including move-in-progress and uncertain writes. One open row in `review_tasks` per cause and revision. H04–06 |
| Suppression and incident | Maintain trusted operation evidence outside the restore boundary. Reconstruct post-backup phone references through protected mapping. A restored receipt alone cannot prove a current block. C03 |
| Usage and cash | `usage_events` meters term units; `usage_ledger` and `credit_transactions` record monetary reservations, actual costs, and adjustments. Reconcile additional external captures in `captured_payments` independently of `payments`. H12–13, H17 |

---

# 3. Canonical Table Inventory

**Target design only.** Map these logical names to the [installed records](#installed-schema) before implementation. Reuse `business_leads`, `business_enquiries`, `business_tasks`, `task_assignment_events`, `employee_revisions`, `employee_voice_config` and `auth_audit_logs` where the semantics match. Do not create a second source of truth because a target name differs.

| Owner | Canonical Tables | Key Guarantees |
|---|---|---|
| **Identity & Access** | `users`, `auth_sessions`, `email_login_challenges`, `authenticator_enrollments`, `mfa_recovery_requests`, `platform_grants`, `businesses`, `memberships`, `invitations`, `staff_reasons`, `limit_revisions`, `audit_log` | Global `users` & `businesses`; one `memberships` row per `(business_id, user_id)`; hashed token/OTP verifiers only. |
| **Languages & Providers** | `languages`, `business_languages`, `provider_accounts`, `provider_selections`, `deployments`, `speech_capabilities`, `route_assignments`, `route_languages`, `route_limit_revisions` | Canonical BCP 47 `locale` PK on `languages`; at most one default `business_languages` row per business. |
| **Contacts, Leads & Stops** | `phone_numbers`, `contacts`, `contact_phones`, `offers`, `offer_revisions`, `lead_sources`, `source_references`, `enquiry_purposes`, `enquiries`, `import_batches`, `import_rows`, `permissions`, `suppressions`, `policy_decisions` | Unique `phone_numbers` per `(business_id, normalized_number)`; one active `enquiries` row per `(business_id, contact_id, offer_id)`; phone-level `suppressions`. |
| **Tasks & Staff Work** | `review_tasks`, `task_assignments` | One open `review_tasks` row per `(business_id, subject, revision, reason)`; sequential `task_assignments` preserving original deadline. |
| **AI Employees & Scripts** | `ai_employees`, `employee_versions`, `employee_voice_configs`, `voice_catalog`, `release_languages`, `content_items`, `content_translations`, `capture_fields`, `script_rehearsals`, `release_decisions`, `employee_assignments` | Fixed `mode` on `ai_employees`; immutable numbered `employee_versions`; at most one published version per employee. |
| **Knowledge & RAG** | `knowledge_sources`, `knowledge_documents`, `document_versions`, `employee_knowledge_access`, `release_documents`, `knowledge_chunks`, `embedding_models`, `knowledge_embeddings`, `indexing_jobs`, `knowledge_citations` | Private object keys in `document_versions`; GIN full-text index on `knowledge_chunks`; `pgvector` embeddings in `knowledge_embeddings`. |
| **Tools & Connectors** | `connectors`, `connector_tools`, `employee_tool_permissions` | Server-side secret references only; scoped read/write grants per `(business_id, employee_id, version_id)`. |
| **Conversations, Calls & Calendar** | `conversations`, `messages`, `tool_executions`, `call_sessions`, `call_events`, `session_languages`, `captured_answers`, `verification_attempts`, `verification_proofs`, `calendar_resources`, `appointments`, `appointment_revisions`, `slot_holds`, `attendance_assessments`, `confirmation_choices`, `booking_confirmations`, `confirmation_events` | Unified `conversations` for text chat & voice; `call_sessions` upgrades a conversation to telephony; non-overlapping `slot_holds` on `calendar_resources`. |
| **Callbacks & Campaigns** | `callback_policies`, `callbacks`, `callback_revisions`, `objectives`, `revision_objectives`, `resolution_facts`, `source_events`, `campaigns`, `campaign_entries`, `lead_trigger_decisions`, `dispatch_intents`, `phone_occupancy` | One active `callbacks` row per `(business_id, enquiry_id)`; one `dispatch_intents` row per `(business_id, callback_id, callback_revision_id, attempt_ordinal)`; exclusive `phone_occupancy`. |
| **Billing, Wallets & Usage** | `plans`, `plan_versions`, `features`, `plan_features`, `plan_prices`, `subscriptions`, `subscription_terms`, `subscription_changes`, `wallets`, `credit_transactions`, `usage_reservations`, `usage_events`, `usage_ledger`, `payment_gateways`, `gateway_accounts`, `gateway_customers`, `billing_agreements`, `invoices`, `invoice_lines`, `payment_attempts`, `captured_payments`, `payments`, `refunds`, `gateway_events`, `billing_audit` | Integer paise everywhere; `wallets` with optimistic `version`; idempotent `credit_transactions`; one settled `payments` row per invoice. |
| **Outcomes & Reliability** | `pilot_cohorts`, `pilot_assignments`, `contributions`, `purchases`, `purchase_evidence`, `outbox`, `webhook_inbox`, `action_receipts`, `jobs`, `deliveries`, `delivery_attempts` | Transactional `outbox`, deduplicated `webhook_inbox`, immutable `action_receipts`. |

## 3.1 Core schema by workflow

**Target contracts.** See [actual keys and relationships](#installed-schema) for current behavior. `PK` means primary key, `FK` means foreign key, and `UQ` means unique. Each business-owned table has `PK (business_id, id)` unless a different composite key is shown. Every reference to another business-owned table includes `business_id`. Use `text` for codes, `integer` for revision numbers, `timestamptz` for instants, and explicit `text` enums for states. A question mark (`?`) marks a nullable field.

| Area | Parent and child tables | Constraints |
|---|---|---|
| Access | `users(id, login_email, email_verified_at)`, `businesses(id, name, timezone, access_state)`, `memberships(business_id, id, user_id, role, state)`, `invitations(business_id, id, recipient, role, issuer_membership_id?, issuer_platform_grant_id?, expires_at, accepted_at?)` | `users` and `businesses` have global IDs. One stable user per verified `login_email`. One `memberships` row per `(business_id, user_id)`. Keep `platform_grants` separate. |
| Identity | `phone_numbers(business_id, id, normalized_number)`, `contacts(business_id, id, name, preferred_locale?)`, `contact_phones(business_id, id, contact_id, phone_id, valid_from, valid_to?)` | `UQ (business_id, normalized_number)`. One active link per `(business_id, contact_id, phone_id)`. Stops follow `phone_id`; `preferred_locale` follows `contact_id`. |
| Intake | `offers(business_id, id, name, state)`, `enquiries(business_id, id, contact_id, offer_id, acquired_at, original_owner_id, closed_at?)`, `import_batches(business_id, id, creator_id, request_key, saved_at)`, `import_rows(business_id, id, batch_id, row_number, result, enquiry_id?)` | One active `enquiries` row per `(business_id, contact_id, offer_id)` where `closed_at IS NULL`. One `import_batches` row per `(business_id, creator_id, request_key)`. |
| Permissions | `permissions(business_id, id, phone_id, contact_phone_id, purpose, channel, evidence_ref, valid_from, expires_at, revoked_at?)`, `suppressions(business_id, id, phone_id, scope, started_at, ended_at?)`, `policy_decisions(business_id, id, phone_id, policy_version, checked_at, result, reason)` | `contact_phone_id` must match `phone_id`. A stop in `suppressions` can exist without a contact; a later `permissions` row cannot erase it. |
| Commitments | `callbacks(business_id, id, enquiry_id, owner_id, closed_at?)`, `callback_revisions(business_id, id, callback_id, revision, contact_phone_id, due_at, requested_locale?)`, `objectives(business_id, id, callback_id, purpose)`, `revision_objectives(business_id, callback_id, revision_id, objective_id)` | `UQ (business_id, callback_id, revision)`. Composite FKs include `callback_id`. Resolve each objective separately. |
| Calls | `dispatch_intents(business_id, id, callback_id, callback_revision_id, attempt_ordinal, policy_decision_id)`, `call_sessions(business_id, id, conversation_id, route_assignment_id, dispatch_intent_id?, direction, is_test, started_at, ended_at?)`, `conversations(business_id, id, employee_id, employee_version_id, enquiry_id?, is_test_rehearsal, started_at, ended_at?)` | Inbound calls need no `dispatch_intent_id`. Outbound submissions bind 1:1 to a `dispatch_intents` row. Pin `employee_version_id` before speaking. |
| Calendar | `appointments(business_id, id, enquiry_id, calendar_id, current_revision_id)`, `appointment_revisions(business_id, id, appointment_id, revision, starts_at, ends_at, backup_id, state)`, `slot_holds(business_id, id, appointment_revision_id, calendar_id, occupied_range, state)`, `attendance_assessments(business_id, id, appointment_id, result, actor_id, recorded_at)` | Protect buffered `occupied_range` against overlap on `calendar_id` while `held`, `uncertain`, or `confirmed`. Corrections append rows to `attendance_assessments`. |
| Staff work | `review_tasks(business_id, id, reason, due_at, state, owner_id?)`, `task_assignments(business_id, id, task_id, sequence, membership_id, actor_id, reason, assigned_at)` | One open `review_tasks` row per request, revision, and reason. `UQ (business_id, task_id, sequence)`. Transfers preserve `due_at`. |
| Outcome evidence | `pilot_assignments(business_id, id, enquiry_id, cohort_id, assigned_at, original_owner_id, original_locale?)`, `purchases(business_id, id, contact_id, enquiry_id?, source, reference)`, `purchase_evidence(business_id, id, purchase_id, result, observed_at)` | One enrolment per `(business_id, cohort_id, enquiry_id)`. `UQ (business_id, source, reference)` on `purchases`. |
| Delivery | `outbox(business_id, id, event_type, subject_id, revision, created_at)`, `deliveries(business_id, id, event_id, recipient_id, state)`, `delivery_attempts(business_id, id, delivery_id, attempt_no, observed_at, result)` | One `deliveries` row per `(business_id, event_id, recipient_id)`. `UQ (business_id, delivery_id, attempt_no)`. |

See [usage](#42-subscription-catalogue-contracts-and-usage), [payments](#43-gateways-invoicing-and-settlement), [languages](#46-language-schema), and [supplier funding](#9-managed-line-and-supplier-funding-design) for the remaining tables.

---

# 4. Relationships

## 4.1 Identity, business boundaries and calling

A business is the tenant. A user can hold different `memberships` in several businesses. The proposed `/v1/admin` operations require a separate `platform_grants` row and an applicable permission. Every tenant-owned row carries `business_id`.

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
  businesses ||--o{ ai_employees : owns
  ai_employees ||--|{ employee_versions : versions
  contacts ||--o{ enquiries : opens
  offers ||--o{ enquiries : concerns
  provider_accounts ||--o{ provider_selections : selected_for
  businesses o|--o{ provider_selections : limits_scope
  provider_accounts ||--o{ deployments : configures
  deployments ||--o{ route_assignments : activates
  businesses ||--o{ route_assignments : receives
  route_assignments ||--o{ call_sessions : binds
  phone_numbers o|--o{ call_sessions : participates
  contacts o|--o{ call_sessions : identified_on
  enquiries o|--o{ conversations : primary_context
  conversations ||--o| call_sessions : upgrades_to
  call_sessions ||--o{ call_events : records
  call_sessions ||--o{ usage_ledger : costs
  call_sessions ||--o{ verification_attempts : checks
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
  dispatch_intents o|--o| call_sessions : authorized_call
  enquiries ||--o{ appointments : books
  appointments ||--|{ appointment_revisions : versions
  calendar_resources ||--o{ appointment_revisions : constrains
  appointment_revisions ||--o{ slot_holds : allocates
  memberships o|--o{ appointment_revisions : hosts
  memberships o|--o{ appointment_revisions : backs_up_when_confirmed
  businesses ||--o| calendar_resources : configures
  call_sessions o|--o{ appointments : sources
  appointments o|--o{ resolution_facts : supports
  memberships ||--o{ callbacks : owns
  memberships o|--o{ review_tasks : assigned
```

### Staff sign-in records

These [Phase 1 checks](../../PROGRESS.md) belong to staff identity. Keep customer verification records (`verification_attempts`, `verification_proofs`) separate.

| Table | Fields and rules |
|---|---|
| `email_login_challenges` | `id`, `user_id?`, `invitation_id?`, `recipient_ref`, `purpose`, `code_verifier_hash`, `expires_at`, `failed_attempts`, `resend_at`, `superseded_at?`, `consumed_at?`. Enforce single use in one transaction. Never persist raw codes. |
| `authenticator_enrollments` | `id`, `user_id`, `secret_ref`, `confirmed_at?`, `last_step_used`, `revoked_at?`. Confirm pairing before activation. Reject reused TOTP steps. |
| `auth_sessions` | `id`, `user_id`, `active_business_id?`, `refresh_token_hash`, `family_id`, `verified_factors`, `expires_at`, `revoked_at?`. Incomplete challenges confer no workspace session. |
| `mfa_recovery_requests` | `id`, `user_id`, `requested_at`, `identity_review_ref`, `approver_grant_id?`, `decision?`, `completed_at?`. Approval revokes all prior `auth_sessions` and `authenticator_enrollments`. |

### Identity and business constraints

- Keep a stable `users.id` and unique normalized `login_email`. `platform_grants(user_id, role)` has a unique pair. `memberships(business_id, user_id)` has a unique pair. Ensure at least one active `OWNER` when transferring ownership.
- For [staff email](INTEGRATIONS.md#staff-email-through-resend), `invitations` stores a digest of the secret with expiry, replacement, acceptance, and withdrawal evidence. Recheck the verified recipient and seat limit in the same transaction as `memberships` creation.
- `phone_numbers` is unique by `(business_id, normalized_number)`. Keep at most one current confirmed `contact_phones` row per `(business_id, contact_id, phone_id)`. A phone-level row in `suppressions` covers every contact using that phone in the business.
- Provider accounts may be shared. Resolve environment, account, deployment, service line, and `route_assignments` before any tenant lookup. Deduplicate external attempts within the provider's identifier namespace.

## 4.2 Subscription catalogue, contracts and usage

```mermaid
erDiagram
  businesses ||--o{ subscriptions : holds
  businesses ||--|| wallets : has
  wallets ||--o{ credit_transactions : records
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
  conversations o|--o{ usage_events : bills
  subscription_terms ||--o{ usage_reservations : funds
  callback_revisions ||--o{ usage_reservations : originates
  usage_reservations o|--o{ usage_events : accounts
```

| Table | Keys and meaning |
|---|---|
| `businesses` | `id` PK, `name`, `access_state`, `timezone`. Service suspension is independent of invoice state. |
| `plans`, `plan_versions` | Unique plan `code`. Each version has `id` PK, `plan_id` FK, `revision`, `state` (`draft`/`published`/`archived`), `trial_days`, `effective_at`. Unique `(plan_id, revision)`. |
| `features`, `plan_features` | Unique stable `feature_key` (`flag`, `seat_limit`, `meter`), `unit`, `reset_rule`. Join PK `(plan_version_id, feature_id)`. |
| `plan_prices` | `id` PK, `plan_version_id` FK, `currency`, `interval`, `amount_paise`, unique `(plan_version_id, currency, interval)`. |
| `subscriptions` | `id` PK, `business_id` FK, `status`, `started_at`, `ended_at?`, `revision`. At most one open subscription per business (`ended_at IS NULL`). |
| `subscription_terms` | `id` PK, `subscription_id` FK, `plan_price_id` FK, `period_start`, `period_end`, `status`. Non-overlapping half-open periods `[period_start, period_end)`. |
| `subscription_changes` | `id` PK, `subscription_id` FK, `kind`, `target_price_id?` FK, `effective_at`, `state`, `actor_id`, `reason`. At most one `pending` change per subscription. |
| `wallets`, `credit_transactions` | `wallets` has `PK (business_id, id)`, `balance_paise`, `reserved_paise`, `version`. `credit_transactions` enforces `UQ (business_id, idempotency_key)` for append-only Flex credits, holds, and debits. |
| `usage_events`, `usage_ledger` | `usage_events` meters term units (`UQ (business_id, feature_id, source_key)`). `usage_ledger` tracks tariff versions, reserved/actual paise, and adjustments. |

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
| `payment_gateways`, `gateway_accounts` | Provider `code` PK. Account `id` PK, `gateway_id` FK, `environment`, `merchant_ref`, `secret_ref`, `status`. Unique `(gateway_id, environment, merchant_ref)`. |
| `gateway_customers` | `id` PK, `business_id`, `gateway_account_id`, `external_customer_ref`. Unique per `(business_id, gateway_account_id)` and `(gateway_account_id, external_customer_ref)`. |
| `billing_agreements` | `id` PK, `subscription_id`, `gateway_customer_id`, `mandate_ref`, `status`, `verified_at?`. One active mandate per subscription. |
| `invoices`, `invoice_lines` | `invoices` has `PK (business_id, id)`, `term_id`, `invoice_number`, `currency`, `total_paise`, `due_at`, `status`. Immutable lines in `invoice_lines`. |
| `payment_attempts` | `PK (business_id, id)`, `invoice_id`, `gateway_customer_id`, `gateway_account_id`, `request_key`, `external_checkout_ref`, `amount_paise`, `currency`, `state`. At most one unresolved attempt per invoice. |
| `captured_payments`, `payments`, `refunds` | `captured_payments` records external cash by `(gateway_account_id, provider_tx_id)`. `payments` records accepted settlement (1:1 with `invoices`). `refunds` reconciles provider-issued refunds within capture balance. |
| `gateway_events`, `billing_audit` | `gateway_events` deduplicates on `(gateway_account_id, external_event_id)`. `billing_audit` records redacted actor/system state changes. |

**Worked relationship.** reachOut → `subscriptions` SUB-01 → December `subscription_terms` → Growth v2 (`249900` paise) → `plan_versions` v2 → `plan_features` minutes limit 1,000 (620 metered in `usage_events`, 3/5 active `memberships`).

## 4.4 V1 rehearsal and optional confirmation

```mermaid
erDiagram
  employee_versions ||--o{ release_languages : prepared_in
  release_languages ||--o{ script_rehearsals : tested_by
  memberships ||--o{ script_rehearsals : runs
  appointment_revisions ||--o{ confirmation_choices : records
  phone_numbers ||--o{ confirmation_choices : destination
  call_sessions ||--o{ confirmation_choices : verifies
  confirmation_choices ||--o| booking_confirmations : permits
  appointments ||--o| booking_confirmations : receives
  booking_confirmations ||--o{ confirmation_events : tracks
```

| Table | Minimum fields and rules |
|---|---|
| `script_rehearsals` | `PK (business_id, id)`, `employee_version_id`, `locale`, `tester_id`, `kind`, `scenario`, `speech_capability_id?`, `test_call_id?`, `evidence_ref?`, `result`, `tested_at`. No raw customer audio or production usage. |
| `confirmation_choices` | `PK (business_id, id)`, `call_session_id`, `appointment_id`, `appointment_revision_id`, `phone_id`, `locale`, `channel`, `purpose`, `decision`, `evidence_ref`, `decided_at`. |
| `booking_confirmations` | `PK (business_id, id)`, `appointment_id`, `choice_id`, `template_revision`, `purpose`, `state`. `UQ (business_id, appointment_id, purpose)`. |
| `confirmation_events` | `PK (business_id, id)`, `confirmation_id`, `provider_account_id`, `external_event_ref`, `status`, `occurred_at`. Deduplicate by `(provider_account_id, external_event_ref)`. |

## 4.5 Integration fields needed in V1

Keep a stable `lead_source_id`, optional `source_record_key`, `import_batch_id`, and provenance on each `enquiries` association (`source_references`). Scope external keys to `(business_id, lead_source_id, record_type, source_record_key)`. Never merge contacts by `normalized_number` alone.

`outbox` stores `id`, `business_id`, `aggregate_type`, `aggregate_id`, `aggregate_revision`, `event_type`, `schema_version`, `origin`, `created_at`, `correlation_id`, and minimal payload. `webhook_inbox` deduplicates by `(provider_account_id, external_event_id)`.

## 4.6 Language schema

The platform administrator controls `languages`. A manager chooses `business_languages`. A call can use a selected language only when its approved `release_languages`, `speech_capabilities`, and `route_languages` are ready.

```mermaid
erDiagram
  languages ||--o{ business_languages : offered_to
  businesses ||--o{ business_languages : selects
  languages ||--o{ speech_capabilities : supported_by
  deployments ||--o{ speech_capabilities : provides
  employee_versions ||--o{ content_items : contains
  employee_versions ||--o{ release_languages : includes
  business_languages ||--o{ release_languages : prepares
  content_items ||--o{ content_translations : localized_as
  release_languages ||--o{ content_translations : approves
  release_languages ||--o{ script_rehearsals : tested_in
  route_assignments ||--o{ route_languages : configures
  release_languages ||--o{ route_languages : required_by
  speech_capabilities ||--o{ route_languages : supplies
  route_languages ||--o{ session_languages : used_in
  call_sessions ||--o{ session_languages : switches
```

**Keys.** `B` = `business_id`, `V` = `employee_version_id`, `L` = BCP 47 `locale` (e.g. `te-IN`, `hi-IN`).

| Table | Key and fields | Relationship and rule |
|---|---|---|
| `languages` | `PK (locale)`. `display_name`, `native_name`, `enabled`, `revision`, `updated_by`, `updated_at` | Global catalog. Platform Admin only. New entries start `enabled = false`. |
| `business_languages` | `PK (B, L)`. `enabled`, `is_default`, `revision`, `changed_by` | Partial unique index on `(B)` where `is_default = true` allows at most one default. |
| `speech_capabilities` | `PK (id)`. `deployment_id`, `L`, `recognizer_ref`, `voice_ref`, `verified_at`, `valid_until?`, `state` | Global provider evidence. Unique parent key `(id, deployment_id, L)`. |
| `release_languages` | `PK (B, V, L)`. `is_default`, `natural_spoken`, `speech_capability_id?`, `review_state`, `reviewer_id?`, `reviewed_at?`, `pronunciation_notes?` | At most one default per `(B, V)`. Requires `reviewer_id` & `reviewed_at` for approval. |
| `content_items` | `PK (B, V, item_key)`. `kind`, `step_order?`, `branch_key?`, `next_item_key?`, `source_ref`, `visibility`, `required` | Defines openings, disclosures, questions, FAQ answers, and fallback wording once per `V`. |
| `content_translations` | `PK (B, V, item_key, L)`. `wording`, `review_state` | Composite FKs to `content_items` and `release_languages`. |
| `route_languages` | `PK (B, id)`. `route_assignment_id`, `deployment_id`, `V`, `L`, `speech_capability_id`, `menu_digit?`, `active_from`, `ended_at?` | Active bindings (`ended_at IS NULL`) enforce `UQ (B, route_assignment_id, V, L)` and `UQ (B, route_assignment_id, V, menu_digit)` (`0` reserved for staff). |
| `session_languages` | `PK (B, call_session_id, sequence)`. `route_language_id`, `started_at`, `reason` | Sequence `1` records initial language; appends each mid-call switch. |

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

## 4.8 Admin settings

### Platform feature ownership

This table maps the [expanded register](../../FEATURE_LIST.md#f18--platform-administration-and-finance) to target data. The [schema file](../../backend/db/schema.sql) defines what is installed. The current admin flag and local session records provide only part of the target access model.

| Phase | Feature | Data ownership |
|---|---|---|
| 1 | F18.21–F18.22 | Keep identity state on `users`, session revocation on `auth_sessions` and platform authority in `platform_grants`. Keep `memberships` business-specific. Record actor, grant, scope, reason, outcome and time in audit history. |
| 3–6, 9 | F18.23–F18.27 | Use versioned model deployments, knowledge and embedding settings, tool permissions, connectors and voice capabilities. Preserve the selected revision on earlier work. Provider accounts and selections remain separate from business authorization. |
| 11 | F18.28–F18.30 | Link `subscriptions` to accepted `subscription_terms` and changes. Reconcile `wallets` with credit transactions and reservations. Link `invoices` and `invoice_lines` to original payment evidence. Store money in integer paise. |
| 1, 10 | F18.31–F18.32 | Separate time-stamped service observations from incident ownership, affected scope, containment and verified recovery. Reference route assignments when available. Keep secrets and customer content out of these records. |

### Business policy relationships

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

| Phase | Canonical tables & key fields | Checks |
|---|---|---|
| 1 · F18.8 | `limit_revisions(environment, revision, invite_minutes, preview_minutes, max_bytes, max_rows, effective_from, effective_until?, actor_id, reason)` | Unique `revision` per `environment`. Invitations & previews retain applied revision. |
| 1 · F02.4 | `staff_reasons(business_id, id, category, label, retired_at?)` | Separate `access` and `transfer` categories; retired labels remain readable. |
| 1 · F04.7 | `lead_sources(business_id, id, label, record_type, retired_at?)` | Shared by manual entry and CSV imports; renames never alter `source_references` matching. |
| 1 · F04.8 | `enquiry_purposes(business_id, id, offer_id, label, action_kind, retired_at?)` | Must belong to the same `offer_id` and `business_id`. |
| 10 · F18.13 | `route_limit_revisions(business_id, id, route_assignment_id, revision, effective_from, effective_until?)` | One active revision per route; platform tightening never rewrites prior commitments. |
| 10 · F11.9 | `callback_policies(business_id, id, route_assignment_id, route_limit_revision_id, revision, step_minutes, max_attempts, min_spacing_seconds, retry_window_minutes, alert_minutes, missed_minutes, effective_from, effective_until?)` | Narrower than `route_limit_revisions`; bound at promise acceptance and rechecked at dispatch. |

## Phase 4 knowledge storage

**F07.2 · PostgreSQL + `pgvector` design.** One shared knowledge library per business across the [17 RAG subtasks](../../FEATURE_LIST.md#72-business-knowledge).

| Content | Store | Reason |
|---|---|---|
| Original PDF, Word, or web snapshot | Private S3-compatible object store (or local dev store) | Immutable object per `(business_id, content_hash)`; PostgreSQL holds `object_key` + `checksum`. |
| FAQ, note, extracted text, page structure | PostgreSQL (`knowledge_sources`, `knowledge_documents`, `document_versions`) | Preserves readable text, provenance, language, audience, and review history. |
| Search passages & vectors | PostgreSQL FTS (`knowledge_chunks.search_tsv`) + `pgvector` (`knowledge_embeddings`) | Shared across employees; separate vector table allows swapping `embedding_models`. |
| Prices, slots, bookings, balances | Authoritative live tables & tools | Always read live; never served from static RAG chunks. |

| Table | Key fields & links | Uniqueness and indexes |
|---|---|---|
| `knowledge_sources` | `PK (B, id)`, `owner_id`, `kind`, `title`, `locale`, `audience`, `state`, `origin_url?`, `refresh_schedule?`, `last_refreshed_at?` | Index `(B, state, kind)`, `(B, owner_id)`. |
| `knowledge_documents` | `PK (B, id)`, `source_id`, `document_key`, `title`, `disabled_at?` | `UQ (B, source_id, document_key)`. |
| `document_versions` | `PK (B, id)`, `document_id`, `revision`, `object_key?`, `checksum`, `extracted_text`, `parser_version`, `locale`, `audience`, `valid_from`, `valid_until?`, `processing_state`, `review_state`, `reviewer_id?`, `reviewed_at?`, `withdrawn_at?` | `UQ (B, document_id, revision)`. Index `(B, document_id, review_state, valid_from)`. |
| `employee_knowledge_access` | `PK (B, id)`, `employee_id`, `employee_version_id`, `source_id`, `approver_id`, `audience`, `granted_at`, `revoked_at?` | Composite FK `(B, employee_id, employee_version_id) → employee_versions`. Index `(B, source_id)`. |
| `release_documents` | `PK (B, id)`, `grant_id`, `source_id`, `document_id`, `document_version_id` | `UQ (B, grant_id, document_id)`. Pins exact reviewed `document_version_id`. |
| `knowledge_chunks` | `PK (B, id)`, `document_version_id`, `sequence`, `section?`, `page_or_row?`, `offsets`, `chunk_text`, `locale`, `input_hash`, `chunking_revision`, `search_tsv` | `UQ (B, document_version_id, sequence)`. GIN index on `search_tsv`. |
| `embedding_models` | `PK (id)`, `provider`, `model_name`, `revision`, `dimensions`, `distance_metric`, `enabled` | `UQ (provider, model_name, revision)`. Global catalog. |
| `knowledge_embeddings` | `PK (B, id)`, `chunk_id`, `model_id`, `input_hash`, `embedding` (`vector`), `generated_at`, `tokens` | `UQ (B, chunk_id, model_id)`. Search filtered by `model_id` and active `release_documents` before ranking. |
| `indexing_jobs` | `PK (B, id)`, `source_id`, `document_version_id?`, `request_key`, `step`, `state`, `attempts`, `next_retry_at?`, `error_code?`, `pages`, `bytes`, `tokens`, `cost_paise` | `UQ (B, request_key, step)`. Worker index `(state, next_retry_at)`. |
| `knowledge_citations` | `PK (B, id)`, `message_id`, `release_document_id`, `chunk_id`, `rank`, `score` | `UQ (B, message_id, chunk_id)`. Index `(B, chunk_id)` for withdrawal audits. |

## 4.9 AI employee hiring

### Saved employee configurations

The target release design below uses logical names. Today, drafts use [employee revisions and current child rows](#employee-drafts-and-money). In the proposed model, an `ai_employees` record owns one fixed `mode` (`Inbound`, `Instant`, or `Bulk`), its `employee_voice_configs`, and numbered immutable `employee_versions` (containing script, `pre_call_variables_json`, `outcome_rules`, and `capture_fields`).

```mermaid
erDiagram
  businesses ||--o{ ai_employees : owns
  memberships ||--o{ ai_employees : manages
  offers ||--o{ ai_employees : scopes
  ai_employees ||--|{ employee_versions : versions
  ai_employees ||--|| employee_voice_configs : configures
  voice_catalog ||--o{ employee_voice_configs : supplies
  employee_versions ||--o{ release_languages : enables
  employee_versions ||--o{ content_items : defines
  employee_versions ||--o{ capture_fields : asks
  release_languages ||--o{ script_rehearsals : checks
  speech_capabilities o|--o{ release_languages : selected_voice
  employee_versions ||--o{ release_decisions : reviewed_in
  employee_versions ||--o{ employee_assignments : deploys
  route_assignments ||--o{ employee_assignments : serves
  lead_sources o|--o{ employee_assignments : feeds
  campaigns o|--o{ employee_assignments : targets
  employee_assignments o|--o{ dispatch_intents : selects
  employee_assignments o|--o{ call_sessions : attributes
  call_sessions ||--o{ captured_answers : records
  capture_fields ||--o{ captured_answers : constrains
```

| Table | Key fields | Rules |
|---|---|---|
| `ai_employees` | `PK (B, id)`, `manager_id`, `offer_id`, `mode`, `display_name`, `state`, `current_version_id?`, `created_at`, `archived_at?` | Fixed `mode`; multiple employees allowed per `(B, mode)`. Index `(B, mode, state, id)`. |
| `employee_versions` | `PK (B, id)`, `employee_id`, `revision`, `publication_state`, `author_id`, `brief?`, `spoken_name?`, `role?`, `persona?`, `goal?`, `pre_call_variables_json`, `created_at` | `UQ (B, employee_id, revision)`. At most one `published` version per `(B, employee_id)`. |
| `employee_voice_configs` | `PK (B, employee_id)`, `voice_code`, `ambient_preset`, `ambient_volume` | FK `voice_code → voice_catalog(voice_code)`. |
| `capture_fields` | `PK (B, employee_version_id, field_key)`. `item_key`, `purpose`, `value_type`, `allowed_values?`, `required`, `visibility` | Defines permitted typed answers and visibility. |
| `release_decisions` | `PK (B, id)`, `employee_version_id`, `action`, `actor_id`, `scope`, `reason`, `decided_at`, `valid_until?` | Append-only approval, rejection, publish, pause, resume, and rollback log. |
| `employee_assignments` | `PK (B, id)`, `employee_id`, `employee_version_id`, `route_assignment_id`, `entry_kind`, `lead_source_id?`, `campaign_id?`, `active_from`, `ended_at?` | Non-overlapping active intervals per entry point (`route_assignment_id` for Inbound/Callback, `lead_source_id` for Instant, `campaign_id` for Bulk). |
| `captured_answers` | `PK (B, id)`, `call_session_id`, `employee_version_id`, `field_key`, `sequence`, `status`, `value?`, `observed_at`, `evidence_ref?`, `corrects_id?` | `UQ (B, call_session_id, field_key, sequence)`. Corrections append new rows. |

### V1 phase 10 · Instant and Bulk

```mermaid
erDiagram
  lead_sources ||--o{ source_events : receives
  businesses ||--o{ campaigns : owns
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

| Table | Key fields | Rules |
|---|---|---|
| `source_events` | `PK (B, id)`, `lead_source_id`, `external_event_key`, `source_reference_id?`, `received_at`, `enquiry_id?`, `request_evidence_ref?`, `is_test` | `UQ (B, lead_source_id, external_event_key)`. |
| `campaigns` | `PK (B, id)`, `import_batch_id?`, `state`, `created_by`, `launched_by?`, `launched_at?` | Explicit launch required; no dialing during preview or import. |
| `campaign_entries` | `PK (B, id)`, `campaign_id`, `enquiry_id`, `import_row_id?`, `status`, `attempt_count`, `next_retry_at?`, `skip_reason?` | `UQ (B, campaign_id, enquiry_id)`. Worker index `(status, next_retry_at)`. |
| `lead_trigger_decisions` | `PK (B, id)`, `employee_assignment_id`, `source_event_id?`, `campaign_entry_id?`, `enquiry_id?`, `callback_revision_id?`, `decision`, `reason`, `checked_at` | Exactly one input (`source_event_id` or `campaign_entry_id`). `UQ (B, callback_revision_id)` on accepted triggers. |

---

# 5. Example records

## Callbacks (`callbacks` + `callback_revisions`)

| Field | Example | Reason |
|---|---|---|
| `id` | `cb_17` | Stable promise identifier |
| `contact_id` | `contact_kavya` | Customer matched after verification |
| `due_at` | `2026-12-23T11:30:00Z` | 5 pm IST |
| Enquiry | Weekend Excel enquiry for Kavya | One current callback with one demo objective |
| Commitment outcome | Fulfilled | Confirmed appointment resolves the only agreed purpose |
| Scheduled work | Cancelled before submission | No 5 pm dial and no unresolved attempt |
| `revision` | `1` | Fulfilment appends evidence without inventing a reschedule |

## Appointments (`appointments` + `appointment_revisions`)

| Field | Example | Reason |
|---|---|---|
| `contact_id` | `contact_kavya` | Same customer |
| `starts_at` | `2026-12-26T05:30:00Z` | Saturday at 11 am IST |
| `owner_id` | `membership_meera` | Staff member responsible |
| Coverage | Admissions team and backup Priya | Named active backup for the interval |
| `state` | `confirmed` | Booking succeeded |
| `attendance` | `pending` | Confirmation does not prove attendance |

---

# 6. Constraints and indexes

Every business-scoped parent table enforces `UQ (business_id, id)` so child tables enforce composite foreign keys `(business_id, parent_id)` at the database level.

## 6.1 Key Uniqueness & Partial Index Rules

| Table | Constraint / Partial Index | Guarantee |
|---|---|---|
| `enquiries` | `UQ (business_id, contact_id, offer_id) WHERE closed_at IS NULL` | At most one active enquiry per contact and offer. |
| `slot_holds` | `btree_gist` exclusion on `(business_id, calendar_id, occupied_range)` `WHERE state IN ('held', 'uncertain', 'confirmed')` | Prevents double-booking/overlapping holds on the same calendar; abandoned holds expire automatically. |
| `callbacks` | `UQ (business_id, enquiry_id) WHERE closed_at IS NULL` | At most one active callback per enquiry (including retry waits and escalations). |
| `dispatch_intents` | `UQ (business_id, callback_id, callback_revision_id, attempt_ordinal)` | One authorization per attempt ordinal; retries require a fresh ordinal. |
| `phone_occupancy` | `UQ (business_id, phone_id) WHERE released_at IS NULL` | At most one active/unknown outbound occupancy per business phone. |
| `subscriptions` | `UQ (business_id) WHERE ended_at IS NULL` | One open subscription per business. |
| `subscription_terms` | `CHECK (period_start < period_end)` + GiST exclusion on `(business_id, subscription_id, tstzrange(period_start, period_end, '[)'))` | Non-overlapping billing periods. |
| `subscription_changes` | `UQ (business_id, subscription_id) WHERE state = 'pending'` | At most one pending plan change or cancellation. |
| `billing_agreements` | `UQ (business_id, subscription_id) WHERE status = 'active'` | One active recurring mandate per subscription. |
| `payment_attempts` | `UQ (business_id, invoice_id) WHERE state IN ('created', 'pending', 'unknown')` | Prevent concurrent duplicate checkouts for the same invoice. |
| `gateway_events` | `UQ (gateway_account_id, external_event_id)` | Idempotent webhook ingestion. |
| `usage_events` | `UQ (business_id, feature_id, source_key)` | Exactly-once metering per source event. |
| `credit_transactions` | `UQ (business_id, idempotency_key)` | Exactly-once wallet credits, holds, and debits. |
| `action_receipts` | `UQ (business_id, operation_kind, request_key)` | Idempotent business mutations and replays. |
| `jobs` | `INDEX (due_at, priority) WHERE status = 'pending'` | Fast worker polling via `FOR UPDATE SKIP LOCKED`. |
| `campaign_entries` | `INDEX (status, next_retry_at)` | Fast campaign dialing & retry scheduling. |

---

# 7. Transactions and recovery

## 7.1 Canonical row-lock order

All API, worker, replay, and administrative paths touching the same records use one ordered lock plan in `backend/db`. For phone workflows the relative order remains **`phone_numbers → contacts → callbacks`**. Sort multiple rows of a table by `(business_id, id)` ascending.

| Rank | Tables in acquisition order |
|---|---|
| 0 | `businesses → users → platform_grants → memberships → limit_revisions → invitations → staff_reasons → lead_sources → languages → business_languages → provider_accounts → provider_selections → deployments → route_assignments → route_limit_revisions → callback_policies → speech_capabilities → gateway_accounts → gateway_customers` |
| 1 | `phone_numbers` |
| 2 | `contacts → contact_phones → enquiries → pilot_assignments → offers → offer_revisions → enquiry_purposes → ai_employees → employee_versions → knowledge_sources → knowledge_documents → document_versions → employee_knowledge_access → release_documents → knowledge_chunks → knowledge_embeddings → release_languages → content_items → content_translations → capture_fields → route_languages → script_rehearsals → release_decisions → employee_assignments → source_events → campaigns → campaign_entries` |
| 3 | `callbacks → callback_revisions → objectives → revision_objectives → resolution_facts → lead_trigger_decisions` |
| 4 | `calendar_resources → slot_holds → appointments → appointment_revisions → conversations → call_sessions → session_languages → captured_answers → verification_attempts → verification_proofs → confirmation_choices → booking_confirmations → confirmation_events` |
| 5 | `permissions → suppressions → policy_decisions` |
| 6 | `subscriptions → subscription_terms → subscription_changes → billing_agreements → wallets → credit_transactions → usage_reservations → usage_events → usage_ledger → supplier_funding_pools → supplier_exposure_allocations` |
| 7 | `invoices → invoice_lines → payment_attempts → captured_payments → payments → refunds → gateway_events` |
| 8 | `jobs → indexing_jobs → dispatch_intents → phone_occupancy → review_tasks` |
| 9 | `action_receipts → audit_log → billing_audit → outbox` |

Never call a remote provider while holding a PostgreSQL lock. On deadlock (`40P01`) or serialization failure (`40001`), retry the **entire local transaction** at most twice with jitter using the same `request_key`. See PostgreSQL on [consistent lock order](https://www.postgresql.org/docs/current/explicit-locking.html) and [transaction retry](https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html).

## 7.2 Dispatch and recovery

- **Claim work:** Select due `jobs` in priority and `due_at` order using `FOR UPDATE SKIP LOCKED`. Write lease owner, claim token, and expiry before releasing locks. Never skip locked `suppressions` or entitlement rows for policy checks.
- **Authorize one attempt:** External carrier screening runs outside the claim transaction. Lock `phone_numbers`, recheck lease, `callback_revisions`, active `call_sessions`, `suppressions`, eligibility, time window, and funding; persist `phone_occupancy` and `dispatch_intents` atomically.
- **Stop requests outrank all other actions:** Synchronous opt-out saves `suppressions` and cancels queued sales `jobs` in one transaction. In a write outage, close outbound dispatch and capture the stop via encrypted Amazon SQS (`action_receipts` idempotent replay).
- **Outbox recovery:** Write `outbox` in the same transaction as the state change; deliver and deduplicate by `(business_id, event_id, recipient_id)`.
- **Booking integrity:** Lock `calendar_resources` via `slot_holds`, recheck `freeBusy`, and create the Google Calendar event with a deterministic client-generated event ID.

---

# 8. Retention

Keep database access private, encrypt connections and storage, restrict secrets by environment, and mask phone numbers in logs. Default raw recording storage off. Drop unneeded transcript fields on receipt. Use an independent encrypted Amazon SQS queue for emergency opt-outs and follow the [dispatch recovery gate](SYSTEM_DESIGN.md#45-dispatch-recovery-gate) on restart. Test point-in-time restoration before launch and monthly thereafter ([Lightsail restore guide](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-creating-a-database-from-point-in-time-backup.html)).

---

# 9. Managed line and supplier funding design

Provisional extensions for [E79–84](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#514-managed-telephony-and-supplier-funding-proposed):

| Responsibility | Representation and safeguards |
|---|---|
| `provider_accounts` | Extend with `supplier`, `environment`, `external_id`, `billing_owner`, `parent_ref`, and optional `business_id` scope. Store credential references only. |
| `verification_applications` | Version KYC submissions per business, provider scope, expiry, and restricted evidence ref. Never log KYC documents. |
| `virtual_lines`, `rentals` | Separate provider line identity from customer `phone_numbers`. One open `rentals` row per resource. |
| `provisioning_operations` | Unique request per `(environment, provider_account_id, business_id, action, request_key)`. |
| `supplier_funding_pools`, `supplier_exposure_allocations` | Track supplier credit/limits separately from customer `wallets` and `usage_events`. Lock pools in rank order under §7.1. |

---

# 10. Target PostgreSQL + pgvector ER Architecture (12-Phase Plan)

## 10.1 Core ER Diagram

```mermaid
erDiagram
    businesses ||--o{ memberships : has
    memberships ||--o{ task_assignments : receives
    users ||--o{ memberships : holds
    users ||--o{ auth_sessions : opens
    businesses ||--o{ ai_employees : owns
    businesses ||--o{ enquiries : manages
    businesses ||--o{ suppressions : enforces
    businesses ||--o{ phone_numbers : leases
    businesses ||--o{ connectors : configures
    businesses ||--o{ knowledge_sources : owns
    memberships ||--o{ knowledge_sources : manages
    businesses ||--|| wallets : has

    ai_employees ||--o{ employee_versions : tracks
    ai_employees ||--|| employee_voice_configs : configures
    voice_catalog ||--o{ employee_voice_configs : defines

    employee_versions ||--o{ employee_knowledge_access : scopes
    knowledge_sources ||--o{ employee_knowledge_access : granted_to
    knowledge_sources ||--o{ knowledge_documents : groups
    knowledge_documents ||--o{ document_versions : retains
    employee_knowledge_access ||--o{ release_documents : selects
    document_versions ||--o{ release_documents : pins
    document_versions ||--o{ knowledge_chunks : splits_into
    knowledge_chunks ||--o{ knowledge_embeddings : represents
    embedding_models ||--o{ knowledge_embeddings : produces
    knowledge_sources ||--o{ indexing_jobs : queues
    document_versions |o--o{ indexing_jobs : processes
    release_documents ||--o{ knowledge_citations : authorizes
    knowledge_chunks ||--o{ knowledge_citations : supports
    messages ||--o{ knowledge_citations : cites

    employee_versions ||--o{ employee_tool_permissions : allows
    connectors ||--o{ connector_tools : exposes
    connector_tools ||--o{ employee_tool_permissions : assigned_to

    ai_employees ||--o{ campaigns : runs
    campaigns ||--o{ campaign_entries : queues
    enquiries ||--o{ campaign_entries : targeted_by

    ai_employees ||--o{ conversations : handles
    enquiries |o--o{ conversations : participates_in
    employee_versions ||--o{ conversations : pins

    conversations ||--o{ messages : contains
    conversations ||--o{ tool_executions : logs
    conversations ||--o| call_sessions : upgrades_to
    phone_numbers ||--o{ call_sessions : routes

    wallets ||--o{ credit_transactions : records
    conversations ||--o{ usage_events : bills
```

## 10.2 Hardened Table Guarantees

1. **Identity & Business Membership:** Local sign-in uses password + `auth_sessions`; production uses Resend `email_login_challenges` (OTP), `authenticator_enrollments` (TOTP MFA), and `mfa_recovery_requests`.
2. **Composite Foreign Keys for Tenant Isolation:** All tenant-scoped parent tables carry `UQ (business_id, id)`. Child and join tables carry `business_id` and enforce composite FKs `(business_id, <parent>_id)` to block cross-business linking at the DB level.
3. **Shared Phone Numbers vs. Per-Person Enquiries:** `contacts` and `enquiries` have **no** unique constraint on `(business_id, normalized_number)` so household members can share a phone without sharing history. `suppressions` blocks by `(business_id, phone_id)` across everyone sharing that number.
4. **Caller Verification & Test Isolation:** `conversations` tracks `is_test_rehearsal` (keeping test chats/calls out of live reporting), while `verification_proofs` scopes private data access to speaker, action, session, and expiry.
5. **Script Variable Linting & Job-Specific Outcomes:** `employee_versions` includes `pre_call_variables_json` (for linting hardcoded amounts like `₹5000`); `outcome_rules` and `capture_fields` define per-job qualification criteria.
6. **Campaign Queue & Idempotent Ledger:** `campaign_entries` tracks per-enquiry dialing state with `INDEX (status, next_retry_at)`. `wallets` uses optimistic `version`, and `credit_transactions` enforces `UQ (business_id, idempotency_key)`.

---

# 11. Key Database Decisions

1. **Business is the tenant boundary** — Every private entity is scoped by `business_id` with composite foreign keys `(business_id, parent_id)`.
2. **Single PostgreSQL schema document** — All tables use one canonical `snake_case` naming convention in this file during development.
3. **Phone numbers are stored independently of contacts** — Households share numbers safely; `suppressions` block by `phone_id`.
4. **Integer paise for all monetary values** — Avoid floating-point arithmetic in `wallets`, `credit_transactions`, `invoices`, and `usage_ledger`.
5. **Hashed secrets & digests only** — Session refresh tokens, email OTP verifiers, and invitation tokens are never stored raw.
6. **Binary files stay outside PostgreSQL** — Original PDFs, Word docs, and snapshots live in private S3-compatible storage; PostgreSQL stores keys, checksums, and extracted chunks/vectors.
7. **One canonical row-lock order (§7.1)** — Prevents deadlocks across API and worker; external provider calls always stay outside DB locks.
8. **Outbox & receipts in the same transaction** — Guarantees at-least-once delivery and idempotent reconciliation for uncertain (`202` / `unknown`) external calls.
