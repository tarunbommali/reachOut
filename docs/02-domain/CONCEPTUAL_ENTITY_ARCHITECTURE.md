# reachOut · Conceptual entity architecture

These are domain concepts and lifecycle rules. They do not require a separate SQL table for every entity. Compare [installed relationships](../04-engineering/DATABASE_DESIGN.md#installed-schema) and [package decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package) before choosing how to store a fact. Keep conceptual entity and business-rule numbers as references under the [product ID](../../FEATURE_LIST.md) and [case ID](../06-planning/MANUAL_TESTING.md#acceptance-cases).

For the [first chat workflow](../04-engineering/API_SPECIFICATIONS.md#first-chat-workflow), follow the employee revision through the session, message, source grant, approved document version and citation. A confirmed tool receipt links a message to its business action. HTTP paths do not determine entity ownership. [Employee ownership](../04-engineering/DATABASE_DESIGN.md#employee-drafts-and-money) makes the signed-in business the owner of each employee. Membership grants access. An author ID preserves history only. Preserve a single owner for wallet transactions and keep supplier funding separate.

**V1.2 · 23 December 2026 · Domain design for review**

Use [Progress](../../PROGRESS.md#phases) to find the [feature](../../FEATURE_LIST.md) that first needs each record. Distinguish the person, the enquiry and each outstanding promise when reviewing shared phones, renewed interest or a changed callback.

[Business Rules V1.3](BUSINESS_RULES.md) governs the 105 rules, 23 confirmed decisions and 58 acceptance scenarios. [V1 scope](../01-product/V1_SCOPE.md#stage-matrix) governs release boundaries.

[98 concepts](#5-conceptual-entity-catalogue) · [Relationship contracts](#7-relationship-and-cardinality-specification) · [Ten walkthroughs](#11-scenario-replay-and-model-challenge) · [Decision and test trace](#12-traceability-to-all-confirmed-business-decisions)

Use the [database design](../04-engineering/DATABASE_DESIGN.md) for implementation. Add only the records, relationships and history needed by the current feature. In particular, keep customer identity, shared phone restrictions, enquiry objectives and calendar reservations separate. The catalogue includes future concepts.

This revision reconciles the detailed V1.0 model with the current decision register. Decision 22 limits an enquiry to one active callback and requires agreement to combine objectives. Decision 23 requires a staffed team and a named backup for pilot bookings. The host may be assigned later.


## 1. Purpose and design authority

This architecture describes the real business objects, their identity, lifecycle, ownership and relationships. Its purpose is to establish a consistent model before designing persistence, interfaces, deployment or application code.

The central product capability is cross-conversation commitment management. A contact's interest, promised follow-up, eligibility to call, actual dial attempt, appointment and conversion are different business facts. The architecture must preserve their independence while enforcing the rules that connect them.

Rule references use the BR identifiers from the business rules. C denotes an owner-confirmed principle, B a provisional baseline, P a proposal and G an evidence gate. BD01–BD19 refer to open policies and release evidence. Entity boundaries remain design proposals.

Storage, API contracts, deployment and live release approval are outside this model. See [Project Status](../06-planning/PROJECT_STATUS.md#14-stage-acceptance) for required evidence.

### 1.1 Scope across release stages

| Stage | Domain scope | Boundary |
|---|---|---|
| A | Isolated staff accounts, actual provider checks and test entitlements | Authorized staff lines only. No real customer processing or simulated product outcomes. |
| B | Approved inbound, separately approved requested callbacks, Instant and Bulk, one active offer and shared calendar | Staffed team with named backup. Track real expenses and pilot funding independently of sandbox billing. |
| C | Paid subscription, invoicing, settlement, renewal and provider refund reconciliation | Commercial and finance approval required. No console refund initiation. |
| Optional | Booking notifications | Separate customer permission and evidence |
| V1 · Phases 2–12 | Multiple employees for one active offer. Inbound by route, Instant by source, Bulk by reviewed campaign. | Authorize each assignment independently and share safeguards. |
| Deferred | Multiple live offers or calendars, self-service provisioning, marketplace and advanced CRM | Cold outreach stays excluded. |

## 2. Modeling language and principles

- Entity (E): object with a meaningful identity over time (e.g. Enquiry). Identity below is business uniqueness, not a database key.
- Relationship entity (R): meaningful association with history or rules (e.g. Phone Association, Membership).
- Value object (V): value identified by its contents, not an independent lifecycle (e.g. Money, Time Interval).
- Fact/event (F): evidence of something that occurred (e.g. Attendance Assessment, Provider Observation). Correct with linked evidence under retention policy; don't mutate history.
- Policy (P): versioned decision rule or configuration (e.g. Callback Retry Policy).
- Derived view (D): question answered from authoritative facts (e.g. available allowance). Not a separate source of truth.
- Aggregate: smallest conceptual consistency boundary that owns the decisions required to uphold an invariant. Aggregates are not services, tables or storage transactions.

Multiplicity notation: 1 = exactly one; 0..1 = optional one; 0..* = zero or more; 1..* = one or more. Unless stated otherwise, historical counts are separate from current/active constraints. Tenant-owned associations can never cross a Business boundary. An unresolved/unbound incident is deliberately not a tenant-owned customer object until trusted binding exists.

### 2.1 Essential terminology distinctions

| Do not conflate | Distinction |
|---|---|
| User / Contact | Staff/platform identity versus an individual prospective customer. No required relationship. |
| Contact / Business Phone | Person versus communication endpoint shared by people. |
| Contact / Enquiry | Long-lived person versus a discrete episode of interest in a particular offer. |
| Offer / Knowledge Release | Business product/service and effective terms versus approved facts/scripts presented by the AI. |
| Enquiry objective / Callback objective | Sales outcome sought versus the specific reason for an agreed follow-up. Several follow-up objectives may support one enquiry. |
| Action proposal / Commitment | Unaccepted intent versus actual obligation after agreement, validation and funded acceptance. |
| Commitment / Revision / Attempt | Promise, accepted change in promise, and individual authorization to dial. |
| Attempt / Call / Session | External submission intent, communication occurrence, and time-limited conversational authority. |
| Proof / Permission / Eligibility | Subject authorization, purpose/channel permission evidence, and derived current decision to allow or block. |
| Calendar / Hold / Appointment | Capacity resource, temporary allocation and customer booking. |
| Task / Incident / Outcome | Human responsibility, unresolved failure, and proven completion. |
| Usage / Cost / Payment / Purchase | Entitlement consumption, provider expense, platform cash flow and customer's purchase of a business offer. |
| Acquisition / Pilot assignment / Contribution | Original source, experimental cohort, and actual human/AI actions. |

## 3. Bounded contexts and business ownership

[Platform features](../../FEATURE_LIST.md#f18--platform-administration-and-finance) separate an identity from a platform grant and a business membership (F18.21–F18.22). An approved AI capability is distinct from a business connection or employee permission (F18.23–F18.27). A subscription, wallet and invoice describe different financial obligations (F18.28–F18.30). A health observation can lead to an incident with its own owner and recovery history (F18.31–F18.32).

A context controls the truth shown in its ownership column; it consumes references or verified outcomes from other contexts. Context separation does not imply independent technical services.

| ID | Context | Type | Owns | Consumes / publishes |
|---|---|---|---|---|
| CTX-01 | Business & Access | Supporting | Business, users, membership, invitations, grants, business operational policy | Supplies trusted tenant and actors to every domain |
| CTX-02 | Customer Identity | Core | Contact, business phone, association, verification attempt/proof/summary | Supplies verified subject and validity to enquiry, commitments and appointments |
| CTX-03 | Sales Enquiry | Core | Offer, offer revision, enquiry, source and assignment history | Supplies objective and current enquiry; consumes verified milestones |
| CTX-04 | Knowledge & Conversation | Core | Knowledge release, scoped conversation, structured facts, action proposals | Consumes identity/offer authority; proposes actions without granting authority |
| CTX-05 | Communication Eligibility | Core | Permission evidence, restriction, restoration review, current eligibility | Supplies current decision; consumes route/authority/screening and recovery evidence |
| CTX-06 | Commitment | Core | Customer commitment, revision, objective and resolution | Consumes verified facts, eligibility and funded usage; supplies current requested promise |
| CTX-07 | Telephony & Dispatch | Core | Provider account/deployment, route assignment, outbound intent, call, observations, phone occupancy | Consumes current promise/permission/reservation; publishes definitive or unknown attempt outcomes |
| CTX-08 | Appointment | Core | Shared calendar/capacity, booking revision, hold, booking reconciliation and attendance | Consumes verified subject, supplies confirmed appointment or pending conflict |
| CTX-09 | Human Operations | Core | Operational task, incident, staff assignment, coverage, correction/review | Consumes unresolved requests; publishes evidence-backed resolution |
| CTX-10 | Subscription & Finance | Supporting | Plan revision, contract, term, usage reservation and entries, invoice, payment/refund | Supplies funded entitlement and access decision; consumes usage evidence |
| CTX-11 | Outcome & Quality | Supporting | Pilot cohort/assignment, verified purchase, contributions, quality assessment | Consumes operational facts; defines report metrics, not operational authority |
| CTX-12 | Governance & Privacy | Cross-cutting | Audit facts, privacy cases, recovery case, integrity/dispatch hold, approved policy revision | Supplies safety/retention restrictions; never rewrites source-domain facts arbitrarily |
| CTX-13 | Optional Notifications | Optional | Confirmation permission and send intent/observations | Consumes current verified appointment and channel permission; never establishes booking |

### 3.1 Context relationship map

```mermaid
flowchart LR
  ACC[Business & Access] --> ID[Customer Identity]
  ACC --> GOV[Governance & Privacy]
  ID --> ENQ[Sales Enquiry]
  ENQ --> KNOW[Knowledge & Conversation]
  ID --> ELG[Communication Eligibility]
  ENQ --> COM[Commitment]
  KNOW -->|authorized proposal| COM
  KNOW -->|authorized proposal| APT[Appointment]
  GOV --> ELG
  ELG --> TEL[Telephony & Dispatch]
  COM --> TEL
  FIN[Subscription & Finance] -->|funded reservation| COM
  FIN --> TEL
  TEL -->|verified call outcomes| COM
  APT -->|matching resolution evidence| COM
  TEL --> OPS[Human Operations]
  COM --> OPS
  APT --> OPS
  OPS -->|verified resolution| COM
  ENQ --> REP[Outcome & Quality]
  APT --> REP
  TEL --> REP
  OPS --> REP
  APT --> MSG[Optional Notifications]
  ELG --> MSG
```

All consequential actions rely on current Access and Governance checks, even when arrows are omitted for readability.

## 4. End-to-end business cycle

| Step | Actor and business trigger | Rule/authority | Resulting fact and owner | Failure path |
|---|---|---|---|---|
| 1 | Business owner joins pilot | Trusted membership, scope and approval | Business, owner, route/offer draft — Access/Telephony/Sales | Pending onboarding, no live action |
| 2 | Manager publishes approved FAQ/offer | Content grant, test and publication | Active knowledge release — Knowledge | Remain draft |
| 3 | Customer calls trusted business | Trusted route, no caller-ID identity assumption | Bound Call, public Session — Telephony/Conversation | Quarantined unbound incident |
| 4 | Customer asks sensitive question | Verification scoped to subject/action/session | Verification proof — Identity | Public help or staff task |
| 5 | Customer expresses interest | Same contact/offer active uniqueness | Enquiry or existing enquiry link — Sales | Ambiguous identity/source review |
| 6 | Customer requests follow-up | Agreed purpose/time, valid proof, eligibility, funded allowance | Accepted Commitment, current Revision and reservation — Commitment/Finance | Proposal remains unaccepted; staff alternative |
| 7 | Customer calls again and changes time | Verified matching promise and read-back | New accepted revision; superseded prior schedule | Retain history. Block any expressly refused time and assign unresolved work to staff. |
| 8 | Callback due | Current revision, fresh eligibility, single phone occupancy, funded usage | Outbound Intent — Telephony | Block/hold/escalate; never blind redial |
| 9 | Call definitively unanswered | Approved bounded retry policy and available reserved usage | Attempt ended, retry schedule or owned task | Unknown stays blocked |
| 10 | Customer agrees to demo | Verified subject, capacity, staffed team and named backup | Capacity Hold then confirmed Appointment — Appointment | Pending reconciliation, honest pending response |
| 11 | Confirmed booking fulfils exact callback objective | Verified objective evidence | Resolve only matching objectives. Cancel unsent work when none remain — Commitment | Partial fulfilment stays open; in-flight attempt reconciles |
| 12 | Staff assists or addresses exception | Current staff authority and assignment | Task evidence, contribution — Operations/Reporting | Backup escalation; no unsupported promises |
| 13 | Customer attends, later purchases | Authorized attendance and verified sale evidence | Distinct milestones and purchase — Appointment/Reporting | Unknown purchase excluded from sales count |
| 14 | Subscription renews/fails or invoice settles | Finance verifies cash and entitlements | Settlement, effective term or limited grace — Finance | Finance exception; keep customer protections |
| 15 | Customer opts out at any stage | Stop does not require verification | Phone-level Restriction and durable evidence — Eligibility/Governance | Protective hold and recovery; never claim unverified persistence |

## 5. Conceptual entity catalogue

Each entry describes identity, essential business facts, owner and permitted operations/invariants. The conceptual catalog intentionally distinguishes entities from evidence and policies and does not prescribe separate storage objects.

### 5.1 Business and access (CTX-01)

**Same identity across sign-in methods.** One user can have several memberships. Keep customer records and AI employees linked to the same business when upgrading authentication. An invited address, a verified identity and an active membership represent separate decisions. See the [Phase 1 access review](../../FEATURE_LIST.md#phase-1-access-today).

An [email OTP attempt](../04-engineering/DATABASE_DESIGN.md#saved-employee-configurations) can reference a pending invitation before the user exists. Authenticator enrollment and recovery belong to the user. Keep these records separate from customer proof and calling permission.

Use the [user roles](../../FEATURE_LIST.md#user-roles) to distinguish a business membership from a platform grant. The caller may have neither. E05 records specific authority. A task assignment, reviewer flag or contact match cannot confer it. Keep privacy review, restoration and financial decisions independent.

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E01 E | Business — enduring organization identity, platform scoped | Onboarding state, service restriction and approved business settings. Owns tenant records, cannot transfer records to another business. Activate only with active owner; restrict/restore/close with authority. | TEN-001–003, GOV-001 |
| E02 E | User — enduring staff or platform identity | Stable user ID, unique verified login email, account status, authenticator enrollment, recovery and session history. A caller is a separate contact. | TEN-002, ACL-002 |
| E03 R | Membership — user's relationship to one Business | Role/grants, effective period, membership state, issuer; one current pair, revocation ends authority, active owner invariant. | TEN-002/003, ACL-002/003 |
| E04 E | Invitation — one business and intended recipient | Issuing membership or authorized first-owner grant, recipient, role, expiry, replacement, acceptance and revocation. Track Resend delivery independently. Only verified acceptance may establish E03. | ACL-001 |
| E05 R | Authority Grant — particular authorization assignment | Grantee (user for platform grant or membership for scoped grant), allowed actions, scope, issuer, validity, revocation. Platform grant never implies tenant role. Roles and permission sets are policy definitions, not extra identities by default. | ACL-002/004, ELG-002 |

### 5.2 Customer identity (CTX-02)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E06 E | Contact — one individual recognized by one business; not uniquely identified by a phone | Name/display facts, verified assertions/preferences with provenance, current status; add/correct/dispute with evidence, never merge solely on number. | ID-001/004, AI-002 |
| E07 E | Business Phone — normalized endpoint uniquely recognized within one business | Normalized destination, usability/dispute context; shared by contacts. Current sales restriction and occupancy are read from owning contexts. No global customer identity inferred. | ID-001, ELG-001, CB-005 |
| E08 R | Phone Association — contact–phone link episode within tenant | Candidate/confirmed/disputed/retired, source, effective interval, verification evidence. Multiple contacts may share phone; same pair can have history. | ID-001–004 |
| E09 E | Verification Attempt — individual challenge/check for a trusted session | Subject candidate, association, requested action, method ref, verifier, outcome/time; never store secrets. Failed or ambiguous attempts create no proof. | ID-002/003 |
| E10 E | Verification Proof — particular issued authorization evidence with limited lifespan | Session/business/subject, association if required, allowed action scope, issuer, issue/expiry/revocation. At most one current verified subject/session; multiple attempts/history retained; no cross-call proof. | ID-002/003 |

### 5.3 Offer and enquiry (CTX-03)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E11 E | Offer — enduring business product/service identity | Name, active/withdrawn policy, current approved terms. One active offer per V1 pilot business. Historical enquiries can refer to inactive offer. | scope §1.2, AI-001/003 |
| E12 E | Offer Revision — immutable approved edition within offer's history | Terms, effective interval, approved discounts, issuer and availability; amend via next revision. No conflicting simultaneously effective terms; withdrawn terms cannot authorize new promise. | AI-001/003/004 |
| E13 E | Enquiry — episode of interest uniquely distinguished by its history | Contact, Offer, original source, objective, original/current owner, qualification, current state, closure evidence. At most one active per business/contact/offer. Create new after closure for renewed interest. | ENQ-001–006 |
| E14 F | Acquisition Fact — original source attribution captured for an enquiry | Source type/account/object identity if available, first observation, acquisition actor/channel and provenance. Correct by audited evidence, not by transfer. | ENQ-004/005, REP-002 |
| E15 R | Enquiry Assignment — interval of staff ownership | Enquiry, active membership, assigned/ended times, reason and assigner; original owner remains knowable. An unresolved unassigned exception is visible to Ops, not silently lost. | ENQ-003/005, ACL-003 |
| E16 R | Source Reference — external/manual import identity linkage | Business/source account/object type/stable identifier, provenance, linked enquiry or candidate review. Same source event maps consistently; unknown match not inferred from phone. | ENQ-004/005 |

Source Reference need not be a separate aggregate; manual entry may have no external reference, but still requires acquisition provenance.

### 5.4 Knowledge and conversation (CTX-04)

See [business knowledge relationships](#business-knowledge-relationships) for shared documents, employee grants and citations.

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E17 E | Knowledge Release — business content revision from draft through publication | Language facts, script/rehearsal review, applicable offer/terms, author/approver, state/effective interval. Active session pins initial version, current policy authorizes new commitments; withdrawn/unsafe content stops. | AI-001/003/004 |
| E18 E | Conversation Session — one conversational authority context | Trusted Call, current speaker subject/proof if verified, pinned release, language, actor (AI/staff), validity/window. End/revoke on loss of authority; transfer does not automatically preserve AI control. | ID-003, AI-003/007, OPS-002 |
| E19 F | Interaction Fact — discrete attributable communication/action | Business, session/call when applicable or trusted staff actor, related enquiry if known, purpose, language, time and outcome; no impersonation of provider call. | ENQ-005, AI-002, REP-002 |
| E20 F | Structured Memory Fact — minimized assertion or summary with provenance | Contact/enquiry/session context, fact type, verified/unverified qualification, effective/recorded time, correction/ref and retention basis. Never authority by itself; no raw recordings/transcripts by default. | AI-002/007, PRV-001/002 |
| E21 E | Action Proposal — individually agreed/considered operation candidate | Session/staff evidence, subject, target/objective, proposed interval/value, read-back/agreement, expiry, policy reference and outcome. May be accepted, declined, expired or superseded. Acceptance requires deterministic current validation. | GOV-001/002, CB-007, AI-001/005/006 |

A proposal may produce no committed entity. A correction replaces it; a repeated acceptance refers to the original outcome rather than producing a second commitment or booking.

### 5.5 Communication eligibility (CTX-05)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E22 E | Permission Evidence — individual grant/withdrawal evidence for purpose/channel | Business, phone, scoped offer/subject where applicable, source, permission, validity, status and provenance. Record classification, initiator, effective expiry, renewal evidence and revocation. Apply BR-ELG-007 at each dispatch. | ELG-002/003/007 |
| E23 E | Communication Restriction — distinct effective protective restriction | Phone, scope (sales/all-contact or narrower approved purpose/channel), reason, captured time, enforceability, independent evidence status. Clear number-wide stop needs no verification; can survive one restore point. | ELG-001/004–006, AUD-002 |
| E24 E | Restoration Review — explicit request to clear defined restriction(s) | Renewed permission/proof references, authorized independent reviewer, scope, reason, decision and effective time. Distinguish sender reacquisition from voluntary customer opt-in. Record the last applicable stop, origin evidence, review date and timing outcome under BR-ELG-002. Elapsed time never clears the restriction. | ELG-002 |
| E25 F | Screening Evidence — assessed route/purpose/screening result | Business, phone or route scope, purpose, applicable channel/offer, provider/source, observed/expiry time, result. Unknown/expired material evidence blocks. | ELG-003/007 |
| E26 F | Eligibility Decision Receipt — assessment at a particular consequential action | Scope, current referenced evidence/restrictions/policy, allow/deny/unknown, time and explanation. Not durable permission; fresh assessment before dial. Current eligibility is a derived condition, not mutable authority. | GOV-001, CALL-001 |

### 5.6 Commitment management (CTX-06)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E27 E | Customer Commitment (Callback) — one accepted follow-up obligation within enquiry | Enquiry, verified contact-phone association, active/terminal outcome, current revision, requested purpose and funding. At most one unresolved active customer promise per enquiry; a historical submitted attempt may remain unresolved after promise is closed without reviving it. | CB-001–006, BIL-001 |
| E28 E | Commitment Revision — agreed schedule/objective edition within one callback | Schedule/zone, agreed objectives, proof, read-back, agreement, author, effective creation and supersession. Only one current accepted revision. Replacement must be valid and funded before superseding. | CB-001/007/010 |
| E29 E | Commitment Objective — distinguishable desired outcome within a commitment | Objective identity scoped to commitment, related enquiry, requested result (e.g. fee information, demo booking), current agreement membership, outcome and evidence. Proposed model for partial completion, follows new owner decision. | CB-002/006/008 |
| E30 F | Commitment Resolution — evidence-backed fulfilment/closure fact | Commitment and applicable revision/objective(s), reason, evidence ref (call fact, appointment, purchase, explicit cancellation or staff review), actor/time. An appointment is optional; only matching unresolved objective affected. | CB-002/008 |
| E31 V/P | Retry schedule and policy | Count the initial attempt and every permitted retry across revisions. Only definitive no-answer can qualify. Without approved timing, limit, funding and current eligibility, route to staff. Never reset the count on reschedule. | CB-003/009 |

Decision 22 establishes one active callback per enquiry, multiple objectives only with explicit customer agreement. This does not mean multiple dials are accepted as a merged promise without consent. Add or remove objectives through an accepted revision. A single objective may survive schedule revisions; retain its identity so a verified outcome is not lost. If an agreed two-objective callback has only one objective fulfilled, retain the remaining promise; cancel the full matching unsent callback only when every currently agreed requirement is fulfilled or explicitly cancelled. This partial-outcome model is a recommendation implementing the confirmed rule and should be reviewed for precise cancellation semantics.

### 5.7 Telephony and dispatch (CTX-07)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E32 E | Provider Account — provider-account/environment identity | Provider and environment, account trust/approval, capabilities evidence. May serve multiple businesses without making their data shared. | TEN-004/005 |
| E33 E | Provider Deployment — particular approved configuration version under account | Environment, deployment revision, approved route/script capability, active/retired state and test results. | TEN-004, CALL-001 |
| E34 R | Route Assignment — effective routing relationship between deployment/line and business | Authenticated route key, business, effective interval, activation/quarantine, original configuration. One active business per key; one managed pilot inbound route per business. | TEN-004/005 |
| E35 E | Outbound Intent (attempt) — distinct authorization to submit one dial | Commitment, revision, distinct attempt ordinal, phone, current objective, route/approval, eligibility receipt, funding reference and outcome. One authorization per intent; bounded distinct retries; unknown blocks phone. | CALL-001–006, CB-003–005 |
| E36 E | Phone Occupancy — exclusive unresolved outbound right for a business phone | Holder intent, acquired authority, unresolved/terminal evidence, release. Conceptual child of business phone dispatch aggregate; not the same as callback funding. At most one current outbound occupancy per business phone, including unknown submissions across contacts and revisions. | CB-004/005, CALL-002 |
| E37 E | Call — individual communication occurrence, inbound or outbound | Trusted route/business when bound, business phone when known, direction, linked intent if outbound, connection/outcome, sessions/legs. Call existence is not verified identity; uncertain submission may have no call record yet. | CALL-004/006, TEN-004 |
| E38 E | Call Leg / Transfer Attempt — distinct external leg or handoff attempt | Parent call, participant role, transfer agreement, target, outcome, observation evidence. Voicemail/ringing not successful handoff. | OPS-002 |
| E39 F | Provider Observation — correlated external evidence | Original route/intent/call/leg identity when known, external observation identity, observed and received time, authenticity and result. Duplicate/out-of-order facts never authorize work. Unbound evidence stays quarantined. | CALL-004–006 |
| E40 F | Reconciliation Decision — evidence-based disposition of uncertainty | Original attempt/booking/message/payment subject, operator or reliable provider evidence, result, time, residual uncertainty. Each domain decides its own terminal outcome; this is a common fact pattern, not global mutable authority. | CALL-005, APT-002, BIL-008 |

One intent authorizes at most one accepted call. Retain evidence of any extra occurrence and open an incident. Occupancy survives closure or replacement until terminal evidence. Under proposed BR-CALL-003 each trusted inbound session or unresolved action holds the phone independently. A missing end signal requires reconciliation.

### 5.8 Appointment and attendance (CTX-08)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E41 E | Calendar Resource — business's shared demo capacity identity | Calendar identity, operating hours, holiday/buffer/duration/capacity policy and effective period. One shared calendar in V1, default capacity one. | APT-001/003 |
| E42 E | Appointment — accepted or pending customer booking identity | Enquiry and customer, shared resource, staffed team and named backup before pilot confirmation, optional host, current booking revision, confirmed/pending/conflict/cancelled outcome. Independent of callback and attendance. | APT-001–007 |
| E43 E | Appointment Revision — requested/confirmed booking version | Interval, buffer, resource, team coverage under E75, named active backup E03, optional host, proof/agreement, stable external operation reference, state/evidence. One confirmed current version; an additional change may be pending; do not discard old until verified new. | APT-004/005 |
| E44 E | Capacity Hold — allocation for a specific proposed or pending booking revision | Resource and interval incl. buffers, requested units (default 1), expiry and submission uncertainty. Provably unsent expired hold may release; unknown persists. Transition into confirmed occupancy without double count. | APT-002–004 |
| E45 F | Booking Observation — external create/update/delete/read evidence | Original booking/revision/operation ref, observed result/time and source, conflicts; not authority to alter unrelated records. | APT-002/005/006 |
| E46 F | Attendance Assessment — authorized outcome observation of appointment | Occurred/not occurred/disputed/cancelled, actor, time, evidence, correction chain. No-show is not purchase or permission. | APT-007, REP-001 |

### 5.9 Human operations (CTX-09)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E47 E | Operational Task — actionable unresolved business request or exception | Typed causal subject/revision, reason, severity, deadline, masked context, ownership and outcome. One open per business/subject/reason/revision; deduped evidence. | OPS-001/003/005 |
| E48 R | Task Assignment — staff responsibility episode | Task, responsible active membership, start/end, assignment reason, acknowledgement. One current responsible person once assigned; reassignment preserves deadline. | OPS-001/004/005, ACL-003 |
| E49 E | Incident — independently tracked safety/operational exception | Scope (tenant, provider route, narrow phone, or unbound environment), cause, severity, containment, responsible operator and evidence. May require several tasks; closure needs verified corrective disposition. | GOV-002, ELG-006, CALL-005, AUD-004 |
| E50 E | Quality Review — review/dispute with correction authority boundaries | Reviewed interaction/outcome, masked scope, reviewer, flags, recommended correction, independent approval/outcome. Review alone cannot change operational facts. | OPS-007, PRV-003, REP-007 |

Roster, coverage window, fallback sequence, severity and SLA are effective policies, not additional staff identities. Task may temporarily be unassigned when incident coverage unavailable; this is an explicit exception, never a promise that staff coverage exists.

### 5.10 Subscription and finance (CTX-10)

**Flex extension.** A business owns its service credit. A verified recharge increases that credit once. An active term supplies access and pins the billing rule. A call holds funds or included minutes, records usage and releases unused amounts. A payment, recharge, supplier funding event and earned usage each have their own identity. Keep all original links across refunds and term changes.

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E51 E | Plan — enduring commercial offering, platform scope | Name, lifecycle, published term/revision selection. One accepted model per term. Compare [Flex and Growth](../06-planning/COSTS.md#flex-and-growth) without granting an entitlement. No approved price yet. Distinct from a customer's Offer. | BIL-005/010 |
| E52 E | Plan Revision — effective commercial edition | Price/currency, allowance definitions, applicable features, overage/cap/grace policy, effective period. Terms pin accepted edition. | BIL-005/010 |
| E53 E | Subscription — particular business service agreement | Business, contractual state, start/end, renewal/cancellation agreement, current term/grace and independent restriction. At most one open per business. | BIL-002/005–007 |
| E54 E | Subscription Term — non-overlapping entitlement period within contract | Accepted plan revision, allowance and pricing snapshot, start/end, amendments and funding policy. New term doesn't erase prior reservations. | BIL-004/005 |
| E55 E | Recurring Mandate — distinct authorized recurring payment instruction | Subscription, merchant, validity, provider reference/state, revocation. Mandate authorizes payment workflow, not service entitlement. | BIL-005/006, baseline lifecycle |
| E56 E | Usage Reservation — earmarked usage liability for accepted commitment/revision | Funding term, objective/revision, units/category, committed/consumed/remaining/released amounts, permitted use interval, adjustment evidence. Each attempt draws inside this reservation. Preserve unknown exposure. Only finalized usage leaves the outstanding amount as consumed. Release a proven remainder once. | BIL-001–004 |
| E57 F | Usage Entry — actual consumption/release/adjustment evidence | Original reservation or permitted direct-use entitlement, attempt/call if applicable, measured unit/category, term and incurred time, correction link. Estimated and actual distinct; no deletion to correct. | BIL-003/004, BR-AUD-001 |
| E58 F | Provider Cost Fact — measured business-attributable external expense | Provider source, rate basis/charge, amount/currency, call/attempt/cohort attribution if established, effective/recorded time; not necessarily same as quota consumption or invoice amount. | BIL-010/011, REP-005 |
| E59 E | Invoice — particular platform charge obligation | Business, subscription term, merchant, amount/currency and issue/status; at most one primary term invoice (baseline), adjustments separate. | BIL-008, baseline §17 |
| E60 E | Payment Attempt — distinct gateway submission | Invoice, merchant, amount/currency, provider identity, pending/unknown/verified failure/settlement evidence. A capture may occur twice externally; record it even if not accepted for entitlement. | BIL-008 |
| E61 F | Captured Payment Fact — observed actual cash capture | Original payment/transaction, amount/currency, merchant/term reference, verified time/evidence. Duplicate captures retained as distinct actual cash where provider confirms different transactions. | BIL-008/009 |
| E62 R/F | Accepted Settlement — invoice satisfaction decision linking verified capture | Invoice and verified capture, accepted amount, authorization, time; at most one accepted full settlement in V1. Later cash receipt may create finance exception without second entitlement. | BIL-008 |
| E63 E | Refund — particular approved/pending external refund obligation | Original captured payment, amount/currency, proposed/approved/submitted/unknown/succeeded/failed state and provider evidence. Outstanding plus successful refunds bounded by allowed captured balance. | BIL-009 |

Important: accepted settlement is not every capture. Otherwise duplicate charges could disappear from finance history or grant duplicate service. Refund references actual capture, including duplicate captures; it does not require the capture to have satisfied the invoice.

### 5.11 Outcomes and quality (CTX-11)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E64 E | Pilot Cohort — defined evaluation population and observation window | Business, approved comparison, inclusion/metric policy/version, timeframe and measurement state. No causal claims beyond evidence. | REP-003/004/007 |
| E65 R | Pilot Assignment — immutable original enrolment of enquiry/cohort | Original AI/human group, eligibility at enrollment, source/language, owner, assigned time/window. One per defined cohort/enquiry. Keep unanswered and transferred enquiries in their original arm. Under proposed BD13 count each enrolled enquiry with verified attendance once. Report total attended appointments separately. | REP-003/004 |
| E66 F | Contribution Fact — attributable action by AI/staff | Enquiry, interaction/action, actor kind and authorized member if applicable, role, time, evidenced outcome. Repeated receipt not a second contribution. | REP-002/005 |
| E67 E | Verified Purchase — distinct business sale identity within business and source | Customer, attributable enquiry (optional pending reconciliation), offer, actual purchase identity, evidence status and amount only when authorized. Count once; amendments/reversal evidence linked. | REP-001/002/006, BIL-011 |
| E68 F | Purchase Evidence — verified source observation/correction | Purchase identity/source, event or receipt identity, time, status/evidence and reviewer. Multiple facts can establish one sale; unknown remains unknown. | REP-001/006 |
| E69 F | Quality Assessment — measured test/pilot result | Language, workflow, sample/interaction reference, correctness, critical failure, reviewer/evidence and policy version. Aggregate and per-workflow reports derived; thresholds pending. | REP-007 |

Booking and attendance facts are owned by Appointment; enquiry qualification by Sales; no redundant funnel status entity. Verified Purchase is distinct from platform invoice/payment. Proposed attribution links a verified purchase to at most one primary enquiry for unique conversion count; other contributions remain observable and require BD13 approval.

### 5.12 Governance and privacy (CTX-12)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E70 F | Audit Fact — recorded material business decision/evidence | Actor, subject, authority, effective rule/policy, cause, time, outcome and linked corrections. Access and retention limited; no secrets. | AUD-001, GOV-003 |
| E71 E | Recovery Case — distinct continuity/reconciliation event | Affected scope, restore boundary, evidence completeness, suppression and unresolved operations checks, coordinator/approval, outcome. Does not clear restrictions by itself. | AUD-002–005 |
| E72 E | Protective Dispatch Hold — explicit safety barrier for affected scope | Narrow business/phone/route or environment; cause/recovery case, owner, generation/effective period and release evidence. Blocks lower authority; no timer-only release when completeness unknown. | ELG-006, AUD-004 |
| E73 F | Durable Suppression Evidence — independently recoverable acknowledged-stop evidence | Restriction identity, business/phone scope, capture/enforcement/acknowledgment facts and integrity provenance. Normal and emergency stops included; partial failure cannot be acknowledged as successful. | AUD-002/003 |
| E74 E | Privacy Request / Disposition Case — proposed controlled request or retention action | Authority, purpose, requested correction/export/deletion, review, disposition evidence and restricted references; exact legal basis/retention/deletion process gated. | PRV-002, AUD-001 |
| E75 P | Policy Revision — effective business or platform rule/configuration version | Owner, scope, approval, effective period and rule references; prior decision points retained; new mandatory protections apply. Not one entity per policy category. | GOV-003, CALL-001, PRV-002 |

### 5.13 Optional notifications (CTX-13)

| ID / class | Concept; identity and scope | Essential facts; permitted decisions and invariant | Rules |
|---|---|---|---|
| E76 E | Notification Choice — permission decision for appointment revision/purpose/channel | Subject, current approved destination, offered/declined/authorized/withdrawn, proof and validity. No inheritance across revision or channel. | MSG-001 |
| E77 E | Notification Intent — at most one submission per original appointment and purpose across revisions | Current choice, appointment revision, destination, queued/submitted/unknown/delivered/failed/suppressed, evidence. Unknown requires reconciliation; no automatic corrective send. | MSG-001–003 |
| E78 F | Notification Observation — delivery evidence | Intent/source identity, result, authenticity, observed time; delivery never confirms booking. | MSG-003 |

### 5.14 Managed telephony and supplier funding (proposed)

**E07 Business Phone** identifies the customer's destination within a business. **E80 Virtual Number** is the provider line serving the business. Never put a rented line in the customer directory to represent its assignment.

Reuse E32 Provider Account for the supplier, environment, billing owner and optional parent account. A tenant subaccount has one parent and one business. Its usage can draw on the parent's funds. E33 Provider Deployment represents the versioned connection, telephony application and approved agent configuration. E34 Route Assignment binds that deployment and line to one business over an effective interval. Preserve the original binding for later evidence.

| ID / class | Concept and owner | Decision and history | Rules |
|---|---|---|---|
| E79 E | Business verification application · Access and telephony | One business, provider scope, requirement version, restricted evidence reference, review outcome and expiry. Distinct from verifying a caller. | BIL-012/013 |
| E80 E | Virtual number · Telephony | Provider resource identity, region, masked dialable number and current status. A recycled number can have a new resource identity. | TEN-004/005, BIL-013 |
| E81 E | Number rental · Telephony and finance | Contract period, liable account, approved application, cost, renewal due, continuity and release evidence. Independent of the SaaS term. | BIL-014/017 |
| E82 E | Provisioning operation · Telephony | Authorized request, target account, business, action, approval, provider receipt and unknown or definitive result. Preserve attempts even when no line is obtained. | BIL-012/013 |
| E83 F | Provider funding observation · Finance | Dated evidence of currency, balance or credit limit, obligations, account validity and source. Stale or ambiguous evidence cannot support new spend. | BIL-015/017 |
| E84 E | Provider replenishment · Finance | Approval, amount, currency, external transaction reference and reconciliation status. Unknown funds stay unavailable. | BIL-015/017 |

E54 grants customer allowance, E56 protects customer units and E57 records their use. E58 captures actual AI, phone and rental costs. E83 and E84 describe supplier funding. A recharge never creates customer minutes or a second usage expense.

### Admin decisions and history

Use the [phase responsibilities](../../FEATURE_LIST.md#platform-admin-by-phase) to distinguish the grant for a platform rule from the membership that selects a business value. Record each decision separately. E75 policy revisions capture [platform limits and business choices](../05-operations/CONFIGURATION.md#who-controls-each-setting). E05 governs who may act and E70 records the decision. A lead source belongs to the business and gives E16 its stable source identity. A purpose label describes an objective. It cannot restore permission or change the proof required for a result. Keep original values and follow the [settings relationships](../04-engineering/DATABASE_DESIGN.md#101-core-er-diagram) when a choice is retired.

**Provider decisions.** Apply E05, E75 and E70 to [provider selection and changes](../../FEATURE_LIST.md#f18--platform-administration-and-finance). Distinguish the supplier from its [verified account](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) and the effective service choice. A choice records the environment, permitted business or platform scope, capabilities and dates. Preserve the original account for every submitted operation and external receipt, even after a change. A shared funding account can cover several dedicated numbers. Allocate its minimum once while keeping each business and call leg identifiable.

### 5.15 Configurable calling languages

| ID / class | Concept and owner | Decision and history |
|---|---|---|
| E85 E | Language · Platform admin | One stable locale code and display names. Enable or retire it across the platform. Retired codes remain readable. |
| E86 R | Business language · Business manager | Connect one E01 business to one E85 language. The business selects its languages and one default. |
| E87 F | Speech capability · Telephony | Evidence that a specific E33 deployment recognizes and speaks E85 with an available voice. Record validity, environment and review. |
| E88 R | Release language · Knowledge | One E17 release in one E86 language. Keep wording, pronunciation, required substitutions, test results and approval together. The same fee or eligibility rule applies to every translation. |
| E89 R | Route language · Telephony | An E34 route uses an E88 release language with matching E87 evidence. Record the effective period and optional menu digit. |
| E90 F | Session language · Conversation | Record each E18 session’s opening language and subsequent changes in order. Reference the actual E89 binding. Never rewrite the contact preference or the original reporting group from this alone. |

A platform administrator makes a language selectable. A manager chooses it for a business. The assistant can speak it only after the route, voice, approved wording and tests agree. See the [language schema](../04-engineering/DATABASE_DESIGN.md#101-core-er-diagram) for keys and examples.

### 5.16 AI employee hiring

**Chat evidence.** For the [first employee conversation](../../FEATURE_LIST.md#chat-ready-employee), one isolated conversation belongs to one business and one employee revision. A turn can cite several approved passages or request a tool. A confirmed request can produce one booking and a separate lead update. Link both results to the original request. Keep test evidence separate from customer records and charges.

A membership authorizes a person in one business. An employee version receives separate access to approved source versions and connector tools. A conversation records which version ran, its audience and whether it was a test. Each tool attempt links to that conversation and the decision to allow or deny it. Staff approval, caller verification and connector consent cannot substitute for each other. See [employee permissions](../../FEATURE_LIST.md#ai-employee-permissions).

The [implemented relationships](../04-engineering/DATABASE_DESIGN.md#saved-employee-configurations) cover employee identity, business ownership, current settings and revisions. Reset keeps the same identity. An archived employee can be restored. Published knowledge, active routes, live calls and charges below are separate lifecycle steps.

The manager hires an assistant inside one business. The employee has a stable identity even when its script changes. It has no sign-in, staff seat or membership. A human manager remains responsible for it.

| ID / class | Concept | What it means |
|---|---|---|
| E91 E | AI employee | One business, responsible manager, offer and hiring mode. Keep the internal name separate from the spoken identity on each E17 revision. An unpublished draft can exist without a number. |
| E92 F | Rehearsal result | A tester checks one E88 language of one revision. Record the scenario, actual response or failure and evidence type. Voice preview, chat and a verified staff-line call prove different things. |
| E93 F | Release decision | An authorized person approves, rejects, publishes, pauses, resumes or restores a specific revision. Keep actor, scope, time and reason. A release decision alone cannot activate a line. |
| E94 R | Employee assignment | Bind a published employee revision to an E34 phone route for a specific use and time interval. Retain ended assignments for call history. |
| E95 F | Lead trigger decision | In Phase 10, explain why a new source event or campaign entry was held, excluded or linked to a requested callback. It can exist without a dial. It never grants consent. |
| E96 F | Source event | One new lead submission from an approved source. Preserve the event reference, any request evidence and the enquiry match. Repeat delivery does not create a new request. |
| E97 E | Bulk campaign | One business selects an audience, reviews exclusions and assigns a Bulk employee. Record who launched, paused, resumed or cancelled the remaining work. |
| E98 R | Campaign entry | One enquiry in one campaign. Preserve the original source, exclusion reasons and links to decisions and attempts. Membership alone grants no permission. |

Phase 2 keeps multiple employees per business, even in the same mode. Phases 3–4 link each chat to the draft, instructions and approved source versions. Phases 5–6 bind named tools to revocable business connections and the employee’s grants. Phases 7–8 separate short-lived context, verified summaries, action receipts and revision test results. Phase 9 adds language and voice evidence. Phase 10 binds an Inbound employee to a verified route, Instant to a source and Bulk to a campaign. Phase 11 shares business funds. Phase 12 attributes results to the version used.

See the [employee diagram](#g--ai-employee-and-call-history) and [database design](../04-engineering/DATABASE_DESIGN.md#saved-employee-configurations).

The catalogue includes 98 concepts. E91–E98 describe the proposed hiring design. The six managed telephony additions are proposals. A concept can be embedded in its owner without a separate storage object. Keep simpler child values/facts embedded conceptually within their owner where independent identity is unnecessary. Human operations, eligibility and commitment cannot be collapsed merely to reduce the count.

### Business knowledge relationships

**Phase 4 · F07.2 · Proposed.** These are the parts of the E17 knowledge release used by E91 employees and E18 conversations. The [seven stages](../../FEATURE_LIST.md#72-business-knowledge) reuse those concepts. Stage 1 separates source versions from employee revisions. Stages 2 and 3 link passages to citations. Stage 4 tracks changed imports and Stage 5 links compatible embeddings. Stage 6 combines results by passage ID. Measure quality and cost throughout for Stage 7. The [storage design](../04-engineering/DATABASE_DESIGN.md#phase-4-knowledge-storage) defines keys and indexes. A knowledge source is distinct from a lead acquisition source.

```mermaid
erDiagram
    BUSINESS ||--o{ KNOWLEDGE_SOURCE : owns
    MEMBERSHIP ||--o{ KNOWLEDGE_SOURCE : manages
    KNOWLEDGE_SOURCE ||--o{ KNOWLEDGE_DOCUMENT : groups
    KNOWLEDGE_DOCUMENT ||--o{ DOCUMENT_VERSION : retains
    DOCUMENT_VERSION ||--o{ KNOWLEDGE_CHUNK : contains
    KNOWLEDGE_CHUNK ||--o{ KNOWLEDGE_EMBEDDING : represents
    EMBEDDING_MODEL ||--o{ KNOWLEDGE_EMBEDDING : produces
    KNOWLEDGE_SOURCE ||--o{ INDEXING_JOB : queues
    DOCUMENT_VERSION |o--o{ INDEXING_JOB : processes
    AI_EMPLOYEE ||--o{ EMPLOYEE_KNOWLEDGE_ACCESS : receives
    KNOWLEDGE_SOURCE ||--o{ EMPLOYEE_KNOWLEDGE_ACCESS : permits
    KNOWLEDGE_RELEASE ||--o{ EMPLOYEE_KNOWLEDGE_ACCESS : scopes
    EMPLOYEE_KNOWLEDGE_ACCESS ||--o{ RELEASE_DOCUMENT : selects
    DOCUMENT_VERSION ||--o{ RELEASE_DOCUMENT : pins
    RELEASE_DOCUMENT ||--o{ KNOWLEDGE_CITATION : authorizes
    KNOWLEDGE_CHUNK ||--o{ KNOWLEDGE_CITATION : supports
    MESSAGE ||--o{ KNOWLEDGE_CITATION : cites
```

- **One business, many sources.** Each has one responsible business member. A file or FAQ usually gives one document. A website can give many pages. A newly queued source may have none. Each update creates a new version only when content or relevant metadata changes.
- **One source, many employees.** Sales and Support may use the same approved document through separate grants. A release selects the exact versions it may use. Removing one grant leaves the other intact. A replacement never expands an employee’s permissions automatically.
- **One version, many passages.** A passage can be searched by text before embeddings exist. Each model revision can give it one vector. A crawl job may begin before a document exists. A citation connects one message to an authorized passage and release selection.
- **Current authority wins.** Reject expired, withdrawn, disabled or out-of-scope material even in an older conversation. Historical citations preserve evidence subject to retention. They do not reopen private content. A policy can explain a fee rule. Current price, payment, availability and booking facts come from the relevant business service.

## 6. Value objects, policy definitions and derived views

| Class | Concept | Meaning / owner |
|---|---|---|
| V | Normalized phone endpoint | Comparable communication destination; Business Phone adds tenant identity and history |
| V | Local date/time and timezone | Agreed schedule; clarify ambiguous natural-language date before acceptance |
| V | Time interval, duration, buffer, capacity units | Calendar and reservation facts |
| V | Money (amount + currency), measured usage (amount + unit) | Finance; never conflate incompatible units |
| V | Evidence reference / provenance / effective period | Identifies source, reason, observation/effective validity |
| V | Purpose/channel/offer scope | Limits permission, verification and communication |
| V | Action scope and agreement wording | Proposal and proof; not independent authority |
| V | Locale code referencing E85, role definition, reason code | Context selection and reporting |
| P | Identity verification and expiry | BD01 pending |
| P | Calling scenario approval, eligibility and stop restoration | BD02–BD05 |
| P | Retry, lateness, shared-phone wait and escalation | BD06, BD09 |
| P | Calendar capacity/availability/booking change | BD08 |
| P | Commercial entitlement, reservation and grace | BD10–BD12 |
| P | Knowledge approval and AI authority | Current approved content plus mandatory business policy |
| P | Privacy, retention, recovery and incident containment | BD03/BD05/BD14 |
| P | Quality and outcome definitions | BD13/BD15 |
| D | Verified current subject | Valid current proof for specific session/action, not caller number |
| D | Current eligibility | Fold permissions, restrictions, screening and mandatory current gates |
| D | Active enquiry/callback list | Current nonterminal identities and accepted revisions |
| D | Dispatch availability | Current occupancy, inbound hold, restrictions, funding and valid revision |
| D | Calendar slot availability | Configured capacity less overlapping holds/confirmed occupancy |
| D | Available allowance | Approved effective grant less reserved outstanding and consumed amounts, accounting for adjustments |
| D | Sales funnel and conversion totals | Enquiry, appointment, attendance and deduplicated verified purchase facts |
| D | Pilot scorecards and cost per outcome | Original assignment denominators, observations and measured costs |
| D | Staff queue | Open tasks, ownership, escalation state and deadlines |

## 7. Relationship and cardinality specification

The parent-to-child count and child-to-parent count are stated independently. The first count includes history; the "current constraint" column limits concurrent business state. "Conditional" means that an unaccepted candidate, unbound observation, or proposed action may exist before the authoritative relationship is established. Diagram labels are conceptual abbreviations; this table is normative for multiplicity.

| Relationship (parent → child) | Children per parent | Parents per child | Current constraint / notes |
|---|---|---|---|
| Business → Membership | 0..\* | 1 | Active business has ≥1 active owner |
| User → Membership | 0..\* | 1 | ≤1 current per user/business pair |
| User → Staff session | 0..* | 1 | Record verified factors and revocation. Require the factors for the selected role. |
| User → Authenticator enrollment | 0..* | 1 | Confirm setup with the app. Reset retires the previous enrollment and invalidates sessions. |
| Business → Invitation | 0..\* | 1 | Invite may exist before user account |
| Membership → Invitation issued | 0..\* | 1, except explicitly authorized onboarding/recovery actor | Valid issuer scope at issue |
| User/Membership → Authority Grant | 0..\* | Exactly one eligible grantee, XOR user or membership | Platform and tenant grants not interchangeable |
| Business → Contact | 0..\* | 1 | Tenant never changes |
| Business → Business Phone | 0..\* | 1 | Normalized endpoint unique within business |
| Contact → Phone Association | 0..\* | 1 | Contact can begin without verified phone |
| Business Phone → Phone Association | 0..\* | 1 | Many independent people may share |
| Session → Verification Attempt | 0..\* | 1 | No successful check inferred from caller ID |
| Contact/phone association → Verification Attempt | 0..\* | 0..1 candidate contact, 0..1 association | Unknown candidate permissible; confirmed proof requires identified subject and required association |
| Verification Attempt → Verification Proof | 0..1 | 1 | Only successful approved check may issue; subsequent proof needs re-evaluation |
| Session → Verification Proof | 0..\* | 1 | ≤1 current verified subject; proof expires/revokes |
| Contact → Verification Proof | 0..\* | 1 | Proof never authority for another person |
| Phone Association → Verification Proof | 0..\* | 1 when phone-linked action, otherwise approved non-phone staff path | Dispute/revocation invalidates affected proof |
| Business → Offer | 0..\* | 1 | One active offer in pilot |
| Offer → Offer Revision | 1..\* once activated, 0..\* draft | 1 | ≤1 simultaneously effective approved fact/term per applicable scope |
| Contact → Enquiry | 0..\* | 1 for identified enquiry | ≤1 active per contact/offer/business |
| Offer → Enquiry | 0..\* | 1 | Historical enquiry remains after offer withdrawn |
| Enquiry → Acquisition Fact | 1 original + 0..\* corrections | 1 | Original provenance preserved |
| Enquiry → Enquiry Assignment | 0..\* | 1 | 1 accountable current owner normally; 0 only explicit coverage incident |
| Membership → Enquiry Assignment | 0..\* | 1 | Current owner must be active |
| Business → Source Reference | 0..\* | 1 | Scoped source identity cannot match two active authoritative links |
| Enquiry → Source Reference | 0..\* | 0..1 pending review, 1 when resolved | Same source replay attaches, no new implied permission |
| Business → Knowledge Release | 0..\* | 1 | One current publication per employee. All employees use the same current offer facts. |
| Business → AI Employee | 0..* | 1 | Several employees may be active at once, including in the same mode. A draft can have no assignment. |
| Membership / Offer → AI Employee | 0..* each | 1 each | Same business. Transfer ownership before removing the responsible manager or pause for review. |
| AI Employee → Knowledge Release | 1..* | 0..1 | Create the first draft with the employee. Each employee revision belongs to exactly one employee. Generic knowledge can stand alone. |
| Release Language → Rehearsal Result | 0..* | 1 | Check the exact revision, language, tester and voice where applicable. |
| Knowledge Release → Release Decision | 0..* | 1 | Append decisions. A new revision needs its own approval. |
| Knowledge Release / Route Assignment → Employee Assignment | 0..* each | 1 each | Only employee revisions qualify. For a given entry point, effective assignments cannot overlap. |
| Lead Source → Source Event | 0..* | 1 | Unique event key within the business and source. |
| Business → Bulk Campaign | 0..* | 1 | One authorized launch per campaign. Resume preserves previous results. |
| Bulk Campaign / Enquiry → Campaign Entry | 0..* each | 1 each | An enquiry occurs once per campaign. |
| Lead Source or Bulk Campaign → Employee Assignment | 0..* | 1 source for Instant, 1 campaign for Bulk, neither for Inbound or requested follow-up | One effective employee per entry point. The same employee can serve multiple compatible entry points. |
| Source Event or Campaign Entry → Lead Trigger Decision | 0..* | Exactly 1 input | Each input can have multiple checks and at most one acceptance. |
| Employee Assignment → Lead Trigger Decision | 0..* | 1 | Instant or Bulk only. One source event or campaign entry may be checked again without creating a second promise. |
| Enquiry / Callback → Lead Trigger Decision | 0..* each | 0..1 each | Held or unidentified leads may lack a match. An accepted decision requires both and they must agree. |
| Employee Assignment → Call | 0..* | 0..1 | Required for a live AI call. Staff tests, unassigned missed calls and staff-only fallback may lack a live assignment. |
| Knowledge Release ↔ Offer Revision | 0..\* each direction, where applicable | Many-to-many conceptual associations | FAQ may be generic; current offer policy independently verified |
| Call → Conversation Session | 0..\* | 1 | Bound public session before verification; one current authority-bearing actor/session per scope |
| Knowledge Release → Conversation Session | 0..\* | 1 for knowledge-bearing session, 0..1 fallback | Initial version pinned; withdrawal interrupts unsafe answers |
| Conversation Session → Interaction Fact | 0..\* | 0..1 | Non-call trusted staff interaction can exist without session |
| Enquiry → Interaction Fact | 0..\* | 0..1 primary in V1 | Anonymous public activity not forced into enquiry |
| Contact/Enquiry → Structured Memory Fact | 0..\* | Appropriate one scoped subject; enquiry optional if contact fact | Verified vs unverified and provenance; no cross-tenant retrieval |
| Session or membership → Action Proposal | 0..\* | One trusted initiating context (session or staff membership) | Customer-sensitive operation requires appropriate current proof; no naked AI authority |
| Action Proposal → Accepted operation | 0..1 | 1 originating accepted proposal when proposal-driven | Repeated acceptance resolves original operation; rejected proposals produce no obligation |
| Business Phone → Permission Evidence | 0..\* | 1 for calling permission | May scope to subject/offer; no bypass of number-wide stop |
| Business Phone → Communication Restriction | 0..\* | 1 for phone-bound restriction | Many effective scopes possible; any applicable denial wins |
| Restriction ↔ Restoration Review | 0..\* | 1..\* explicitly identified restrictions per review | No broad clearing by implicit callback request |
| Business/route/phone → Screening Evidence | 0..\* | One defined business scope, route/phone as applicable | Current evidence required; unknown blocked |
| Business Phone → Eligibility Decision Receipt | 0..\* | 1 | Receipt identifies evaluation only, not permission |
| Enquiry → Customer Commitment | 0..\* | 1 | ≤1 active callback per enquiry (confirmed) |
| Phone Association → Customer Commitment | 0..\* | 1 at accepted current revision | Subject matches enquiry contact, effective association; change needs new authorized revision |
| Customer Commitment → Commitment Revision | 1..\* | 1 | ≤1 current accepted revision |
| Customer Commitment → Commitment Objective | 1..\* after acceptance | 1 | Multiple only with agreed consolidation; independent resolution evidence |
| Commitment Revision ↔ Commitment Objective | 1..\* objectives per accepted revision | 1..\* historical revisions per objective | Membership is accepted scope snapshot; same objective may survive multiple revisions |
| Commitment Objective → Commitment Resolution | 0..\* evidence facts | 1 objective per resolution fact, or split one multi-objective receipt into objective-linked facts | ≤1 effective terminal disposition per objective; correction references original |
| Commitment Revision → Outbound Intent | 0..\* | 1 | Bounded fresh retry; each intent has at most one authorization |
| Business Phone → Outbound Intent | 0..\* | 1 | ≤1 active or unresolved across all contacts and revisions |
| Outbound Intent → Phone Occupancy | 0..1 | 1 | Occupancy exists from authorization to safe release; actual protected period may outlive callback |
| Business Phone → Phone Occupancy | 0..\* | 1 | ≤1 current outbound occupancy |
| Provider Account → Subaccount (E32) | 0..* | 0..1 | Parent account can fund several children. A tenant child never spans businesses. |
| Business → Verification Application | 0..* | 1 | One provider scope per application. Replacement and expiry preserve prior decisions. |
| Provider Account → Provisioning Operation | 0..* | 1 | One original business and approval scope. An unknown rental blocks a second purchase. |
| Virtual Number → Number Rental | 0..* | 1 | At most one current rental. Each has one liable account and applicable approved verification evidence. |
| Virtual Number → Route Assignment | 0..* | 1 for a managed inbound line | One active inbound business per line and one such line per pilot business. Never infer outbound permission. |
| Funding account → Observation or Replenishment | 0..* each | 1 | Each fact belongs to its actual funding pool, including a parent shared by several businesses. |
| Provider Account → Provider Deployment | 0..\* | 1 | Account/environment trust separate from tenant |
| Provider Deployment → Route Assignment | 0..\* | 1 | One active business per authenticated route key |
| Business → Route Assignment | 0..\* | 1 | One managed active inbound route in pilot; no activation before gates |
| Route Assignment → Call | 0..\* | 0..1 pre-binding, 1 bound | Late events tied to original assignment |
| Business Phone → Call | 0..\* | 0..1 | Unknown caller can receive public fallback only on trusted route |
| Outbound Intent → Call | 0..1 legitimate | 0..1 for inbound, 1 for authorized outbound | Duplicate provider-accepted occurrences create incident; preserve actual evidence, not extra authorization |
| Call → Call Leg/Transfer Attempt | 0..\* | 1 | Transfer success requires evidence |
| Intent/Call/Leg → Provider Observation | 0..\* | One correlated primary subject when known, others referenced if proven | Unbound observation may be quarantined; no fabricated subject |
| External operation → Reconciliation Decision | 0..\* | 1 typed operation | One effective definitive disposition where known; correction linked |
| Business → Calendar Resource | 0..1 onboarding, 1 pilot-enabled | 1 | Capacity configured; default one |
| Enquiry → Appointment | 0..\* | 1 | Repeat appointments historical; independent from callbacks |
| Calendar Resource → Appointment | 0..\* | 1 current resource in V1 | Host does not add capacity |
| Membership → Appointment revision (host) | 0..\* | 0..1 | Optional. A host cannot add capacity. |
| Membership → Appointment revision (backup) | 0..\* | 1 at pilot confirmation | One active same-business backup covers the interval. Preserve assignment history. |
| Coverage policy → Appointment revision | 0..\* | 1 at pilot confirmation | One staffed team covers the slot, including a move. Recheck on roster change. |
| Appointment → Appointment Revision | 1..\* | 1 | 0..1 confirmed current + 0..1 pending replacement (proposed) |
| Appointment Revision → Capacity Hold | 0..1 current, 0..\* history | 1 | One active allocation for selected interval; same confirmed occupancy not double counted |
| Calendar Resource → Capacity Hold | 0..\* | 1 | Sum overlapping pending/confirmed allocations ≤ effective capacity unless externally induced conflict under review |
| Appointment Revision → Booking Observation | 0..\* | 1 when bound | Original event operation evidence, not new booking |
| Appointment → Attendance Assessment | 0..\* | 1 | One current effective outcome, correction history |
| Appointment → Commitment Resolution | 0..\* objective resolution facts | 0..1 appointment evidence per fact | Proposed V1 baseline: appointment may satisfy objectives in at most one callback; one callback may use one resolving appointment plus other evidence. Do not enforce as final until BD07/BD08 reviewed. |
| Causal subject/revision → Operational Task | 0..\* | 1 typed causal subject | ≤1 open task per business/subject/reason/revision |
| Operational Task → Task Assignment | 0..\* | 1 | One current assignee under normal coverage. [WP02](../04-engineering/DATABASE_DESIGN.md#installed-schema) permits zero during visible emergency recovery. Entry and exit preserve the deadline and history. |
| Membership → Task Assignment | 0..\* | 1 | Active scope required |
| Incident → Operational Task | 0..\* | 0..1 incident parent | Task may originate directly from customer request without incident |
| Interaction/outcome → Quality Review | 0..\* | 1 review subject | Restricted reviewer and correction evidence |
| Plan → Plan Revision | 0..\* | 1 | Effective approved commercial edition |
| Business → Subscription | 0..\* | 1 | ≤1 open agreement |
| Subscription → Subscription Term | 0..\* | 1 | Non-overlapping effective terms |
| Plan Revision → Subscription Term | 0..\* | 1 accepted version | Price/entitlement snapshot preserved |
| Subscription → Recurring Mandate | 0..\* | 1 | Proposed ≤1 applicable active mandate per merchant/payment arrangement |
| Commitment → Usage Reservation | 1..\* for accepted automated promise | 1 | Reservation before acceptance; multiple funding adjustments tracked |
| Commitment Revision → Usage Reservation | 0..\* references | 1 originating revision; later revised allocation history retained | No duplicated funding on reschedule |
| Subscription Term → Usage Reservation | 0..\* | 1 original funding term per paid allocation | Pilot funding is separately approved and tracked. A sandbox receipt cannot fund live work. Keep actual costs even when customer billing is disabled. |
| Usage Reservation → Usage Entry | 0..\* | 0..1 (direct permitted use can lack callback reservation) | Actual/release adjustments reference original allocation when applicable |
| Outbound Intent/Call → Usage Entry | 0..\* | 0..1 intent/call when applicable | Repeated provider receipt not duplicate consumption |
| Business → Provider Cost Fact | 0..\* | 1 if attributed, otherwise controlled unresolved cost | Attributable cost evidence may link call/intent/cohort |
| Subscription Term → Invoice | 0..\* | 1 | ≤1 primary invoice, separate adjustments |
| Invoice → Payment Attempt | 0..\* | 1 | Pending/unknown never treated as settlement |
| Payment Attempt → Captured Payment Fact | 0..\* actual captures | 1 originating attempt if proven | Duplicate distinct external cash retained; unbound cash held for reconciliation |
| Invoice → Accepted Settlement | 0..1 | 1 | One accepted full settlement V1 |
| Captured Payment Fact → Accepted Settlement | 0..1 | 1 | Capture can exist without accepted settlement |
| Captured Payment Fact → Refund | 0..\* | 1 | Sum successful + outstanding approved/unknown refunds bounded |
| Business → Pilot Cohort | 0..\* | 1 | Cohort policy and observation window approved |
| Pilot Cohort → Pilot Assignment | 0..\* | 1 | One per cohort/enquiry |
| Enquiry → Pilot Assignment | 0..\* across cohorts | 1 | Original assignment immutable per cohort |
| Enquiry → Contribution Fact | 0..\* | 1 attributable enquiry | AI/staff action attribution deduped |
| Interaction/action → Contribution Fact | 0..\* | 1 evidence action | Repeated receipt not second contribution |
| Business → Verified Purchase | 0..\* | 1 | Distinct source sale identity; one count |
| Contact/Offer → Verified Purchase | 0..\* | 1 each after verified attribution; unresolved evidence can remain unassigned | Verify actual customer/offer evidence |
| Enquiry → Verified Purchase | 0..\* | 0..1 primary enquiry (proposed) | Unattributed verified sales separated from enquiry conversion |
| Verified Purchase → Purchase Evidence | 1..\* when verified | 1 correlated identity | Unknown evidence may await binding |
| Pilot cohort/interaction → Quality Assessment | 0..\* | 1 defined assessment subject | Reported counts derived and thresholds unapproved |
| Business/domain subject → Audit Fact | 0..\* | 1 typed subject when known; unbound safety incident allowed | Correction/retention disposition linked |
| Recovery Case → Protective Dispatch Hold | 0..\* | 0..1 recovery cause (other incidents possible) | Release requires verified scoped evidence |
| Business Phone/Restriction → Durable Suppression Evidence | 0..\* | 1 confirmed scope when bound; unbound incident separately protected | Normal and emergency acknowledgment lineage retained |
| Business/subject → Privacy Request/Disposition Case | 0..\* | 1 authorized scope | Pending retention rules |
| Business/platform scope → Policy Revision | 0..\* | 1 defined scope | Effective time and approval |
| Appointment Revision → Notification Choice | 0..\* | 1 | Choice scoped to purpose/channel/revision |
| Notification Choice → Notification Intent | 0..1 | 1 | Across all choices and revisions, submit at most once per original appointment and purpose. A stale unsent choice must be replaced before sending. Never retry unknown delivery. |
| Notification Intent → Notification Observation | 0..\* | 1 when correlated | Unknown delivery retained; no blind retry |

### 7.1 Focused conceptual relationship diagrams

### A — Tenant identity, customer identity and enquiry

```mermaid
erDiagram
  BUSINESS ||--o{ MEMBERSHIP : scopes
  USER ||--o{ MEMBERSHIP : holds
  BUSINESS ||--o{ INVITATION : issues
  BUSINESS ||--o{ CONTACT : recognizes
  BUSINESS ||--o{ BUSINESS_PHONE : owns
  CONTACT ||--o{ PHONE_ASSOCIATION : has
  BUSINESS_PHONE ||--o{ PHONE_ASSOCIATION : links
  BUSINESS ||--o{ OFFER : publishes
  OFFER ||--o{ OFFER_REVISION : versions
  CONTACT ||--o{ ENQUIRY : initiates
  OFFER ||--o{ ENQUIRY : concerns
  ENQUIRY ||--o{ ENQUIRY_ASSIGNMENT : tracks
  MEMBERSHIP ||--o{ ENQUIRY_ASSIGNMENT : assigned
  ENQUIRY ||--|{ ACQUISITION_FACT : records
```

Active constraints: one membership per user/business, one active offer per pilot tenant, one active enquiry per contact/offer.

### B — Commitments, eligibility and calls

```mermaid
erDiagram
  ENQUIRY ||--o{ COMMITMENT : requests
  COMMITMENT ||--|{ COMMITMENT_REVISION : versions
  COMMITMENT ||--|{ COMMITMENT_OBJECTIVE : includes
  COMMITMENT_REVISION }|--|{ COMMITMENT_OBJECTIVE : agrees
  COMMITMENT_OBJECTIVE ||--o{ COMMITMENT_RESOLUTION : evidenced
  PHONE_ASSOCIATION ||--o{ COMMITMENT : destination
  BUSINESS_PHONE ||--o{ PERMISSION_EVIDENCE : has
  BUSINESS_PHONE ||--o{ RESTRICTION : protected_by
  BUSINESS_PHONE ||--o{ ELIGIBILITY_RECEIPT : evaluated
  COMMITMENT_REVISION ||--o{ OUTBOUND_INTENT : authorizes
  BUSINESS_PHONE ||--o{ OUTBOUND_INTENT : targets
  OUTBOUND_INTENT ||--o| PHONE_OCCUPANCY : holds
  BUSINESS_PHONE ||--o{ PHONE_OCCUPANCY : reserves
  OUTBOUND_INTENT o|--o| CALL : accepted_as
  ROUTE_ASSIGNMENT o|--o{ CALL : binds
  CALL ||--o{ CONVERSATION_SESSION : opens
  CONVERSATION_SESSION ||--o{ VERIFICATION_ATTEMPT : checks
  VERIFICATION_ATTEMPT ||--o| VERIFICATION_PROOF : issues
  CALL ||--o{ CALL_LEG : contains
  OUTBOUND_INTENT ||--o{ PROVIDER_OBSERVATION : reconciles
```

Active constraints: one active callback per enquiry, one current accepted revision per callback, at most one active or unknown phone occupancy; one proof subject per session. ER diagram shows legitimate accepted call, not unauthorized duplicate provider occurrences.

### C — Appointment, shared capacity and operations

```mermaid
erDiagram
  BUSINESS ||--o| CALENDAR_RESOURCE : configures
  ENQUIRY ||--o{ APPOINTMENT : books
  CALENDAR_RESOURCE ||--o{ APPOINTMENT : schedules
  APPOINTMENT ||--|{ APPOINTMENT_REVISION : versions
  APPOINTMENT_REVISION ||--o{ CAPACITY_HOLD : allocates
  CALENDAR_RESOURCE ||--o{ CAPACITY_HOLD : reserves
  APPOINTMENT_REVISION ||--o{ BOOKING_OBSERVATION : reconciles
  MEMBERSHIP o|--o{ APPOINTMENT_REVISION : hosts
  MEMBERSHIP o|--o{ APPOINTMENT_REVISION : backup_at_confirmation
  POLICY_REVISION o|--o{ APPOINTMENT_REVISION : covers
  APPOINTMENT ||--o{ ATTENDANCE_ASSESSMENT : measures
  APPOINTMENT o|--o{ COMMITMENT_RESOLUTION : supports
  OPERATIONAL_TASK ||--o{ TASK_ASSIGNMENT : assigned
  MEMBERSHIP ||--o{ TASK_ASSIGNMENT : owns
  INCIDENT o|--o{ OPERATIONAL_TASK : escalates
  APPOINTMENT_REVISION ||--o{ NOTIFICATION_CHOICE : offers
  NOTIFICATION_CHOICE ||--o| NOTIFICATION_INTENT : authorizes
```

Calendar capacity is an interval constraint, not a limit of one historical appointment. Tasks can reference any valid causal subject and revision, not just appointments.

### D — Commercial operations

```mermaid
erDiagram
  BUSINESS ||--o{ SUBSCRIPTION : contracts
  SUBSCRIPTION ||--o{ SUBSCRIPTION_TERM : renews
  PLAN ||--o{ PLAN_REVISION : versions
  PLAN_REVISION ||--o{ SUBSCRIPTION_TERM : pins
  SUBSCRIPTION ||--o{ RECURRING_MANDATE : authorizes
  SUBSCRIPTION_TERM ||--o{ USAGE_RESERVATION : funds
  COMMITMENT ||--|{ USAGE_RESERVATION : earmarks
  USAGE_RESERVATION o|--o{ USAGE_ENTRY : accounts
  SUBSCRIPTION_TERM ||--o{ INVOICE : issues
  INVOICE ||--o{ PAYMENT_ATTEMPT : collects
  PAYMENT_ATTEMPT ||--o{ CAPTURED_PAYMENT_FACT : observes
  INVOICE ||--o| ACCEPTED_SETTLEMENT : satisfies
  CAPTURED_PAYMENT_FACT ||--o| ACCEPTED_SETTLEMENT : accepted_as
  CAPTURED_PAYMENT_FACT ||--o{ REFUND : returns
```

This includes Stage C concepts but does not require implementing live payment in Stage A/B.

### E — Outcome and attribution

```mermaid
erDiagram
  BUSINESS ||--o{ PILOT_COHORT : defines
  PILOT_COHORT ||--o{ PILOT_ASSIGNMENT : enrolls
  ENQUIRY ||--o{ PILOT_ASSIGNMENT : measured
  ENQUIRY ||--o{ CONTRIBUTION_FACT : attributed
  CONTACT ||--o{ VERIFIED_PURCHASE : buys
  OFFER ||--o{ VERIFIED_PURCHASE : purchased
  ENQUIRY o|--o{ VERIFIED_PURCHASE : attributed
  VERIFIED_PURCHASE ||--|{ PURCHASE_EVIDENCE : substantiated
  ENQUIRY ||--o{ APPOINTMENT : requests
  APPOINTMENT ||--o{ ATTENDANCE_ASSESSMENT : assesses
```

A verified purchase may have no primary enquiry until reviewed. Original acquisition and cohort are different relationships. A sale counts once regardless of AI/staff contribution count.

### F — Language choices and call history

```mermaid
erDiagram
  BUSINESS ||--o{ BUSINESS_LANGUAGE : selects
  LANGUAGE ||--o{ BUSINESS_LANGUAGE : available_to
  LANGUAGE ||--o{ SPEECH_CAPABILITY : tested_for
  DEPLOYMENT ||--o{ SPEECH_CAPABILITY : supports
  KNOWLEDGE_RELEASE ||--o{ RELEASE_LANGUAGE : reviewed_in
  BUSINESS_LANGUAGE ||--o{ RELEASE_LANGUAGE : permits
  ROUTE_ASSIGNMENT ||--o{ ROUTE_LANGUAGE : offers
  RELEASE_LANGUAGE ||--o{ ROUTE_LANGUAGE : supplies_words
  SPEECH_CAPABILITY ||--o{ ROUTE_LANGUAGE : supplies_voice
  ROUTE_LANGUAGE ||--o{ SESSION_LANGUAGE : chosen_for
  CONVERSATION_SESSION ||--o{ SESSION_LANGUAGE : records
```

A business may prepare content before a line is connected. A caller may speak several languages in one conversation. Each change points back to the route and reviewed content used at that moment. Disabling one choice must preserve historical sessions and stop protection.

### G — AI employee and call history

```mermaid
erDiagram
  BUSINESS ||--o{ AI_EMPLOYEE : owns
  MEMBERSHIP ||--o{ AI_EMPLOYEE : manages
  OFFER ||--o{ AI_EMPLOYEE : concerns
  AI_EMPLOYEE o|--|{ KNOWLEDGE_RELEASE : versions
  KNOWLEDGE_RELEASE ||--o{ RELEASE_LANGUAGE : localizes
  RELEASE_LANGUAGE ||--o{ REHEARSAL_RESULT : tested_by
  KNOWLEDGE_RELEASE ||--o{ RELEASE_DECISION : reviewed_by
  KNOWLEDGE_RELEASE ||--o{ EMPLOYEE_ASSIGNMENT : supplies
  ROUTE_ASSIGNMENT ||--o{ EMPLOYEE_ASSIGNMENT : routes
  LEAD_SOURCE ||--o{ SOURCE_EVENT : receives
  LEAD_SOURCE o|--o{ EMPLOYEE_ASSIGNMENT : instant
  BUSINESS ||--o{ BULK_CAMPAIGN : owns
  BULK_CAMPAIGN o|--o{ EMPLOYEE_ASSIGNMENT : bulk
  BULK_CAMPAIGN ||--o{ CAMPAIGN_ENTRY : includes
  ENQUIRY ||--o{ CAMPAIGN_ENTRY : selected
  SOURCE_EVENT o|--o{ LEAD_TRIGGER_DECISION : triggers
  CAMPAIGN_ENTRY o|--o{ LEAD_TRIGGER_DECISION : evaluated_in
  EMPLOYEE_ASSIGNMENT ||--o{ LEAD_TRIGGER_DECISION : evaluates
  ENQUIRY o|--o{ LEAD_TRIGGER_DECISION : identifies
  CALLBACK o|--o{ LEAD_TRIGGER_DECISION : fulfills
  EMPLOYEE_ASSIGNMENT o|--o{ CALL : handled_by
  CALL ||--o{ CONVERSATION_SESSION : contains
  CONVERSATION_SESSION o|--o{ STRUCTURED_MEMORY_FACT : captures
```

**Example.** An Inbound employee answers on revision 3. A manager changes the voice and publishes revision 4. The original call, language changes, captured answers and charges still point to revision 3. The two revisions count as one employee. A separate Instant employee and Bulk employee can remain active throughout. Historical reports can compare the two revisions. See the [hiring rules](#516-ai-employee-hiring).

## 8. Aggregate boundaries and business invariants

These are consistency ownership decisions, not physical transaction or service design. A cross-boundary action succeeds only when every required invariant is established; if external outcome is unknown it remains pending, not silently completed.

| Aggregate / root | Owned children or facts | Invariant enforced immediately | Cross-boundary dependencies / recovery |
|---|---|---|---|
| Business governance — Business | Current member status and owner assignments; tenant restrictions | ≥1 active owner after activation; no cross-tenant references | User identity, grant revocation, task reassignment and audited owner recovery |
| Phone identity — Business Phone/Contact association authority | Phone normalization, association histories | Valid association must match one contact and phone within tenant; number is not person | Verification invalidates on disputed link |
| Session authority — Conversation Session | Verification attempts and current proof selection | Only one current subject and action-scoped proof | Check trusted route, active membership and association validity; expire/revoke across call |
| Offer terms — Offer | Effective approved revisions | No conflicting current offer terms | Knowledge release consumes approved facts; action checks current terms |
| Enquiry register — business/contact/offer episode boundary | Active Enquiry identity, assignment/source facts | At most one active enquiry for pair within tenant | New interest after closure generates fresh identity. External source ambiguity remains review. Enquiry root owns lifecycle; register is a consistency rule, not extra entity. |
| Employee setup — AI Employee | Identity, manager, offer, mode and release history | Only the approved revision and matching assignment can handle a new call | Keep earlier calls and accepted promises intact when publishing, pausing or restoring. |
| Knowledge publication — Knowledge Release | Approved fact/script edition | Only reviewed/tested applicable content is active; withdrawn content not usable | Current business policy checked for new consequential actions |
| Communication eligibility — Business Phone scoped restriction authority | Restriction, scoped permission, restoration and decision evidence | Applicable stop/restriction beats permission; no unreviewed restore | Durable suppression evidence, screening and route approval; partial failure induces protective hold |
| Commitment — Customer Commitment | Revisions, objectives, resolution facts, next retry eligibility | One active callback per enquiry; exactly one current accepted revision; partial objective outcome cannot cancel remaining obligation | Enquiry owns active callback uniqueness decision; funding accepted before promise; dispatch revalidates current revision; submitted work reconciles independently |
| Dispatch exclusivity — Business Phone's occupancy authority | Current exclusive outbound occupancy and authorized intent | At most one active/unknown outbound submission per phone | Check current stop, inbound hold, route, revision, prior agreement evidence, usage; preserve occupancy until definite safe outcome |
| Call evidence — Call/Outbound Intent | Provider observations, call legs, reconciliation decisions | Original attempt causality preserved; unknown never inferred failed | Acknowledged external submission may be irreversible; duplicate acceptance incident |
| Calendar capacity — Calendar Resource allocation boundary | Capacity holds and confirmed occupancy by effective interval | Sum active held + confirmed occupancy ≤ approved capacity, no double count | External manual calendar conflict causes pending reconciliation; shared resource across hosts |
| Booking — Appointment | Current/pending revision, observations and attendance facts | Pending is not confirmed, old valid booking not silently discarded | Calendar reservation authority; commitment resolved only on matching verified result |
| Operations — Operational Task | Assignment history, acknowledgements and evidence | One accountable current owner under coverage; one open task per cause/revision/reason; original deadline preserved | No owner available → visible incident; underlying source domain verifies success |
| Incident/recovery — Incident and Recovery Case | Containment scope, hold, completeness checks, dispositions | No reopening dispatch without complete evidence/authorized release | Reconcile suppression, unknown attempts and funding; scope can be unbound |
| Commercial agreement — Subscription | Terms, accepted commercial versions, mandate | One open subscription; non-overlapping terms; payment independent of safety access | Finance verifies settlement; grace bounded; no stale replay |
| Usage allocation — Subscription Term funding authority | Reservations and measured consumption/release entries | Same unit not allocated/spent twice; reserve before promise; unknown liability held | Commitment revisions, outcome and cross-term funding policy |
| Invoice satisfaction — Invoice | Attempts, accepted settlement | ≤1 accepted full settlement V1 | Capture fact may precede or outlive accepted settlement; duplicate capture exception |
| Cash/refund — Captured Payment Fact refund authority | Refund obligations and actual dispositions | Refunds succeeded + outstanding funding obligations bounded by captured amount | Unknown preserved for reconciliation; refund not entitlement by itself |
| Sale — Verified Purchase | Purchase evidence and corrections | One sale identity, one count; purchase evidence required | Enquiry attribution reviewed separately; platform billing cannot infer sale |
| Pilot — Pilot Cohort assignment authority | Immutable assignments and assessments | One original assignment per enquiry/cohort; denominator not changed by handoffs | Outcome, cost and contribution facts consumed separately |
| Notification — Notification Intent | Choice binding and observations | One submission per original appointment and purpose across revisions. No repeat on uncertainty. | Current booking and channel consent revalidated; delivery cannot confirm booking |

### 8.1 Cross-aggregate acceptance contracts

| Operation | Required simultaneous business truths | Delayed evidence / outcome |
|---|---|---|
| Accept callback | Active enquiry/one callback, agreed current objectives, valid authority, permissible destination and funded reservation | No promise until acceptance. Provider attempt occurs later. |
| Reschedule | Current callback revision, verified action and agreed replacement, enough adjusted reservation; old revision no longer eligible after supersession | Old external intent may remain unresolved; cannot dial replacement until phone clear. |
| Dispatch | Current eligible revision, fresh scope checks, one phone occupancy, corresponding sufficient reservation and valid release policy | Acceptance/connection may be delayed; preserve unresolved state. |
| Record stop | Enforce applicable restriction and invalidate unsent authorization before acknowledging durable success | Independent evidence and cancellation of possible in-flight call require reconciliation. |
| Book slot | Valid subject/agreement, staffed team, named active backup, approved capacity and hold for interval | External write may be unknown; confirm only from verified evidence. |
| Complete callback objective | Matching verified objective, current agreement and evidence provenance | Partial completion retains remaining objective; in-flight call must reconcile. |
| Renew/charge | Verified cash and contract/term facts; no duplicate entitlement | Uncertain/duplicate cash evidence and refund separately reconciled. |

## 9. Lifecycle transition catalogue

Transitions describe business meaning, not state fields or implementation workflow engines. Intermediate facts and historical states may be concurrent across different aggregates. A replay reuses the original approved outcome. Every transition requires tenant and actor verification as relevant, current policy, provenance and audit of material decisions.

### 9.1 Foundation, identity and knowledge

| Concept / transition | Actor; trigger / precondition | Effects; forbidden result |
|---|---|---|
| Business: pending → active | Authorized onboarding; valid owner and approved scope | Enable only evidenced capabilities; no ownerless active tenant |
| Business: active ↔ restricted → closed | Platform grant; approved restriction/restoration or closure | Restrict new paid work safely; preserve stops, history/reconciliation. Closed business not revived by late payment |
| Invitation: issued → accepted / expired / revoked | Verified recipient, required MFA, explicit acceptance and current issuer authority | Grant membership once. Resend delivery and OTP verification alone cannot activate membership. |
| Membership: active ↔ suspended → revoked | Owner, delegated manager for non-owners, or authorized recovery | Deny current restricted actions; reassign work; last-owner protection |
| Authority Grant: pending/issued → active → expired/revoked | Authorized grant issuer and approval | Current scoped permission only; no privilege inheritance |
| Contact: recognized → corrected/disputed/retired | Authorized evidence correction or approved privacy disposition | Preserve history under retention; wrong-number association does not erase separate person |
| Phone Association: candidate → confirmed → disputed/retired | Approved identity evidence or dispute | Proof invalidated when association invalid; no confirmation merely via caller ID |
| Verification Attempt: initiated → succeeded/failed/ambiguous/expired | Authorized verifier evaluates approved method | Success may issue proof; failure offers public help/staff |
| Proof: issued → valid → expired/revoked | Scoped approved evidence; expiry, speaker change, revocation, session end | No future or cross-subject authority |
| Offer: draft → active → inactive/withdrawn | Authorized business, approved revision | Current terms available, historical enquiries remain |
| Offer Revision: draft → approved/effective → superseded/withdrawn | Approved terms and effective window | Prior accepted commitments retained; no obsolete new promise |
| Knowledge Release: draft → rehearsed → reviewed → tested → approved/published → active → withdrawn/expired | Authorized content reviewers; gate evidence | New sessions select latest applicable version; withdrawal overrides obsolete answers |
| Enquiry: new/open → qualified → closed as converted/declined/lost/disqualified/withdrawn/expired | Valid salesperson/AI action with evidence; verified sale for conversion | Close with reason; same-offer renewed interest new enquiry; no inferred purchase |
| Assignment: active → ended; new assignment active | Authorized reassignment; current eligible staff or coverage incident | Preserve original ownership and deadlines; no mutation of acquisition |
| Action Proposal: drafted → clarified/agreed → accepted / declined / expired / superseded | Actor provides definitive positive agreement and current authorization | Accepted action exactly once; corrections invalidate previous proposal; no false promise on failed acceptance |

### 9.2 Eligibility and recovery

| Concept / transition | Actor; trigger / precondition | Effects; forbidden result |
|---|---|---|
| Permission: recorded → valid → expired/withdrawn/revoked | Approved evidence and scope; relevant withdrawal or expiry | Current decisions recomputed; permission never clears stop |
| Restriction: captured → enforced with persistence pending → durably acknowledged | Clear stop; immediate protective block, verified recoverable evidence | All affected unsent sales calls invalidated; no identity challenge; do not say saved while evidence uncertain |
| Restriction: enforced → restored/scope amended | Approved restoration review, renewed permission, appropriate proof and independent grant | Only reviewed scope restored; no automatic restart of historical work |
| Restoration review → approved, denied or held | Independent grant, verified authority, new permission and admissible origin under BR-ELG-002 | Keep stop if uncertain. No expiry timer can restore eligibility. |
| Screening / eligibility receipt | Observe scoped screening; evaluate current rules at requested time | Append allowed/blocked/unknown assessment; expired evidence not current permission |
| Incident: observed → contained → investigating → disposition → reviewed/closed | Accountable operator; sufficient underlying evidence | Keep active containment as needed; no closure merely by assignment |
| Protective Hold: active → released | Authorized release after provable scoped completeness | No timeout-only release when uncertainty remains |
| Recovery Case: opened → hold confirmed → evidence collection → reconciliation → verified/blocked → approved resume/closed | Recovery coordinator and independent completeness evidence | Reapply stops, reservations and uncertain outcomes; unresolved scope stays paused |
| Privacy Case: requested → authority/scope reviewed → approved disposition/rejected → completed evidence | Authorized process subject to pending privacy policy | Retain only justified evidence; no unreviewed erasure that permits unsafe outreach |

### 9.3 Commitment, objective, revision and attempt — independent lifecycles

| Concept / transition | Actor; trigger and precondition | Outcome and prohibited shortcut |
|---|---|---|
| Commitment: absent → accepted/scheduled | Verified customer + deterministic validation of objectives, active uniqueness, eligibility and funding | Create current revision + objectives + reservation; no second active callback |
| Commitment Objective: open → fulfilled | Verified matched outcome (e.g. confirmed demo booking or fee information delivered) | Record evidence; remaining objectives unchanged |
| Commitment Objective: open → explicitly cancelled/declined | Authorized applicable customer/staff evidence | Record reason; do not mark cancelled as fulfilled |
| Commitment: scheduled → held | Relevant pending booking, inbound/conflict, restriction or uncertain dispatch | Do not dial pending uncertainty/blocked scope |
| Commitment: held → scheduled/ready | Evidence clears hold, current scope/eligibility and funding | Fresh checks; no stale work replay |
| Commitment Revision: accepted/current → superseded; replacement current | Verified reschedule or explicitly agreed changes | Preserve prior wording/objectives, current outcome facts; fund adjusted schedule before switching |
| Commitment: ready → attempt in progress | Due, single phone occupancy, fresh checks, valid authorization | Intent authorized; provider may not yet accept |
| Intent: authorized/unsent → invalidated | Stop, supersession or matching resolution before submission | Release safe occupancy and unused funding only with definitive evidence |
| Intent: authorized → submission possible → accepted / definitively rejected / unknown | Authorized dial; verified provider result or lost response | Unknown retains occupancy and liability; never infer failed from missing identifier |
| Intent/Call: accepted → connected / definitively unanswered / busy / failed; connected → ended | Reliable external evidence | Record observation for original intent; separate objective outcome |
| Intent: unknown → reconciled safe terminal / remains unknown | Provider lookup or approved operator evidence | Safe release only when proven; no blind retry |
| Commitment: definitively unanswered → retry scheduled | Retry policy, consent/window, approved funding and current objective | New distinct intent when due; preserve original attempt |
| Commitment: remaining objectives → fulfilled/closed | All current required objectives disposed by evidence; distinguish fully fulfilled vs cancelled/mixed | Cancel matching unsent work, do not revive on later appointment cancellation |
| Commitment: open → suppressed / missed / escalated | Applicable stop, approved window exhaustion, retry exhaustion or grace end | Remove automatic authorization, staff task if unresolved; escalation is not fulfilment. Keep unresolved phone protection independently. |
| Call Leg/Transfer: requested → ringing/bridging → bridged or failed/timeout | Consent, available staff, provider evidence | Only bridged is successful handoff; unresolved request creates task |
| Session: bound/public → verified scoped action → invalidated/public or ended | Valid approved proof; speaker change, handoff or expiry | Context restricted; new call needs fresh proof |

A terminal callback can retain an unknown attempt. Keep its occupancy and allocated usage protected. An outstanding obligation escalated to staff prevents a second automated promise until disposition. Staff assignment alone never proves fulfilment.

```mermaid
stateDiagram-v2
  [*] --> Proposed
  Proposed --> Scheduled: agreed and funded
  Proposed --> Rejected: failed validation
  Scheduled --> Held: pending/conflict
  Held --> Scheduled: safe evidence and fresh checks
  Scheduled --> Attempting: current eligible authorization
  Attempting --> Held: external outcome unknown
  Attempting --> Scheduled: definitive unanswered + retry allowed
  Attempting --> Scheduled: still-open objectives + new agreed eligible time
  Scheduled --> Closed: matching objectives disposed
  Held --> Closed: verified objective disposition or stop
  Attempting --> Closed: definitive outcome and objective resolution
  Scheduled --> Escalated: blocked or missed
  Held --> Escalated: unresolved after policy threshold
  Attempting --> Escalated: exhausted definitive attempts
  Escalated --> Closed: staff disposition evidence
  Rejected --> [*]
  Closed --> [*]
```

This illustrative commitment statechart omits stop/cancellation edges from every nonterminal state for readability; they apply from any state with suitable scope/evidence. Unknown attempt is protected even after commitment closure.

### 9.4 Booking, capacity and notifications

| Concept / transition | Actor; trigger / precondition | Effects; forbidden result |
|---|---|---|
| Calendar resource: draft → approved capacity effective → revised/inactive | Authorized business; working hours/capacity approved | New policy effective; existing holds/booking conflicts reviewed, never silently deleted |
| Hold: absent → held | Customer chooses available interval; resource capacity validated | Reserve capacity; second overlapping reservation limited by configured capacity |
| Hold: held → expired/released | Definitively unsent and expiry or authorized withdrawal | Release safe capacity only |
| Hold: held → submitted/unknown → allocated or released on definitive evidence | External creation/lookup | Unknown occupies capacity; confirmed occupancy replaces hold without double count |
| Appointment: proposed → held/pending → confirmed / conflict / failed | Customer agreement, valid subject, team and backup coverage, capacity, verified provider success and local confirmation | Pending not confirmed; successful booking can resolve matching objective |
| Appointment revision: confirmed → change pending → new confirmed | Valid authorized change, verify coverage and protect both uncertain intervals, reconcile old event | Prior commitment retained until amendment proven; partial success creates conflict task |
| Appointment: confirmed → cancelled / review | Authorized cancellation or external anomaly review | Preserve evidence; no automatic callback resurrection; separately eligible notification |
| Attendance: pending → assessed attended/no-show/cancelled/disputed | Staff evidence after applicable event | Correction with evidence; no sale inferred |
| Notification Choice: offered → approved/declined/withdrawn | Separate permission to current revision/purpose/channel | Withdrawal prevents unsent work; no inheritance |
| Notification Intent: queued → suppressed/submitted/unknown → delivered/failed | Fresh choice, current booking revision, permission and provider result | Unknown no retry; delivery does not change booking |

### 9.5 Human operations and review

| Concept / transition | Actor; trigger / precondition | Effects; forbidden result |
|---|---|---|
| Task: requested/open → assigned | Causal unresolved request; active staff owner or backup | Deadline, relevant masked context, one open cause/revision |
| Assignment: active → acknowledged → ended/reassigned | Current member acknowledges or manager reassigns | Preserve initial deadline; emergency revocation immediate |
| Task: assigned/in progress → escalated | Primary unavailable or deadline policy requires backup | Backup/incident lead; unassigned coverage exception visible |
| Task: in progress → resolved → reviewed | Evidence-backed action, verified source-domain outcome or explicit residual responsibility | "No ""success"" when external outcome unknown merely because owner changed" |
| Quality Review: opened → examined → correction proposed/rejected → accepted disposition | Authorized QA and independent appropriate domain approval | Masked access, no unauthorized eligibility reinstatement |

### 9.6 Finance and reporting

| Concept / transition | Actor; trigger / precondition | Effects; forbidden result |
|---|---|---|
| Plan/revision: draft → approved/effective → superseded | Finance/product approves measured economics | No fixed price assumed; historical term pins version |
| Subscription: pending/trial → active | Approved contract/entitlement and required verified settlement | Open single contract; payment does not override safety |
| Term: proposed → effective → ended | Confirm approved entitlement and term bounds | No overlap; old funded obligations lineage retained |
| Subscription: active → past due/grace → renewed or ended | Failed renewal or verified settlement; grace policy | Funded eligible commitments only before the approved grace cutoff; new ones blocked until renewal |
| Subscription: cancellation requested → withdrawn/effective ended | Authorized owner; approved cutoff/contract policy | Stop new entitlement at effective time; retain reconciliation and obligations history |
| Mandate: pending → active → revoked/expired | Provider evidence and approved consent | No charging on revoked mandate; mandate not entitlement |
| Usage Reservation: proposed → reserved → partial consumption / adjusted → consumed/released | Sufficient funding before promise; measured definitive use or safe closure | No duplicate allocation, adjustment or release; retain uncertain liability |
| Usage Entry / Cost Fact | Observe actual use/cost or adjustment | Record evidence, link origin; don't erase prior fact or conflate charge/usage |
| Invoice: draft → issued → paid/void | Authorized finance; verified full settlement or approved void | At most one accepted full settlement |
| Payment Attempt: created → submitted → pending/unknown → success/failure | Reliable provider evidence | Unknown stays unresolved; actual captures retained |
| Captured Payment → Accepted Settlement | Verified amount/currency/merchant/term, finance acceptance | At most one acceptance/invoice; duplicate actual cash becomes exception |
| Refund: proposed → approved → submitted/unknown → succeeded/failed | Authorized, bounded refundable balance and verified external outcome | Hold unresolved amount; no excessive refund or duplicate entitlement |
| Pilot Cohort: draft → approved/enrolling → observing → mature → reported | Approved inclusion, comparison and window | Same definition retained; sample size and limitations visible |
| Pilot Assignment: enrolled → observation complete | Immutable original cohort arm and assignment fact | No transfer rewrite; corrected evidence linked |
| Verified Purchase: candidate evidence → verified → corrected/reversed/disputed | Reviewed distinct sale source and authority | Count once under approved reversal policy; if no evidence, unknown remains separate |
| Contribution/quality facts | Observe attributable authorized action or review measurement | Append deduped result; derived report not operational authority |

### 9.7 Managed number lifecycle (BD19)

```text
Business → E79 verification → E82 authorized rental → E80 line + E81 rental
                                                        ↓
E32 account → E33 tested deployment ────────────→ E34 assignment
Funding account → E83 dated evidence ← verified E84 replenishment
```

A rejected application needs correction. Expiry or suspension blocks affected service pending review. A rental timeout stays unresolved until authenticated inventory and charge evidence agree. An active assignment requires confirmed configuration and current approval. Renew the existing rental independently of the customer term. On release, end the assignment and quarantine delayed traffic. A new assignment cannot inherit the previous customer's records or permissions.

## 10. Effective time and business history

Separate time of occurrence, effective validity and recording/reconciliation time. Event delay does not rewrite historical business meaning.

| Business question | Authoritative facts needed |
|---|---|
| Who was allowed to approve this action at that moment? | Membership/grant effective period, Verification Proof, Action Proposal, audit fact |
| Was the number eligible just before an outbound submission? | Restriction and permission histories, screening evidence, eligibility receipt, route and policy revision |
| What exactly was promised at 10:00 and changed later? | Commitment Revision, agreed objective membership, original wording, actor/time, objective resolution facts |
| Was an unanswered retry actually allowed? | Definitive original attempt evidence, policy revision, next schedule and usage reservation |
| Did one incident block all affected calls? | Incident scope, Protective Hold, Recovery Case, Durable Suppression Evidence and release approval |
| Was the booking actually confirmed at 16:00? | Capacity Hold, Appointment Revision, correlated external observations, accepted local business outcome |
| Which script and fee were shown vs permitted? | Session's pinned Knowledge Release, current Offer Revision / policy at action acceptance |
| Why did the staff deadline not change on reassignment? | Task original cause/deadline and assignment intervals |
| What was reserved, consumed or released? | Usage Reservation, funding term, actual Usage Entries and linked adjustments |
| Which subscription price was applicable? | Subscription Term, immutable Plan Revision / approved amendment |
| Was cash captured or only accepted for entitlement? | Captured Payment Fact vs Accepted Settlement, invoice, refund evidence |
| Did AI or human contribute? | Acquisition Fact, immutable Pilot Assignment, Contribution Facts |
| Did the customer actually buy? | Distinct Verified Purchase and Purchase Evidence; booking/attendance separate |
| Why did measured conversion change? | Cohort window/policy, deduped outcome and correction facts |

Do not retain unnecessary raw audio, full transcript or verification secrets to answer these questions. Privacy disposition must be approved without assuming historical references can always be retained forever. When necessary, minimize/de-identify according to approved policy while preserving required safety controls.

## 11. Scenario replay and model challenge

The names, times and units below are fictional design-test examples. No provider performance or commercial costs are asserted.

### Scenario A — Normal: early booking resolves scheduled callback

| Time | State and facts | Entity enforcing decision |
|---|---|---|
| 10:00 | Kavya calls. Trusted route binds Business B1 and Phone P1. Scoped proof identifies Contact C1. | Route Assignment + Verification Proof |
| 10:03 | Existing active Excel Enquiry EQ1 is selected; no duplicate enquiry. | Enquiry register |
| 10:05 | Kavya agrees to a 17:00 callback for a demo booking. Sufficient approved test usage is reserved, CB1 Revision R1 accepted. | Commitment + Usage Reservation |
| 16:00 | Kavya calls; new session proof is obtained. She agrees to 18:00 demo. Team and backup coverage and shared capacity are verified; hold is placed. | Session authority + Calendar Resource |
| 16:02 | External booking evidence establishes Appointment A1 confirmed. Resolution evidence matches CB1's only objective. | Appointment + Commitment Objective |
| 16:03 | CB1 closes fulfilled, unsent authorizations invalidated, unused reservation released with evidence. | Commitment + Finance |
| 17:00 | Stale scheduled work cannot initiate dial. | Dispatch exclusivity + current-revision check |
| Later | Attendance and purchase separately assessed. Original acquisition stays unchanged if staff completes sale. | Attendance Assessment, Verified Purchase, Contribution Fact |

Result: No unnecessary callback; booking never mistaken for sale. The enquiry may still be open after booking.

### Scenario B — Agreed objectives and partial resolution

Kavya requests one 17:00 callback for both fee information and demo timing. CB2 has two objective identities O1 and O2 under one accepted revision. At 16:00 an authorized interaction provides the fee details and O1 is fulfilled, but no confirmed demo time exists.

- O1's Resolution Fact closes only O1.
- O2 remains open; the existing callback remains active for the agreed outstanding objective.
- If she now wants to change time, capture an agreed replacement revision preserving O2 and O1's history.
- Only after O2 is also fulfilled or explicitly cancelled may the unsent callback be closed as fully disposed.
- If Kavya requests a distinct follow-up at another time without agreeing to consolidate, do not silently merge or create a second automated callback. Offer staff assistance or an agreed revised schedule.

Why: One active callback is not equivalent to one objective, and neither is equivalent to one historical call attempt. This partial completion behavior is recommended to implement the confirmed choice.

### Scenario C — Shared number and concurrent calls

P1 is shared by C1 Kavya and C2 Ravi. They have independent enquiries EQ1/EQ2 and callbacks due at 17:00.

1. Authorize one eligible intent I1 with Phone Occupancy X1.
2. The competing I2 cannot receive authorization until X1 reaches a verified safe outcome.
3. I1 is definitively unanswered. Release X1 when safe. Retry is a separate intent only after fresh policy, eligibility and funding checks; the ordering of waiting attempts uses approved priority policy.
4. Verify the speaker independently on a connected call. No disclosure of another contact's history or merging of enquiries.
5. If Kavya explicitly opts out, restriction applies to P1 for the business; both contacts' unsent sales calls block.

Owner: Phone Occupancy protects concurrency, Communication Restriction protects number-wide eligibility, Proof protects each person.

### Scenario D — Lost carrier response and reschedule

At 17:00 the provider might accept I1 but the response is lost. The operator sees timeout, not definitive rejection. At 17:02 the verified customer asks to reschedule the same enquiry to 19:00.

- If eligibility and funded adjustment permit, accept R2 and supersede R1; otherwise retain R1's original history and truthful pending status.
- I1 and X1 remain unknown even though R1 is superseded.
- At 19:00, current revision R2 may not authorize I2 until X1 has verified safe outcome and fresh checks.
- A late provider observation of I1 updates I1, never R2's appointment or new intent.
- On verified terminal unanswered, an approved bounded retry or the new requested schedule may be evaluated; if unresolved, assign staff reconciliation.

Counterexample rejected: Releasing the phone because the old revision is no longer current would allow duplicate dialing.

### Scenario E — Opt-out versus backup restore

At 15:00 a recoverable snapshot exists. At 15:15 a clear number-wide stop is captured. At 16:00 an earlier snapshot is restored.

- Suppression identity and independently recoverable stop evidence include successful normal-path capture, not just emergency requests.
- If evidence and enforcement are incomplete on the initial capture, protect the affected scope, acknowledge pending/failure accurately, create incident.
- After restore, Recovery Case requires independent completeness reconciliation and rebuild/confirmation of active restrictions and unknown operations.
- Protective Dispatch Hold stays active until approved evidence establishes safe resume. If scope cannot be identified, hold broader approved scope.
- At 17:00 the prior callback cannot dial simply because the restored record lacks the stop.

Counterexample rejected: A zero-length queue or a passed timeout alone cannot prove all acknowledged stops survived.

### Scenario F — Unknown calendar write and subsequent change

A staffed team and named backup cover 18:00. Two customers request that slot at capacity one. A1 obtains H1 and the external creation times out. Repeat with the backup unavailable. In that run do not confirm a new booking. If an event may already exist, protect the interval and escalate.

- H1 stays active while pending, consuming capacity; A2 must be offered another slot or staff.
- Booking observation later verifies success; A1 confirms and H1 becomes confirmed occupancy (not two units).
- When A1 is rescheduled, verify new slot and old-event change before replacing confirmed revision.
- If external calendar manually deletes A1, create conflict review; do not assume confirmed cancellation, auto-resurrect original callback, or automatically message without authorization.

### Scenario G — Funding, renewal and safety precedence

Hypothetical funded quota: 100 abstract units, 90 actual consumption, 10 reserved for an accepted callback. Available unreserved balance = 0 under the same unit category.

- The existing eligible callback may use its 10 reserved units; a new request that needs additional reservation cannot be promised.
- Definitive final use of 7 and safe release of 3 is recorded as distinct entries, preserving original term liability. Unknown use is not released.
- Failed renewal starts only an approved bounded grace period; funded eligible obligations may be honoured within it. After expiry assign staff.
- Opt-out or security suspension blocks even a fully funded callback.
- If the customer cancels while external outcome is unknown, unused funding is not yet deemed safe to release.

Numbers illustrate resource accounting only. Reservation sizing, overage, carry-forward and grace duration remain unapproved.

### Scenario H — Duplicate payment and refund

An invoice requires amount M. Two actual external captures with different transaction identities arrive for the same invoice.

- Record both Captured Payment Facts; only one becomes Accepted Settlement.
- Do not grant a second subscription term or entitlement.
- Open finance incident for the surplus capture; an approved Refund links the actual surplus capture even though it was not accepted as settlement.
- A refund with unknown outcome holds refundable liability. Do not issue another refund exceeding allowed captured balance.

### Scenario I — AI/human attribution and repeat enquiries

AI acquires EQ1 from inbound. Staff handles transfer and closes a verified purchase SALE1. Multiple identical purchase receipts arrive. Later customer expresses renewed interest.

- Acquisition Fact remains AI/inbound; Pilot Assignment original arm unchanged.
- Contribution Facts represent actual AI and staff actions (not duplicate sale).
- Distinct sale identity counted once, only with verified evidence.
- EQ1 closed; renewed same-offer interest creates EQ2, retaining history.
- Sale evidence not representable as a platform subscription invoice.

### Scenario J — Knowledge and identity changed during call

A session pins knowledge version K1. A new active version K2 changes the offer fee. The speaker hands phone to another family member.

- K1 conversational continuity is permitted only for safe/nonwithdrawn facts.
- Any consequential new offer/commitment must validate against current effective business policy; correct obsolete quote transparently.
- Speaker change immediately invalidates prior proof. New speaker can receive public help but cannot retrieve prior customer history or mutate an appointment until properly verified.

## 12. Traceability to all confirmed business decisions

The [decision register](BUSINESS_RULES.md#21-confirmed-decision-register) governs these mappings. The tests below describe expected behavior. No result or approval follows from listing a test.

| Decision / rule | Model element enforcing it | Key acceptance scenario |
|---|---|---|
| 1 — BR-ENQ-001 | Enquiry register uniqueness | AT-01 |
| 2 — BR-ENQ-002 | Enquiry closure + fresh identity | AT-02 |
| 3 — BR-ID-001 | Contact, Business Phone, Phone Association | AT-03 |
| 4 — BR-CB-001 | Commitment Revision + reservation lineage | AT-05 |
| 5 — BR-CB-002 | Objective, Resolution, current revision check | AT-06 |
| 6 — BR-CB-003 | Definitive intent result, retry policy, funding/task | AT-07 |
| 7 — BR-CB-004 | Unknown Intent + Phone Occupancy | AT-08 |
| 8 — BR-CB-005 | Phone dispatch aggregate | AT-09 |
| 9 — BR-ELG-001 | Communication Restriction + stop evidence | AT-10 |
| 10 — BR-ELG-002 | Restoration Review + scoped authority/evidence | AT-11 |
| 11 — BR-ID-002 | Verification Proof + Session scope | AT-03/04 |
| 12 — BR-APT-001 | Calendar Resource + Capacity Hold | AT-14 |
| 13 — BR-APT-002 | Hold + Appointment Revision + Observation | AT-15 |
| 14 — BR-OPS-001 | Operational Task + Assignment + Incident | AT-17 |
| 15 — BR-BIL-001 | Usage Reservation/Entry + Commitment | AT-18 |
| 16 — BR-BIL-002 | Subscription/Term grace and Task | AT-19 |
| 17 — BR-AI-001 | Action Proposal + current Offer/Authority policy | AT-21 |
| 18 — BR-AI-002 | Structured Memory Fact + Privacy disposition | AT-22/38 |
| 19 — BR-AI-003 | Knowledge Release + current effective Policy/Offer | AT-23 |
| 20 — BR-REP-001 | Appointment, Attendance, Verified Purchase | AT-24 |
| 21 — BR-REP-002 | Acquisition, Contribution, Verified Purchase | AT-25 |
| 22 — BR-CB-006 | One active callback per enquiry with explicit agreement to combine objectives | AT-E01, AT-E02 |
| 23 — BR-APT-001 | E03, E41–43 and E75 enforce capacity one, a staffed team and a named backup. Host may follow. | AT-14, AT-17, AT-E09 |

### 12.1 All source acceptance scenarios mapped to conceptual architecture

| Source test | Conceptual boundary / required outcome |
|---|---|
| AT-01 | Enquiry active uniqueness |
| AT-02 | New Enquiry after closed history |
| AT-03 | Phone Association, proof and scoped memory |
| AT-04 | Proof revocation/expiry, session authority |
| AT-05 | Commitment Revision and reservation, stale schedule invalidation |
| AT-06 | Objective Resolution and invalidated unsent Intent |
| AT-07 | Definitive call evidence, retry policy and Task |
| AT-08 | Unknown Intent, Occupancy and reconciliation |
| AT-09 | Business Phone exclusivity across people |
| AT-10 | Number-wide Restriction, no verification |
| AT-11 | E23–24 distinguish customer opt-in from sender reacquisition. The 90-day boundary never clears a stop. |
| AT-12 | Restriction precedence + possible in-flight cancellation/reconciliation |
| AT-13 | Route Assignment and original observation provenance |
| AT-14 | E41–44 enforce one overlapping allocation and require a staffed team and named backup before confirmation. |
| AT-15 | Unknown booking and retained hold |
| AT-16 | Booking Observation, conflict Incident and Task |
| AT-17 | Task Assignment/backup and visible coverage exception |
| AT-18 | Usage Reservation preserves funded accepted commitment |
| AT-19 | Subscription limited grace and staff transition |
| AT-20 | Restriction over funded use |
| AT-21 | Action Proposal with current offer authority |
| AT-22 | Scoped Structured Memory + provider privacy gate |
| AT-23 | Pinned Knowledge Release/current policy |
| AT-24 | Attendance independent from Verified Purchase |
| AT-25 | Acquisition + Contribution + unique sale |
| AT-26 | Immutable Pilot Assignment/denominator |
| AT-27 | Durable Suppression Evidence + Recovery Case |
| AT-28 | Partial failure, truthful outcome and Protective Hold |
| AT-29 | Owner invariant/valid invitation/revocation |
| AT-30 | Capture vs Accepted Settlement |
| AT-31 | Refund liability bounded by actual capture |
| AT-32 | E76–78 bind current choice to the booking revision and enforce a single submission across revisions. |
| AT-33 | Untrusted AI proposal cannot bypass authority |
| AT-34 | Usage allocation and bounded distinct retry |
| AT-35 | Source Reference dedup/no authority from import |
| AT-36 | Non-overlap funding terms, no stale dispatch |
| AT-37 | Immutable original intent causality |
| AT-38 | Provider privacy evidence before release |
| AT-39 | E22–26 validate route classification, consent scope, applicable expiry, revocation and customer-initiated renewal. |
| AT-40 | Per-workflow Quality Assessment and critical-failure gate |
| AT-E01 | E28–30 preserve an open objective after partial fulfilment and record mixed outcomes on cancellation. |
| AT-E02 | E27–29 preserve the original promise when consolidation is declined. |
| AT-E03 | E35–36 protect a shared phone and E56 retains uncertain liability after closure. |
| AT-E04 | E61–63 reconcile surplus capture refunds without a second settlement. |
| AT-E05 | E21 and E27–28 hold a rejected time when a proposed replacement lacks funds. Assign staff. |
| AT-E06 | E56–57 admit one competing allocation and account once across replay and renewal. |
| AT-E07 | E53–56 block at the exact grace cutoff. Delayed failure cannot extend grace. |
| AT-E08 | E10, E18 and E36 retain other inbound holds after one session ends. Speaker change revokes proof. Stop stays available. |
| AT-E09 | E42–45 protect both intervals during an uncertain move and count a confirmed hold once. |
| AT-E10 | E13–16 separate replay after closure from genuine new interest. Neither lifts a restriction. |
| AT-E11 | E31 and E35 enforce one authorization per permitted ordinal across workers. The two-attempt fixture cannot authorize a third. |
| AT-E12 | E01–05 prevent revoked owner access and implicit lead access during recovery. |
| AT-E13 | E32, E79 and E82 require contractual authority before allocation. |
| AT-E14 | E62 settlement and E53–54 entitlement leave E79–81 and E34 readiness independent. |
| AT-E15 | E58, E81 and E83 expose invoice discrepancies against the approved terms. |
| AT-E16 | E83 may block a dial despite E56. Preserve the obligation with E47. |
| AT-E17 | E52 approval depends on stressed E58 costs and measured support effort. |
| AT-E18 | E84 confirmed funding still requires fresh E26 and resolution of E35–36 uncertainty. |

These are design walkthroughs and expected outcomes, not executed test results.

## 13. Decisions, simplification and unresolved gaps

### 13.1 Model choices proposed in this design

| Choice | Reason / alternative | Status and next action |
|---|---|---|
| One callback per enquiry | Agreement to combine purposes protects the original promise. | Confirmed by decision 22. Mixed closure detail remains under BD07. |
| Distinguishable objectives within commitment and revision membership | Partial resolution must not erase remaining promise; alternative is one purpose only with staff handling new requests | Proposed logical model; approve partial completion/cancellation wording |
| One primary enquiry per attributable V1 interaction | Simpler metric and retrieval; neutral or anonymous interaction may be unassigned | P; future multiple related references only with reviewed semantics |
| One primary enquiry per verified purchase, optionally unknown initially | Dedup conversion while preserving separate contributions | P; BD13 reporting approval |
| Separate attempt, call and occupancy | A promise or call ending must not remove unresolved external risk | Proposed conceptual structure enforcing C rules |
| Separate proof and permission evidence | Subject verification and calling eligibility independently change | Proposed structure enforcing C rules |
| One shared pilot calendar | Capacity one across hosts. Require a staffed team and named backup. | Confirmed by decision 23. Additional capacity requires separate approval and validation. |
| Separate actual capture and accepted settlement | Duplicate cash can be refunded without duplicate entitlement | Proposed structure enforcing baseline settlement rule |
| Explicit privacy disposition and recovery scope | Protects evidence without unbounded raw retention | P/G; qualified approval before live operation |

### 13.2 Minimal first build model versus deferred implementation

All V1 concepts are modeled so their relationships do not conflict later. They do not all require initial implementation.

| Layer | Earliest justified conceptual capabilities |
|---|---|
| Controlled Stage A | Business, membership, phone/contact/association/proof; Offer/Knowledge; Enquiry; permission/restriction; callback/revisions/objective/resolution; Intent/occupancy/call; calendar/hold/appointment; task/incident; test entitlement/reservation; audit/recovery |
| Stage B pilot | Approved live route and privacy/verification evidence, real operational handoffs, attendance, pilot attribution/quality and measured operating cost |
| Stage C paid | Commercial plans/terms/mandate/invoice/payment/settlement/refunds, verified grace and funding policy |
| Optional | Notification choice/intent when channel approval and customer demand established |
| Future | Separate multi-offer campaigns, routing strategies, multiple calendars, advanced CRM and plugin capabilities; not necessary to implement now |

Where a class is a value, receipt or fact, model it as part of its owning concept unless independent history/identity is necessary. An audit record does not replace authoritative business entity facts. Do not introduce a generic Workflow, Lead Status, AI Memory Store, Call Job or universal Event entity merely because a technical implementation might use one.

### 13.3 Outstanding decisions and design impact

| Source decision | What is still unresolved | Conceptual impact |
|---|---|---|
| BD01 | Approved verification method, expiry/scopes, shared-number evidence | Proof validity/method; staff or automated verification path |
| BD02 | Authenticated route and correlation capability in actual provider account | Route trust, allowed Intent reconciliation, safe terminal evidence |
| BD03 | Independent durable stop evidence and acknowledgment/restore contract | Restriction/evidence/Recovery Hold lifecycle |
| BD04 | Live scenario approvals and screening | Eligibility scope, route/account criteria, consent evidence |
| BD05 | Provider recording, retention, residency, access and deletion | Fact retention, disclosure and privacy disposition |
| BD06 | Retry max/interval/window/priority, late/missed response | Retry policy and task deadlines; no numerical defaults assumed |
| BD07 | Callback cardinality | Resolved as one active callback per enquiry, consolidate only with agreement; model detail for partial objective closure proposed; match appointment-to-callback evidence limits with owner |
| BD08 | Buffers, moves, external conflicts and any future capacity increase | Decision 23 settles the pilot coverage rule. Recheck actual staffed availability. |
| BD09 | Precise privileges, restore approval, roster and after-hours | Membership/Grant, Task assignment, operational deadline rules |
| BD10 | Usage funding and carry-forward, actual measurement and cap | Reservation, Term and Entry allocation authority |
| BD11 | Grace duration and approved funding | Subscription grace and eligibility boundary |
| BD12 | Pricing, refund/cancellation and taxes | Plan revision, settlement/refund policy; no invented tariff |
| BD13 | Purchase evidence, primary attribution, reversals, observation window | Verified Purchase, Pilot Cohort and report metrics |
| BD14 | Recovery/availability targets and capacity | Recovery Case, holds and incident workflow; deployment design separate |
| BD15 | Quality threshold/sample and safety gates | Quality Assessment and release decision scope |
| BD16 | Optional notifications/CRM demand and channel policy | Optional notification and source-reference extensions |
| BD17 | Actual pilot business baseline/staffing/willingness to pay | Pilot cohort and offer/service configuration |
| BD18 | Staged build estimate | Delivery prioritization; no change to confirmed domain constraints |
| BD19 | Managed telephony rights, responsibility, funding and margin | E32–34, E54–58 and proposed E79–84. Block sale and activation until signed. |

## 14. Consistency review and recommended next steps

### 14.1 Structural checks

- Tenant scope is explicit; unbound safety incidents remain outside private customer history until trusted binding.
- Contact and phone have independent identity and an evidenced relationship; verification does not equal consent.
- One active enquiry per contact/offer and one active callback per enquiry are distinct from one active/unknown outbound attempt per phone.
- Objective-level fulfilment is independent from callback revision and external attempt completion.
- Appointment capacity is independent of assigned staff; unknown bookings hold capacity.
- Usage reserved at promise acceptance, not only at dispatch; unresolved external attempts retain funding/phone protection.
- Acknowledged stop recovery has independent evidence and safe release authority; no timer-based unsafe reopening.
- Membership revocation and staff reassignment do not erase responsibilities.
- Plan pricing, subscription entitlement, actual captures, settlements, refunds and customer purchases are different concepts.
- Original attribution and experiment assignment survive handoff; verified sale deduplicated.
- No physical schema, storage or service assumption required to interpret the model.

### 14.2 Remaining architecture limitations

Open details include verification, retry limits, objective disposition, funding, consent classification and pilot attribution. The owner kept the proposed 14-day measurement and repeat-enrolment exclusion provisional under BD13. Provider, compliance, privacy, economic and recovery evidence remains pending.

### 14.3 Proposed progression

1. Review this conceptual architecture and approve the proposed boundaries, partial objective handling and unresolved cardinalities.
2. Verify the confirmed behaviors against the [acceptance catalogue](BUSINESS_RULES.md#20-minimum-acceptance-scenarios) and retain separate approval records for proposed refinements.
3. Align PRD/V1 scope and define functional workflows with authorized actors, exception states, handoff deadlines and acceptance scenarios.
4. Validate provider, recording, eligibility, booking, payment and recovery capabilities under controlled conditions.
5. Only after affected decisions are approved, translate conceptual entities to logical and physical data architecture and interface contracts.
6. Review cross-document traceability and readiness before dependent implementation.

Use this model for design review. Live capabilities require the evidence in the stage matrix.
