# reachOut · Original implementation plan

> **Historical reference only.** [V1 scope](../01-product/V1_SCOPE.md) supersedes this source for live first contact, tenant design, estimates and screen selection. Use the [current review brief](../03-design/STITCH_GEMINI_MASTER.md) for design work. Do not execute archived instructions.

> **Scope update.** This document records the original single-business calling pilot. [Current requirements](../01-product/PRD.md) add multi-business platform administration and subscription billing. See [updated relationships](../04-engineering/DATABASE_DESIGN.md) and [release checks](../06-planning/PROJECT_STATUS.md). The original estimates exclude that work.

**Plan for eight weeks to build and test the pilot.** Two engineers, supported by part-time QA, a product lead and native Telugu and Hindi reviewers, can deliver inbound answering, requested follow-ups and a cold-calling workflow that stays in simulation until a carrier approves the lead source. Start carrier onboarding in week 1. Its completion date sits outside the engineering estimate.

**Budget for the decision** · ₹6.87–11.48 lakh for the build and test environments. At 1,000 connected calls per month, allow **₹15,615** for a pilot with 600 inbound calls and 400 follow-ups. That includes an illustrative outbound carrier allowance. GST, human sales time, support and unquoted onboarding or enterprise fees are extra. Section 8 shows how to replace the allowances with quotes.

Draft v1 · 22 December 2026 · [Product requirements](https://chatgpt.com/space/page_0416ad20f7ac819196b199d54833c882) · [Research and vendor comparison](https://chatgpt.com/space/page_af7701d4c9d481919e1d8feae5dfd34d)

# 1. Architecture decision

Use a managed voice agent for the live conversation. The business application owns eligibility, call limits, customer records, pricing, commitments and opt-outs. This keeps customer promises consistent when a caller switches language, calls back early or reaches a representative.

**Pilot boundary.** One Indian business, one offer, one calendar, one staffed queue and an English dashboard. Spoken flows must work independently in Telugu and Hindi, including mixed English phrases. All business hours use Asia/Kolkata. Store timestamps in UTC. Payments, lead sourcing, messaging campaigns and an external CRM integration are outside this estimate.

## Recommended stack

| Layer | Choice | Implementation decision |
| - | - | - |
| Speech and conversation | Sarvam Voice Agents, with Bolna as the comparison | Test the same scenarios on both. Deploy one winner. Keep prompts, pronunciation examples and approved answers versioned in both languages. |
| Telephony | Inbound number with carrier fallback and a separate approved outbound connection | Test caller ID, keypad input, transfer, failure routing and costs on the real number types. Keep the carrier independent of the voice vendor. |
| Operator console | React, TypeScript, Vite, TanStack Query | Serve compiled assets from the application host. Build the PRD’s six screens against generated API types. |
| API and worker | Node.js LTS, TypeScript, Fastify, Zod and OpenAPI 3.1 | One repository and two processes. The API handles live actions. The worker dispatches calls, reconciles results and produces reports. |
| Persistence | Managed PostgreSQL, SQL migrations, Kysely | Store customer state, call history, budget reservations, jobs and event receipts together. Use database transactions for actions that must succeed together. |
| Staff identity | Google Workspace sign-in through OpenID Connect | Restrict access to invited accounts. Check manager, representative and reviewer permissions on the server. Budget assumes existing staff accounts. |
| Calendar | Google Calendar API v3 | One dedicated calendar. The application owns appointment writes. Representatives maintain availability and mark attendance in the console. |
| Hosting and delivery | AWS Lightsail Mumbai, Docker Compose, Caddy, GitHub Actions | Start with one 4 GB app host and a private encrypted 2 GB database. Use separate test and production credentials, data and phone numbers. |
| Testing and monitoring | Vitest, Playwright, k6, structured logs and CloudWatch alerts | Cover policy rules, real database races, browser workflows, provider contracts and telephone latency. Log identifiers and outcomes without raw conversations. |

## Component boundaries

```mermaid
flowchart TD
  P[Customer phone] <--> C[Indian carrier]
  C <--> V[Managed voice agent]
  C --> H[Sales queue or fallback]
  V -->|Live actions and results| A[Business API]
  U[Staff dashboard] --> A
  A <--> D[(PostgreSQL)]
  D <--> W[Dispatch and recovery worker]
  W -->|One approved attempt| V
  W -->|Eligibility check| E[Carrier screening service]
  A <--> G[Google Calendar]
  W -->|Reconcile| G
```

Audio stays between the phone carrier and voice platform. The application handles structured data. The carrier must still route callers to staff or a bilingual message if the application host or voice service fails. The diagram shows logical connections. Phone media never needs to pass through the dashboard server.

**Repository structure.** Put the console, API and worker in `apps/web`, `apps/api` and `apps/worker`. Share validation, policy, language fixtures, provider adapters and database migrations through `packages/`. Keep scripts, knowledge versions, regression cases and deployment manifests in source control without customer data.

# 2. Week 1 feasibility checks

Complete these checks before committing to a paid voice plan. Use only staff test numbers and fictional leads. A documented feature still needs to work with the actual account, plan and carrier.

| Decision | Evidence required | If it fails |
| - | - | - |
| Live actions | On a real call, pass a trusted call identifier to the API, save an opt-out mid-sentence and retrieve a booking result. Verify the selected tier allows authenticated HTTP tools and start hooks. | Test Bolna with the same contract. Obtain an enterprise quote if necessary and revise the budget before purchase. |
| Inbound control | Demonstrate Telugu, Hindi, mixed speech, keypad 1/2/0, an answered transfer, a 20-second timeout and fallback during an outage. | Put the keypad menu and failover at the carrier. Change the route if the transfer cannot be recovered. |
| Record matching | Correlate a live outbound action, accepted attempt, final callback and provider report to one internal call ID. Prove inbound caller metadata is trustworthy. | Keep automated writes and outbound calls disabled for any route that cannot establish this binding. |
| Commercial route | Obtain written provider approval for each lead source, purpose, number type and screening method. Collect itemized charges and registration dependencies. | Keep that route in simulation. Test incoming calls and separately approved callback sources independently. |
| Data handling | Establish recording defaults, transcript delivery, retention, storage location, deletion procedure and the verification method for existing customers. | Restrict tests to staff. Keep real history and account changes inaccessible until approved. |

Sarvam documents HTTP tools and start/end hooks, and lists custom tool authoring among enterprise capabilities. Confirm the exact boundary for the chosen account. A working developer demo alone cannot settle commercial access. [HTTP tools](https://docs.sarvam.ai/voice-agents/build/tools/https-tool) · [Plan entitlements](https://docs.sarvam.ai/voice-agents/pricing) · [Transfer behavior](https://docs.sarvam.ai/voice-agents/build/tools/call-transfer)

**Outbound compliance.** Confirm sender and telemarketer arrangements, applicable distributed ledger technology (DLT) registration, automated calling declaration and approved promotional 140-series route. Check purpose, category, mode, date, time, permission and suppression at dispatch. Exotel excludes cold calling. Plivo and Vobiz require explicit digital consent for their promotional routes. No first-contact route is assumed to be approved. [TRAI rules](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf) · [Exotel](https://docs.exotel.com/business-phone-system/onboarding) · [Plivo](https://www.plivo.com/docs/voice/concepts/140-series-provisioning) · [Vobiz](https://www.vobiz.ai/coverage/in/)

# 3. Implement the call flows

## Cold calling · PRD C1–C4

1. Import into a staging table. Normalize phone numbers to +91, group duplicates and retain the original source and evidence. Mark every row eligible for review, invalid, duplicate, blocked or missing evidence. The preview must never initiate calls.

2. Publish an immutable campaign version containing the offer, both scripts, allowed source, route, hours, budget and daily cap. Enable simulation first. Live dispatch requires a manager action and current carrier evidence for that version.

3. Queue one prospect per job. Claim a job, check eligibility, reserve capacity and cost, and record a unique attempt. Send only one number to the voice provider. Disable automatic provider retries. Recheck suppression and pause status before submission.

4. Identify the business and AI. Ask for 20 seconds and wait for agreement. Ask about need and timing. Offer a person or available slot. Map a refusal to this offer, a stop request to the whole business and a wrong number to a review hold. Do not redial an unanswered cold attempt.

## Requested follow-ups · PRD F1–F6

1. Save a draft with the original wording, topic, language, owner and proposed time. Resolve dates in IST and ask about ambiguous words such as “कल” or “సాయంత్రం”. Validate permitted hours. Read back the full date and time before saving a confirmed request.

2. Follow the current [database lock order](../04-engineering/DATABASE_DESIGN.md). Lock affected phones, then the contact and current callback. Replace only with customer agreement. Increment its version and insert the new job in the same transaction. Workers discard obsolete versions. A missed inbound call creates a review task only.

3. Poll every five seconds, prioritizing due callbacks. Recheck the current schedule, active inbound sessions, existing bookings, carrier eligibility and spend. Never call early. Alert at five minutes late. At more than ten minutes, mark missed and assign review. Never move a promise to the next day automatically.

4. Verify the intended recipient before resuming the topic. Complete, cancel or reschedule the callback. Assign an unanswered attempt to a representative without another automatic call. Record an appointment separately from a promise to call.

## Inbound and handoff · PRD I1–I5

1. At call start, bind the carrier-provided number and interaction ID to a short-lived session. Hold outbound jobs for that number. Offer Telugu, Hindi or a person by speech or keypad. Handle a clear opening question immediately.

2. Allow public FAQs without identity checks. For history or booking changes, use an approved verification result bound to that session. If absent, transfer to a representative for verification. Never request login codes or payment credentials. Shared-number matches must remain separate.

3. Offer live slots, secure the selected time and record the calendar confirmation. In one database transaction, mark the appointment confirmed and close the matching callback. Leave unrelated promises and existing opt-outs intact.

4. For a human request, get permission, send a short summary to the staff queue and transfer once. Treat an actual bridge to a person as success. On timeout, offer a permitted callback. A disconnected transfer creates an urgent task. Release the call hold only after reconciling unresolved actions.

**Acceptance example.** A Telugu caller schedules 5 pm. At 4 pm they call in Hindi and book a demo. The inbound session blocks the old job immediately. Calendar confirmation closes it. A delayed result from Monday cannot reactivate it. At 5 pm the worker records a skipped job, and the customer receives no call.

## Shared voice behavior

Use two reviewed openings and one shared set of business rules. Keep short turns, allow interruption and switch at the next turn when explicitly requested. A single English product name must not switch the language. Preserve slots and verification state across language changes. After two unclear answers, offer staff. After two silent prompts, close politely.

Keep currency, tax treatment, validity dates and units in structured product records. Use reviewed Telugu and Hindi text for sensitive claims. Read the latest approved record before quoting a price. A withdrawn or expired offer must stop immediately. Send unsupported questions to the sales team.

# 4. Database and concurrency rules

| Tables | Important fields and guarantees |
| - | - |
| `phone_numbers`, `contacts`, `contact_phones` | One normalized phone row per business and number. Allow several contacts to share it. Store suppression independently of identity. |
| `offers`, `knowledge_versions`, `campaigns`, `campaign_members` | Save template versions, locale, source, effective dates, caps, manager and approval evidence. Reject duplicate membership. |
| `permissions`, `policy_decisions`, `suppressions` | Store scope, evidence reference, provider result, policy version, decision, reason, checked time, expiry and revocation. Retain an audit history. |
| `calls`, `sessions`, `call_events` | Keep direction, purpose, internal ID, provider IDs, language changes, duration, outcome and transfer result. Unique provider attempt and interaction IDs when present. |
| `callbacks`, `jobs`, `review_tasks` | One active sales callback per contact by partial unique index. Include version, owner, due time, retry class and lease expiry. Index pending jobs by due time and priority. |
| `appointments`, `slot_holds` | Unique calendar event ID. Prevent overlapping active holds for a representative. Save confirmation status, provider version, attendance and originating call. |
| `webhook_inbox`, `outbox`, `action_receipts` | Deduplicate deliveries, persist pending work in the same transaction as state changes and return prior results to repeated actions. |
| `usage_ledger`, `audit_log` | Record tariff versions, reserved and actual paise, billable pulses, staff changes and export events. Keep original entries and post correcting adjustments. |

**Dial exactly once where possible.** Claim work with `FOR UPDATE SKIP LOCKED`. Hold database locks only for short transactions. Use a unique business, phone and offer key for cold outreach, and a callback ID plus version for follow-ups. Recheck decision freshness after external screening. Commit a dispatch record before sending. If submission times out after leaving the server, set `unknown` and reconcile. Never blindly retry the dial.

**Stop requests outrank all other actions.** The synchronous opt-out tool saves a business-wide phone block and cancels queued sales jobs in one transaction. Acknowledge only after commit. Attempt to cancel pending carrier legs where supported. In a write outage, block outbound processing, capture the request using an independent durable fallback and alert the manager. If fallback capture cannot be verified, keep dispatch stopped until call records have been reviewed.

**Booking integrity.** Acquire a temporary slot hold, recheck free/busy and create the calendar event with a stable client-generated event ID. On timeout, query that ID before another write. Block the related callback while the booking is uncertain. Reconcile externally edited events and escalate conflicts. Avoid exposing the prospect’s phone or conversation in a public event title.

# 5. API contracts

## Application endpoints to build

Use `/v1` as the application prefix. Publish the OpenAPI document from the validation schemas. Use JSON except for file uploads. Browser requests use staff sessions and role checks. Voice tools use separate credentials, a trusted interaction ID and a scoped session. The model cannot pick an arbitrary contact, phone number or transfer destination.

| Method and route | Input → result |
| - | - |
| `POST /leads/imports` and `GET /leads/imports/{id}` | CSV plus source and purpose → import ID, row counts and rejection reasons. `POST /leads/imports/{id}/commit` saves accepted rows. |
| `GET /contacts/{id}` and `PATCH /contacts/{id}` | Authorized contact → masked timeline, open tasks and current version. Require the current version and a reason for edits. |
| `POST /offers/{id}/publish` | Approved Telugu and Hindi versions, dates and price records → immutable published version. Reject missing fields and expired offers. |
| `POST /campaigns` and `POST /campaigns/{id}/preview` | Source, offer, approved route and caps → saved draft, eligible and excluded counts, sample costs and reasons. |
| `POST /campaigns/{id}/commands` | `simulate`, `activate`, `pause`, `resume` or `stop` plus expected version → state and audit ID. Stop invalidates queued prospect jobs. |
| `POST /voice/start` and `POST /voice/end` | Trusted provider identifiers → bind or close the session. Start returns language and permitted public context only. |
| `POST /voice/answer` and `POST /voice/qualify` | Session, topic and language → current approved answer. Confirmed customer need and timing → qualification result and explanation. |
| `POST /voice/opt-out` | Session and request reason → durable suppression receipt and cancelled job count. Requires no customer verification. |
| `POST /callbacks/preview` and `POST /callbacks` | Wording and proposed time → normalized slot and read-back. Confirmed proposal → one saved callback and version. |
| `PATCH /callbacks/{id}` and `POST /callbacks/{id}/cancel` | Version, confirmed replacement or reason → updated job or cancellation receipt. |
| `GET /availability` and `POST /appointments` | Date range and duration → two available slots. Confirmed slot token → calendar-backed booking or pending review. |
| `PATCH /appointments/{id}` and `POST /appointments/{id}/cancel` | Verified session and current version → reconciled change. Accept staff attendance updates separately from schedule changes. |
| `POST /voice/handoff` | Session, reason and language → approved queue and transfer ID, or a staffed alternative. Confirm the bridge through provider evidence. |
| `GET /tasks`, `PATCH /tasks/{id}`, `GET /calls/{id}` | Owner and due filters → work queue. Save ownership and resolution. Present call details according to role. |
| `GET /reports` and `GET /usage` | Date range, workflow, source and language → funnel counts, latency, transfer outcomes, cost and cap utilization. |

Require an `Idempotency-Key` on business mutations. If a voice tool cannot set a dynamic header, the adapter derives a key from the trusted session, action and proposal version. Return the stored receipt on an identical replay. Use `409` for conflicting versions, `422` for unresolved inputs, `403` for blocked actions, `202` for pending confirmation and `503` for unavailable dependencies. A pending response never authorizes a spoken promise.

## Worked callback contract

After the caller corrects five to six, the preview resolves Wednesday, 23 December 2026 at 6 pm IST. The assistant reads it back in the chosen language. A clear yes submits the saved proposal. The server verifies it belongs to the session and has not expired.

```http
POST /v1/callbacks HTTP/1.1
Content-Type: application/json
Idempotency-Key: int_42-callback-proposal_8

{
  "session_id": "int_42",
  "proposal_id": "proposal_8",
  "confirmed": true,
  "expected_version": 2
}
```

```json
{
  "callback_id": "cb_17",
  "status": "scheduled",
  "version": 3,
  "due_at": "2026-12-23T12:30:00Z",
  "timezone": "Asia/Kolkata",
  "language": "hi-IN"
}
```

## External integrations to verify in staging

**Sarvam.** Use the server-side workspace key in `X-API-Key` against `https://apps.sarvam.ai`. Store the organization, workspace, app version and telephony connection separately for staging and production. Paths below use short placeholders for those IDs.

| Provider API | How the adapter uses it |
| - | - |
| [Create inbound deployment](https://docs.sarvam.ai/voice-agents/api/deployments/create) · `POST /api/app-authoring/v1/orgs/{org}/workspaces/{ws}/deployments` | Bind the published app and inbound number. Set the timezone and coverage schedule. Use a saved webhook configuration and test the after-hours path. |
| [Place one call](https://docs.sarvam.ai/voice-agents/api/instant-outbound/create) · `POST /api/outbounds/v1/orgs/{org}/workspaces/{ws}/outbounds` | Send `app_config` with version and connection, `user_config.user_phone_number` and callback metadata with the internal dispatch ID. Save `attempt_id`. Acceptance does not mean the call connected. |
| [List attempts](https://docs.sarvam.ai/voice-agents/api/analytics/attempts) · `GET /api/analytics/v1/{org}/{ws}/{app}/attempts` | Poll a bounded time range with pagination to reconcile missing or disputed outcomes. Match the attempt ID and, for connected calls, interaction ID. Verify instant-call coverage on the actual workspace. |
| [Agent HTTP tools](https://docs.sarvam.ai/voice-agents/build/tools/https-tool) | Attach `on_start` and `on_end` to session endpoints. Configure authenticated live tools for suppression, lookup, scheduling and handoff. Test interruptions while a tool runs. |

**Receiving events.** Implement `POST /v1/hooks/sarvam/inbound` and `POST /v1/hooks/sarvam/outbound`. For saved inbound webhook configurations, verify the provider’s signature over the timestamp and raw body before parsing. Enforce a replay window, deduplicate by interaction ID and event type, save the minimum receipt, then return success. For instant outbound, use the attempt ID. Until equivalent authentication is proven, treat its webhook only as a prompt for an authenticated lookup. Never allow unverified events to dial, unblock, disclose or confirm a booking. [Inbound payload and signing](https://docs.sarvam.ai/voice-agents/api/deployments/webhooks/webhook-payload) · [Instant outbound payload](https://docs.sarvam.ai/voice-agents/api/instant-outbound/webhook-payload)

**Google Calendar.** Against `https://www.googleapis.com/calendar/v3`, use `POST /freeBusy`, `POST /calendars/{id}/events` and `GET`, `PATCH` or `DELETE /calendars/{id}/events/{eventId}`. Use restricted OAuth access and a provider-valid event ID derived from the booking. Verify time zones, conflicts, deleted events and expired credentials. [API reference](https://developers.google.com/workspace/calendar/api/v3/reference) · [Client-generated event IDs](https://developers.google.com/workspace/calendar/api/guides/create-events)

**Carrier screening.** Define an internal `checkEligibility` adapter that accepts a phone reference, purpose, route, evidence, local time and channel. Require an allow, block or unknown result with reason, expiry and audit reference. Use the signed provider agreement to implement its actual API or approved screening process. A stale export or missing integration never defaults to allow.

# 6. Delivery schedule

Schedule the two engineers together for provider tests, the first complete call flow and release rehearsal. The full-stack lead owns the business API, database, console and deployment for eight weeks. The voice engineer contributes six full-time weeks across the schedule. QA, product and native reviewers join part-time. The plan assumes access to test numbers and business content in week 1.

| Week | Build and owner | Evidence to finish the week |
| - | - | - |
| 1 · Phone proof | Voice engineer tests both platforms. Product starts carrier approval and supplies offer, pricing, scripts and hours. Full-stack lead creates environments and API skeleton. | Record a technical decision with actual call IDs, latency, tool access, transfer outcome and per-call charge. Identify any unresolved carrier dependency. |
| 2 · Data and controls | Full-stack lead builds roles, imports, contact history, knowledge publishing and suppression. Voice engineer builds bilingual prompts, call fixtures and tool stubs. | Duplicate imports cannot bypass a block. A bad price cannot publish. Both languages complete a basic test call. |
| 3 · Inbound | Connect the public number, session hold, FAQs, switching, privacy checks, staff queue and fallback. Build the live call detail screen. | Demonstrate staffed and after-hours calls, unknown callers, interruption, transfer failure and an application outage. |
| 4 · Callbacks | Build confirmed-time parsing, job leases, schedule revisions, policy checks, one-call dispatch, review tasks and overdue alerts. | A reschedule and duplicate worker race produce one dial. Unknown submission results cannot trigger a redial. |
| 5 · Calendar | Add live slot lookup, holds, confirmation, cancellation, rescheduling, attendance and reconciliation. | Run the early inbound booking example and reproduce an accepted calendar write followed by a timeout. |
| 6 · Campaigns | Build simulation, eligibility preview, limits, cost reservations, pause and stop. Complete reporting and complaint review. | Dry-run a mixed list. Demonstrate exclusions, duplicate safety, callback priority and a hard budget stop. No unapproved prospect is called. |
| 7 · Acceptance | QA and native reviewers run the PRD tests, failure drills and controlled calls. Engineering fixes defects and repeats affected cases. | A scorecard per language and workflow, restored staging database and tested rollback. All critical cases pass. |
| 8 · Pilot | Enable one inbound number first. Review early calls. Enable one eligible callback source when it passes. Hand over runbooks and the cost dashboard. | Owner signs off by workflow and language. Enable a small cold campaign only with written approval. Otherwise deliver the simulation and outstanding dependencies. |

**Schedule boundary.** Eight weeks covers engineering and pilot readiness. If the carrier, vendor entitlement, verification method or bilingual copy is delayed, affected live releases move independently. The 14-day conversion measurement starts when enrollment begins and can extend beyond week 8.

# 7. Quality, operations and release

**Test matrix.** Automate PRD T01–T12 against the API and real staging database. Run 50 controlled telephone calls per language per shortlisted platform, with 15 simulated first contacts, 15 follow-ups and 20 inbound calls. That is 200 test calls across two vendors. Native reviewers label intent, language, agreed time, action and saved state. Include accents, background noise, mixed English, refusals and interrupted opt-outs.

| Check | Release requirement |
| - | - |
| Customer protection | Pass all 12 critical scenarios. Zero unauthorized dials, missed opt-outs, duplicates, disclosures or invented promises. One critical incident pauses the affected flow. |
| Conversation | At least 48 of 50 correct next actions in each language on the chosen system. End-of-speech to audible response at most 1.5 seconds median and 3 seconds at the 95th percentile. |
| Operations | At least 95% of eligible callbacks start within five minutes. At least 90% of staffed transfer attempts bridge successfully. Target 80% of eligible FAQ calls resolved without transfer or same-issue recontact in 24 hours. |
| Pilot expansion | Review the first 20 live inbound calls per language. Split eligible follow-ups by language and source between AI and staff. If approved, cap the first cold campaign at 20 eligible prospects per language. |

**Observe and limit usage.** Track connect rate, active lines, oldest pending job, API delay, unverified webhooks, unresolved bookings, blocked reasons, complaints and spend. On pay-as-you-go, reserve one of four lines for inbound by allowing at most three simultaneous outbound calls, reducing that ceiling when inbound traffic rises. Keep outbound starts below the shared 20 calls per minute. Route overflow to the carrier fallback. Set a maximum call duration, reserve its estimated cost, alert at 80% and reject new outbound reservations above the cap. [Shared capacity limits](https://docs.sarvam.ai/voice-agents/pricing)

**Deploy and recover.** CI runs type checks, tests, migrations on a disposable database, staging deployment and a bilingual smoke call before promotion. Keep the previous app image and voice configuration. Use additive schema changes. On a serious incident halt dispatch, keep the fallback line available, roll back and reconcile pending actions before resuming. Never restore an old suppression list without replaying subsequent opt-outs.

**Data safeguards.** Keep database access private, encrypt connections and storage, restrict secrets by environment and mask phone numbers in logs. Default raw recording storage off. Drop unneeded transcript fields on receipt. Require a retention schedule and audited export and deletion procedures. Use an independent encrypted Amazon SQS queue for emergency opt-outs. Use the current [worker startup and recovery gate](../04-engineering/SYSTEM_DESIGN.md#45-dispatch-recovery-gate) and [pool limits](../05-operations/CONFIGURATION.md). Recovery remains active while dialing is blocked. Test restoration before launch and monthly thereafter. AWS documents five-minute restore increments for seven days. The single app host and standard database remain single points of failure. [Lightsail restore guide](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-creating-a-database-from-point-in-time-backup.html)

**Business reporting.** Count unique attended appointments per 100 assigned eligible leads within 14 days, including unanswered attempts in the denominator. Separate customer intent, phone connection, bookings and actual attendance. Compare total cost per attended appointment against the staff baseline. If none attended, report spend and zero attendance instead of dividing by zero.

# 8. Budget in Indian rupees

## One-time delivery estimate

These are planning rates for a staffed build. Replace the hourly rates with actual loaded staff costs. The estimate includes the full MVP, test automation, deployment and handover.

| Role | Hours | Assumed ₹ per hour | Estimated cost |
| - | -: | -: | -: |
| Full-stack lead | 320 | 800–1,400 | ₹2,56,000–4,48,000 |
| Voice and integration engineer | 240 | 1,000–1,600 | ₹2,40,000–3,84,000 |
| QA and automation | 96 | 450–800 | ₹43,200–76,800 |
| Product and UX | 48 | 600–1,000 | ₹28,800–48,000 |
| Native reviewers, both languages combined | 40 | 400–700 | ₹16,000–28,000 |
| **Labour** | **744** | | **₹5,84,000–9,84,800** |
| Contingency at 15% of labour | | | ₹87,600–1,47,720 |
| Two months of test hosting and call trials | | | ₹15,000 |
| **Total before GST** | | | **₹6,86,600–11,47,520** |

The ₹15,000 allowance covers two months of test infrastructure at ₹6,000 and ₹3,000 for trial usage. At two billed minutes for each of 100 calls per provider, the phone test alone would be approximately ₹780 on Sarvam and ₹1,104 on Bolna Standard if the bundled rates apply. Confirm test number costs, credits and real tariffs. [Sarvam rate card](https://www.sarvam.ai/products/voice-agents/pricing) · [Bolna pricing](https://www.bolna.ai/pricing)

## Recurring infrastructure

| Item | Monthly estimate | Basis |
| - | -: | - |
| Linux host, public IPv4, 4 GB | ₹2,160 | US$24 at an assumed ₹90 per US dollar. |
| Managed PostgreSQL, encrypted, 2 GB | ₹2,700 | US$30 standard plan. The high-availability equivalent is US$60. |
| Monitoring, snapshots, queue, secrets and DNS | ₹1,140 | Combined planning allowance. Check utilization after the first invoice. |
| **Infrastructure** | **₹6,000** | One production environment. Stop the temporary test environment after acceptance or add its recurring cost. |
| Standard inbound number | ₹59 | One rental per 30 days. Promotional numbers need separate pricing. |

Cloud prices use the [Lightsail rate card](https://aws.amazon.com/lightsail/pricing/) and [Mumbai region](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-regions-and-availability-zones-in-amazon-lightsail.html). Assume an existing Workspace account and Google Calendar Standard tier within its [published limits](https://developers.google.com/workspace/calendar/api/guides/quota). Moving only the database to high availability adds about ₹2,700 per month. A second host and load balancer would cost extra.

## Monthly call scenarios

Model each connected inbound conversation at 120 seconds, requested follow-up at 90 seconds and cold conversation at 45 seconds. Include two additional minutes of human forwarding for 10% of inbound calls. Assume a standard Sarvam inbound line and a separate approved carrier for all outbound minutes. Different call lengths and voicemail pickup change the result.

| Monthly mix · inbound / follow-up / cold | Agent minutes | Before outbound carrier | Carrier allowance | Monthly total |
| - | -: | -: | -: | -: |
| **600 / 400 / 0** | 2,000 | ₹13,635 | ₹1,980 | **₹15,615** |
| 400 / 350 / 250 | 1,750 | ₹12,568 | ₹2,070 | ₹14,638 |
| 2,000 / 1,750 / 1,250 | 8,750 | ₹36,416.50 | ₹4,350 | ₹40,766.50 |

**Why the second case costs less.** It replaces longer calls with 45-second conversations. Cold outreach is included only as a sensitivity test after approval. A lower invoice does not imply better conversion.

**How to update the estimate**

1. Sum each call’s duration rounded up separately to whole agent minutes. Use ₹3.50 per minute on pay-as-you-go. For 8,750 minutes use Pro at ₹3.25, subject to a ₹9,999 monthly minimum. Do not add speech recognition, text-to-speech or language model fees again. [Voice pricing](https://docs.sarvam.ai/voice-agents/pricing)

2. Add ₹0.20 per started 30 seconds of inbound telephony and ₹0.40 per started 30 seconds forwarded to a normal telephone. Forwarded time incurs no agent fee under the modeled plan. Add ₹6,059 for infrastructure and the standard number.

3. Replace the illustrative outbound allowance of ₹1,500 per month plus ₹0.60 per started outbound minute with the written quote. For 400 follow-ups of 90 seconds, that is 800 billed minutes and ₹1,980. The allowance is a modeling input. It does not establish any carrier’s eligibility or price.

**First scenario reconciled.** ₹6,059 fixed + ₹7,000 agent + ₹480 inbound telephony + ₹96 forwarding + ₹1,980 outbound allowance = **₹15,615**. With zero outbound calls and no outbound rental, the PRD’s separate 200-call inbound test mix costs ₹1,332 including the number, or ₹7,332 with infrastructure. Its duration mix differs from this table.

**Other cash requirements.** Allow 8–16 engineering support hours per month at ₹1,000 per hour if purchased separately. That brings the 1,000-call pilot to **₹23,615–31,615 per month** with maintenance. Exclude GST, representative time, one-off registration, enterprise minimums, external CRM fees, outbound transfers and any carrier charges for unsuccessful attempts until quoted. Reprice after the first 100 connections using actual billed pulses.

# 9. Handover and first actions

- **Business owner** supplies the offer, verified lead-source examples, approval evidence, target volume, hours, escalation numbers and human conversion baseline.

- **Engineering lead** delivers the repository, architecture decisions, OpenAPI specification, migrations, alerts, restore instructions, vendor configuration inventory and a rollback drill record.

- **Voice engineer and native reviewers** deliver the two script versions, pronunciation list, provider comparison, redacted test outcomes and an exception list by language.

- **Operations lead** owns the daily blocked-call report, missed commitments, disputed bookings, provider invoice comparison, complaint response and release switches.

**First milestone.** Demonstrate an inbound Telugu call, a switch to Hindi, a confirmed reschedule, a successful booking that cancels the old job and an opt-out that survives reimport. Complete this sequence with internal numbers before enabling a customer list.
