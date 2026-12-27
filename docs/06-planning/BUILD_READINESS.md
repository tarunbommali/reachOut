# Build readiness · Decisions, setup and release checks

Before implementing a route, match the [phase and feature ID](../04-engineering/API_SPECIFICATIONS.md#package-contracts) to the [owning use case](../04-engineering/REACHOUT_LLD.md#backend-delivery-sequence). Confirm the authorization policy, contract, repository, failure path and acceptance case.

**Release checklist.** [Feature list](../../FEATURE_LIST.md) owns implementation status. Record evidence under the current ID and check its linked [feature requirements](../../FEATURE_LIST.md). Treat approvals for managed phone service, messaging and paid service independently. The [review log](TEAM_ASSIGNMENTS.md#review-record) records local evidence. Production capacity, recovery and provider behavior need separate proof.

The [historical design checklist](#6-pre-development-enhancement-roadmap) preserves the 23 December 2026 review. The [current roadmap](../../PROGRESS.md#work-packages-in-build-order) replaces the old delivery sequence. Review [business rules](../02-domain/BUSINESS_RULES.md), [provider evidence](../05-operations/THIRD_PARTY_APPS.md) and [recovery](../05-operations/RUNBOOK_RECOVERY.md) before any pilot.

**Start here.** [V1 scope](../01-product/V1_SCOPE.md) controls release boundaries. [Service quality](../05-operations/SERVICE_QUALITY.md) defines how to evaluate the service. [Integrations](../04-engineering/INTEGRATIONS.md) defines what must remain replaceable. [Project status](PROJECT_STATUS.md) holds the release tests. Where the original implementation or cost plan assumes a wider rollout, use the current V1 scope.

**Current readiness.** [Phase 1](../../PROGRESS.md#phase-1) requires independent review of signed-in callback privacy on the [current schema](../../packages/db/schema.sql). [WP02 verification](PROJECT_STATUS.md#wp02-verification) passed 122 Vitest and 66 Chrome tests using disposable PostgreSQL. Independent QA, technical review and [manual approval](MANUAL_TESTING.md#callback-privacy-review) remain pending. Keep WP07 on hold. Test local password login separately from production readiness. [Phase 2](../../PROGRESS.md#phase-2) passed the [PostgreSQL 17.12 setup and restart checks](PROJECT_STATUS.md#employee-build-evidence). Deployment and recovery remain unverified. No provider or paid phase has passed through these checks. Use [one text workflow](../../PROGRESS.md#phase-3) through Phase 8 before browser speech. Verify the Phase 6 connector owner, granted fields and revocation first. Complete the [manual employee walkthrough](MANUAL_TESTING.md#standalone-employee-persistence) before sign-off.

**Platform review.** Follow [the platform checks](MANUAL_TESTING.md#platform-console-checks). Verify the first owner, grant separation, audit history and continued stop capture under suspension before enabling service controls. Repeat health and incident recovery with real routes in Phase 10.

**First chat demonstration.** Follow the [chat tasks](../../FEATURE_LIST.md#chat-ready-employee) after the relevant access checks. Use one model and calendar, approved course facts and an isolated lead. Require a verified event and matching lead outcome. The [text decision](MANUAL_TESTING.md#chat-acceptance) allows browser speech testing only.

**F07.2 prerequisites.** Prepare fictional documents with known answers, a permitted test site, an isolated private store and two employees with separate grants. Confirm the worker can retry and the tester can inspect citations. Run the [17 checks](MANUAL_TESTING.md#phase-4-knowledge-checks) in [stage order](../../FEATURE_LIST.md#72-business-knowledge). Establish the Stage 3 full-text result before comparing vectors or hybrid search. Start recording expected answers and costs in Stage 1.

## 1. Decision register

“Proposed” means the team can use the documented default with test data. “Open” needs a named owner and evidence by the indicated stage. Record actual decisions in the project log with date, owner, evidence reference and next review. Keep credentials and personal data out of this document.

| Decision | Working position | Owner and decision point |
|---|---|---|
| D01 · First customer | Proposed · One training centre, Weekend Excel, Telugu and Hindi. One offer, queue, calendar and primary owner per business. | Product lead · validate using an actual business brief before publishing. |
| D02 · Customer promise | Proposed · Inbound first, requested callbacks next. A verified booking closes only the demo objective. Cancel the unsent callback if no other agreed purpose remains. No cold outreach in V1. | Sales lead · approve the example journey and caller language before staff tests. |
| D03 · Architecture | Adopted for V1 · [Modular monolith and separate worker](../04-engineering/ADR_001_MODULAR_MONOLITH.md), React/TypeScript console, Node/Fastify API, one PostgreSQL primary and transactional outbox. | Engineering lead · enforce module ownership and test shared transactions at kickoff. |
| D04 · Voice and carrier | Open · Evaluate Sarvam first and compare Bolna using identical staff checks. Evaluate Plivo India separately and keep Exotel as an alternative. | Voice lead · record tested plan, actual route, support terms and itemized tariff before selection. |
| D05 · Identity and data | Pilot design · Staff proof for sensitive actions under [R2](../02-domain/BUSINESS_RULES.md). Open · method, expiry, notices, region, retention, deletion and access review. | Privacy owner and engineering · approve before using real records. |
| D06 · Commercial model | Design · [Growth and Flex](COSTS.md#flex-and-growth), one effective model per business. Keep Growth v2 as the single sandbox plan and evaluate Razorpay first. Compare [matched usage](OUTPERO_COMPARISON.md#pay-as-you-go-and-subscriptions), idle risk, route costs and actual margins at 10 and 25 businesses. Live terms open. | Finance and Legal · verify prices, metering, taxes, prepaid-credit treatment, permitted use, minimums, unused balances, validity, cancellation, refunds, chargebacks and reconciliation before collection. |
| D07 · Optional confirmation | Open and off · Evaluate Meta Cloud API for one approved WhatsApp summary per verified booking and separate permission. | Product and operations · approve provider, translated templates, suppression and delivery evidence before enabling. |
| D08 · Existing CRM | Open · CSV first. Identify the pilot’s actual CRM, source identifiers and most expensive manual step. | Business owner · confirm a sample mapping before a connector pilot. This does not block the phone service. |
| D09 · Support and recovery | Open · Named primary and backup operators, staffed hours, escalation channel, incident contacts, recovery time and acceptable data loss. | Operations · approve a coverage plan and demonstrate recovery before live traffic. |

## 2. Setup checklist by milestone

### A. Controlled validation

The checkboxes below record release prerequisites. Check [the earlier evidence](PROJECT_STATUS.md) before repeating a drill. Use [the feature register](../../FEATURE_LIST.md) for feature status.

- [ ] Validate configuration and CI from a clean checkout. Check the API process, storage readiness and worker heartbeat independently. Run [all applicable checks](../../README.md#checks--useful-commands) and retain results.
- [ ] ARC07 · Put the [ordered lock plan](../04-engineering/DATABASE_DESIGN.md) in packages/db. Test shared phones, callback changes and concurrent stop versus dispatch.
- [ ] ARC08 · Expose [narrow Kysely transaction views](../04-engineering/ADR_001_MODULAR_MONOLITH.md). Require type fixtures, dependency-cruiser and ESLint checks in CI.
- [ ] ARC09 · Configure [per-process pool caps](../05-operations/CONFIGURATION.md). Verify normal and rollout peak budgets, acquisition deadlines and emergency capacity.
- [ ] ARC10 · Start workers with [dispatch closed](../04-engineering/SYSTEM_DESIGN.md#45-dispatch-recovery-gate). Provision an isolated recovery queue, dead-letter queue, shared gate storage and independent outbound stop. Run failure and stale-generation drills. Use fixtures locally.

- [ ] Verify [F18.19 and F18.20](MANUAL_TESTING.md#f1819--provider-settings) first with staff email, then with each [service by phase](../../FEATURE_LIST.md#providers-by-phase). Check the [account prerequisites](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase). Record masked account, scope, approval expiry, verified rates, peak limits, test evidence and rollback result. Compare [same-workload costs](COSTS.md#monthly-comparison) only after service checks pass. Keep unverified options disabled.
- [ ] Assign product, engineering, voice, sales, privacy, finance, support and native-language reviewers. One person may cover multiple project duties. Verify the [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) independently. Keep required independent approvals separate and record who may enable or stop a workflow.
- [ ] Establish source control, local/staging/production separation, dependency lockfile, code review, CI, schema checks and rollback ownership. Use the proposed layout in [System design](../04-engineering/SYSTEM_DESIGN.md).
- [ ] Baseline the [phase contract](../04-engineering/API_SPECIFICATIONS.md#package-contracts) against the [registered operations](../04-engineering/API_SPECIFICATIONS.md#registered-routes) and [entity model](../04-engineering/DATABASE_DESIGN.md). Agree on IDs, IST display and UTC storage, paise, enums, masked fields, version conflicts, request keys, event revisions and error behavior. Define one source of truth per field.
- [ ] Define public module interfaces, table ownership, a shared transaction context and safe schema upgrades. Start the API and worker independently in staging. Prove duplicate claim, opt-out and recovery behavior using real PostgreSQL and verified receipts from approved provider test accounts.
- [ ] Verify [local access](MANUAL_TESTING.md#local-access-checks) with Owner, Manager and Staff in isolated businesses. Check a configured Platform Admin separately. Repeat with persisted memberships after restart.
- [ ] Before customer access, retire public signup, test invitation acceptance and verify email OTP, privileged MFA, recovery, business switching and access loss. Keep F13.4 pending until independent and manual reviews pass.
- [ ] Prepare two fictional tenants. Include an owner, manager, representative, reviewer and platform-only account. Include a shared phone, previous stop, conflicting source, already-booked caller, stale owner and a cross-tenant access attempt.
- [ ] Turn off live calls, real billing, recordings and messaging locally. Keep test doubles inside isolated automated tests. Never ship an account picker, demo dashboard or simulated success path. Do not copy live credentials or customer exports into development.
- [ ] Turn D01–D06 into the first acceptance walkthrough. Confirm E02 uncertain booking, E03 blocked number and E04 failed transfer alongside the happy path. Use the same business clock in all fixtures.

### B. Provider and sandbox proof

| Dependency | Prepare | Evidence required before depending on it |
|---|---|---|
| Staff identity and email | Approved Resend sender, controlled inboxes, signed events, authenticator app, protected secrets and independent recovery reviewer | Verify OTP expiry, single use, replacement, rate limits, app pairing and recovery. Test every [role](../../FEATURE_LIST.md#sign-in-by-role), first-owner and staff invitations, delivery failure, revocation and cross-business denial. |
| Voice and carrier | Isolated accounts, staff-only destination list, inbound test line, alternate staff number and fallback message | Real tests per proposed language, mixed speech, interruption, keypad, bridge, timeout, tool access, call IDs and charges |
| Screening | Provider-approved purpose, callback source, supported schedule and dated evidence | Allow, deny, stale and unavailable checks. No attempt on uncertainty. |
| Calendar | Dedicated test calendar, assigned staff, working hours, holidays, slot length, time zone and approved access | Conflict, edited event, lost write response, duplicate event and revoked access produce no false confirmation |
| Payments | Hosted checkout sandbox, verified event destination, account/environment mapping and test invoices | Success, pending, failure, replay, renewal, cancellation, access restoration and read-only refund reconciliation |
| Messaging if enabled | Dedicated test provider, template IDs per language, verified recipient and permission record | No send when off or denied. One confirmed booking plus duplicate input results in one submission. |
| Hosting and support | Separate deployment accounts, DNS and TLS plan, health checks, redacted alerts, backup owner and rollback procedure | Staging restore and simulated outage with fallback, suppression replay and safe resumption |

Store only references to secrets. Document who can rotate each credential, what stops if it expires and how the owner reauthorizes. Never assume a published vendor capability is enabled on the selected account.

### C. First live pilot

- [ ] Confirm actual business name, benefit, valid offer, tax treatment, hours, supported region, allowed facts, pronunciation, transfer queue, escalation owner and promise windows. Have native speakers review both versions.
- [ ] Record provider and business approval for each enabled workflow. Verify the identity method on shared numbers and the process for complaints, data requests, retention and deletion.
- [ ] Complete T01–T12 and the phone evaluation per language. Record [ARC01–ARC10](PROJECT_STATUS.md), including the staging recovery drill and real pool/voice measurements. Perform fallback, timeout, replay, secret rotation, data restore and stop-request recovery drills. Verify that disabling an integration cannot disable customer protections.
- [ ] Establish volume, concurrency, reserve capacity for inbound, call duration limit, spend caps, alert recipients, staffing and the human baseline. Record measured costs for unanswered attempts and transfers.
- [ ] Enable one inbound number with fallback first. Review 20 live calls per language, then evaluate one requested-callback source separately. Verify Instant and Bulk independently in V1 Phase 10, including duplicate requests and shared capacity. Keep cold outreach outside V1. The optional message, a paid subscription and external CRM sync each have their own checks.
- [ ] Before charging, complete BIL01–BIL08, reconcile the first test invoice and document billing support. Do not charge for rehearsal or classify a customer’s course purchase as platform revenue.

## 3. Implementation order

Read [Roadmap and progress](../../PROGRESS.md#work-packages-in-build-order) for order and status. Every feature includes its user journey, API, models, database, validation, permissions, monitoring and recovery. Follow the [completion checklist](../../PROGRESS.md#manual-test-results) on one build.

Apply the [review process](../04-engineering/REVIEWER.md) at each feature boundary. A missing provider, staffing or permission check leaves the feature open.

## 4. First CRM discovery worksheet

Ask for a fictional or redacted sample. Record the system and edition, region, organization ID, module, record ID field, unique external field, owner mapping, source and consent evidence, downstream automations, daily volume, update direction, expected delay, deletion process, sandbox owner and monthly cost ceiling. Identify who will resolve conflicts. Decide whether a weekly CSV, read-only connection or limited write-back actually solves the problem.

**Example success test.** Link one pilot record, import a corrected language, review a conflicting owner, export one confirmed demo and replay the operation. Check the CRM history, customer contact history and provider logs. The record appears once and no CRM workflow sends an unexpected communication.

## 5. Evidence log

Use one row per decision or test. Attach redacted evidence in the team’s approved storage and record its identifier here. Do not mark a check complete from a mockup or a sales page.

| Date | Decision or test | Business / environment | Owner | Evidence reference | Outcome | Follow-up |
|---|---|---|---|---|---|---|
| 23 Dec 2026 | Planning baseline | Fictional pilot | Product role | V1 scope, service quality and integration guides | Proposed | Assign owners and confirm the first pilot inputs |
| 23 Dec 2026 | D05, D11, D06 design direction | Fictional pilot | Product design | User delegated lower-risk verification, simple calendar and pricing comparison | Staff proof for sensitive actions, one shared slot at a time, compare metered vs fixed | Verify procedure, hours, fees and customer willingness. No live approval |
| 23 Dec 2026 | Phase 1, L01 | Local documentation | Documentation review | [Status §12](PROJECT_STATUS.md#12-evidence-gates-and-challenge-review) | Inventory and register inspected | UI execution and external evidence pending |
| 23 Dec 2026 | BD08 · decision 23 | Pilot policy | Product owner | Owner reply during V2/V3 reconciliation | Staffed team and named backup required, host may follow | Prove coverage, competing slots and moves. No live approval |
| 23 Dec 2026 | BD13 · pilot reporting | Proposed | Product owner | Owner deferred measure to pilot review | Window, denominator and repeat exclusion remain provisional | Sales and pilot owner review before enrolment |

## 6. Pre-development enhancement roadmap

Historical design checklist only. The ten sections below are earlier review topics. No implementation, migration, live provider change or release follows from this review. [Review register](PROJECT_STATUS.md#11-independent-review-register) tracks 33 findings. The original 5.5/10 was a mixed planning assessment. A target of 9+ is aspirational.

### Phase 1 inventory and authority

Baseline reviewed on 23 December 2026, 23 local files plus the independent review and enhancement brief. Scope wins over examples, approved decisions over drafts, business rules over storage sketches and verified provider evidence over research. Escalate conflicting approved rules to the owner before dependent work. Recheck each affected contract and test when a decision changes.

| Baseline documents | Authority and disposition |
|---|---|
| [V1 scope](../01-product/V1_SCOPE.md), [PRD](../01-product/PRD.md) | Pilot and paid boundaries, customer outcomes, actors, T01–T12. Keep unsolicited first contact outside the product. |
| [README](../README.md), [Product guide](../01-product/reachOut%20%E2%80%94%20Product%20Guide.md) | Onboarding and example journey. Identify fictional data and distinguish enquiry from acquisition by unsolicited calls. |
| [ADR 001](../04-engineering/ADR_001_MODULAR_MONOLITH.md), [System](../04-engineering/SYSTEM_DESIGN.md), [Configuration](../05-operations/CONFIGURATION.md) | Preserve D03. Check trust at entry, AI authority, recovery and deployment capacity. |
| [Database](../04-engineering/DATABASE_DESIGN.md), [API](../04-engineering/API_SPECIFICATIONS.md), [Integrations](../04-engineering/INTEGRATIONS.md) | Physical sketches and interfaces. Reconcile against approved domain ownership before freezing. Keep future connectors out of pilot. |
| [Call scripts](../03-design/CALL_SCRIPTS.md), [Service quality](../05-operations/SERVICE_QUALITY.md), [Costs](COSTS.md) | Reviewable copy, service measures and experiments. No approved tariff or recorded performance implied. |
| [UI/UX specification](../03-design/UX_DESIGN.md) | Check permissions, failures and recovery for each workflow on desktop and mobile. |
| [Build readiness](BUILD_READINESS.md), [Project status](PROJECT_STATUS.md) | Decisions, acceptance, evidence and the forward plan. A listed test is not a pass. |
| [Original PRD](../99-archive/PRD_%20reachOut%20MVP%20%28Telugu%20and%20Hindi%29.md), [Original implementation plan](../99-archive/Implementation%20plan%20%E2%80%94%20Telugu%20and%20Hindi%20AI%20sales%20calls.md), [India pilot research](../99-archive/AI%20sales%20calls%20in%20Telugu%20and%20Hindi%20%E2%80%94%20India%20pilot%20research.md) | Historical references only. Superseded for live cold calls, delivery estimates, current tenant model and six excluded screens. Preserve original context. |

The main dependency is trusted tenant and caller identity. It controls access to history and which commitment can be closed. Suppression needs independent recovery and works even when identity is unknown. Phone concurrency and calendar capacity are separate decisions. Commercial viability needs both measured costs and a comparison group. A polished dashboard cannot resolve these dependencies.

### Historical review plan and exit criteria

This table tracks the earlier documentation review. Use [Progress](../../PROGRESS.md#work-packages-in-build-order) for delivery order and record each feature ID separately in build evidence.

| Review step and finding | Recommendation and decision | Alternative and cost | Documents affected | Exit evidence |
|---|---|---|---|---|
| 1 · Fragmented authority | Preserve the inventory and one review ID per issue | Separate review files increase drift | Build readiness, Project status, README | 23 sources classified, 7 critical, 18 high, 7 medium and 1 low mapped to tests and owners |
| 2 · Buyer and value unproven | D01–02, D06. Validate one centre, inbound to attendance and one callback source | Broader verticals obscure the baseline | Scope, PRD, guide, costs, quality | Actual brief, acquisition source, baseline funnel, willingness to pay and success threshold agreed |
| 3 · Ambiguous policy | D05, D10–13. Establish one rule owner and conceptual relationships first | Infer policy from tables and risk incompatible workflows | Business rules, PRD, readiness | Business and privacy owners approve authority, capacity, purpose, identity and exception policies |
| 4 · Lifecycle gaps | Walk shared phone, changed speaker, competing revisions, stale slots and billing boundaries through state transitions | Happy paths alone miss races | Business rules, database, project status | Domain owners sign off allowed and forbidden transitions with counterexamples |
| 5 · Unsafe AI promises | D05, D12. Constrain actions to verified receipts, rehearse bilingual exceptions | Human-only sensitive operations reduce automation and exposure | System, scripts, UX, quality | Native reviewers approve both languages and staff accept escalation ownership |
| 6 · External effects and restore gaps | D03, D09, D14. Keep modular monolith and prove recovery against independent evidence | Managed coordination adds cost and enables multiple hosts | ADR, system, configuration, integrations, recovery runbook | Threat walkthrough, lock review, agreed recovery objectives and observed staging drills |
| 7 · Provider and margin uncertainty | D04, D06–07. Compare like-for-like outcomes, receipts and full-use cost | A single supplier trial is cheaper but weakens comparison | Provider matrix, costs, quality | Dated account tests and quote, approved route, data policy and sensitivity review for each enabled capability |
| 8 · Contract drift | After relevant business approvals, reconcile each action across contracts | Freezing first would bake unresolved choices into interfaces | API, database, integration, PRD, UX | Actor, rule, entity, state, receipt, job, error and test trace for every enabled action, reviewed by each owner |
| 9 · Delivery estimates incomplete | Re-estimate five slices and verify dependencies per gate | One fixed launch date couples unrelated risks | Readiness, status, costs | Owners, estimates, evidence requirements and rollback responsibility accepted per slice |
| 10 · Readiness mixes plans and results | Have a reviewer outside the implementation team challenge each gate | Self-review is faster but cannot provide independent sign-off | Status, decision and evidence logs | Signed residual risks, separate documentation, feasibility, customer and production assessments with evidence |

Phases 10–7 can prepare options and test designs while approvals are pending. Contract sketches remain provisional until the relevant business and domain decisions pass. Provider drills requiring working software become explicit later release prerequisites, never circular prerequisites to writing a specification. Only BUSINESS_RULES.md, THIRD_PARTY_APPS.md and RUNBOOK_RECOVERY.md may be added for detailed policies, account evidence and incident procedure.

### Decisions extending §1

| ID | Design position or pending decision | Accountable role and evidence |
|---|---|---|
| D10 | One active enquiry per contact and offer. One active callback per enquiry. Agree before combining purposes. Preserve renewed interest as a new episode after closure. | Sales lead approves examples including re-enquiry and identical family phones. |
| D11 | One shared business calendar with configurable capacity, default one. Pilot capacity one. Require a staffed team and a named backup before confirmation. A host may follow. | Business owner confirms staff capacity, duration, buffers, external edits and holidays. |
| D12 | Separate QA flagging, eligibility restoration and finance. Human review of uncertain external effects. | Privacy, operations and finance approve grants, escalation windows and staffing. |
| D13 | Reserve before promising. Honor funded eligible commitments at free-balance exhaustion and during approved failed-renewal grace. Escalate on expiry. Safety blocks always win. | Owner and finance approve permitted work during restrictions and late settlement treatment. |
| D14 | Require independent reconstruction of accepted stops and a proven external outbound stop. | Operations and privacy approve evidence source, retention, recovery gap handling and drill results. |
| D15 | Assign eligible callback opportunities once within source and language before treatment. | Pilot manager approves assignment method, deduplication, historical comparison, costs and expansion threshold. |

### Business-rule decision crosswalk

The 23 [confirmed choices](../02-domain/BUSINESS_RULES.md#21-confirmed-decision-register) supersede conflicting drafts. The BD identifiers below correspond to the supplied rules’ D numbers. They are distinct from project decisions. BD07 cardinality is settled. Remaining details need the named owners in [the business decision register](../02-domain/BUSINESS_RULES.md#22-outstanding-decisions-and-release-evidence).

| Business policy | Related project decision | Evidence before freeze or enablement |
|---|---|---|
| BD01, BD05 | D05 | Staff proof scope, expiry, approved retention and verified provider settings |
| BD02, BD04 | D04 | Authenticated routes, terminal attempt evidence, screening and carrier approval |
| BD03, BD14 | D09, D14 | Independent suppression reconstruction, capacity and recovery tests |
| BD06, BD07 | D02, D10 | Approve total retry cap, spacing, calling window, priority, late handling and partial resolution. No automatic retry until configured. |
| BD08, BD09 | D11, D12 | Team and backup confirmed as policy. Verify actual coverage, availability, moves, escalation and restoration grants |
| BD10–BD12 | D06, D13 | Reservation sizing, liability, cross-term rules, grace length and cutoff, price, renewal and refunds |
| BD13, BD15 | D15 | Sales evidence, cohort, attribution and approved workflow thresholds |
| BD16 | D07, D08 | Notification permission and CRM discovery independently gated |
| BD19 | New commercial decision, informs D04, D06 and D13 | Proposed only. Business, provider, compliance, finance and operations sign off on the exact account model, number rights, renewal, supplier funding, pricing and recovery. |
| BD17, BD18 | D01, D03, D06, D09 | Pilot baseline, staffing, effort and realistic release cost |

Record the selected option, rejected alternative, responsible person, affected finding IDs and approval reference in §5. A proposal is never approval. Reopen affected tests after route, configuration, offer, language, policy or price changes.

## 7. Review evidence by dependency

REC numbers refer to the V2 review with the V3 corrections. Use §5 for the actual named approver, date and evidence reference. The following are proposed accountable roles and exit criteria. Every row still needs independent verification. A written correction can close a wording conflict without passing a runtime gate.

| REC IDs | Accountable role and dependency | Evidence needed for the affected slice |
|---|---|---|
| 01–07, 16–18, 21–22 | Product and operations · BD06–09 | Approve partial disposition, coverage and timing. Race AT-E01–03/05/08–11 and show one active promise with no lost obligation. |
| 08–13, 24, 30, 33–34 | Privacy, voice and operations · BD01–05/09/14 | Dated verifier and provider proof, approved routes, independent recovery, send race, denied field access, fallback and measured restoration. |
| 14–15, 28–29 | Calendar and finance · BD08/10–12 | Prove overlapping holds, term accounting, duplicate cash and surplus refund handling. No console initiation. |
| 19–20, 31–32, 37 | Engineering · approved policy for each operation | Freeze scoped interfaces, lock order and receipts after walkthrough. Verify unauthorized replay denial, isolation, concurrency and event redrive. |
| 23, 27, 40 | Content and QA · BD05/15 | Sign off current offer authority, withdrawal and every selected language per workflow. Require zero critical failures. |
| 25–26, 35–36 | Pilot owner and finance · BD13/17–18 | Approve attribution, baseline and staffing. Supply quotes, named effort, sale corrections and same-source comparison. |
| 38–39, 41–44 | Product and design · scope, BD16 if enabled | Verify canonical links, isolated examples, optional send limit and desktop and mobile workflows. Historical and future designs stay excluded. |

For each slice, first record policy and design sign-off, then separately record implementation tests and any account or live approvals. [Stage checks](PROJECT_STATUS.md#14-stage-acceptance) define the minimum applicable cases.

## 8. Managed service decision before charging

1. **Product and provider owners** record who contracts for the line, who may serve unrelated businesses, who verifies them and who controls release. Keep approved pilot rights distinct from managed resale rights.
2. **Engineering and privacy** demonstrate two fictional businesses, rejected verification, cross-account denial, lost rental replies, delayed events and restored assignments using AT-E13–14. Prove each selected language and fallback on each approved test route.
3. **Finance and operations** match usage to invoices, calculate reserves across tenants and exercise AT-E15–18. Include a payment that succeeds while the phone remains unavailable. Agree the service start, disclosure, cancellation and remedy for a paid but unprovisioned business before accepting money.
4. **Decision owner** records the approved provider account, model, routes, tariff version, supporting evidence, reviewers, expiry and next review in the evidence log. Reopen BD19 on material changes.

Use the [provider checklist](../05-operations/THIRD_PARTY_APPS.md#4-managed-telephony-evidence) and [cost scenarios](COSTS.md#6-managed-number-economics). Unapproved options stay disabled. No external purchase or commercial commitment follows from this plan.
