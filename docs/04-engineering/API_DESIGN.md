# reachOut

## REST API Design Document

**V1.0 · Proposed design · India**

**Implementation order.** Follow each Scope link in [Progress](../../PROGRESS.md#phases) for the [user actions](../../FEATURE_LIST.md) a contract must support.

- Phase 1 checks access on business switches, staff recovery, permission reviews, corrections and enquiry closure. Protect stops, open tasks and saved imports across changes.
- Phase 2 stores scoped drafts. Phase 3 adds real text turns. Phase 4 ingests and searches approved knowledge. Phase 5 validates tool proposals and receipts.
- Phase 6 checks connector grants and revocation. Phase 7 selects context and actions within limits. Phase 8 records chat tests and approval. Phase 9 checks speech independently.
- Phase 10 separates number assignment, supplier funding, route readiness, caller verification and calendar confirmation. A booking needs no message.
- Outbound dispatch in Phase 10 checks outstanding purposes on every change. Only dispatch can place an eligible call.
- Phase 11 checks hard limits, funding, usage, invoices, verified payments, renewals, cancellations and refunds.
- Phase 12 preserves attribution, quality, cost, filtered reports, alerts and delivery receipts.

V1 covers multiple employees with one mode each. Phases 2–10 scope every draft, review and publish action to business and employee. Phase 10 validates the Inbound assignment. It also accepts an evidenced Instant request (F06H) or an explicitly launched Bulk campaign (F08B). Check manager authority for source and campaign changes. Reject mismatched modes, stale assignments and duplicate dispatch. Public developer credentials remain outside V1.

**Running contract.** Use the [Fastify routes](../../apps/api/src/server.ts) and [local OpenAPI schema](http://127.0.0.1:3100/v1/openapi.json) to inspect what exists. The examples below describe intended pilot interfaces. The local API exposes `GET /v1/workspace` and uses `/v1/demo` for fictional account selection, team changes, invitations, lead entry, import, task handoffs and simulated actions. The [F05 handoff](../06-planning/F05-SWE.md) covers stop recovery. No public developer credentials, paid provider calls or live campaign routes are enabled.

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [Project status](../06-planning/PROJECT_STATUS.md)

---

**Product boundary.** Exclude `/v1/demo` and account selection shortcuts from deployed product routes. Return a blocked or pending result when a real dependency is unavailable. Never substitute a fixture response.

**V1 delivery boundary.** The [stage matrix](../01-product/V1_SCOPE.md#stage-matrix) governs every example. A uses fictional data. B allows approved pilot operations with test billing and separately funded supplier costs. C gates paid service, one active model per business, separate Flex verification, one gateway and provider refund reconciliation. Console refund initiation and live cold outreach stay outside V1.

# 1. Purpose

These are provisional contracts by [stage](../01-product/V1_SCOPE.md#stage-matrix). Use [business rules](../02-domain/BUSINESS_RULES.md) for authority, the [PRD](../01-product/PRD.md) for workflows and [database design](DATABASE_DESIGN.md) for candidate record constraints. Freeze only after the relevant policy and evidence review.

**Role checks.** Use the [role permissions by phase](../../PROGRESS.md#role-permissions-by-phase) for every read, change and retry. Check [separate permissions](../../FEATURE_LIST.md#separate-permissions-by-phase) independently. A masked Reviewer flag cannot update the original result, approve content or restore permission. The caller has no staff session. Require proof for private actions and accept a clear stop without it.

**Provider changes (F11M, F11N).** List supported choices and masked readiness under the current environment and scope. Require Platform Admin with MFA, expected revision, target service, reason and effective time for changes. Validate the independently verified account and [all approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase). A lower quoted price grants no permission. Reject stale changes, unsupported combinations and cross-business accounts. Never accept credentials or arbitrary provider URLs from the form. Apply [the selected account](INTEGRATIONS.md#provider-selection) to new work and resolve late results with the original binding.

**Admin authority.** Apply the [phase responsibilities](../../PROGRESS.md#admin-responsibilities-by-phase) to reads, edits and repeated submissions. A platform policy change needs the scoped platform grant. A business setting change needs a current business membership and the exact owner or manager permission. Apply separate checks for operations, finance, privacy and restoration. Do not accept another business’s settings or grant a customer data read through a platform reference.

**Admin settings.** Read the [effective limits and choices](../05-operations/CONFIGURATION.md#who-controls-each-setting) for the authenticated business. Return the current revision, permitted range, units, origin and blocking reason. Keep platform edits separate from owner and delegated manager changes. Validate all choices again on save and use. Reject stale edits without overwriting the current revision. For example, a manager changing F06G after a stricter F11G revision must review the new window before saving. Recheck current restrictions again at dispatch.

- Phase 1 uses the same source and purpose identifiers in lead entry and CSV review. Retired values remain readable on prior records. Enforce current invitation and file limits, including when accepting an invitation or saving an earlier preview.
- Phases 2–10 validate the approved action and voice, staff coverage, time slot, callback policy and funding at the point of action. Recompute availability after changes. Never accept a time solely because it was in an earlier list.
- Phases 11–12 preserve the original measurement period, accepted plan, invoice and payment evidence. A settings change cannot manufacture an outcome, permission or payment.

**Calling languages.** Use the [language schema](DATABASE_DESIGN.md#46-language-schema). Resolve labels to canonical codes for manual leads and imports. Flag unknown values for review. Keep a known preference separate from permission to call. Check current language readiness again when starting a call, switching languages or placing a requested callback. Retired codes stay readable on history.

**Contract for each feature.** Before implementing an affected endpoint, merge its entries in §§3, 7, 8 and 12 into one versioned contract. Proposed approach uses Zod as the validation source with a generated OpenAPI 3.1 document. Check one operation ID per method and path, authenticated actor, tenant scope, allowed fields, expected revision, evidence references, idempotency and every error and pending outcome against §§10–11. Verify examples against that contract. Provider examples in §5 are outbound dependencies. Freeze only the contract for the reviewed feature. No generated schema or running endpoints are claimed.

# 2. API conventions

**Access email.** For F04C, F04D and F04H follow the [Resend flow](INTEGRATIONS.md#staff-email-through-resend). Authorize the issuer and requested role before saving an invitation. Opening a link is read-only. On explicit acceptance, bind the matching OTP-verified email after any required MFA, recheck the current invitation and seat, and commit one membership atomically. Delivery callbacks can update only email status. Keep the email job independent of session revocation.

**Local API today.** [Authentication routes](../../apps/api/src/routes/auth.ts) provide public signup, password login, current user, refresh and logout. Team membership reads and writes and [employee operations](../../apps/api/src/routes/employees.ts) check business scope and permission. The local flow uses [Argon2id](../../apps/api/src/auth/password.ts), HTTP-only access and refresh cookies, rotating refresh tokens, request rate limits and [CSRF checks](../../apps/api/src/auth/middleware.ts). The default account store is temporary. Earlier demo endpoints use a separate test session. See the [Phase 1 access review](../../PROGRESS.md#authentication-and-rbac).

**Upgrade boundary.** Resolve the same user and active membership after verification. Keep the session and permission interfaces stable. Issue privileged access only after required factors pass. Require explicit acceptance for new memberships. Recheck active business, assignment and allowed fields at each operation. Keep logout and membership changes effective across open sessions.

**Staff authentication.** Apply the [sign-in rules](../02-domain/BUSINESS_RULES.md#staff-authentication) before granting access. Keep the challenge separate from customer call verification. These are proposed operations.

| Operation | Required behavior |
|---|---|
| Request or replace email OTP | Return the same acknowledgement for eligible and unknown addresses. Limit requests by address and source. Enforce a cooldown. Issue an unpredictable six-digit code for five minutes, bound to this attempt and purpose. Invalidate the previous code on replacement. |
| Verify email OTP | Limit guesses across requests and replacements. Reject expired, consumed or mismatched codes. Consume once atomically. Return only the next allowed step. Keep invitation acceptance and privileged access locked until their prerequisites pass. |
| Enroll or verify an authenticator | Resolve required factors from the current or invited role on the server. Confirm first enrollment with the app. Check the time-based code with a maintained TOTP library. Reject replay, limit attempts and prevent email-only replacement of an existing factor. |
| Recover access | Require an independent authorized decision. Block privileged access during review. On approval revoke sessions and old enrollment, notify the user and require fresh OTP and app setup. Never change grants as part of recovery. |

Issue a new secure HTTP-only session after successful sign-in. Rotate the session after completing an additional factor. Protect cookie-based writes against forgery. Recheck the required factors on scope changes and privileged requests. Verify logout, renewal, expiry and revocation across sessions. Never log OTPs, pairing material or raw session tokens.

**Role-based access control (RBAC)** checks the current business, grant and assignment on every request, including retries. Select allowed fields before serialization. An assigned representative cannot receive private audit fields, notes or backup names. Apply the same checks to list, detail, history and any approved export.

Use `/v1` as the application prefix. Publish the OpenAPI document from the validation schemas. Use JSON except for file uploads. Browser requests use staff sessions and role checks. Voice tools use separate credentials, a trusted interaction ID and a scoped session. The model cannot pick an arbitrary contact, phone number or transfer destination.

Require an `Idempotency-Key` on business mutations. If a voice tool cannot set a dynamic header, the adapter derives a key from the trusted session, action and proposal version. On exact replay reauthorize the caller and return the immutable original action receipt, with a separately labelled current status when permitted. Use `409` for conflicting versions, `422` for unresolved inputs, `403` for blocked actions, `202` for pending confirmation and `503` for unavailable dependencies. A pending response never authorizes a spoken promise.

# 3. Application routes

| Method and route | Input → result |
|---|---|
| `GET /admin/languages`, `POST /admin/languages`, `PATCH /admin/languages/{locale}` | Authorized platform administrator. List or add canonical codes. Show impact before disabling. Check revision, grant and reason. Audit the result. |
| `GET /businesses/{id}/languages`, `PUT /businesses/{id}/languages` | Return selectable languages, current choices, one default and blockers for this business. Only an authorized manager can change its selection. Reject stale revisions, disabled additions and a default outside the selection. |
| `POST /leads/imports` and `GET /leads/imports/{id}` | CSV plus source and purpose → import ID, row counts and rejection reasons. `POST /leads/imports/{id}/commit` saves accepted rows. |
| `GET /contacts/{id}` and `PATCH /contacts/{id}` | Authorized contact → masked timeline, open tasks and current version. Require the current version and a reason for edits. |
| `POST /offers/{id}/publish` | Approved content for each language in the release, dates and price records → immutable published version. Reject missing fields and expired offers. |
| `POST /voice/start` and `POST /voice/end` | Trusted provider identifiers → bind or close the session. Start returns language and permitted public context only. |
| `POST /voice/answer` and `POST /voice/qualify` | Session, topic and language → current approved answer. Confirmed customer need and timing → qualification result and explanation. |
| `POST /voice/opt-out` | Session and reason → 200 only for committed suppression with independently recoverable evidence, 202 for confirmed emergency capture pending replay, 503 for unverified capture. Never require customer verification. |
| `POST /callbacks/preview` and `POST /callbacks` | Wording and proposed time → normalized slot and read-back. Confirmed proposal → funded callback, objective set, current revision and reservation receipt. Reject an unfunded proposal before promising anything. |
| `PATCH /callbacks/{id}` and `POST /callbacks/{id}/cancel` | Expected revision, new agreed proposal and funding or scoped cancellation evidence → replacement revision or objective dispositions. Never edit an attempt or job directly. |
| `GET /availability` and `POST /appointments` | Date range and duration → zero, one or two times on the shared calendar. Confirmed slot token → calendar-backed booking or pending review. |
| `PATCH /appointments/{id}` and `POST /appointments/{id}/cancel` | Verified session and current version → reconciled change. Accept staff attendance updates separately from schedule changes. |
| `POST /voice/handoff` | Session, reason and language → approved queue and transfer ID, or a staffed alternative. Confirm the bridge through provider evidence. |
| `GET /tasks`, `PATCH /tasks/{id}`, `GET /calls/{id}` | Owner and due filters → work queue. Save ownership and resolution. Present call details according to role. |
| `GET /reports` and `GET /usage` | Date range, workflow, source and language → funnel counts, latency, transfer outcomes, cost and cap utilization. |

# 4. Example requests

## POST /v1/callbacks

This separate test case uses a corrected time of **6 pm**. It is independent of Kavya’s 5 pm example.

After the caller corrects five to six, the preview resolves Wednesday, 23 December 2026 at 6 pm IST. The assistant reads it back in the chosen language. A clear yes submits the saved proposal with staff proof and agreement evidence. The example boolean alone cannot authorize the action. The server verifies it belongs to the session and has not expired.

```http
POST /v1/callbacks HTTP/1.1
Content-Type: application/json
Idempotency-Key: int_42-callback-proposal_8

{
  "session_id": "int_42",
  "proposal_id": "proposal_8",
  "enquiry_id": "enq_7",
  "proof_ref": "proof_42",
  "agreement_ref": "agree_8",
  "objective_refs": ["demo_1"],
  "confirmed": true,
  "expected_version": 2
}
```

```json
{
  "callback_id": "cb_17",
  "receipt_id": "receipt_17",
  "objective_ids": ["demo_1"],
  "reservation_id": "reserve_17",
  "reason": "agreement_and_funding_verified",
  "next_action": "view_status",
  "status": "scheduled",
  "version": 3,
  "due_at": "2026-12-23T12:30:00Z",
  "timezone": "Asia/Kolkata",
  "language": "hi-IN"
}
```

## POST /v1/voice/opt-out

The authenticated session supplies the phone binding. Never accept a model-selected target number.

```json
{
  "session_id": "int_63",
  "reason": "customer_requested_stop"
}
```

**Outage behavior.** Stop pitching immediately. Use the trusted session binding and the original operation key across retries, including emergency replay. If independent capture or primary commit is uncertain, close dispatch and follow the [emergency recovery protocol](SYSTEM_DESIGN.md#45-dispatch-recovery-gate). A confirmed queue capture returns 202 with `status = pending_reconciliation` and an opaque request reference. Uncertain capture returns 503 with `status = capture_unverified` and triggers an incident. Neither response claims suppression was saved or reports a cancellation count. Only a confirmed durable receipt permits the normal spoken acknowledgement. Never queue a replacement sales call.

**Example receipt after commit**

```json
{
  "receipt_id": "stop_91",
  "sales_calls_blocked": true,
  "callbacks_cancelled": 1
}
```

## POST /v1/appointments

Pass a confirmed, unexpired slot returned by the availability service. Validate staff proof and server-bound agreement under §10. Before booking or moving, check the staffed team, named backup and shared capacity for that interval. Recheck on confirmation. If coverage is lost after submission protect the interval and send the external result for review. A bare confirmation flag is insufficient. A `202` response means the calendar result is uncertain. The assistant may promise a status check only if it has actually created a task.

```json
{
  "session_id": "int_62",
  "slot_token": "example_slot_sat_11am",
  "confirmed": true
}
```

# 5. External services

**Sarvam.** Use the server-side workspace key in `X-API-Key` against `https://apps.sarvam.ai`. Store the organization, workspace, app version and telephony connection separately for staging and production. Paths below use short placeholders for those IDs.

| Provider API | How the adapter uses it |
|---|---|
| [Create inbound deployment](https://docs.sarvam.ai/voice-agents/api/deployments/create) · `POST /api/app-authoring/v1/orgs/{org}/workspaces/{ws}/deployments` | Bind the published app and inbound number. Set the timezone and coverage schedule. Use a saved webhook configuration and test the after-hours path. |
| [Place one call](https://docs.sarvam.ai/voice-agents/api/instant-outbound/create) · `POST /api/outbounds/v1/orgs/{org}/workspaces/{ws}/outbounds` | Send `app_config` with version and connection, `user_config.user_phone_number` and callback metadata with the internal dispatch ID. Save `attempt_id`. Acceptance does not mean the call connected. |
| [List attempts](https://docs.sarvam.ai/voice-agents/api/analytics/attempts) · `GET /api/analytics/v1/{org}/{ws}/{app}/attempts` | Poll a bounded time range with pagination to reconcile missing or disputed outcomes. Match the attempt ID and, for connected calls, interaction ID. Verify instant-call coverage on the actual workspace. |
| [Agent HTTP tools](https://docs.sarvam.ai/voice-agents/build/tools/https-tool) | Attach `on_start` and `on_end` to session endpoints. Configure authenticated live tools for suppression, lookup, scheduling and handoff. Test interruptions while a tool runs. |

**Receiving events.** Implement `POST /v1/hooks/sarvam/inbound` and `POST /v1/hooks/sarvam/outbound`. For saved inbound webhook configurations, verify the provider’s signature over the timestamp and raw body before parsing. Enforce a replay window, scope deduplication by environment, verified provider account, deployment, interaction and stable event identity (include revision when multiple updates of a type are possible), save the minimum receipt, then return success. For instant outbound, use the attempt ID. Until equivalent authentication is proven, treat its webhook only as a prompt for an authenticated lookup. Never allow unverified events to dial, unblock, disclose or confirm a booking. [Inbound payload and signing](https://docs.sarvam.ai/voice-agents/api/deployments/webhooks/webhook-payload) · [Instant outbound payload](https://docs.sarvam.ai/voice-agents/api/instant-outbound/webhook-payload)

**Google Calendar.** Against `https://www.googleapis.com/calendar/v3`, use `POST /freeBusy`, `POST /calendars/{id}/events` and `GET`, `PATCH` or `DELETE /calendars/{id}/events/{eventId}`. Use restricted OAuth access and a provider-valid event ID derived from the booking. Verify time zones, conflicts, deleted events and expired credentials. [API reference](https://developers.google.com/workspace/calendar/api/v3/reference) · [Client-generated event IDs](https://developers.google.com/workspace/calendar/api/guides/create-events)

**Carrier screening.** Define an internal `checkEligibility` adapter that accepts a phone reference, purpose, route, evidence, local time and channel. Require an allow, block or unknown result with reason, expiry and audit reference. Use the signed provider agreement to implement its actual API or approved screening process. A stale export or missing integration never defaults to allow.

# 6. Contract tests

Use the [module-scoped transaction runner](ADR_001_MODULAR_MONOLITH.md) and [ordered locks](DATABASE_DESIGN.md) on every mutation. Reserve voice capacity using [pool admission limits](../05-operations/CONFIGURATION.md). Reject exhausted ordinary work with a bounded 503 instead of indefinite queuing. Opt-out takes the emergency path on database acquisition failure. Internal worker health must distinguish process liveness, recovery activity and dispatch readiness. No browser or voice route may open the gate.

Test 200, 202 and 503 opt-out paths, loss of the initial response and replay with the original key. After recovery, preserve the original intake outcome and show the committed suppression receipt as current status when verified. A 503 without a durable receipt cannot be replayed as a success. Reconcile by the original operation key. Do not cache an interim error as final success.

Replay every write with the same key, simulate a stale version and deny a cross-contact request. Validate all webhook types against test fixtures. Review [Project Status](../06-planning/PROJECT_STATUS.md) for the required results.

# 7. Platform and business billing contracts

Apply the /v1 prefix, staff session, role checks, version checks and idempotency rules above. URLs in this table are API contracts. The browser routes live in [UX design](../03-design/UX_DESIGN.md). Resolve the selected business from a verified active membership on every /billing call. Ignore client-supplied tenant overrides. No platform route returns sales conversations. Return the accepted price, allowance and rounding terms for the requested period. Customer-count milestones, proposed prices and supplier invoices cannot grant minutes or trigger a customer charge.

**Planned Flex contract.** Keep owner-only recharge orders distinct from monthly invoices. Return posted, held and available INR, daily spend and ordered transaction history within the permitted scope. Verify the signed provider result against the saved business, order, payment purpose, amount, currency and merchant. Deduplicate the provider transaction and credited order. Never grant a billing term for a deposit. Require owner confirmation and recheck seats and outstanding funds at a change boundary.

| Scope and routes | Contract |
|---|---|
| Platform · GET /admin/dashboard | Counts by business and subscription state, paid recurring revenue, collected amounts, refunds, outstanding exceptions, quota alerts and gateway health. Separate sandbox totals. |
| Platform · GET and POST /admin/businesses, GET /admin/businesses/{id}, POST /admin/businesses/{id}/access | Create business with pending initial owner invitation, inspect aggregate usage and entitlement reasons, suspend or restore with reason and expected version. |
| Platform · GET /admin/subscriptions and /admin/subscriptions/{id} | Read accepted model, feature limits, terms, invoices and owner-requested cancellation. No switches or manual payment controls. |
| Platform · GET /admin/gateways | Return environment, masked account and configured provider health only. |
| Platform · GET /admin/invoices, /admin/payments, /admin/gateway-events and /admin/audit | Scope by business, date, gateway and status. Redacted, paginated records. |
| Finance · POST /admin/payment-attempts/{id}/reconcile | Check the original account and apply verified outcomes including provider refunds. No refund initiation. |
| Owner · GET /billing/summary, /billing/invoices and /billing/invoices/{id} | Current term, grants, quota usage, renewal, outstanding balance, monthly fee, applicable rate or allowance, and scoped invoice details. Restrict receipts to the current business. |
| Owner · POST /billing/checkout, POST /billing/invoices/{id}/retry, GET /billing/attempts/{id} | Server resolves published price and currency, reuses the open invoice, creates one hosted session or returns the existing attempt. Retry only after definitive failure. Pending returns 202. |
| Owner · POST /billing/changes/preview, POST /billing/changes, DELETE /billing/changes/{id} | Only cancellation is supported. Preview access cutoff, schedule end-of-term cancellation or withdraw before cutoff. Use expected subscription revision and recalculate on commit. |
| Gateway · POST /hooks/billing/{accountRef} | Resolve environment and configured gateway account on server. Authenticate event against raw body before trusting it. Deduplicate by account and external event ID. Persist receipt, then reconcile against tenant, attempt, invoice, amount and currency. |

For a checkout return, read attempt state only. Apply entitlement changes from verified provider evidence. A timeout returns pending, a stale or duplicate open change returns 409, an unauthorized action returns 403, and an invalid feature or limit returns 422. Return 404 for inaccessible cross-business objects. Keep redacted request IDs on audit entries.

**Contract checks.** Replay webhook, duplicate checkout, late failure after settlement, invalid account, wrong currency, mismatched tenant, renewal after cancellation, simultaneous seat additions and repeated provider refunds. Check database invariants alongside HTTP responses.

# 8. V1 rehearsal, assignment and optional booking confirmation

| Method and route | Contract |
|---|---|
| POST /script-versions/{id}/rehearsals | Manager selects a revision, language and case. Use the configured model for draft answers. Link verified staff-line results separately. Return actual evidence or a pending reason. A preview has no permission to perform an action. |
| PATCH /tasks/{id} | Transfer to an active member in the same business with expected version and reason. Update the linked open work ownership atomically. Preserve deadline, booking and callback IDs. Stale edits return 409. |
| POST /voice/booking-confirmation-choice | Optional. Resolve appointment, verified number and business from the trusted session. Require confirmed revision, exact purpose, channel, language, decision and evidence reference. Positive consent creates at most one pending delivery. Missing evidence, refusal, blocked or disabled state means zero sends. |
| GET /appointments/{id}/confirmation | Authorized staff may read safe delivery status for this appointment. Hide the control when the option is disabled. |
| POST /hooks/confirmations/{accountRef} | Optional provider delivery events. Authenticate, map the configured account and message reference to the correct business, deduplicate and update delivery state only. |

Test disabled and declined choices, shared phone, stale booking revision, late stop, duplicate yes, duplicate receipts, timeout and cancellation before dispatch. No endpoint may create a sales callback from a message result. An unknown delivery waits for reconciliation.

## AI employee context and rehearsal

**Planned contracts after draft storage.** Bind each turn to the server-selected business, employee revision, staff session and locale. Return streaming text, a final state, safe source references, usage and elapsed time. Index approved documents asynchronously. Scope retrieval before ranking. Expose only approved tool signatures. Bind write confirmations to the exact choice and current permissions. Return a receipt or an explicit pending state. An adapter or MCP result never grants authorization. Keep test records separate and reuse the text contract for voice. See [implementation phases](../../PROGRESS.md#phase-3).

**Current gap and first contract.** The [client](../../apps/web/src/features/employees/ChatTab.tsx) supplies up to ten earlier messages. The [handler](../../apps/api/src/routes/employees.ts) matches only the latest message. For the [chat tasks](../../PROGRESS.md#chat-readiness), load authorized conversation history and reject stale versions. A prior message cannot prove identity or tool success. Distinguish a proposed action, awaiting confirmation, pending verification, verified completion and failure. Preserve the same booking reference when retrying only the lead update.

**F05E proposed operations.** The existing chat response includes a title, type and preview. [Stage 3](../../PROGRESS.md#phase-4-rag-subtasks) needs the actual supporting text, its version and location. A permitted member adds a source, requests a refresh, reviews a version or changes an employee grant. Return job status separately from approval and search eligibility. Repeated refresh requests must not duplicate work. For a query, resolve the business, employee revision and audience on the server. Return approved passage text to the model and a permission-checked citation to the tester. Recheck access on citation open. Disablement takes effect before physical cleanup. See the [storage design](DATABASE_DESIGN.md#phase-4-knowledge-storage).

### Tool permissions

These are proposed operations in Phases 4–7. Start with reads. The server checks the business, employee revision, tool grant, record, permitted fields and purpose on each attempt. An authorized manager can select tools within a business grant. A text prompt cannot extend that grant.

| Proposed operation | Required decision |
|---|---|
| `searchKnowledge`, `getBusinessInfo` | Return current, approved material for this audience only. Include the supporting source. |
| `getAvailableSlots` | Show bookable times without exposing other customers or calendar details. |
| `getLead`, `getBooking` | Verify the caller and record relationship, or require an authorized staff assignment. A phone match alone is insufficient. |
| `createLead`, `updateLead` | Confirm identity and intent as appropriate. Limit fields, check consent and duplicates, and preserve existing stops. |
| `createTask`, `scheduleCallback` | Require a permitted reason and staffed destination. Confirm callback time, channel and permission. Recheck stops before dispatch. |
| `bookAppointment` | Read back the exact time, require confirmation, recheck availability and use a single booking receipt. |
| `transferToHuman` | Check staff coverage. Share minimum context and offer a permitted fallback if the transfer fails. |
| `recordOptOut` | Act immediately without a login, identity challenge or sales confirmation. Persist suppression or escalate failure and block further selling. |

For example, use approved knowledge to explain the fee and a verified live lookup to answer “Has my invoice been paid?” A chat reply cannot certify payment. [Manual checks](../06-planning/MANUAL_TESTING.md#employee-journey-checks) cover revocation, replay and boundary cases.

### Local employee routes

**Current local API.** The [employee endpoints](../../apps/api/src/routes/employees.ts) use the authenticated owner or manager’s business. The client cannot choose another business. [Shared validation](../../packages/contracts/src/employees.ts) covers the editor fields.

| Method and path | Current result |
|---|---|
| `GET /v1/employees` | Current and archived drafts for this business, including their latest configurations. |
| `POST /v1/employees` | A new ID and hiring brief create a paused employee. Repeating the same hire with the same ID returns the existing employee. |
| `POST /v1/employees/:id/chat` | Requires `employees:read` and the request protection used for POST. Matches keywords against saved training content and script rules. Returns a reply, citations, possible outcome, stop flag and latency. No external call or persistent opt-out. |
| `PUT /v1/employees/:id` | Save the full draft at the expected revision. The original hire and mode stay fixed. Archive and restore use this same update. |

The local [role policy](../../packages/contracts/src/auth.ts) grants both employee permissions to Owner and Manager. Listing and chat require read access. Hiring and editing require `employees:write`. A saved connector is a draft setting. Require separate authorization for live connections.

A denied role receives 403. An update outside the business returns 404. Conflicting changes return 409 and invalid fields return 422. No endpoint here calls a customer, publishes a revision or charges a business.

Proposed contract for [D12–D13](../03-design/UX_DESIGN.md#13-ai-employee-setup). Use one saved revision for both a single answer and a full [rehearsal scenario](../01-product/PRD.md#910-script-rehearsal-and-publication). The server derives business and manager access from the current session on every read and write. Reject cross-business references. A test request cannot select a provider, destination number or real enquiry.

| Operation | Inputs and expected response |
|---|---|
| Save draft | Supply the expected revision, job, offer, fact and rule references, localized steps, sample choices, input mappings, allowed actions and outcome fields. Return the saved revision and field-level blockers. A conflicting edit requires a fresh comparison. Keep the approved revision intact. |
| Try an answer | Accept a staff question, selected language and saved draft. Return the rendered answer and supporting approved fact revisions, or a reason for staff review. Apply audience, effective dates and withdrawals at evaluation time. Never interpolate a staff-only value or an unresolved field. |
| Rehearse | Compare expected and actual wording, read-back and supported actions for this revision and language. Record observed timing only. Require an approved staff interaction and matching saved evidence for a phone or action result. A preview cannot generate a receipt. |
| Review a draft | Match evidence to the same draft and dependencies across all four scenarios per release language. Recheck validity, outstanding conflicts and content approval authority. Return blockers or record reviewer, version, scope and effective period. A stale result cannot approve a replacement draft or activate a route. |

**Example check.** Bind `course_fee` to the selected offer’s approved amount and unit, and `tax_wording` to its localized tax statement. With an expired tax statement the answer defers to staff. With a fresh statement, a fee enquiry can return the approved wording. A request for a discount still follows the restriction. No rehearsal creates a real handoff.

# 9. Integration contract boundaries

Pause and resume are controlled state changes. Preserve promised work and staff coverage. Before resuming, verify current approval, restrictions, schedule and funding for each affected request. A missed call may create staff work but cannot create dialing permission.

- Keep local API types independent of carrier and CRM payloads. Use stable entity IDs, expected revisions, correlation IDs and request keys. Imports may carry source record keys. Display ambiguous external identity in import review rather than merging on phone alone.
- Use trusted provider accounts to resolve tenant scope. Verify incoming events before applying changes. Return a receipt for a recognized replay. A delayed event cannot undo a newer cancellation or suppression.
- Publish committed changes to the internal outbox using the [event example](INTEGRATIONS.md). Keep payload schema version separate from the revision of the affected object. Downstream delivery status never replaces the original action receipt.
- V1 has no public customer webhook management API, external plugin execution endpoint or MCP server. Authorize future tools through the same services as staff actions. Never accept client-selected business IDs as sufficient authorization.

# 10. Action and acceptance trace · provisional design review

[Business rules](../02-domain/BUSINESS_RULES.md) and [decisions](../06-planning/BUILD_READINESS.md) precede schema and API freeze. The following candidate operations fill gaps in §§3,7,8. Existing routes remain authoritative where named. New operation names describe contracts for review only. No implementation or authorization is implied. Screen codes refer to [Stitch](../03-design/STITCH_GEMINI_MASTER.md). Review IDs point to [the scenario register](../06-planning/PROJECT_STATUS.md#11-independent-review-register). R1–R7 are business rules.

All tenant operations derive the current business and actor from a verified session or authenticated deployment. On every write check scope, target association, expected revision and operation key. Bind the request fingerprint to actor, action, object and purpose. An exact replay preserves the original receipt. Read current state separately under current grants. Check access before replaying private data. A changed payload using the same key conflicts. Never reuse an operation key across businesses or environments.

| Surface and operation | Authorized actor and inputs | Rule, affected record and success | Failure and expected test |
|---|---|---|---|
| D11 accept invitation, switch business, revoke membership | Invited identity and bound invitation, active member, or owner or delegated manager acting on a non-owner respectively | R1–2. Verify issuer, intended email, required factors, expiry and seat allowance. Refresh context, invalidate prior cache and reassign work | Reject stale invitations and last-owner removal. Revoke immediately on loss of access. H05, BIL01, BIL03 |
| P01–03 create business, invite initial owner, suspend or restore | Platform grant, reason and business revision | R1, R7. Create pending owner or audit independent access change. Show affected work | No lead visibility or silent renewal change. Payment never lifts suspension. H11–12, BIL08 |
| D12–14 save settings, configure route, preview and publish offer, withdraw | Manager edits local settings. Require publication permission, review evidence and staff tests. Platform Operations verifies the route. | R1–2. Bind line, queue and calendar. Activate a tested revision and record audit. Withdraw stops use immediately | Invalid revision or route cannot activate. D14 remains read-only to business users for provider provisioning. M01, C02, T09 |
| D13 rehearsal | Manager, immutable draft and locale | Actual draft output and separate approved staff-line evidence. No customer activity or billing. | Missing evidence stays pending. Critical failures block release. M01, Status §7 |
| D15–17 list, search, manually add, import, correct and assign | Managers create, import and assign leads. Representatives can view assigned records, make permitted corrections with evidence and request transfer. Check source, purpose, link, version and reason. | R4. Preview conflicts and commit validated enquiry associations. Audit manual changes | Ambiguous links require review. Reimport never reinstates outreach. H02, H09, T01 |
| E05–06 · Check callback eligibility and cap | Authorized staff, scoped request | Return the blocking reason and permitted next step. No unsolicited dialing. | Check the stop and funding rules before dispatch. T12 |
| D03 start, public answer, language switch, end | Authenticated provider, deployment, interaction and current language | R1. Bind call and incoming hold. Return approved public answer. End closes session after pending actions are tracked | Untrusted route quarantined. Lost end triggers status lookup. C02, T08–09 |
| D03–04 verify, read context, qualify | Authorized staff records approved method reference, permitted action and expiry. Bound session can request scoped facts | R2. One subject and minimum evidence-backed result. Qualification requires confirmed need and configured criteria | Expiry, changed speaker or unauthorized verifier hides history. C01, T08 |
| D02, M02, M05, M06, E03 staff stop or voice opt-out | Authorized staff with scoped phone link or trusted voice session. No caller verification | R3. Same immediate block operation and status receipt, invalidated jobs and pending-leg review | Missing binding triggers incident, never a guessed target. 202 or 503 remains paused. H10, C03, T04 |
| E03 eligibility restoration review | Independent permission-review grant only after project D12 approval. New evidence and reviewer identity | R2–3. Record a separate decision and re-evaluate policy. No job created | Disabled by default. QA flag, imported consent and inbound calls cannot unblock. H11 |
| D02, E01, M02–03 preview, save, replace, cancel or resolve callback | Session with staff proof or authorized staff with recorded request, objective, proposal and revision | R4. One callback per enquiry. Require explicit consolidation, fund replacement and record objective-level dispositions | Reject stale proposal and ambiguous time. No success without committed receipt. H03, T05–07 |
| E06–08 due work and attempt lookup | Worker with current generation, lease and policy decision | R5. Reserve phone for the distinct attempt. Allocate from the existing reservation. Reconcile usage and definitive result | Stale or blocked work skips. Unknown holds phone and units. Only a verified no-answer may qualify under approved retry policy. C04–05, C07, ARC02–04 |
| D04–06, E02, M05 availability, book, move or cancel | Public availability. For mutations require staff proof, scoped slot token or current appointment and agreement | R6. Slot token binds calendar, interval, customer, session, objective, applicable promise revision and expiry. Verify coverage, provider event and local commit then return booking and separate closure result | Overlap refreshes. Unknown holds interval and matching callback. A later cancellation never reopens callback. H04, T07, T11 |
| D05, D08 optional message choice, withdrawal and status | Verified caller via trusted session, approved template and exact booking revision. Staff view safe status | R6. One independent affirmative choice permits one submission. Withdrawal suppresses unsent work | No retry on unknown. Flag obsolete delivered summary. M02, Status §7 |
| D07–08, M04 attendance and task disposition | Assigned staff, expected revision, evidence and reason | R6–7. Record attendance after demo, correct by appended evidence. Resolve only authorized task | Stale changes conflict. Cancellation cannot become a no-show. H06–08 |
| E04, D07 transfer, accept task, reassign and escalate | Consenting caller via tool, staff or deadline worker | R7. One verified bridge or an owned review item. Preserve deadline on transfer | No second automatic dial. Timeout, voicemail and disconnect are separate. H06, T10 |
| D09–10 masked review, flag and adjudicate | Reviewer for masked flags. Separate correction permission for disposition. | Preserve evidence, original result and reason. Assign review and append correction | No access to restoration, private exports or source edits. M04, H11 |
| D01, D06, D20, M01 dashboard and cohort reports | Authorized business role within allowed scope and filters | Aggregate original enrollment, assigned arm, attempts, attendance and attributable cost separately | Suppress unknown sales totals. No immature cohort uplift or double counting. H07–08, M05 |
| P06, P08 subscription, invoices, audit and reconciliation | Platform Admin reads masked health. Platform Finance checks the original merchant and attempt. | R7. Verify account, amount and environment. Append settlement or refund evidence | Unmatched, excess or late captures quarantined for finance. H13, BIL04–08 |
| B01, B03–05 invoice, usage, checkout, retry, cancellation or withdrawal | Business owner, selected business, invoice, term and current version | R7. Hosted session, verified settlement, immutable grants or effective cancellation at boundary | Pending attempts cannot retry. Stale cutoff rejected. H12–13, BIL01–08 |
| Outbox delivery, replay and incident status | Scoped consumer or recovery operator using original operation and source references | R3, R5. Deduplicate, reconcile, audit and project committed outcomes | Missing evidence keeps readiness closed. No operator force-open. ARC05, ARC10, C03 |

### Result handling

A successful mutation returns an opaque receipt, effective state, revision, reason and allowed next action. Pending results return a status reference. Status reads use the original scope and current authorization. A 401 requires fresh authentication, 403 denies the action, 409 requires a fresh revision or corrected key, 422 requests clarification and 503 means the dependency or capture is unverified. Never automatically repeat an uncertain external action. A pending 202 allows lookup only. A blocked 403 cannot be corrected by rephrasing a prompt. Failed proof never prevents a stop.

Append actor, role, business, operation, object, revision, policy reference, outcome and masked reason to the audit trail. Keep receipt correlation separate from provider identifiers. Use [event consumers](INTEGRATIONS.md#8-cross-domain-event-checks-for-v1) and the [recovery playbook](../05-operations/RUNBOOK_RECOVERY.md) for deferred effects. Rehearse each row for unauthorized actor, duplicate, stale version, unavailable dependency and relevant language before freezing the contract.

## 11. Review contract for revisions and financial outcomes

The earlier request examples show a subset of the fields. The server resolves the following evidence from protected records. A client-provided flag, timer or retry count cannot override it.

| Operation | Authoritative result and failure behavior | Acceptance |
|---|---|---|
| Create or match enquiry | Reuse the active contact and offer episode. Genuine renewed interest after closure gets a new identity. A replay returns the original outcome. | AT-01, AT-02, AT-35, AT-E10 |
| Save or replace callback | Bind enquiry, current revision, destination association, proposed objective set, agreement and funding. Reject conflicts or insufficient allocation with a reason and existing safe status. An expressly refused time cannot run. | AT-05, AT-18, AT-E02, AT-E05–06 |
| Resolve objectives | Return each objective outcome and remaining purposes separately from appointment confirmation, cancellation of unsent jobs and external reconciliation. No “callback cancelled” response for a partially fulfilled request. | AT-06, AT-E01, AT-E03 |
| Authorize next attempt | Worker only. One attempt ordinal, policy version, current evidence, reserved share and phone occupancy. Never turn a repeated command or uncertain provider acceptance into a retry. | AT-07–09, AT-34, AT-E11 |
| Read billing summary | Show consumed, outstanding reserved, available and adjustments per unit and term. Distinguish funded work from permission for new work. Return grace reason and end only when approved. | AT-18–20, AT-E07 |
| Reconcile cash | Distinguish provider observation, actual capture, accepted invoice settlement and refund against the original capture. A repeated receipt is harmless. Two different actual captures require finance review. | AT-30–31, AT-E04 |

Session proof expires when the interaction ends. Dispatch uses the original verified agreement as evidence and fresh route, subject association, restrictions and authorization checks. It never reuses expired conversational access. Verify the answering person before disclosing details. See [the acceptance catalogue](../02-domain/BUSINESS_RULES.md#20-minimum-acceptance-scenarios).

## 12. Proposed action details for contract review

Sections 2, 10 and 11 apply to every operation. Scope the request to environment, business and authenticated actor. A write binds operation key, target, expected revision where applicable, effective policy, purpose and evidence references. Accept references only after resolving their source and scope. Every accepted change records a receipt, cause and audit evidence. Conflicting input on the same key returns 409 without mutation. No grant means no private receipt or status.

| Candidate path under /v1 | Actor and required evidence | Decision, exception and test |
|---|---|---|
| POST /enquiries | Assigned staff or authorized import, contact, offer, original source and source-event reference | Return original episode on replay. Reuse active pair, open fresh on genuine renewed interest. Ambiguous match goes to review. AT-01–02, AT-35, AT-E10 |
| POST /sessions/{id}/verification-attempts | Authorized verifier, bound session, candidate association, approved method, requested action and attributable check result | Only successful current evidence can issue scoped proof with issuer, issue and expiry. Public only on failure. No self-attestation by the model. AT-03–04 |
| POST /proofs/{id}/revoke | Verifier or trusted session lifecycle, reason and current subject | Invalidate private context on speaker change, expiry, disputed association or end even if a client disconnects. A repeated revoke stays revoked. Stop always available. AT-E08 |
| POST /restrictions/{id}/reviews | Independent restoration reviewer, renewed scoped permission, proof, reason, identified restriction and current policy | Retain the block unless approved. Reassess eligibility separately. Never revive jobs. AT-10–12 |
| POST /callbacks/{id}/resolutions | Authorized staff or source domain, current revision, objective IDs, outcome and verified evidence per objective | Return open purposes and disposition by objective. Retain unknown attempt holds. Reject unrelated evidence. AT-06, AT-E01–03 |
| POST /tasks/{id}/accept or /tasks/{id}/escalate | Current assignee accepts. Manager or authorized deadline worker escalates with cause, assignment revision and coverage check | Preserve deadline. Return current responsibility or visible coverage incident. Stale action conflicts. AT-17, AT-E12 |
| POST /purchases/evidence | Authorized sales reviewer, source sale and observation IDs, status, effective time, attribution and correction reference | Deduplicate observation and sale separately. Unknown evidence stays outside verified totals. Corrections preserve original arm. AT-24–26 |
| POST /admin/payment-attempts/{id}/reconcile | Finance grant, original merchant, invoice, actual transaction and provider evidence | Apply one settlement. Keep surplus cash, verified refunds and residual refundable liability per capture. Unknown stays held. No refund initiation. AT-30–31, AT-E04 |
| GET /operations/{id} | Current grant on original business and subject, filtered by field | Return original decision and separately timestamped current state. A pending booking may now be confirmed. A revoked actor sees neither. No new external effect. AT-15, AT-29, AT-37 |

For an uncertain first response, resolve the original operation before acting. An initial uncommitted failure is no evidence of success or permission to retry a side effect. For example, an accepted booking request can retain its original pending receipt while current status shows a confirmed event. Do not speak from stale receipt text. Keep field types, proof method and expiry, retention and route bindings provisional under BD01–05 and BD09.

## 13. Assisted number provisioning

**Proposed under BD19.** These are application responsibilities for contract review. No endpoint or provider integration is enabled by this document. Keep existing staff and platform screens. Use authenticated business scope on all reads and writes.

| Action | Authority and input | Acceptance or blocked outcome |
|---|---|---|
| Read setup | Current business owner or authorized manager | Masked line, verification state, capability readiness, reason and next action. Exclude documents, provider balances and credentials. |
| Start verification | Owner supplies approved details via secure intake. Scoped operator checks business and provider scope. | Fetch current requirements. Record a restricted reference and version. Only the provider can verify. Correction and expiry start a reviewed revision. |
| Create tenant scope | Authorized platform operations, approved parent account and environment | Record the existing or new subaccount binding once. Resolve uncertain creation before trying again. |
| Request rental | Authorized operator, accepted matching business verification, actual inventory, price approval, funding and request key | Check the one-line constraint, reserve exposure and record a pending operation. A repeated identical request returns the existing operation. Reject a changed payload or tenant mismatch. |
| Link and test | Operator selects an approved deployment and fallback | Check assignment and both call directions independently. Reconcile the actual application binding before activation. |
| Activate or restrict | Explicit platform grant, expected version, evidence and reason | Require current business, verification, number, route, funding and release gates. Restriction can take effect immediately. Restoration cannot redial. |
| Inspect supplier funding | Authorized finance scope for the actual paying account | Return currency, freshness, protected exposure and renewal risk. Reconcile a manual funding reference once. No provider top-up from customer checkout. |
| Authorize release | Separately authorized operator, exact rental, fresh approval, exit checks and reason | Require the release procedure. Never infer authority from subscription expiry. An unknown outcome freezes further changes. |

For each effect persist the actor, business, environment, account, action, resource, expected version, request fingerprint and correlation ID. Redact documents and secrets. Authenticate provider updates using the proven mechanism for that event type. If authenticity is uncertain, treat the event as a signal and verify by authenticated lookup. Never accept tenant identity from a body alone.

A timeout after a possible external effect returns pending review. Preserve supplier exposure and block a second purchase, conflicting assignment or release. Reconcile the original account, operation, inventory and charges. A stale callback cannot overrule a newer decision. Deny unauthorized reads without disclosing another business.

At callback acceptance, revision and dispatch include the [supplier funding check](SYSTEM_DESIGN.md#341-shared-provider-funds). Return an actionable service-unavailable reason without exposing another tenant's balance. A blocked proposal is unconfirmed. Keep accepted obligations visible and route missed work to a named owner.

**Contract tests** · Race two businesses against one parent balance, replay verification across environments, lose a rental response, deliver approval after suspension and replay a retired-line event. Exercise AT-E13–18 with the existing authorization, outbox and recovery checks.
