# reachOut · V1 release scope

The [route index](../04-engineering/API_SPECIFICATIONS.md#registered-routes) lists registered operations. A future contract does not expand pilot access. Keep account selection shortcuts and demo workflows outside deployed routes. The [standalone API test](../06-planning/PROJECT_STATUS.md#employee-build-evidence) recovered the owner’s saved employee after restart on PostgreSQL 17.12. The [backend review](../../PROGRESS.md#phases) leaves signed-in lead privacy, deployment and live providers open.

**India pilot · Target release**

Use [work packages](../../PROGRESS.md#work-packages-in-build-order) for execution and the [twelve phases](../../PROGRESS.md#phases) for related capabilities. Each ID links to its [functional scope](../../FEATURE_LIST.md) and has a separate acceptance check. A listed capability does not grant permission to activate it. The stages below describe where a feature may run. A is for testing, B is an approved real pilot and C is paid service. No stage is an automatic release approval.

**Local scope.** The [Phase 1 access review](../../FEATURE_LIST.md#phase-1-access-today) covers password login and four local roles. [WP02 automated checks](../06-planning/PROJECT_STATUS.md#wp02-verification) passed with authenticated business members. Independent QA, technical review and manual approval are pending. Require invitation-only access, verified email OTP, privileged MFA and recovery before the pilot.

Platform Admin, Business Admin, Operations and Finance have different [responsibilities by phase](../../FEATURE_LIST.md#platform-admin-by-phase). Use the [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) for staff, callers and specialist decisions. A check in one role grants no authority in another. Use the [admin settings matrix](../05-operations/CONFIGURATION.md#who-controls-each-setting) to distinguish platform limits, business choices and derived results. Editing the active offer, reasons, sources, schedule or notification preferences does not expand the approved calling scope. One active offer, one shared calendar and one active billing model per business still apply.

Use the [account checklist](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) and [provider budget](../06-planning/COSTS.md#provider-budget) for each phase. Approval for incoming calls, callbacks, checkout and recurring payments is separate. F18.19 and F18.20 cover provider selection and changes. Use the [platform register](../../FEATURE_LIST.md#f18--platform-administration-and-finance) for access, service health and incidents in Phase 1, AI capabilities in Phases 3–6 and 9, phone operations in Phase 10 and financial review in Phase 11. Verify the services introduced or changed in the current phase. Keep Resend and 4 GB hosting as starting assumptions. [Lower-cost options](../06-planning/COSTS.md#cost-options) require the same acceptance checks. V1 uses a single approved connection for each service and scope at a time. Keep older accounts available for reconciliation. Alternatives, infrastructure migrations and future connectors are outside the activation flow.

The [platform administrator](PRD.md#calling-language-settings) sets the available languages. A business chooses its languages and one default. The pilot starts with Telugu and Hindi. Additional languages require their own evidence before use.

A Hyderabad training centre can answer a Telugu or Hindi enquiry, arrange the requested callback or book a real demo, and hand an exception to a person. A verified early booking resolves the demo objective. Cancel the unsent callback when no other agreed purpose remains. A call already submitted needs carrier cancellation or reconciliation. The owner can see who attended and what it cost.

This document sets the build boundary. It takes precedence over broader examples in the design library, provider research, historical implementation plan and reference schema. See [AI Voice Employee Platform](AI_VOICE_PLATFORM.md) for the full 7-step workflow, feature inventory, and the three mandatory quality guardrails (script variable linting, job-specific outcome definitions, and synchronized test-vs-live call metrics). The competitor notes are product suggestions, not measured pilot results.

The [combined roadmap and tracker](../../PROGRESS.md#work-packages-in-build-order) includes multiple AI employees, one active offer and one shared calendar in V1. Phase 6 includes one approved pilot CRM connection. Public developer APIs and general CRM sync stay deferred. Keep recording and full transcripts off by default. No simulation mode, sample accounts or invented outcomes ship in any phase. Keep automated test helpers isolated. A missing integration blocks its action.

The [workspace flow](../../FEATURE_LIST.md#required-workspace-flow) includes **Instant, Bulk and Inbound in V1**. Choose one mode per employee in Phase 2. Test text and tools in Phases 3–8 and browser voice in Phase 9. In Phase 10 verify inbound first, then requested callbacks, Instant leads (F11.10) and Bulk campaigns (F11.11) separately. Import alone never dials. Staff use summaries in Conversations. Optional Developers connections and controlled transcript review remain [after V1](../../FEATURE_LIST.md#required-workspace-flow).

**Implementation evidence.** The [feature register](../../FEATURE_LIST.md) records actual coverage. See [manual approvals](../../PROGRESS.md#manual-test-results) before any pilot.

**First demonstration.** Limit the [first employee conversation](../../FEATURE_LIST.md#chat-ready-employee) to an isolated enquiry and one calendar. Test the CRM and reviewed MCP tools separately after the booking works. All three employee modes remain in V1. Passing chat authorizes the next speech test only.

**Knowledge scope.** The [seven stages of Phase 4](../../FEATURE_LIST.md#72-business-knowledge) start with shared permissions and an approved FAQ. Aim for a cited answer in Stage 3, then import course documents in Stage 4. Prove permission filtering, exact lookup, citations and withdrawal in chat. Measure the benefit of semantic and hybrid search before enabling either. A dedicated vector service is optional. Speech uses the same approved library.

## Pilot choices

[Business rules](../02-domain/BUSINESS_RULES.md) govern staff verification, call authority and one demo at a time on the shared calendar. Compare attendance and staff effort against human follow-up. Keep Growth v2 as the single sandbox plan. [Growth and Flex](../06-planning/COSTS.md#flex-and-growth) are planned choices, one per business at a time. Validate the fixed allowance first. Add Flex only after separate approval of prepaid credit, legal and tax treatment, billing evidence and support. Compare [competing offers](../06-planning/OUTPERO_COMPARISON.md#comparison-by-phase) before pricing. Additional tiers, minute packs, automatic overages, annual discounts and add-ons stay deferred.

### Commitments across the pilot and paid stages

Keep one active enquiry per business, contact and offer. Renewed interest after closure starts a new episode. One active callback per enquiry may combine purposes only with customer agreement. Require verified evidence and an approved funding reservation before confirming an automated callback, including approved pilot funding before paid service. Keep distinct attempts for bounded retries after definitive no-answer. Never retry an unknown attempt. An eligible funded promise survives exhaustion of unreserved allowance and can use limited approved grace after a failed renewal. Stops and safety holds always win. See [decisions 1–23](../02-domain/BUSINESS_RULES.md#21-confirmed-decision-register).

## Stage matrix

Each column describes permitted scope once its checks pass. No live capability has passed on documentation alone. One shared calendar serves one demo at a time in the pilot. A staffed team with a named backup must cover the slot before confirmation. A host can be assigned later.

| Capability | A · isolated validation | B · approved pilot | C · paid service |
|---|---|---|---|
| Access and administration | Isolated businesses, Resend email OTP, app enrollment, recovery, role and suspension checks | Enforce [MFA by role](../../FEATURE_LIST.md#sign-in-by-role), approved memberships and staffing | Same requirements for privileged financial access and separate finance grants |
| Calls and customers | Use approved staff lines and verified provider results only. Leave unavailable routes blocked | One approved inbound route first. Enable requested callbacks, Instant and Bulk separately after permission, recovery, funding and route evidence | Only previously approved scenarios. Payment grants no calling permission |
| Calendar and outcomes | Test calendar, competing holds, review tasks and synthetic cohorts | One offer, one shared calendar, verified attendance and separately evidenced purchases | Retain pilot controls until separately reviewed |
| Usage and expense | Test units and sandbox receipts only. Record any actual test expenses separately | Protect accepted callbacks with approved pilot funding. Track actual supplier spend and staff effort against an approved budget independently of test units | Terms, reservations, measured usage, renewal and approved grace. Reconcile actual costs separately |
| Subscription and gateway | One seeded plan and test gateway | Sandbox only. No customer charges or live entitlement from test events | Approved subscription or separately verified Flex access and wallet. Hosted checkout, invoices, receipts, settlement, cancellation and read-only provider refund reconciliation |
| Optional confirmation | Off by default. Synthetic choice and suppression tests | Off unless separately approved for one requested booking message | Same independent channel gate |
| Excluded | Cold outreach is excluded | No live cold campaigns, CRM sync, plugin or MCP execution | Same exclusions. No console refund initiation, automatic overage or model change without owner approval |

## Managed phone service

**BD19 is open.** Evaluate one operator-assisted, dedicated inbound cloud number per business. A callback can require a different, separately approved outbound route. No self-service number purchase, KYC approval, provider recharge or release is available to business users.

| Stage | Allowed work | Evidence still required |
|---|---|---|
| A | Verify provider setup and the blocked state for any unapproved rental or assignment. Use only authorized staff-line proofs. | No real customer documents, sale or unapproved rental. |
| B | Operate one independently approved pilot route. Track supplier funding and run a loss-of-credit drill. | Pilot permission covers only its actual business and arrangement. A managed pilot still needs applicable written rights. Sandbox billing continues. |
| C | After BD19 sign-off, verify Growth first and gate Flex funding separately. One managed line and one active billing model per business. | Require [commercial evidence](../05-operations/THIRD_PARTY_APPS.md#4-managed-telephony-evidence), signed pricing and all per-route gates. One approval never unlocks another purpose. |

If provider terms exclude the proposed arrangement, keep the bundle off. Evaluate a separately billed business-owned account under a new decision. Existing-line forwarding, self-service provisioning and automated top-ups remain outside the baseline. The [commercial rules](../02-domain/BUSINESS_RULES.md#143-managed-cloud-telephony-and-commercial-release-gate) apply before sale and at renewal.

## How to prepare

Use [Build readiness](../06-planning/BUILD_READINESS.md) for dependencies and owners and [Service quality](../05-operations/SERVICE_QUALITY.md) for operating targets. The [integration contract](../04-engineering/INTEGRATIONS.md) adds design requirements to the existing V1 implementation. Preserve source record keys where supplied, tenant-scoped identities, safe provider adapters, revisioned events, idempotent delivery and redacted audit evidence. No new V1 screens are required.

Phase 6 tests scoped Google Calendar access, one CRM with a named pilot workflow and a reviewed read-only MCP tool in isolation. Only verified, explicitly approved connections can reach business records. Keep the phone journey usable without optional connectors. Public tools, unreviewed plugins, broad CRM sync and arbitrary webhooks remain deferred.

## What ships

| Priority | Deliverable | Acceptance example |
|---|---|---|
| Required for pilot | One active offer, staffed queue, managed inbound route and calendar per business. Pick a default owner. Allow explicit reassignment to active members of the same business. | Ravi’s question reaches one staff owner. Reassignment preserves the deadline and creates no second callback. |
| Required for pilot | Configured calling languages, language switching, public FAQ, verified history, interruptions, transfer and fallback. | A shared number reveals no name before verification. A transfer timeout creates the right next action. |
| Required for pilot | CSV and manual leads, source checks, opt-outs, requested callbacks, calendar confirmation and attendance. Cold outreach is excluded. | Kavya books at 4:05 pm. Close the unsent 5 pm callback only for a demo-only promise. An agreed fee question keeps it active. Attendance stays pending. |
| Required for pilot | [Multiple AI employees](AI_VOICE_PLATFORM.md) for the active offer. Configure the job, business facts, rules, localized scripts, sample voice, allowed actions and outcome definitions. Include rehearsal, structured call review and mobile access to tasks. | A manager can start without a phone route, compare two fee answers, correct a failed read-back and explain why an action is blocked. |
| Required for pilot | Tenant isolation, role permissions, limits, suspension, redacted audit history, pilot funding and supplier cost tracking. | A manager cannot read billing. A platform admin cannot open lead history. A service suspension survives a funding change. |
| Required before charging | Hosted INR subscription checkout, verified settlement, invoices, failed renewal recovery, period-end cancellation and usage visibility. | Duplicate events produce one receipt. An unknown attempt cannot be retried. Billing failure preserves opt-outs and inbound fallback. |
| Optional, off by default | One requested WhatsApp confirmation for a verified, confirmed appointment. | With messaging off, the entire phone journey still works. No other channel is triggered. |

## Setup and calling boundaries

| Manager’s decision | What becomes available | What remains separate |
|---|---|---|
| Save the job and business context | An editable draft under Settings | Current approved answers and active sessions |
| Approve a tested assistant version | A reviewed configuration for the business, with a rollback option | Customer route activation and outbound permission |
| Complete managed inbound setup in a later approved pilot | Public answers on the authorized route with staffed fallback | Private actions, calendar writes and requested callbacks each retain their own checks |
| Receive a lead or a missed call | Staff review with an accountable owner | No permission to dial. An explicit callback request still requires the checks in [PRD §9.8](PRD.md#98-calling-permission-and-opt-outs). |

## Three focused upgrades

### 1. Rehearse the answer before publishing

In D13 select the saved revision and language. Check real answers and voice output from the configured providers. Compare expected and observed results for inbound booking, time correction, stop and handoff failure. A draft preview has no action permissions. Require an approved staff line and actual evidence for phone and action checks. Record incomplete checks as pending. Editing the draft requires fresh review. Keep D10 masked and raw recordings and transcripts off.

### 2. Close the booking loop

Confirm the calendar first. Only when messaging is enabled and configured, offer one translated appointment summary to the verified number. Ask separately after the booking, in the caller’s chosen language. Require a clear yes for that booking and channel. No preselected consent. Declining ends the offer without changing the appointment. Send only the centre name, demo, date, time in IST and approved location if available. Exclude prices, upsells and private history.

Use one approved template per supported language and one provider. Before sending, check the same business, verified destination, permission, current booking revision and all applicable stops. Suppress stale or cancelled jobs. Deduplicate by business, appointment and message purpose. No automatic resend, SMS fallback, reminders or new sales callback. Keep booking status separate from message status. A delivery failure is visible to staff. Unknown results wait for reconciliation. Never claim delivery from a queued request.

### 3. Make the daily console safer

Use one owner per task and manual reassignment. Keep Stop sales calls immediately visible in a distinct area away from booking actions. It remains immediate without a confirmation step. Test the time picker with the keyboard open. Collapse secondary metadata at laptop widths. Use plain-language conflict messages. Make owner billing usable on a phone with the same routes and controls.

## Decisions on the remaining suggestions

| Suggestion | V1 decision | Why |
|---|---|---|
| Browser microphone calls, call recordings, full transcripts and model diagnostics | Use draft answers, approved voice samples and staff-line results | Test the action and language without introducing live browser media or storing conversations. |
| Self-service numbers, SIP and bring-your-own carrier | Staff-configured route and visible readiness in D14 | One supported route is enough to prove call handling. |
| General CRM sync, Sheets sync and customer-defined webhooks | CSV import and a single internal timeline. Keep calendar and required provider events. | Avoid conflicting ownership, suppression and booking updates. |
| Multiple products, rotating queues and general-purpose agent builders | Guided setup for multiple employees, one offer, one queue, versioned scripts and manual ownership | Measure handoff failures before adding routing rules. |
| Voice commands, photo training and background sound | Enter reviewed text facts and rules, preview local voice samples and test with typed replies | Verify answer sources, pronunciation and safe actions first. |
| Bulk campaign launch | In V1 for evidenced requests after audience review and explicit launch | Recheck each entry. Exclude unsolicited outreach and multichannel marketing. |
| Plan editor, multi-gateway routing, automated refunds and tier switching | One immutable monthly plan with fixed grants. Show gateway health and audit history inline. Reconcile provider-managed refunds. | Prove accurate access, collection and recovery before accepting more pricing combinations. |

## Release checks and measurement

1. Run PRD T01–T12 in each selected language, using approved test lines for call flows, plus every applicable [stage check](../06-planning/PROJECT_STATUS.md#14-stage-acceptance). Pass all critical cases. Any unauthorized call, missed stop, disclosure, duplicate booking or false commitment blocks the affected flow.
2. Pass the rehearsal, reassignment, mobile, access and payment checks in [Project status](../06-planning/PROJECT_STATUS.md). Enable optional messaging only after its own tests and business approval of the provider, templates and contact rules.
3. Start with inbound, then one approved requested-callback source. Under provisional BD13 count distinct enrolled enquiries with verified attendance per 100 eligible assigned enquiries over 14 days. Include unanswered assignments and show total attended appointments separately. Measure cost per such enquiry, callback punctuality and staffed transfer completion. Keep answered, booked, attended and purchased separate. Report staff-line minutes and provider test costs separately from production metrics.
4. For the optional confirmation, count requested, accepted by provider, delivered, failed and unknown independently. Compare attendance descriptively without claiming a causal increase.

Use the [UI/UX specification](../03-design/UX_DESIGN.md) for workspace navigation, responsive layouts and recovery states. No new top-level route is required.
