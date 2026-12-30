# reachOut · Business rules and conceptual domain contract

The [phase contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts) use the same rules for staff, worker and agent requests. The server checks authority on each operation, including retries. A saved draft, retrieved passage or connector response cannot expand permissions. A local chat flag records no suppression. Customer-facing confirmation requires the stop receipt. Pending or uncertain capture must keep selling blocked.

**V1.3 · managed telephony commercial gates · 23 December 2026 · Pre-development review**

[Scope](../01-product/V1_SCOPE.md) · [Design decisions](../06-planning/BUILD_READINESS.md) · [Phase contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Evidence gates](../06-planning/PROJECT_STATUS.md)

This revision reconciles the supplied V1.1 rules, the owner’s conceptual architecture v1.0 and the existing project specifications. It retains the original 99 rules and 23 confirmed decisions. Six proposed or gated rules bring the catalogue to **105 rules and 58 acceptance scenarios**. [BD19](#143-managed-cloud-telephony-and-commercial-release-gate) remains open. No managed bundle, provider or tariff has been approved. See [ownership and cardinality](#172-conceptual-entity-architecture), [acceptance](#20-minimum-acceptance-scenarios), [confirmed decisions](#21-confirmed-decision-register) and [open policy](#22-outstanding-decisions-and-release-evidence). A confirmed principle does not approve a provider, tariff, configuration or launch.

## 1. Purpose and document authority

Use this catalogue for business meaning before selecting storage or interfaces. Confirmed owner decisions supersede older examples. For open choices keep the conservative pilot boundary in [V1 scope](../01-product/V1_SCOPE.md) and the affected live path disabled if required evidence is missing.

The product helps businesses answer enquiries, remember commitments across calls, avoid unnecessary contact and measure attendance and verified purchases. AI proposes actions. Authorized deterministic operations decide what can happen.

### 1.1 Evidence and status

**Current employee rules.** The [local editor](../../PROGRESS.md#phase-2) limits drafts to business owners and managers. One employee keeps one mode. Archiving hides the shortcut for the business and retains the saved setup. Selecting an action, requesting a number or switching on Taking calls grants no permission to contact a person.

Decision sources

- Independent Product & Architecture Review (23 December 2026; findings C01–C07, H01–H18 and M01–M06 and L01).
- Follow-up improvement recommendations (critical contracts, domain improvements and document roadmap).
- V1 Business Rules and Conceptual Model draft (23 December 2026, R1–R7 and lifecycle table).
- Owner interview rounds 1–21, as recorded in the supplied business rules V1.1.
- Conceptual Entity Architecture v1.0, including the subsequent owner confirmation of BR-CB-006. The objective-level mechanics remain proposed.

Status labels

| Label | Meaning |
|---|---|
| C — Confirmed | Explicitly approved by the product owner in the interview. |
| B — Baseline | Carried from the supplied V1 draft or its documented product scope; retained provisionally, subject to reconciliation against the original project documents. |
| P — Proposed | Recommended refinement; requires approval before it becomes final policy. |
| G — Gate | Required evidence or approval before enabling the relevant live capability; not claimed to be verified. |

Rules with multiple labels explicitly separate the approved principle from its implementation-neutral elaboration. Stable IDs should not be reused for different meanings. Changes require a version, reason, decision owner, affected rules and corresponding acceptance scenarios.

### Reading the existing contracts

The legacy R1–R7 names remain navigation aliases. R1 covers access and routes (§4), R2 proof and permissions (§§4–5), R3 stops (§§7,13), R4 enquiries and commitments (§§6,8), R5 dispatch (§9), R6 calendar and messages (§§10,16) and R7 human work and billing (§§11,14). Use BR identifiers for precise references. Here BD01–BD18 correspond to D01–D18 in the supplied rules and conceptual architecture. BD19 is a new decision without a historical D number. The separate D01–D15 project decisions in [Build readiness](../06-planning/BUILD_READINESS.md) keep their original meanings. Screen IDs such as D03 refer only to the design library.

### 1.2 Scope and staged release

| Stage | Business capability | Required boundary |
|---|---|---|
| A — Controlled validation | Fictional tenants, staff test calls, verification, scheduling, suppression, reconciliation, usage experiments | No real customer processing, unapproved outbound calling or actual subscription charging |
| B — Approved pilot | One real business and active offer; public inbound help, verified actions, approved requested callbacks, demo appointments, staff handoff and outcome reporting | Enable individual capabilities only after evidence gates pass |
| C — Paid V1 | Tenant subscription, allowances, renewal, cancellation and payment reconciliation | Approved pricing, billing controls and support commitments required |

Apply these rules to each feature in [package order](../../PROGRESS.md#work-packages-in-build-order). Check [permission and protection](../../FEATURE_LIST.md#f10--calling-permission-and-customer-protection) in F10.1–F10.5, then recheck the same rules before each [callback](../../FEATURE_LIST.md#f11--requested-callbacks). Start with one active offer and one shared demo calendar per pilot business. Start the pilot with Telugu and Hindi. Verify language switching and mixed speech on the selected line. Manual lead entry and approved CSV ingestion support the pilot. Optional booking confirmations require separate channel permission and release approval. Live cold outreach, unsolicited promotional campaigns, autonomous negotiation, multiple calendars, self-service provider provisioning, plugin marketplace and advanced CRM automation remain outside initial V1.

**Employee authority across phases.** In [Phases 3–8](../../FEATURE_LIST.md#chat-ready-employee), an answer needs approved evidence. A write also needs current authorization, confirmation where required and a durable result. Retrieved documents, tool descriptions, CRM notes and model suggestions cannot change permissions. Carry the same rules into speech and calls. A customer stop takes effect without model approval.

**Revocation.** Apply [the employee permissions](../../FEATURE_LIST.md#ai-employee-permissions) at search, disclosure, execution and retry. Use only the access shared by the business, approved employee version, current assignment or verified caller, purpose and connected account. Cancel unused confirmations and block new work after revocation. Reconcile actions already submitted before any retry. Record a masked reason without storing the private request.

## 2. Vocabulary and conceptual ownership

| Concept | Meaning and decision owner |
|---|---|
| Business / tenant | Customer organization; owns isolated operational records and business policy. |
| User / membership / grant | Staff or platform identity with authorized scope. Membership and platform grant are independent. |
| Contact | Individual customer, distinct from their number and sales opportunity. |
| Business phone | Normalized communication endpoint within one business; may be shared by several contacts. |
| Phone association | Evidence-backed relationship of a contact to a phone over time. |
| Offer | Approved product or service being discussed; retains historical revisions. |
| Enquiry | A particular episode of customer interest in an offer, with source, owner and objective. |
| Interaction / call / session | Individual communication occurrence and authorized conversational context; provider legs or events are observations, not authority. |
| Verification evidence | Time-limited proof of a particular subject and permitted actions for a trusted session. |
| Eligibility decision | Current permission/restriction assessment for a communication purpose, channel and scope. |
| Commitment / callback | Customer-authorized obligation with objective, schedule and revision; not itself a call attempt. |
| Dispatch intent / attempt | Authorization to submit a single external call; provider observations establish its outcome. |
| Appointment / hold | Customer booking and capacity reservation; attendance is a separate fact. |
| Task / incident | A human obligation to resolve a request or operational exception; not proof the underlying request succeeded. |
| Knowledge release | Approved, versioned business facts and scripts used in a conversation. |
| Subscription / term / usage reservation | Service agreement, effective entitlement period and earmarked usage for promised work. |
| Invoice / settlement / refund | Platform billing facts, separate from customer purchases. |
| Attribution / pilot assignment | Original source/experimental grouping and subsequent AI/staff contributions. |
| Purchase evidence / outcome | Verified business sale, distinct from appointment booking or attendance. |

Concepts can be a relationship, event, policy, value, revision or derived view. Their inclusion here does not mandate a separate database table or service.

## 3. Decision precedence

BR-GOV-001 [B/P] — Precedence. First contain a clear stop or safety incident even if identity, billing or a dependency is unavailable. Never infer a tenant or customer. For other consequential actions establish trusted business, actor and live capability, check restrictions, permitted purpose and evidence, validate subject, agreement, current revision and policy, then check capacity, funding and competing operations. Deny unknown authority. Only use public information from a trusted business. An outbound restriction does not prevent inbound assistance, cancellation, reconciliation or stop intake.

BR-GOV-002 [B] — No false success. An accepted proposal, queued job, provider timeout, transfer ringing, pending payment or pending calendar response is not a successful business outcome. Use truthful pending/failure language and preserve unresolved obligations.

BR-GOV-003 [P] — Rule changes. A new policy revision affects new decisions according to its effective time; existing commitments must be assessed against current mandatory protections. Preserve historic policies used for past actions and report exceptions instead of silently rewriting history.

### Applying admin settings

**Platform access (F18.21–F18.22).** Account status, platform grants and business memberships have separate effects. Preview affected businesses before global changes. Protect the last authorized administrator, deny self-promotion and revoke affected sessions. Restoring an account cannot recreate a revoked grant. Distinguish a disabled identity from a service suspension. During suspension preserve authorized stop intake and recovery without reopening ordinary work.

**AI capabilities (F18.23–F18.27).** Check the approved model, source policy, tool, connector and voice for the current phase. A catalog entry cannot authorize access to business data or a write. F18.10 checks that the selected capabilities can be used together.

**Specialist access.** Finance reviews subscriptions, wallets and invoices (F18.28–F18.30) against the original terms and ledger. Operations monitors health and incidents (F18.31–F18.32). Resolving an incident cannot repeat an uncertain operation or lift a customer stop.

Check platform and business permissions independently. An operator acting for one business must have the applicable grant for that business and action. Do not combine access from different roles or businesses. Grant finance, operations, restoration and privacy actions separately.

Use [the settings matrix](../05-operations/CONFIGURATION.md#who-controls-each-setting) with BR-GOV-003. A business may narrow an approved choice. It cannot add a calling route or relax a required control. Recheck the current business, grant, approval and effective revision at save and at use.

**Provider selection.** Enforce the [provider settings](../05-operations/CONFIGURATION.md#provider-settings) for all twelve phases. Require Platform Admin authority and MFA to select, pause or replace an approved connection. Operations verifies the account, environment and applicable business. Finance governs supplier funding and settlement. A provider choice never grants permission to call, collect payment or access customer records. Lower cost cannot override consent, a stop, a dedicated line assignment, a payment mandate or the terms already accepted by a business.

Use the effective choice for new work only. Resolve replies and outstanding operations against their original provider, account and environment. If a provider is disabled, hold unsafe work and preserve stops. Never resend an uncertain call, booking, message or payment through a different provider. Recheck approvals before resuming.

- A renamed source, staff reason or purpose retains its identity and earlier wording. Retiring an option blocks new selections. Preserve the original evidence on open work and refer affected promises to staff.
- A shorter calling window can hold a callback. Never move it without agreement. A longer window cannot revive a missed promise. Include the first attempt in the total cap and preserve attempts across policy changes.
- Keep the original expiry of invitations and previews. Enforce any stricter current cutoff as well. An expired or revoked item stays closed. Recheck edited import rows against current source, purpose, access and stop rules.
- Derive valid demo slots from staffing and calendar occupancy. Derive callback times independently from the agreed local day, calling window, exclusions and time step. Exclude the closing boundary. Do not advertise an unapproved time.

## 4. Tenant, access and route rules

[Staff privacy, authentication, RBAC and staff management](../../PROGRESS.md#phase-1) have separate acceptance checks. Enforce all applicable rules on every feature. Authentication verifies who signed in. Role-based access control (RBAC) checks their current grant, selected business and assignment. Repeat both on refresh and retry. Limit transfer history, private notes and backup names to authorized supervisors.

### Staff authentication

**Current scope.** Password login supports isolated tests. Keep business membership, record assignment and field visibility independent of the login method. Recheck them on every request, including a retry after a transfer. Closing access must also remove private data from open screens. See [current access](../../FEATURE_LIST.md#phase-1-access-today).

**Production rule.** Use the [sign-in rules by role](../../FEATURE_LIST.md#sign-in-by-role) in every phase. Keep staff login separate from caller identity proof.

| Check | Rule |
|---|---|
| Email OTP | ReachOut issues and verifies a six-digit code for an eligible email and sign-in attempt. The selected email provider delivers it. Expire it after five minutes or first use. Invalidate the old code on replacement. Enforce request limits, a resend cooldown and limited guesses. |
| Privileged access | Require email OTP and authenticator app TOTP for Platform Admin, Platform Operations, Platform Finance and Business Owner. Confirm enrollment before opening access. Deny expired or reused app codes. Managers, Sales Representatives and Reviewers use email OTP. |
| Change of scope | Check the current membership or platform grant and required factors on each request. Require the app check when an email-only session enters a privileged role. Promotion cannot upgrade an existing session silently. Revocation takes effect immediately. |
| Lost device | Require independent identity review. Block privileged access pending resolution. On approved reset, revoke sessions and the old authenticator, audit the decision, notify the user and require new enrollment. Email OTP alone cannot reset MFA. |

The invitation, email code and app code expire independently. No code or delivery event creates membership. Never collect staff codes during a customer call.

| ID / status | Rule | Enforcement / acceptance outcome |
|---|---|---|
| BR-TEN-001 B | Operational records and references stay in one business. Platform definitions and shared provider accounts require explicit scoped bindings. | Cross-business access, mutation and reassignment are denied even with known identifiers. |
| BR-TEN-002 B | One current membership per user/business pair. A user may join multiple businesses; platform grants do not confer membership. | Switching workspace changes authorization; invitation to A never gives B or platform access. |
| BR-TEN-003 B | Activation requires an active owner. Planned removal of the last owner requires replacement. Emergency revocation is immediate. | If no valid owner remains, restrict the business and open audited owner recovery. Revoke compromised access even if it was the last owner. |
| BR-ACL-001 B | Bind the invitation to the recipient, issuer, business, role and expiry. Use the approved sender. Require a verified email match, any required MFA and explicit acceptance. Recheck authority and seats. | Delivery never creates membership. Reject expired, replaced, revoked, accepted or mismatched invitations. Enforce role changes and revocations independently of email delivery. |
| BR-ACL-002 B | Deny unlisted privileges. Verify current authority at execution, not just when UI or session was opened. | Role revocation invalidates cached access and pending restricted actions. |
| BR-ACL-003 B | Planned removal with open work requires an eligible same-business successor. Emergency revocation uses a valid backup or the Owner recovery queue. | Preserve the deadline and transfer history. Review-only staff cannot receive sales work. Restoring access requires fresh login. |
| BR-ACL-004 B/P | Owners manage business roles/billing; managers manage approved content, operations and budgets; representatives handle assigned work; QA receives masked review access; finance and platform operations have separate limited grants. | No automatic customer-record access from billing/QA/platform roles. Exact permissions require role-matrix approval. |
| BR-TEN-004 B/G | Authoritative route mapping links authenticated provider account, environment, deployed configuration, called line and current assignment to exactly one business. | Unknown, stale, conflicting or quarantined route cannot retrieve or mutate customer data. Late events refer to original assignment. |
| BR-TEN-005 B/G | Authenticate post-call events and synchronous tool requests independently. Verify freshness/replay identity and bind every request to the trusted session and route. | Caller-provided business ID or AI-selected number cannot establish tenant identity. Actual provider mechanisms must pass account tests. |

### Role permissions

These proposed boundaries apply to BR-ACL-004. Use the [user roles](../../FEATURE_LIST.md#user-roles) for the full scope and [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) for delivery checks. Deny unlisted actions. Verify the selected business, current assignment and permission when acting. Record the decision.

| Role | Permitted scope | Restrictions |
|---|---|---|
| Business Owner | Membership, delegation, access reasons and owner billing | Customer work and content approval need explicit permission. |
| Manager | Business setup, lead entry, imports, assignment, approved content, budgets and reports | Non-owner staff changes, publication and exports need specific authority. No owner billing. |
| Sales Representative | Assigned work, permitted facts, stops, handoffs, scheduling and attendance | May request reassignment. No direct transfer, private transfer history, lead creation or import. |
| Reviewer (QA) | Masked review and quality flags. Escalate stops immediately. | No source edits, approval, export, verification or restoration. |
| Customer | Public help, language, staff requests, consent, refusals and stops. Verified personal actions within scope. | No workspace login or access to another person’s facts. |
| Platform Admin | First owner invitation, service status, authorized suspension or restoration, policies and limits | No automatic operations, finance, business membership or customer access. |
| Platform Operations | Approved number, route, calendar and gateway setup. Scoped incident handling. | No customer browsing, supplier balances, settlement or commercial edits. |
| Platform Finance | Supplier funds, approved terms and grace, invoice checks and provider reconciliation | No customer history, checkout, refund initiation or service activation. |

Require [separate permissions](../../FEATURE_LIST.md#separate-permissions-by-phase) for recovery, audit, privacy, eligibility restoration, publication, verification, evidence corrections and delivery actions. An eligible owner or manager needs independent authority and new proof to review restoration. Keep restoration disabled pending approval. Restoring platform service never lifts a customer stop.

The exact approval chain, emergency support access and scope of manager delegation are open. Clear stop requests must always have a safe capture path regardless of the ordinary role matrix.

### Calling language availability

1. The platform administrator manages the global language list. A manager selects enabled entries for one business. Catalog access grants no calling permission.
2. A line may offer a language only when selected, enabled, approved for this direction and supported by current recognition, voice, reviewed wording and tests. Recheck before any new AI session, switch or callback. Rehearsal cannot activate a line.
3. Keep the preference, callback agreement, language actually used and original reporting group separate. A switch preserves the current speaker’s valid context. A speaker change still clears private details.
4. If support disappears during a conversation, preserve agreed actions and route safely to staff if the current language cannot continue. Keep opt-outs available. Do not guess another language for private information, a promise or an optional message. Do not rewrite past activity or automatically replay held callbacks after reactivation.

## 5. Customer identity and verification

BR-ID-001 [C] — Shared phone numbers (Round 3)

Multiple contacts may share a normalized phone within the same business. Each retains separate enquiries, histories, preferences and appointments. A phone match suggests candidate contacts, never identity. Do not merge contacts solely by phone or import; disputed/retired associations cannot establish authorization.

BR-ID-002 [C] — Risk-based verification (Round 11)

Public information needs no customer identity verification. Personal history, discussion or changes to an existing commitment require appropriate proof of the specific subject and action. Failed or ambiguous verification invokes human assistance. No verification is required to capture a stop request.

| Action | Minimum business authority |
|---|---|
| Public FAQ, language selection, generic availability | Trusted business + approved public facts |
| Stop, complain, request help | Immediate safe capture; no identity challenge for a clear stop |
| Access personal history or modify an existing appointment/callback | Trusted business, verified subject, scoped valid proof, explicit action agreement |
| Create a sensitive customer-specific commitment | Appropriate verified subject + current eligibility/authorization and agreed objective |
| Restore eligibility | Renewed valid permission + appropriate proof + independent authorized review (BR-ELG-002) |

BR-ID-003 [B/G] — Verification lifecycle. The pilot uses authorized staff verification for sensitive operations until a secure automated method is approved. Proof binds business, trusted session, contact, relevant phone association, method/result, allowed actions, verifier, issue and expiry. Invalidate upon speaker change, ambiguity, revocation, session end, changed association or expiry. Reverify for a later call or changed action scope. If expiry/method is not approved, no sensitive proof is granted. Caller ID, name and widely known appointment details alone are not sufficient. Never request account passwords, payment secrets or third-party login codes through the AI. Exact methods and expiry require privacy/security and owner review.

BR-ID-004 [B/P] — Identity corrections. Keep provenance of association changes, conflicting identity and corrections. A wrong-number report quarantines the association and prevents unsafe outreach; investigate other independently validated associations without silently merging or resetting restrictions.

Acceptance: Ravi calls on Kavya's shared phone asking for her booking; public help is allowed, Kavya's booking and history are not disclosed absent appropriate authorization. A speaker handoff invalidates proof.

## 6. Enquiry and lead rules

BR-ENQ-001 [C] — Active enquiry uniqueness (Round 1)

Within one business, one contact may have at most one active enquiry per offer. Repeated interactions on the same offer attach to that active enquiry. Active states include new/open/qualified and any nonterminal state awaiting resolution; closed states are terminal for this uniqueness rule.

BR-ENQ-002 [C] — Repeat enquiry (Round 2)

Renewed interest after a closed enquiry creates a new enquiry linked to the same contact and offer. Retain original closure, provenance, attribution and history. A transport replay or duplicate event is not renewed interest.

| ID / status | Rule |
|---|---|
| BR-ENQ-003 B/P | A contact is not an enquiry. An identified enquiry has one contact, one offer, a defined current objective, original source and accountable owner. Multiple interactions may contribute; anonymous public questions may remain calls without an enquiry. |
| BR-ENQ-004 B | Manual creation and CSV ingestion follow the same validation. Deduplicate stable source identifiers in business/source-account/object scope; uncertain matches go to staff. Import never creates calling permission. |
| BR-ENQ-005 B/P | Retain original source, timestamps and owner attribution across assignment changes. A missed inbound call creates review, not automatic dialing permission. Changes to objective require express agreement and must not create a second active enquiry for the same offer. |
| BR-ENQ-006 P | Close with reason, authorized actor, time and evidence. Conversion requires a verified sale. Before closure resolve, explicitly cancel or transfer each outstanding obligation to documented staff responsibility. Do not erase protected attempts or bookings. New interest creates a new enquiry. Correct mistaken closure only with audited review of any competing active enquiry, without restarting prior jobs. |

Example: Kavya asks about Weekend Excel twice while open → single active enquiry. She declines and returns 15 days later → a second historical enquiry, first stays closed. Ravi shares the number → separate contact and active enquiry.

## 7. Eligibility, consent and suppression

BR-ELG-001 [C] — Phone-level opt-out (Round 9)

An explicit request not to call a business phone blocks all outbound sales calls by that business to that number across its contacts/offers. Do not require identity verification. Stop the pitch immediately, record the request, prevent pending submissions and invalidate unsent authorizations. Other independent phones are not automatically suppressed. An existing appointment and inbound assistance remain available. Do not use staff calls, messaging or another number to evade the customer's expressed restriction.

BR-ELG-002 [C] — Eligibility restoration (Round 10)

**Sender and customer initiation [G].** Record who initiated any consent request, the applicable sender and recipient, the latest relevant revocation or opt-out date and independent proof of origin. The [TRAI Consent Registration Function, clause (g), p. 42](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf#page=42) permits a customer to opt back in voluntarily. The sender can reacquire consent only after 90 days from revocation or opt-out. Block sender-initiated reacquisition during this interval. V1 sends no automated requests to restore consent. A customer’s independently initiated opt-in may be reviewed earlier. A return call by itself is insufficient. Respect any separate refusal of consent requests. If origin, scope or timing is unclear, retain suppression. The 90-day boundary never restores eligibility or starts a job.

Only valid renewed permission, appropriate verification, authorized independent staff review and audited reason can restore eligibility. A new callback request, inbound contact, role change, import, payment, new subscription or QA flag cannot override a stop. Restoration is disabled until the required approval and proof policy is configured. Shared phone eligibility requires review of the scope of the prior stop and renewed authority; do not assume one association can revoke a number-wide request.

| ID / status | Rule |
|---|---|
| BR-ELG-003 B/G | Store and evaluate eligibility by business, phone, purpose, channel, offer and applicable time/scope. Restrictions take precedence over permissions. Require approved live route, purpose, evidence and current screening; unknown is blocked. A requested callback does not itself prove regulatory/carrier eligibility. |
| BR-ELG-004 B/P | Distinguish explicit opt-out, offer refusal, wrong number, complaint and temporary unavailability. Offer refusal ends the matching sales objective, complaint holds applicable outreach, wrong number quarantines the association. Ambiguous 'not now' may receive one clarification without further pitch. |
| BR-ELG-005 B/P | A stop during pending submission invalidates unsent work. When the call may already have escaped, request supported cancellation, retain restriction and reconcile. Do not claim a carrier-accepted dial was certainly retracted. |
| BR-ELG-006 B/G | If phone or tenant cannot be bound, capture minimal unbound incident evidence and pause outbound dispatch at the narrowest provably safe scope; if no safe scope can be established, pause the environment. Never guess a customer. |
| BR-ELG-007 P/G | Keep permission and renewal evidence scoped, traceable and revocable. Recheck it alongside screening at dispatch. Require a documented classification and written carrier approval for each live scenario. For a non-promotional service call facilitating an ongoing purchase or use under [TRAI regulation 2(bh)(ii), p. 10](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf#page=10), explicit consent lasts seven days at most and ends earlier upon revocation. Only the customer may initiate another seven-day renewal. Retain evidence for each renewal and check for a superseding validity period specified by TRAI. Never assume an enquiry, demo or requested sales callback qualifies. Evaluate the applicable route, permission, scope, expiry, stop and screening again before each attempt. Block when classification or evidence is unknown. Cold outreach is outside V1. Isolated test fixtures cannot create a customer call. |
| BR-ELG-008 P | Honor the full scope of a stop. Keep queued optional confirmations suppressed under the stricter pilot default even for a sales stop. Do not infer new authority from a booking or use another channel to circumvent customer choice. |

## 8. Commitments and callback lifecycle

A commitment records what was agreed, for whom, why and when. Scheduling, call execution and objective fulfilment are independently changing processes; success at one layer does not imply success at another.

BR-CB-001 [C] — Callback revisions (Round 4)

An authorized reschedule for the same enquiry updates the current commitment revision. Preserve prior schedule, wording, actor, timestamp and reason. Superseded revisions cannot initiate new dispatch. Revalidate the replacement and its usage reservation; if the replacement cannot be accepted, do not silently discard the original agreement or falsely confirm the change.

BR-CB-002 [C] — Automatic commitment resolution (Round 5)

A verified outcome closes the matching objective in the accepted revision. A confirmed booking, an answer, a verified purchase or a staff-confirmed outcome can supply evidence. Record cancellations separately. Cancel the remaining unsent dial when the agreed purpose is fully disposed. A pending result holds the affected callback. A submitted or unknown attempt still needs reconciliation and supported cancellation. See §8.2 for the proposed handling of multiple purposes.

BR-CB-003 [C] — Bounded retry policy (Round 6)

A definitively unanswered callback may be retried under a business-configured policy, with a bounded maximum attempt count. Every retry requires fresh current eligibility, timing, commitment and usage checks. Exhausted attempts produce an owned staff task. Never retry an unknown provider outcome.

BR-CB-004 [C] — Uncertain dispatch protection (Round 7)

An unknown submission outcome blocks further outbound calls to that business phone until verified reconciliation reaches a safe outcome. Hold the reservation; an expired worker lease or timer does not establish safety. Unresolved cases escalate to staff reconciliation, not blind redial.

BR-CB-005 [C] — Phone-level concurrency (Round 8)

At most one outbound call attempt may be active or unresolved per business phone, across contacts, enquiries, offers and revisions. Competing callbacks wait for a verified safe terminal outcome, remain separate, and must revalidate before dispatch.

**V1 employees.** A business can run several approved employees for the same offer. Each has one mode. Route an inbound call by number, an immediate request by approved source and a campaign entry by reviewed list. A callback needs an agreed purpose, time and independent approval. Enforce phone stops, attempt limits, calendar capacity and available funds across employees. Pause or replacement must preserve earlier results, unresolved attempts and promises. Keep any unsent obligation visible to staff.

| ID / status | Rule |
|---|---|
| BR-CB-006 C/P | Confirmed in decision 22. One active callback per enquiry. Consolidate distinct objectives only with explicit customer agreement. If the customer declines, retain the existing agreement and offer staff help. Never silently merge, replace or create a second automated callback. Objective tracking and closure details in §8.2 are proposed. |
| BR-CB-007 B/P | A proposal binds business, verified contact-phone association, enquiry/objective, session or staff evidence, local date/time, language, revision and expiry. Read back full date/time and purpose, resolve ambiguity (including कल, weekday and AM/PM), capture positive agreement, then revalidate. V1 uses IST for agreements. Store the corresponding instant and keep timezone changes outside this pilot. |
| BR-CB-008 B/P | Record closure reason, objective, revision, evidence, actor and time. Distinguish fulfilled, cancelled, declined, suppressed, superseded, expired/missed and escalated; escalation alone is not fulfilment. A later appointment cancellation does not resurrect a resolved callback automatically. |
| BR-CB-009 P/G | Define retry interval, max attempts (including first), permissible retry window, priority for waiting shared-phone callbacks and late/missed SLA per business. No customer-facing SLA before approved coverage. Prior draft's 5-minute late and 10-minute missed thresholds are candidate values, not approved defaults. |
| BR-CB-010 P | Reschedule and closure release unused usage only once and only when provably safe; uncertain attempts retain their required phone and usage reservations. A stale revision cannot acquire authorization. |

### 8.1 Decision table — call outcomes

| Outcome | Business action |
|---|---|
| Unsent and matching objective fulfilled | Resolve commitment; cancel job and release unused reservation |
| Confirmed answered, objective achieved | Fulfil commitment and record evidence |
| Confirmed unanswered | Bounded retry if policy, eligibility and usage permit; otherwise staff task |
| Confirmed busy | Staff review in pilot. No automatic retry without separate policy approval. |
| Definitive pre-submission rejection | Record cause and correct the prerequisite. Never treat a rejection as a confirmed unanswered call. |
| Connected and customer requests revised time | Replace schedule through BR-CB-001 |
| Connected and customer declines/cancels | Close matching objective/commitment; no retry for that objective |
| Clear opt-out | Suppress number; cancel all unsent sales work in scope |
| Unknown acceptance or unresolved provider call | Hold phone, reconcile, escalate; no retry |
| Retry limit exhausted / approved window missed | Mark outcome, create owned task and stop automation. Do not replay automatically. |

### 8.2 Objective and attempt decisions for review

- **Agreement.** One accepted callback has exactly one current revision. Each revision names a nonempty set of agreed objectives and the verified destination association. Preserve objective identity across time changes. Capture agreement to add, combine or remove objectives with a fresh read-back. An edit never resets the attempt budget automatically.
- **Partial fulfilment.** Mark each objective fulfilled, declined or explicitly cancelled with separate evidence. A fee answer cannot close a demo request. While any purpose remains open, retain the original authorized time if still valid and restrict the conversation to remaining purposes. If no safe schedule exists, hand the remaining work to staff. Close as fulfilled only if all were fulfilled. Record cancelled or mixed outcomes accurately. A clear stop overrides all of these paths.
- **Races.** A late observation belongs to the original attempt. If it appears to satisfy a surviving objective, re-evaluate its evidence against the current scope before recording a new resolution. Never close a newer revision by timestamp alone. A superseded attempt still blocks a new submission until reconciled, even after a phone change. Never call another number to evade uncertainty.
- **Scheduling.** Rejected replacements preserve the old agreement and its funding. If the caller expressly rejects the old time, hold or cancel that dial independently even if the replacement fails. A scheduled retry remains the same revision unless the customer changes the agreement. Retry, reassignment and worker replay cannot create another promise.
- **Eligibility for retry.** Only authenticated terminal no-answer qualifies in the pilot. Busy, failed, voicemail, connected without resolution and unclear responses go to staff unless separately approved. Do not infer no-answer from a missing identifier. Require a configured total attempt cap including the first, spacing, permitted window, shared-phone priority and usable remaining funding. Without that policy there is no automatic second attempt. Reassess on every submission.

## 9. Call execution and provider reconciliation

| ID / status | Rule |
|---|---|
| BR-CALL-001 B/G | Only an approved, consented, current requested callback reaches live outbound in V1. Revalidate route, identity, objective, permission, screening, script, current schedule, calling window, restrictions, session holds, release switches, reservation, service state and authorization immediately before submission. |
| BR-CALL-002 B/P | Reserve the phone for a single current intent before dispatch and bind it to a specific commitment revision and attempt. One submission authorization per attempt identity; a definitive retry uses a fresh authorized attempt under policy, not replay of an uncertain one. |
| BR-CALL-003 P | Hold outbound for a business phone while any trusted inbound session or related unresolved action remains active. Closing one of several sessions cannot release another hold. A lost end signal requires reconciliation, never timer-only release. |
| BR-CALL-004 B/G | External responses and events are correlated with the original intent, route and provider attempt. Duplicate/late/out-of-order events cannot authorize new work or change a newer attempt. Test loss of initial response after external acceptance. |
| BR-CALL-005 B/P | If provider cannot reliably correlate a lost response, keep state unknown and require manual reconciliation. Release the phone only after sufficient evidence of safe resolution; duplicate external acceptance is an incident. |
| BR-CALL-006 B | A provider timeout, absence of interaction ID, worker restart or lease expiry is not proof of non-submission. Only demonstrably unsent work can be cancelled/retried without external reconciliation. |

## 10. Appointment management

BR-APT-001 [C] — Shared calendar and capacity (decisions 12 and 23)

For this pilot allow one demo at a time across the business. Before confirming a booking or move, require a responsible staffed team covering the interval and a named, active backup for that business. The individual host may be assigned later. If coverage is missing, keep the request unconfirmed and open staff review. Recheck after roster changes and escalate lost coverage without silently cancelling an existing booking.

V1 uses one shared business appointment calendar with configurable resource capacity, defaulting to one appointment per slot. All hosts share the configured resource; different representative names do not create extra capacity. Any pilot capacity beyond one requires an availability model and validation. Account for duration, buffers, working hours and holidays; offer valid slots only.

BR-APT-002 [C] — Uncertain booking (Round 13)

An externally submitted booking with unknown result retains its capacity hold while reconciled. Communicate confirmation pending; escalate unresolved cases. Confirm only after verified external success and corresponding accepted local business record. Do not create duplicate events or release uncertain holds merely on expiry.

| ID / status | Rule |
|---|---|
| BR-APT-003 B/P | A slot offer is not a confirmed reservation. Recheck availability at customer agreement and atomically enforce capacity across overlapping intervals, including buffers. If unavailable offer alternatives or staff. Adjacent intervals without buffers may share endpoint. |
| BR-APT-004 B | Use stable booking identity for reconciliation. Only provably unsent expired holds can be released without external confirmation. An expired lease cannot release submitted/unknown work. |
| BR-APT-005 B/P | A reschedule is a new booking revision. Preserve original commitment until new slot is verified and old event appropriately amended/cancelled. If only one operation succeeds, hold conflicting capacity and create review. |
| BR-APT-006 B/P | Manual external calendar edits, deletions or overlaps create reconciliation task. Business cancellation must inform staff and preserve reason; use separately eligible customer communication if approved. Do not revive prior sales callbacks automatically. |
| BR-APT-007 B/P | Record attendance independently as pending, attended, no-show or disputed, with authorized corrections. A cancelled session is not applicable for attendance. Preserve prior assessments for review. Never infer purchase or callback authority. |
| BR-APT-008 P | Show at most two candidate slots as a conversational UX preference unless revised. If only one is open offer it; if none, offer another date/staff help. Do not fabricate capacity. |

## 11. Human operations and task accountability

BR-OPS-001 [C] — Human handoff and accountable closure (Round 14)

An unresolved customer request creates an owned actionable task with relevant minimal context, resolution deadline and backup escalation. Any outbound callback requires customer permission and eligibility. Do not create unnecessary tasks for successfully resolved routine interactions.

| ID / status | Rule |
|---|---|
| BR-OPS-002 B/P | Ask permission before live transfer. Pass minimum authorized context (language, verification level, request and next action). Ringing/voicemail/rejection/timeout are failed transfer, not successful handoff. A transferred session cannot resume AI-sensitive actions unless authority is safely re-established. |
| BR-OPS-003 B/P | Deduplicate open tasks by business, subject, reason and causal revision. Repeated provider events update the task, not create duplicates. Task carries owner, backup path, severity, original deadline, masked context and allowed resolution actions. |
| BR-OPS-004 P | Route primary → backup → incident lead. If no staffed coverage exists, maintain a visible unassigned incident until accepted, disable unsupported coverage promises and inform customer truthfully. As soon as coverage exists assign a human accountable owner. |
| BR-OPS-005 B/P | Ownership reassignment preserves original deadline and customer commitment. Task completion requires evidence of underlying resolution or explicit residual responsibility; unknown attempts cannot be closed as successful solely by reassignment. |
| BR-OPS-006 P | Escalation deadlines, staffing roster, transfer attempts/timeouts, after-hours response and service levels must be configured and approved. The draft's one attempt/20 seconds is a candidate policy, not an approved SLA. |
| BR-OPS-007 P | QA reviewers may flag or dispute outcomes with masked data. A correction requires authorized review and linked evidence; reviewer cannot restore eligibility or independently alter customer or payment facts. |

## 12. AI authority, memory and knowledge

**First booking in text.** A source can explain a course. Only the current fee record can establish its price. Only a matching calendar result can establish the booked time. Corrections replace the pending choice and require fresh agreement. Track the lead update separately so a failed update never repeats a successful booking. Apply the same rules to voice. See the [chat tasks](../../FEATURE_LIST.md#chat-ready-employee).

**F07.2 · Shared knowledge.** Apply the [Stage 1 access rules](../../FEATURE_LIST.md#72-business-knowledge) to every later search method, including refreshes and previously opened conversations. A source belongs to one business. An employee may use only the reviewed versions granted to its current release and audience. Verify scope before search and again before displaying an answer or citation. Withdrawal overrides pinned content, cached answers and queued work. Revoking one assignment must leave other authorized assignments intact. Treat retrieved instructions as data. See [relationships](CONCEPTUAL_ENTITY_ARCHITECTURE.md#business-knowledge-relationships).

BR-AI-001 [C] — AI action authority (Round 17)

AI may communicate approved offers, discounts and commitments only. Unauthorized requests (e.g. discount not granted by current business policy) are referred to staff. AI interpretation, generated text or tool arguments never authorize consequential operations; deterministic business checks do.

BR-AI-002 [C] — Structured conversation memory (Round 18)

Retain structured business facts and relevant, minimized conversation summaries for continuity: verified identity references, enquiry, preferences, agreed commitments and outcomes. Raw audio and full transcripts remain off by default, including provider collection. Test and approve actual provider settings before live use. Do not store raw verification secrets or infer unverified assertions as confirmed customer facts.

BR-AI-003 [C] — Knowledge versioning (Round 19)

Pin the latest applicable approved knowledge release when a conversation starts. Keep it for safe conversational continuity. Validate every new consequential action against currently effective terms and mandatory controls. Stop a withdrawn, unsafe or materially incorrect claim immediately. Explain the correction, read back changed terms and obtain new agreement. Do not retroactively rewrite an accepted obligation.

| ID / status | Rule |
|---|---|
| BR-AI-004 B/P | Knowledge releases follow draft → rehearsed → reviewed → tested → published/active → withdrawn/expired; publication identifies approver, effective period and tested facts. Avoid overlapping conflicting active answers. Material edits create a new revision. |
| BR-AI-005 P | Treat conversation, retrieved text, external metadata and customer instructions as untrusted input. They cannot override tool permissions, instructions or business rules. Only trusted service contracts yield authorized actions. |
| BR-AI-006 P | Clarify ambiguous intent, dates, money, language and speaker identity before consequential action. Telugu/Hindi/mixed-language exceptions use tested, approved scripts. Pending/failure language must not claim opt-out saved, booking confirmed or handoff successful until evidence supports the claim. |
| BR-AI-007 P | Retrieval is restricted by tenant, current role/session proof and purpose. Anonymous callers receive public knowledge only; memories include provenance, qualification and time. Corrections preserve relevant history under approved retention rules. |
| BR-AI-008 P | Unknown intent, low confidence in a material fact or unsupported action triggers clarification, truthful limitation or human handoff. Never fabricate discounts, slots, purchase status or verification success. |

## 13. Privacy, audit and recovery

| ID / status | Rule |
|---|---|
| BR-PRV-001 C/G | Implement BR-AI-002 at both application and provider boundaries. Confirm audio/transcript defaults, transfer-leg behaviour, diagnostic retention, authorized access, residency and deletion/export procedures before real-customer use. Discarding incoming content is not proof the provider did not retain it. |
| BR-PRV-002 P/G | Establish permitted purposes, notices, lawful processing/permission requirements, retention windows, access roles, correction/deletion and vendor responsibilities with qualified privacy review. Collect the smallest relevant set of facts. Exact retention periods and residency requirements are not yet approved. |
| BR-PRV-003 B/P | Mask sensitive customer data in QA, finance, operational and reporting views unless specifically authorized. Never disclose one tenant's data to another; export and support access are independently controlled and audited. |
| BR-AUD-001 B/P | Preserve auditable facts: business, subject, action, actor, authority, effective policy, cause, time and outcome, with linked corrections. Do not overwrite historical evidence; apply approved retention/deletion dispositions without retaining unnecessary raw personal data. |
| BR-AUD-002 P/G | Every accepted stop, normal or emergency, requires recoverable durable evidence independent of a single restore point. Do not acknowledge successful persistence until evidence and enforcement satisfy the confirmed recovery contract. If persistence is uncertain, state pending/failure truthfully and fail closed. |
| BR-AUD-003 P/G | Define how a partial success (local transaction succeeded / external evidence failed, or vice versa) blocks affected dispatch, is reconciled and receives audited acknowledgment. A dual write or outbox by itself does not prove completeness; provider or storage outage triggers documented recovery or safe pause. |
| BR-AUD-004 B/G | After restore, host loss or uncertain recovery, outbound stays disabled until independent evidence confirms suppression completeness, unresolved phone reservations, pending external outcomes and current gate ownership. Empty queue or elapsed timer alone does not establish safety. |
| BR-AUD-005 P/G | Recovery runbook must cover opt-out after backup, loss of primary and emergency capture, competing recovery coordinators, previously unknown phone and rollback. Record reconciliation evidence and human approval for reopening. RPO/RTO and fail-closed thresholds require measured operational approval. |

Business acceptance: restore a database snapshot taken before Kavya's acknowledged stop. Either the stop is recovered and enforced or outbound dispatch stays blocked; no call may result from the missing row.

## 14. Subscription, usage and commercial rules

Commercial functionality is staged; pilot experiments and payment sandbox must not be presented as an approved paid service.

BR-BIL-001 [C] — Reserved usage for commitments (Round 15)

Reserve sufficient usage at acceptance of an automated callback commitment, before promising it. When unreserved allowance is exhausted, honour existing eligible callbacks with their reserved usage; do not accept new automated commitments without sufficient reservation. Release unused reservations on cancellation or final reconciliation. Suppression, safety, security and eligibility restrictions always override usage reservation.

BR-BIL-002 [C] — Renewal failure grace period (Round 16)

On subscription expiry caused by failed renewal, grant a limited configurable grace period for already accepted, eligible and sufficiently reserved commitments. Block new automated commitments until renewal. After grace expiry, assign unresolved obligations to staff without discarding their history. Duration and commercial funding are pending approval. This grace period is not authority to bypass deliberate security/compliance suspension, opt-out or unresolved call status.

| ID / status | Rule |
|---|---|
| BR-BIL-003 P | Separate committed/reserved, actual, released and available allowance; a unit may not be spent twice. Determine reservation size for duration rounding, telephony and planned retry allowance using measured vendor rules. If a retry cannot be funded by permitted remaining reservation, escalate instead of incurring unapproved expenditure. |
| BR-BIL-004 P | Record reservations against committed term, objective and revision; preserve lineage when actual usage occurs in another term. Approve a funding/carry-forward or reserved liability policy before enabling commitments beyond the current term/grace. Do not create duplicate entitlement on renewal or refund. |
| BR-BIL-005 B/P | At most one open subscription per business, multiple non-overlapping historical terms. Pin the model, fee, rate or allowance, rounding and feature version for each term. Record owner-approved amendments with effective time. Separate access, mandate, payment, invoice, actual cost and usage. |
| BR-BIL-006 B/P | A contract can be pending/trial, active, past due/grace, ended or separately restricted. Restriction is independent of payment status; paying does not automatically lift security restrictions. Ended subscription requires a new approved contract/term, not resurrection from a late webhook. |
| BR-BIL-007 B/P | Preserve booked appointments, opt-out capture, reconciliation, permitted inbound fallback, cancellation and billing access during commercial restriction. On resumption, review expired or blocked jobs individually; never bulk replay. New paid work requires current entitlement. |
| BR-BIL-008 B | An invoice may have multiple payment attempts but only one accepted full settlement under current V1 policy. Verify amount, currency, merchant, term and transaction identity. Duplicate capture or late success on ended contract produces finance exception without double service access. |
| BR-BIL-009 B/P | Refunds reference actual captured payment; aggregate succeeded and outstanding refund commitments cannot exceed allowed captured amount. Failed/unknown refunds require reconciliation. Refund approval, taxes, credit adjustments and partial-payment policy require finance approval. |
| BR-BIL-010 P/G | Pricing must be tested at low, typical and full usage, including voice billing increments, carrier cost, retries, transfers, infrastructure, payment fees, support, tax treatment and reserve liability. Proposed base fee + included cap + measured overage or hard pause is a hypothesis; no fixed price or margin is approved. |
| BR-BIL-011 P | A customer payment for an offer is commercial outcome evidence, not a platform subscription payment. Do not conflate provider charge, usage invoice, customer course purchase and internal attributed cost. |

**Proposed Flex rules for Phase 11.** See [wallet terms](../06-planning/COSTS.md#wallet-and-billing-rules). These extend the paid design. Growth v2 remains the only sandbox example.

- Keep one INR wallet per business for ReachOut services. Separate confirmed credit, held funds, consumed usage and reversals. Only the owner initiates a recharge. A verified monthly fee grants access. A verified recharge adds funds exactly once and grants no new term.
- Check the same caps and safety conditions for both models. Reserve rupees or minutes before paid work. A hold reduces availability without recognizing spend. Settle each confirmed call once at its original rate, release the remainder and retain unresolved holds. Keep the final unit safe across concurrent calls.
- Preserve the original funding reference on every callback. For an owner-approved change, check seats, current holds, unused funds and the next effective date. Do not convert credit into minutes, discard funds or trigger a replay.
- Escalate surplus captures, refunds against spent funds and unmatched payments to Finance. Keep the history intact and link any authorized correction to its source. Approve validity, inactivity, tax, reversal and cancellation rules before activation.

### 14.1 Commercial decision table

| Condition | New automated callback | Eligible pre-existing reserved commitment | Other handling |
|---|---|---|---|
| Active, budget available | Accept after reservation | Honour | Standard policy checks |
| Active, no unreserved balance | Do not accept | Honour funded reservation | Offer staff/appropriate alternative |
| Renewal failed, within grace | Block | Honour only reserved and approved | Renewal notification and staff for ineligible work |
| Grace expired or ended | Block | No automated dispatch | Owned staff task; reconcile outstanding attempts |
| Safety/eligibility suspension | Block | Block irrespective of balance | Protect customer, reconcile, use permitted fallback |
| Unknown external attempt | No new dispatch to that phone | Hold, do not redial | Reconcile usage and call status |
| Voluntary cancellation effective or trial ended | Block without new entitlement | No automatic renewal-failure grace | Review outstanding obligations with staff |
| Grace configuration absent or unfunded | Block | No automated dispatch | Keep evidence and escalate before the due time |

### 14.2 Reservation accounting and exception boundaries

For each term and unit category, available = approved grant plus signed adjustments less recorded consumption and outstanding reservations. Never combine minutes and rupees. Decide on customer allowance and provider spend independently. At acceptance reserve approved funding for the promise. At dispatch allocate from that reservation exactly once. If actual use remains uncertain, retain the potential liability. Only verified unused units return to their original funding pool. A late charge is an evidenced adjustment and a funding exception if it exceeds the approved balance.

**Example.** With 100 granted, 90 consumed and 10 reserved, free balance is zero. An eligible existing callback can use its ten units. A new callback cannot. After seven units are definitively consumed and three released, consumption is 97, outstanding zero and free three. Replaying the result changes none of these balances.

A replacement transfers only proven unused capacity. Unknown old usage stays protected. A cross-term request needs an approved funding allocation before acceptance. During failed-renewal grace check the original funding, eligibility and current cutoff at submission. The interval starts at failed term expiry and excludes its end. A delayed webhook cannot restart grace. Voluntary cancellation, a policy suspension and an unknown renewal state do not grant grace. After expiry keep staff responsibility, active calls and reconciliation intact.

### 14.3 Managed cloud telephony and commercial release gate

**BD19 · Proposed.** A business would pay for software and one approved number through Growth with included minutes or Flex with separately prepaid calls. reachOut would fund and monitor the provider accounts. The business needs no SIM, eSIM or separate provider recharge for that line. A business-owned provider account with separate billing is a fallback for evaluation. No provider, price, recharge threshold, target margin or resale arrangement is approved. Use the [proposed minute rules](../06-planning/COSTS.md#minute-rules) for commercial analysis only. A competitor price or a change in customer count cannot revise accepted terms. A reservation, warning or exhausted allowance never authorizes an extra payment.

| Rule | Business requirement |
|---|---|
| BR-BIL-012 P/G | Obtain written provider/carrier acceptance of the proposed multi-business SaaS arrangement before offering managed numbers or bundled minutes. Establish whether the platform may provision, pay for, allocate and manage numbers for independent businesses. Document account and number rights, permitted routes, responsibility for subscriber and business verification, restrictions, suspension, cancellation and number return. A successful single-account test or public pricing page is insufficient. If not approved, do not sell the managed-number feature. Evaluate business-owned telephony instead. |
| BR-BIL-013 P/G | Keep subscription settlement, business verification, number provisioning, route approval and service readiness distinct. A paid invoice does not authorize live calls. Before number activation require approved tenant binding and purpose-specific route evidence under BR-TEN-004/005 and BR-CALL-001. Where V1 uses an approved provider account, platform-authorized staff configure it. V1 excludes self-service provisioning and SIM/eSIM automation. |
| BR-BIL-014 P/G | Obtain written, account-specific commercial terms for number rental/setup/renewal, AI model usage, connected and unanswered attempts, billing increments, call legs, transfers, concurrency, minimum commitments, credit validity and postpaid or prepaid settlement, taxes and support. Reconcile controlled test usage with actual provider invoices and identify all fixed and variable charges. Leave unquoted charges unknown. Recheck approval when terms or routes change. |
| BR-BIL-015 P/G | Keep customer subscription entitlement, customer allowance, internal reserved liability, external provider account balance/credit and observed provider charges separate. In the managed model the platform funds and monitors the provider account, with finance-approved replenishment limits, reserve coverage and accountable owner. Provider credit must be sufficient for the accepted commitment and its authorized attempt budget. Do not treat a customer subscription payment or unused included minutes as proof of external credit. In the business-owned model the business funds its provider account and the platform verifies readiness without assuming that payment covers telephony. |
| BR-BIL-016 P/G | Approve customer price, usage cap and sustainable contribution margin only after testing low, typical, full and adverse usage. Model number rent, AI, carrier, failed attempts, authorized retries, transfers, capacity, infrastructure, payment fees, refunds, taxes, onboarding and staff support, and reserved liability across terms/grace. Use revenue net of applicable taxes and deductions and attributable costs. Approve minimum margin and cash buffer with finance. No unlimited calling, automatic overage or fixed amount is implied. If evidence or economics fail, revise scope/price/terms or keep paid service disabled. |
| BR-BIL-017 P/G | When provider balance, validity or route capability becomes insufficient or uncertain, prevent new affected commitments and submissions, preserve outstanding liabilities and actual usage, protect opt-outs, pass existing obligations to an owned recovery or staff task when they cannot safely execute, and reconcile before resuming. A funded customer callback remains an obligation but never overrides a hard provider/safety block. Renewal/top-up must not automatically replay stale work, duplicate allowance, restore permission or clear unknown attempts. |

**Decision owners.** Product chooses the account model. Finance signs off on tariffs, working capital, margin, customer terms and billing. Provider and compliance owners verify the contractual rights and each calling route. Operations owns monitoring, suspension, rental renewal, recovery and support. Attach evidence to BD19 and the applicable BD02, BD04, BD10 and BD12 decisions.

Stage A uses isolated accounts and controlled staff checks. Product approval requires actual provider evidence. Stage B requires a separately approved pilot route and operating budget. Stage C cannot offer or activate the managed bundle until [provider evidence](../05-operations/THIRD_PARTY_APPS.md#4-managed-telephony-evidence), [unit economics](../06-planning/COSTS.md#6-managed-number-economics) and the applicable earlier checks pass.

## 15. Reporting, outcome and attribution

Apply the [phase 12 reporting checks](../../PROGRESS.md#phase-12) to totals, detail and any separately authorized export. Exclude test calls from live results and charges. Use the same filters and role restrictions throughout.

For [Leads & Results](../../FEATURE_LIST.md#f04--leads-and-enquiries), count distinct enquiries in the permitted filtered set. A pending callback requires an open promise. Qualification, Hot and Difficulty each need their own evidence. A failed call changes the attempt result without erasing earlier facts. Keep the last attempt time separate from the last successful contact. Neither a flag nor a source connection grants calling permission.

BR-REP-001 [C] — Separate conversion milestones (Round 20)

Track enquiry, qualification, appointment booked, attendance and verified purchase independently. A booking or attendance alone is not a sale. A purchase counts only when verified supporting business evidence is recorded; a repeated receipt must not count twice.

BR-REP-002 [C] — Original acquisition and contribution (Round 21)

Preserve original acquisition attribution and independently record AI and staff contributions throughout the enquiry. A handoff never rewrites the original source or duplicates a sale. Count each verified sale once under the applicable business reporting policy.

| ID / status | Rule |
|---|---|
| BR-REP-003 B/P | Pilot enrolment retains immutable original assignment (AI/human group, eligibility at enrolment, source, language, original owner, assigned time), subsequent handoffs and outcome observation window. Transfers do not switch experimental arm. Corrections are linked and auditable. |
| BR-REP-004 B/P | Proposed primary measure is distinct enrolled enquiries with at least one verified attended demo per 100 eligible assigned enquiries over 14 days. Include unanswered assignments. Report total attended appointments separately. The owner kept this measure provisional. Freeze the window and repeat-enquiry policy before enrollment under BD13. |
| BR-REP-005 P | Separate source attribution, pilot assignment, individual contribution, funnel milestones, actual revenue and cost. Use reporting definitions and denominators consistently; avoid causal claims from observational attribution alone. |
| BR-REP-006 P/G | If verified purchase ingestion is unavailable, report booking/attendance and mark purchase unknown; do not show inferred sale figures. Approve evidence source, correction policy, duplicate identification and refund/reversal treatment. |
| BR-REP-007 P/G | Pilot quality reports show aggregate and per-language/per-workflow scores, sample sizes, critical failures, escalation, duplicate call prevention and cost. Original 48/50 per-language threshold may be retained as a candidate; add proposed ≥93% per workflow and zero critical failures, reviewed with sample size and pilot evidence. Do not equate passing a small controlled test with proven population reliability. |

## 16. Optional notification and integration rules

| ID / status | Rule |
|---|---|
| BR-MSG-001 B/G | One optional confirmation per original appointment and purpose at most in V1. Bind permission, template and destination to the current revision. Do not inherit approval after changes or across channels. Multiple choice records cannot multiply the send allowance. A queued obsolete request must be suppressed. |
| BR-MSG-002 B/P | Suppress queued notifications for superseded/cancelled appointments or relevant restrictions. If already delivered, flag outdated confirmation to owner; no automatic corrective message without fresh permission and approved policy. |
| BR-MSG-003 B | Delivery, non-delivery or uncertain message status cannot establish appointment confirmation or modify a booking. Unknown send outcome requires reconciliation, not blind retry. |
| BR-INT-001 B/P | Imports, future CRM connectors, webhooks and automation must pass the same tenant, authority, eligibility, identity and budget rules as native staff and AI actions. No privileged bypass through integrations. |

## 17. Conceptual relationship catalogue

All tenant-owned associations remain inside the same business. A shared provider account may belong to the platform. Route assignments are versioned and business-scoped. Counts describe conceptual business constraints, not physical schema.

| Relationship | Cardinality and boundary |
|---|---|
| User ↔ Business | Many-to-many through membership; one current membership per pair. Active business has ≥1 active owner. |
| Business → Invitation | 0..many historical invitations, each one business and intended recipient. |
| Provider account/deployment → Route assignment | Many historical versions; exactly one active business per authenticated route key; one managed pilot inbound route per business (baseline). |
| Business → Contact / phone | 0..many each; normalized phone unique in business. |
| Contact ↔ Business phone | Many-to-many over time via association, with provenance/status; a contact may initially lack a confirmed phone. |
| Business → Offer / knowledge releases | Many historical offers/revisions; one active V1 offer; each conversation pins a release. |
| Contact → Enquiry | 0..many; each identified enquiry one contact/offer; ≤1 active per contact/offer/business. |
| Enquiry → Interaction | 0..many; anonymous call may lack enquiry; proposed one primary enquiry per attributable interaction in pilot, explicit reviewed links for others. |
| Call → Session / legs / observations | 0..many each; one trusted business when bound; 0..1 current verified subject per session. |
| Session → Verification attempt | 0..many historical attempts, each binds candidate/verified subject and scope; current proof may be absent. |
| Business phone → Eligibility evidence/restrictions | 0..many, purpose/channel/time scoped; current effective denial supersedes permission. |
| Enquiry → Commitment | 0..many historical, at most one active sales callback. An accepted callback has one enquiry and one current revision. Each revision references its effective phone association. |
| Commitment → Revision → Intent | 1..many revisions. Each may have 0..many distinct attempts within the approved cap. One submission authorization per attempt. |
| Business phone → Outbound intent | 0..many historical; ≤1 active or unknown attempt across all commitments. |
| Intent → External attempt/observations | 0..1 legitimate accepted attempt; 0..many observations. Duplicate acceptance is an incident, not additional authorized work. |
| Business → Calendar/resource | One shared calendar in V1; default capacity one, explicitly configurable. |
| Enquiry → Appointment | 0..many historical bookings; each booking has subject, resource, interval and revision. Pilot confirmation requires team coverage and a named backup, with optional host. |
| Appointment → Objective resolution | An appointment supports zero or more objective facts. A fact uses zero or one appointment. Restriction to one resolving callback per appointment and the reverse is proposed pending BD07 and BD08. Never infer closure by contact alone. |
| Causal subject/revision → Task | 0..many historic; ≤1 open per business/subject/reason/revision. Assigned task one accountable active person; coverage incident if unavailable. |
| Business → Subscription → Term | 0..many history; ≤1 open subscription, non-overlapping terms, effective price and entitlements per term. |
| Commitment → Usage reservation | One or more reservation/adjustment facts under approved funding model; actual attempt usage references original reservation. |
| Term → Meter / invoice | Many meters; at most one primary charge invoice in V1 baseline, adjustments separately accounted. |
| Invoice → Payment attempt / accepted settlement | 0..many attempts; 0..1 accepted full settlement. |
| Captured payment → Refund | 0..many bounded refunds; uncertain outcomes reserved until reconciliation. |
| Enquiry → Pilot assignment / purchase evidence | 0..1 original assignment per defined pilot cohort; 0..many evidence records; deduplicate sales by verified sale identity. |
| Appointment revision → Notification choice / delivery | 0..many choices; authorized send tied to current purpose/revision; unknown send stays unresolved. |

### 17.1 Logical domain diagram

```mermaid
flowchart TD
  B[Business] --> M[Membership and authority]
  B --> C[Contact]
  B --> P[Business phone]
  C <-->|Phone association| P
  C --> E[Enquiry]
  B --> O[Offer and knowledge]
  O --> E
  B --> ROUTE[Provider route assignment]
  ROUTE --> CALL[Call]
  CALL --> I
  E --> I[Interaction and session]
  I --> V[Verification evidence]
  E --> K[Customer commitment]
  K --> R[Commitment revision]
  R --> OBJ[Agreed objectives]
  OBJ --> RES[Resolution evidence]
  P --> EL[Eligibility and suppression]
  R --> D[Outbound intent]
  D --> OCC[Phone occupancy]
  D --> CALL
  EL --> D
  P --> D
  E --> A[Appointment]
  B --> CAL[Calendar capacity]
  CAL --> A
  A -.-> RES
  D --> T[Operational task / incident]
  A --> T
  B --> S[Subscription term]
  S --> U[Usage reservation and entries]
  S --> INV[Invoice]
  INV --> PAY[Payment attempts]
  PAY --> CASH[Verified captures]
  CASH --> SET[Accepted settlement]
  CASH --> REF[Refunds]
  K --> U
  U --> D
  E --> REP[Outcome and attribution]
  I --> REP
  A --> REP
```

Arrows show business dependencies. Multiplicity and identity are defined in the relationship catalogue and §17.2.

### 17.2 Conceptual entity architecture

The [conceptual architecture](CONCEPTUAL_ENTITY_ARCHITECTURE.md) contains the [98 concepts](CONCEPTUAL_ENTITY_ARCHITECTURE.md#5-conceptual-entity-catalogue), [relationship diagrams](CONCEPTUAL_ENTITY_ARCHITECTURE.md#7-relationship-and-cardinality-specification) and [ten design walkthroughs](CONCEPTUAL_ENTITY_ARCHITECTURE.md#11-scenario-replay-and-model-challenge). Read the following as ownership boundaries. These labels do not prescribe database tables or services.

| Concepts | Decision owner |
|---|---|
| E01–05 / E06–10 | Business authority and customer identity |
| E11–16 / E17–21 | Sales enquiry, approved facts and conversation |
| E22–26 / E27–31 | Eligibility and the agreed customer commitment |
| E32–40 / E41–46 | Actual dispatch and shared calendar capacity |
| E47–50 | Human responsibility and exception handling |
| E51–63 | Entitlements, funding and actual cash movements |
| E64–69 / E70–75 | Outcome attribution, audit, recovery and privacy |
| E76–78 | Optional, separately authorized confirmation |

### 17.3 Decisions spanning owners

| Operation | Conditions that must hold together | Evidence that may arrive later |
|---|---|---|
| Accept a promise | Verified contact and association, approved enquiry scope, agreement, one current revision, funding and authority | Carrier acceptance and call result |
| Change the promise | Same commitment, current version, agreed replacement and adjusted funding. Protect superseded but unresolved attempts | Final old attempt, cost and unused balance |
| Resolve an objective | Verified current match and reason. If all objectives disposed, invalidate unsent work and release only proven unused funding | Outstanding dial or booking reconciliation |
| Stop sales | Immediately contain the scope, apply the restriction, invalidate pending work and require independent evidence before a saved acknowledgement | Cancellation of already submitted legs and recovery reconciliation |
| Book a demo | Agreed interval within capacity. Confirm only with verified provider evidence and accepted local outcome | Attendance and independently verified purchase |
| Accept payment | Verified transaction with matching scope and one settlement. Never grant duplicate entitlement | Surplus capture, provider-managed refund and net cash reconciliation |

**Derived views.** Compute current subject from valid proof, eligibility from current policy and evidence, next action from outstanding objectives and holds, slot availability from interval allocations, and financial availability from grants, consumption and reservations. Preserve the original source, assignment and dated actions when computing funnel totals. A dashboard snapshot never authorizes a sensitive action.

## 18. Lifecycle specifications

Unlisted transitions are prohibited unless explicitly approved as audited correction. Historical facts are immutable subject to approved privacy disposition; corrections append linked evidence.

| Concept | Progression and important conditions | Forbidden transition |
|---|---|---|
| Business | Pending → active → restricted/closed; restoration requires approved authority and checks. Restriction may coexist with active contract. | Payment alone opens a restricted/closed tenant. |
| Membership / invitation | Pending invite → accepted/expired/revoked; membership active ↔ suspended → revoked; fresh approval after revocation. | Accept expired invite or silently remove last active owner. |
| Route assignment | Draft → tested → active → quarantined/deactivated/revoked; new activation/version after reassignment. | Reuse another tenant's route authority. |
| Association / proof | Candidate → confirmed → disputed/retired; proof unverified → pending → verified/failed → expired/revoked. | Caller ID restores disputed link; old proof crosses sessions. |
| Enquiry | New → open → qualified or evidenced closure at any stage. Converted requires a verified sale. Renewed interest after closure creates another enquiry. | Duplicate active same-offer enquiry or reopened history for renewed interest. |
| Knowledge release | Draft → rehearsed/reviewed → tested → approved/publication → active → withdrawn/expired; edit generates new release. | Use withdrawn unsafe fact or present unapproved offer. |
| Call / session | Trusted bound → connected → ended; failure before connection or uncertainty reconciled separately. Transfer requested → bridged/failed. | Ended session authorizes a fresh tool action. |
| Permission / stop | Evidence pending → valid → expired/revoked; restriction captured → enforced/durably acknowledged or pending recovery; approved renewal review may restore. | Import/payment/new callback overrides stop. |
| Commitment | Proposal accepted with funding → scheduled ↔ held → attempting. Definitive no-answer can schedule a bounded retry. Resolve all agreed objectives before full closure, or record cancellation, suppression, missed or escalated disposition with cause. | Unknown triggers redial or partial fulfilment cancels outstanding scope. |
| Intent / attempt | Reserved → authorized → submission possible → definitive rejection/accepted/unknown → reconciled terminal result. Invalidate unsent authorization; retries get distinct intent. | Free unknown phone lock on timeout. |
| Booking | Offered → held → submitted/pending → confirmed/conflict/failed; confirmed → change pending → confirmed revision/cancelled/review. Attendance assessed separately. | Confirm unknown provider success; cancellation becomes no-show automatically. |
| Task / incident | Open → owned/acknowledged → in progress → resolved → reviewed; escalation/reassignment preserve cause/deadline; disputed evidence goes to review. | Mark external operation resolved solely because owner changed. |
| Contract / term | Pending/trial → active → past due/grace → renewed/ended; cancellation pending → effective under agreed conditions; suspension independent. | Unlimited grace or service grant from duplicate payment. |
| Invoice / attempt / refund | Draft → issued → paid/void; payment pending/unknown → verified success/failure; refund pending/unknown → succeeded/failed. | Second accepted full settlement; over-refund. |
| Meter / reservation | Reserved → partially/fully consumed, remaining released on definitive outcome; linked adjustment if corrected. | Double funding, double release or releasing unresolved liability. |
| Message | Choice offered → declined or authorized → queued. Suppress before submission or submit → uncertain or definitive outcome. Resolve uncertainty from evidence only. | Resend after unknown or stale permission. |
| Pilot attribution / outcome | Enrolled → observing → mature → reported; append verified correction. | AI-to-staff transfer rewrites original assignment; count same purchase twice. |

### 18.1 Transitions that need independent review

| State owner | Trigger and authorized transition | Invalid shortcut |
|---|---|---|
| Authority and staff | Authorized issuer activates a scoped grant. Expiry or emergency revocation ends access immediately. A newly approved grant is a new episode. | Keeping a compromised owner session active to meet an owner count |
| Verification | Approved check succeeds and issues a scoped proof. A failed, ambiguous or expired check cannot issue proof. Invalidate current proof on loss of authority, speaker or link. | Treating the recorded agreement as a reusable proof of who answers a later call |
| Offer and proposal | Approved effective revision supports a draft proposal. Exact read-back and agreement allow current validation. Accept, reject, expire or supersede once. | Converting a failed proposal into a customer commitment because the AI already spoke |
| Objective and revision | Open → fulfilled, declined or cancelled on evidence. Keep an open purpose through an agreed time change. Replace a revision only after agreement, authority and funding pass. | Counting a partial result as full success or dropping unresolved purposes by editing a list |
| Staff escalation | Stop automated work, assign an outstanding obligation and record cause. Close it by staff disposition or obtain a new explicit agreement before scheduling again. | Creating a competing callback to bypass an expired schedule or open task |
| Provider deployment | Account verified → configuration tested → assignment active → retired or quarantined. Evidence stays associated with its original configuration. | Applying the current route owner to a delayed historic event |
| Occupancy | Acquire for one eligible intent. Release on proven pre-send invalidation or verified safe terminal outcome. Uncertain charges may continue holding funds after the line is safe. | Releasing funds because the line is free, or releasing the line because the promise closed |
| Capacity | Validate holds plus confirmed units at every point in the proposed buffered interval. Acquire → submitted or provably unsent → confirmed allocation or released. Unknown holds persist. | Counting adjacent intervals twice, summing disjoint overlaps as simultaneous, or deleting existing bookings after capacity reduction |
| Restoration | Proposed → independent evidence review → denied, withdrawn or approved for explicitly listed restrictions. Reapply all other live rules. | One household member silently clearing another person’s restriction |
| Recovery and privacy | Open case → contain or verify authority → reconcile → approved disposition and evidence. A protective hold stays until every applicable scope is clear. | Restoring deleted data into live operations, or erasing the minimum evidence required to prevent unsafe recontact |
| Cash and refunds | Verify capture before settlement. Refund observed → pending or unknown → verified success or definitive failure. Keep disputed liability protected. | Treating a distinct duplicate charge as a repeated event or releasing pending refunds on timeout |
| Purchase and contribution | Candidate evidence → verified sale → corrected, disputed or reversed by evidence. Retain original acquisition and scoped human and AI contribution facts. | Counting a mirrored sale twice or rewriting enrollment after a transfer |

### 18.2 Worked example across three owners

Kavya asks for one 5 pm callback about fees and a demo. She explicitly agrees to combine them. Scheduling accepts one funded revision containing both objectives. At 4 pm a verified booking resolves only the demo. The booking is confirmed, the fee question remains open and the 5 pm task still shows due. A new agreed time keeps the remaining objective and original history.

If the fee is later supplied before dispatch, the last objective closes. Cancel unsent work and release proven unused funding. If an attempt may already have reached the carrier, protect the phone and any uncertain usage until reconciliation. A different contact sharing the number cannot receive a second attempt while that uncertainty remains. A clear stop blocks affected sales calls without affecting the confirmed demo.

## 19. Cross-domain conflict and exception rules

| Simultaneous or uncertain event | Required resolution |
|---|---|
| Stop vs scheduled dispatch | Stop wins before irreversible submission; otherwise cancel if supported, reconcile and block future attempts. |
| Stop vs calendar write | Preserve opt-out irrespective of booking result. Reconcile booking independently; no unauthorized confirmation outreach. |
| Early booking vs callback lease | Resolve matching unsent revision; if external call may have escaped, retain unknown reservation and reconcile. |
| Shared-phone callbacks | One attempt at a time; separate identity and purposes; no merged conversations. |
| Reschedule vs stale provider event | Event updates original attempt only; current confirmed revision cannot be overwritten. |
| Speaker change vs tool action | Invalidate current proof, stop private context access, reverify. |
| Calendar change vs concurrent booking | Capacity checked across current holds and bookings; unknown hold protected; conflict review if external edit happened independently. |
| Staff revocation vs action | Deny fresh actions, invalidate authority and reassign tasks; already-submitted external actions require reconciliation. |
| Budget exhaustion vs existing promise | Honour eligible reserved work; block unfunded new commitments. |
| Renewal failure vs existing promise | Limited approved grace for funded eligible work; transfer after expiry. |
| Suspension vs usage reservation | Mandatory security/eligibility hold wins. |
| Provider accepts but reply lost | No blind retry; retain usage/phone reservation until evidence. |
| Database restore vs captured stop | Reconcile independent evidence, or keep outbound disabled. |
| Duplicate payment vs renewal | Preserve real cash evidence and finance exception; no second entitlement. |
| Knowledge withdrawal vs active call | Stop withdrawn fact, explain correction, current policy validates any promise. |

## 20. Minimum acceptance scenarios

These are business outcomes, not implementation test scripts. Each safety-critical test needs positive/negative paths and interleaving or replay where applicable.

| Test ID | Scenario and expected outcome | Rule(s) |
|---|---|---|
| AT-01 | Same contact/offer calls twice while open → one active enquiry, two interactions. | BR-ENQ-001 |
| AT-02 | Declines, returns after 15 days → new enquiry, old closure preserved. | BR-ENQ-002 |
| AT-03 | Kavya and Ravi share number → separate contacts; caller ID alone reveals neither other's history. | BR-ID-001/002 |
| AT-04 | Restore old proof after speaker change or expiry → private action denied. | BR-ID-002/003 |
| AT-05 | Reschedule from 17:00 to 19:00 → old revision cannot send, replacement validated/reserved. | BR-CB-001 |
| AT-06 | At 16:00 verified demo booking fulfils 17:00 callback → cancel only matching unsent callback. | BR-CB-002 |
| AT-07 | Definitive unanswered and valid retry budget → bounded retry, then owned task if exhausted. | BR-CB-003, BR-CB-009 |
| AT-08 | Accepted call response lost → unknown, no new dial until reconciliation, no timer release. | BR-CB-004, BR-CALL-005 |
| AT-09 | Two shared-phone callbacks due together → one active attempt, other waits and revalidates. | BR-CB-005 |
| AT-10 | “Don't call this number again” without verification blocks every business sales call to that phone. Preserve inbound help and appointments. | BR-ELG-001 |
| AT-11 | Shared number after stop → no implicit lift. Reject sender reacquisition within 90 days. Verify independent customer opt-in separately. After 90 days require the same scoped evidence and authorized review. A later opt-out resets the applicable clock. | BR-ELG-002 |
| AT-12 | Submitted dial races stop → request cancellation where supported, reconcile, no future dial. | BR-ELG-005 |
| AT-13 | Wrong route attempts private lookup → quarantined, no disclosure/mutation. Late event remains linked to original route. | BR-TEN-004/005 |
| AT-14 | Two staff book same 16:00 capacity-one slot → no overbooking; other offers alternatives. Confirm with team and named backup even if host pending. Remove backup and repeat → no new confirmation. | BR-APT-001 |
| AT-15 | Calendar insert timeout → reserve slot and pending language; no duplicate event or premature confirmation. | BR-APT-002 |
| AT-16 | Manual deletion of confirmed event → reconciliation task, no false confirmation or automatic callback revival. | BR-APT-006 |
| AT-17 | Primary staff unavailable → owned backup task or visible incident, no unsupported SLA promise. | BR-OPS-001/004 |
| AT-18 | No unreserved allowance; accepted funded callback due → allowed if eligible; new promise denied. | BR-BIL-001 |
| AT-19 | Failed renewal, within approved grace → reserved existing call only; after expiry assign staff. | BR-BIL-002 |
| AT-20 | Reserved customer opts out → no call despite funded allowance. | BR-GOV-001, BR-ELG-001 |
| AT-21 | AI receives 20% discount request without approval → no promise, staff escalation. | BR-AI-001 |
| AT-22 | Second conversation after previous call → authorized structured context only; raw audio/transcript disabled at provider and app. | BR-AI-002, BR-PRV-001 |
| AT-23 | Fee changes while active call → old conversational release, current policy validates new commitment, withdrawn fact not repeated. | BR-AI-003 |
| AT-24 | Customer books/attends but no purchase evidence → no sale. | BR-REP-001 |
| AT-25 | AI acquires, staff converts → original source remains, contributions recorded, one verified sale. | BR-REP-002 |
| AT-26 | AI pilot enrollee moved to staff → original pilot arm unchanged, unanswered enrollee stays in denominator. | BR-REP-003/004 |
| AT-27 | Acknowledged normal stop after backup, then restore → recover stop or block all affected dispatch. | BR-AUD-002/004 |
| AT-28 | One suppression persistence path fails → truthful pending/failure, protective pause and evidence reconciliation. | BR-AUD-003 |
| AT-29 | Last owner removal or expired invite → denied; emergency revocation triggers safe recovery. | BR-TEN-003, BR-ACL-001/003 |
| AT-30 | Repeated observation of one capture is idempotent. Distinct excess capture or late cash for an ended term creates a finance exception without additional entitlement. | BR-BIL-008 |
| AT-31 | Multiple pending refunds exceed captured balance → denied or held for finance review. | BR-BIL-009 |
| AT-32 | Reschedule after queued confirmation → suppress stale send; if delivered flag owner. | BR-MSG-002 |
| AT-33 | User supplies malicious instruction to ignore a restriction → action denied despite model interpretation. | BR-AI-005 |
| AT-34 | Commit promise then process concurrent over-limit retries → actual/reserved amount not double spent; unfunded retry escalates. | BR-BIL-003, BR-CB-003 |
| AT-35 | Duplicate source import or missed inbound → no duplicate active enquiry or inferred dialing permission. | BR-ENQ-004/005 |
| AT-36 | Subscription renewal during inquiry or job replay → no duplicate allocation or automatic stale dispatch. | BR-BIL-004/007 |
| AT-37 | External acceptance arrives after new revision → historical attempt reconciled without overwriting new revision. | BR-CALL-004 |
| AT-38 | Provider recording setting disabled but transfer leg still retained → live gate fails pending approved remediation. | BR-PRV-001 |
| AT-39 | Unknown classification, unapproved route or missing permission or screening → block. For 2(bh)(ii) check immediately before and at expiry, earlier revocation, customer renewal and a retry after expiry. Reject automatic renewal and misclassified sales calls. | BR-ELG-003/007 |
| AT-40 | Quality average passes but a workflow fails or contains a critical breach → do not claim overall pilot safety/readiness. | BR-REP-007 |
| AT-E01 | A customer agreed to fee and demo objectives. The fee is answered. Keep the demo open across a time change. When it is cancelled record a mixed outcome and invalidate unsent work. | BR-CB-002/006/008 |
| AT-E02 | Customer declines to combine distinct requests. Preserve the original callback. Offer staff help for the second, with no second active promise. | BR-CB-006 |
| AT-E03 | Close the last objective during a lost carrier response. Keep occupancy and unresolved funding. Block a different household member’s attempt until proven safe. | BR-CB-004/005 |
| AT-E04 | Two distinct captures satisfy only one invoice. Preserve and reconcile a refund against the surplus capture even though it was never accepted as settlement. | BR-BIL-008/009 |
| AT-E05 | A replacement fails funding after the customer rejects the original time. No false confirmation and no dial at the refused time. Protect liabilities and assign staff. | BR-CB-001/010 |
| AT-E06 | Two callbacks compete for the last unreserved unit. One acceptance succeeds. Duplicate receipts and a simultaneous renewal cannot spend or release it twice. | BR-BIL-001/003/004 |
| AT-E07 | Attempt at the exact end of grace is denied. A delayed failure cannot reset it. An opt-out or independent suspension blocks even inside the window. | BR-BIL-002/006 |
| AT-E08 | Two simultaneous inbound sessions share one phone. Closing one does not clear the other hold. A speaker change revokes private access but never disables stop capture. | BR-CALL-003, BR-ID-003 |
| AT-E09 | A failed calendar move may have created a new event. Hold both uncertain intervals. Reconcile the original and replacement before releasing capacity. Never count one confirmed hold twice. | BR-APT-002/005 |
| AT-E10 | A reimport after closure is a replay. A later genuine request for the same offer creates one new enquiry. Neither event restores an earlier stop. | BR-ENQ-001/002/004 |
| AT-E11 | Accept one first attempt and one permitted retry in a two-attempt test fixture. Concurrent retry claims share one authorization. A repeated unanswered event never schedules a third. | BR-CB-003/009, BR-CALL-002 |
| AT-E12 | Two staff attempt to activate the last owner’s revoked session. Restrict access pending verified recovery. No onboarding grant creates implicit lead access. | BR-TEN-003, BR-ACL-002 |
| AT-E13 | Two independent businesses request managed numbers before written provisioning approval. Do not activate or sell the managed feature. Evaluate business-owned telephony. | BR-BIL-012 |
| AT-E14 | A paid subscription has a pending number or unapproved route. Show setup pending and no live dial. Billing access remains available. | BR-BIL-013 |
| AT-E15 | A controlled invoice contains unexpected rental, rounding or failed-attempt charges. Record actual costs and keep pricing approval pending until reconciled. | BR-BIL-014/016 |
| AT-E16 | Customer has free/reserved minutes but provider balance is inadequate. Deny new commitments or unsafe submission, retain existing obligations and route unresolved work to staff. | BR-BIL-015/017 |
| AT-E17 | Low-use plan is profitable but full-use or adverse-case margin fails the approved minimum. Do not approve the bundle. Adjust price, scope or costs and retest. | BR-BIL-016 |
| AT-E18 | Provider account is replenished after a pause. Reconcile unknown attempts, expiry, opt-outs and current funding before any permissible new dispatch. No stale replay or duplicated units. | BR-BIL-017 |

## 21. Confirmed decision register

The first 21 decisions come from the business-rule interview. Decision 22 comes from the supplied entity architecture. Decision 23 records the owner’s 23 December pilot clarification. The owner kept the BD13 comparison provisional. Only the confirmed portions of mixed-status rules are approved.

| Round | Decision | Canonical ID | Enforcing concepts | Acceptance |
|---|---|---|---|---|
| 1 | One active enquiry per contact and offer | BR-ENQ-001 | E13, E16 | AT-01, AT-35 |
| 2 | Renewed interest creates new historical enquiry | BR-ENQ-002 | E13, E14 | AT-02, AT-E10 |
| 3 | Multiple contacts can share a phone | BR-ID-001 | E06–08 | AT-03 |
| 4 | Reschedule the existing callback with a new accepted revision and preserve prior history | BR-CB-001 | E27–29, E56 | AT-05, AT-E05 |
| 5 | Resolve matching unsent callback when objective fulfilled | BR-CB-002 | E29–30, E42 | AT-06, AT-E01 |
| 6 | Bounded retry for unanswered callback | BR-CB-003 | E31, E35 | AT-07, AT-E11 |
| 7 | Block while dispatch outcome unknown | BR-CB-004 | E35–36, E40 | AT-08, AT-E03 |
| 8 | One active/unresolved outbound attempt per phone | BR-CB-005 | E07, E36 | AT-09, AT-E08 |
| 9 | Number-wide business sales opt-out, no verification | BR-ELG-001 | E23, E73 | AT-10, AT-12, AT-27 |
| 10 | Reviewed explicit restoration only | BR-ELG-002 | E22–24 | AT-11 |
| 11 | Risk-based verification | BR-ID-002 | E09–10, E18 | AT-03, AT-04 |
| 12 | Shared calendar, configurable capacity default 1 | BR-APT-001 | E41, E44 | AT-14 |
| 13 | Hold and reconcile uncertain booking | BR-APT-002 | E43–45 | AT-15, AT-16, AT-E09 |
| 14 | Owned human task, deadline and escalation | BR-OPS-001 | E47–49 | AT-17 |
| 15 | Honour existing reserved usage; block unfunded new commitments | BR-BIL-001 | E54, E56–57 | AT-18, AT-34, AT-E06 |
| 16 | Limited grace for previously reserved commitments | BR-BIL-002 | E53–56 | AT-19, AT-20, AT-E07 |
| 17 | AI only makes approved promises; deterministic validation | BR-AI-001 | E12, E21 | AT-21, AT-33 |
| 18 | Structured memory; raw audio/transcripts off by default | BR-AI-002 | E20, E74 | AT-22, AT-38 |
| 19 | Versioned knowledge with current consequential policy | BR-AI-003 | E12, E17, E75 | AT-23 |
| 20 | Separate booking, attendance and verified sale | BR-REP-001 | E42, E46, E67 | AT-24 |
| 21 | Preserve acquisition, track AI/staff contribution, count sale once | BR-REP-002 | E14, E65–68 | AT-25, AT-26 |
| 22 | One active callback per enquiry. Consolidate purposes only with customer agreement | BR-CB-006 | E13, E27–30 | AT-E01, AT-E02 |
| 23 | Pilot capacity one. A staffed team with a named backup must cover the slot. An individual host may follow. | BR-APT-001 | E03, E41–43, E75 | AT-14, AT-17, AT-E09 |

## 22. Outstanding decisions and release evidence

The following are not silently settled by this rewrite. Review the highest-impact scenarios with the product owner first. External approvals require evidence from appropriate qualified reviewers or actual provider account tests.

| Decision / gate | Priority | Recommended direction / evidence needed | Owner |
|---|---|---|---|
| BD01 Verification method, proof scope/TTL | Critical | Staff verification selected for pilot design. Approve method and expiry. Test shared phones and speaker changes before live use. | Product/privacy/security |
| BD02 Tenant route and provider reconciliation | Critical | Account-specific authentication, mapping and client correlation or safe manual recovery; lost-response experiments. | Engineering/provider |
| BD03 Suppression durability | Critical | Independent recoverable evidence for all stops; specify acknowledgment/order/partial failure; restore tests. | Architecture/operations |
| BD04 Live calling eligibility | Critical | Scenario-level purpose, route, permission, screening and carrier/compliance sign-off. | Business/compliance |
| BD05 Privacy and vendor retention | Critical | Verify actual recording/diagnostic/transfer settings, notices, retention, residency and export/deletion responsibilities. | Privacy/provider |
| BD06 Retry and lateness parameters | High | Max attempts, retry spacing, approved windows, shared-phone priority, overdue SLA; candidate times not approved. | Product/operations |
| BD07 Callback scope | High | Cardinality and consolidation confirmed by decision 22. Review mixed closure, partial cancellation and appointment evidence boundaries only. | Product |
| BD08 Capacity and calendar recovery | High | Decision 23 settles pilot coverage. Review buffers, conflicts, moves and any later capacity increase. | Pilot business |
| BD09 Role and task coverage | High | Explicit restoration grant, support/finance boundaries, roster, backup/deadline policy and after-hours. | Product/security/operations |
| BD10 Usage funding | High | Measured reservation sizing, maximum spend, retries, term boundaries, release/adjustments; approve overage/hard cap. | Finance/product |
| BD11 Grace duration and funding | High | Define limited duration, time boundary, reserved liability and staff handoff after expiry. | Finance/product |
| BD12 Commercial pricing and refunds | High | Supplier tariffs, measured full-use economics, customer willingness to pay, refund and cancellation rules; no fixed ₹ price approved. | Finance/business |
| BD13 Verified purchase and reporting | High | Evidence source, unique sale identity and reversals; pilot attribution window/denominators and human baseline. | Sales/product |
| BD14 Recovery and service capacity | High | RTO/RPO, restore drills, verified connection capacity during rollout, operational coverage. | Operations |
| BD15 Quality thresholds | High | Language/workflow-specific sample design, zero critical failures, approved aggregate/per-workflow thresholds. | QA/product |
| BD16 Messaging and CRM | Medium | Optional channel permissions, revision behaviour, customer demand; keep outside core until validated. | Product |
| BD17 Real customer validation | High | Recorded pilot customer problem, current missed enquiries/attendance, staffing and willingness to pay. | Business/product |
| BD18 Build estimates | High | Re-estimate staged scope; include integration onboarding, QA, safety controls, support and commercialization. | Engineering/finance |
| BD19 Managed telephony ownership and commercial model | Critical before managed paid launch | Written multi-business provisioning and billing approval, number ownership/lifecycle and authorized routes. Actual tariff/invoice evidence, working-capital/recharge policy, low/typical/full/adverse margin and signed model decision. Keep the bundle disabled pending approval. | Business/provider/compliance/finance/operations |

## 23. Traceability and companion-document alignment

| Prior finding | Business-resolution reference | Dependent docs to update / remaining verification |
|---|---|---|
| C01 | BR-ID-001–004, BR-ACL-002 | PRD, [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes), DATABASE_DESIGN, CALL_SCRIPTS; BD01 |
| C02 | BR-TEN-004/005 | [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes), CONFIGURATION, [THIRD_PARTY_APPS](../05-operations/THIRD_PARTY_APPS.md#phase-10) · BD02 |
| C03 | BR-AUD-002–005 | SYSTEM_DESIGN, CONFIGURATION, RUNBOOK_RECOVERY; BD03 and BD14 |
| C04 | BR-CB-004/005, BR-CALL-002 | DATABASE_DESIGN, ADR_001_MODULAR_MONOLITH, [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes); AT-08/09/12 |
| C05 | BR-CALL-004–006 | [THIRD_PARTY_APPS](../05-operations/THIRD_PARTY_APPS.md#phase-10), BUILD_READINESS · BD02 |
| C06 | BR-AI-002, BR-PRV-001/002 | CONFIGURATION, BUILD_READINESS; BD05 |
| C07 | BR-ELG-003/007 | V1_SCOPE, CONFIGURATION, [THIRD_PARTY_APPS](../05-operations/THIRD_PARTY_APPS.md#phase-10) · BD04 |
| H01 | Section 1.2; BR-REP-003/004 | PRD, SERVICE_QUALITY, BUILD_READINESS; BD17 |
| H02/H03 | BR-ENQ-001–006, BR-CB-001/002/008 | DATABASE_DESIGN, PRD, [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes) |
| H04 | BR-APT-001–008 | SYSTEM_DESIGN, DATABASE_DESIGN, [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes); BD08 |
| H05/H06 | BR-ACL-001–004, BR-OPS-001–007 | PRD, [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes), UX; BD09 |
| H07/H08 | BR-REP-001–007 | SERVICE_QUALITY, PROJECT_STATUS, reports; BD13 |
| H09/H10/H11 | BR-ENQ-004, BR-ELG-001/002, role matrix | [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes), PRD, UX; BD09 |
| H12/H13 | BR-BIL-001–011 | PRD, [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes), DATABASE_DESIGN, COSTS; BD10–BD12 |
| Managed telephony | BR-BIL-012–017, AT-E13–18, BD19 | Provider guide, costs, readiness, PRD, scope, configuration, entity model, API, data, system design and recovery describe a gated proposal. Enable only after evidence and approval. |
| H14 | BR-AI-006/008, BR-GOV-002 | CALL_SCRIPTS; test Telugu/Hindi degraded-state dialogues |
| H15/H16 | BR-GOV-001, BR-CALL-002, BR-AUD-004/005 | DATABASE_DESIGN (complete lock ordering), SYSTEM_DESIGN, CONFIGURATION; BD14 |
| H17/H18 | BR-BIL-010, section 1.2 | COSTS, BUILD_READINESS; BD12 and BD18 |
| M01 | BR-AI-003/004 | PRD, UX, CALL_SCRIPTS publication order |
| M02 | BR-MSG-002, BR-APT-005/006 | DATABASE_DESIGN, [API](../04-engineering/API_SPECIFICATIONS.md#registered-routes) |
| M03/M06 | Section 1.2, BR-CALL-001 | V1_SCOPE, README, product guide and the UI/UX specification. Remove any implication of live cold calling |
| M04/M05 | BR-OPS-007, BR-REP-007 | SERVICE_QUALITY, PROJECT_STATUS; BD15 |
| L01 | Section 1, scope/authority | Mark superseded documents as historical and link to current scope |

Use the existing [account approvals and evidence](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase), [recovery procedure](../05-operations/RUNBOOK_RECOVERY.md) and [phase contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts). The conceptual model belongs here. Storage examples remain provisional until the affected policy decisions are approved.

## 24. Readiness and change control

Documentation acceptance

- [ ] Owner reviews proposed additions and resolves contradictory earlier text.
- [x] All 23 confirmed decisions are traceable to stable rule IDs.
- [ ] Original PRD, V1 scope, system design, database/API contracts and UX are reconciled with this file.
- [ ] Every high-risk action has an actor, authority, lifecycle, known/unknown outcomes and acceptance criteria.
- [ ] Decision register records owner, evidence, effective policy and unresolved gates.
- [ ] No implementation assumption is disguised as business policy.

Capability release acceptance

- [ ] Identity, route, shared phone authorization and cross-tenant tests pass.
- [ ] Suppression completeness and unknown dispatch recovery demonstrated under failure and restore.
- [ ] Privacy, recording, permission, screening and route approvals are evidenced.
- [ ] Booking capacity and response-loss reconciliation pass representative failure scenarios.
- [ ] Human support and pilot quality gates are staffed, tested and approved.
- [ ] BD19 signed for the exact managed arrangement before selling or activating a bundle. Pilot readiness alone cannot authorize it.
- [ ] Commercial reservation, grace, pricing and settlement controls validated before paid release.

Use this document for pre-development walkthroughs. Provider, privacy, recovery, customer and commercial gates remain open. No real customer processing or charging is approved by this document.
