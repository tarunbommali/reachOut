# reachOut
## Product Requirements Document

Use the [phase contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts) to trace each feature to its owner and expected outcome. The [registered API](../04-engineering/API_SPECIFICATIONS.md#registered-routes) shows current availability. Text approval, voice evidence and paid traffic remain separate decisions. The [backend review](../../PROGRESS.md#phases) identifies what each phase still needs. A fresh owner [recovered the saved employee after restart](../06-planning/PROJECT_STATUS.md#employee-build-evidence) on standalone PostgreSQL. Still verify a real follow-up, a cited answer and one confirmed action before speech.

**Version:** V1  
**Status:** Proposed for implementation planning · Live pilot and pricing pending approval  
**Product Type:** Responsive web application and AI phone assistant  
**Primary market** · Indian businesses, starting with Telugu and Hindi

---

**Implementation status.** Check [the feature register](../../FEATURE_LIST.md#master-feature-index) for the scope of authenticated callbacks, local invitation acceptance and employee drafts. [Progress](../../PROGRESS.md) tracks outstanding approvals.

# 1. Product Overview

## 1.1 Product Name

**reachOut**

Staff see reachOut on the sign-in screen and in the workspace. Callers hear the name of the business they contacted and a clear introduction to its AI assistant.

## 1.2 Product Vision

reachOut helps a sales team answer enquiries in the caller’s supported language and keep the promises it makes over the phone.

Imagine calling a training centre on Tuesday. You ask for a call at 5 pm on Wednesday to book a demo. On Wednesday you finish work early, call the centre at 4 pm and book the demo yourself.

**What should happen at 5 pm?**

Your phone should stay silent.

Now imagine you also asked someone to explain the course fee. You still expect that answer. The team needs to know exactly which part of its promise remains open.

> **A customer should be able to continue a conversation in either language without starting again.**

The first pilot focuses on one business, one offer and one shared demo calendar. Follow the [twelve phases](../../PROGRESS.md#phases) and [completion checks](../../PROGRESS.md#manual-test-results). The [V1 stage matrix](V1_SCOPE.md#stage-matrix) defines what may run in isolated tests, in an approved business pilot and in paid service.

---

# 2. Problem Statement

A prospective customer might appear in a spreadsheet, call twice, speak to two representatives and receive a calendar invitation.

Each person on the team may know part of the story.

- The first representative wrote down “Wednesday at five.”
- The second booked a demo but missed the note about fees.
- The manager sees a completed call and assumes the enquiry is resolved.
- The owner sees three bookings but cannot tell who attended or bought anything.

A call log can show when someone answered. The team also needs to know **what the customer asked for, what is still due and who is responsible**.

reachOut connects those decisions across calls. Staff can explain why a callback is due, why another was cancelled and why a third must wait for review.

---

# 3. Target Users

## 3.1 Primary Users

The first intended customers are small businesses that sell through phone conversations and appointments.

A training centre is the pilot example. Its admissions team needs to answer questions about weekend classes, arrange demos and involve a person when a customer asks for an exception.

- **Owners** want to know what the service costs and whether it leads to attended demos.
- **Managers** need control over what the assistant says and which requests need attention.
- **Representatives** need the next action, its deadline and enough context to help.
- **Reviewers** need a safe way to identify incorrect answers and outcomes.

## 3.2 Callers

New prospects, returning callers and existing customers use an ordinary phone. They can ask public questions, switch languages, request a person or stop future sales calls without creating an account or installing an app.

## 3.3 Platform Users

Platform Admin onboards businesses. Platform Operations investigates service problems. Platform Finance reconciles payments and refunds. Each works outside the business sales workspace.

---

# 4. User Types

See the [user roles](../../FEATURE_LIST.md#user-roles) and [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase). Business Admin groups Business Owner and Manager. The owner needs explicit authority to work with customer records. Task ownership alone gives no administrative rights.

## 4.1 Business Owner

The owner manages access to one business at a time.

An owner can invite team members, change roles, review usage, open hosted checkout, view invoices and manage renewal or cancellation. An active business must retain at least one active owner.

## 4.2 Manager

A manager can configure the offer, approve content within their authority, assign work, set spending limits, inspect exclusions and review verified call results.

Non-owner staff administration and exports require explicit delegation. Subscription changes belong to the owner.

## 4.3 Sales Representative

A representative can work with assigned enquiries, accept transfers, record evidence, schedule a permitted follow-up and record attendance. A representative cannot override an opt-out or grant a discount outside approved terms.

## 4.4 Reviewer

A reviewer sees masked interactions and flags a disputed answer or outcome. The authorized team reviews the evidence before correcting the underlying record. Review access excludes customer exports, calling permission restoration and payments.

## 4.5 Customer

A customer chooses the language and can decline a pitch, correct a time, agree to a callback, request a demo or speak to a person. The customer decides whether separate follow-up requests can share a call.

## 4.6 Platform Administrator

An administrator sees service health and business-level summaries, invites owners, inspects service limits and can suspend or restore service with an authorized reason. This role gives no automatic access to contacts, conversations or business membership.

## 4.7 Platform Finance

Platform Finance checks supplier funds, applies approved plan and grace terms, reviews invoices and reconciles charges and refunds against the original gateway. Finance cannot initiate refunds, use owner checkout or browse customer histories.

## 4.8 Platform Operations

Platform Operations checks the managed line, rental, calendar connection and payment gateway account. Incident handling requires the applicable recovery permission. Operations cannot set commercial terms, reconcile money or browse customer histories.

## 4.9 Restricted actions

Check [separate permissions](../../FEATURE_LIST.md#separate-permissions-by-phase) for access recovery, audit, privacy decisions, renewed calling permission, content approval, publication, caller verification, outcome correction, purchase evidence, export and internal delivery retries. The Reviewer role alone allows masked review and flagging. A flag changes no underlying decision.

A staff user may belong to several businesses. Every action requires current authority for the selected business and record. See [access and membership](#911-sign-in-and-team-membership) for the invitation flow.

---

# 5. Core Product Rules

### Rule 1 · Keep businesses separate

Each business owns its customers, offers, permissions, calendar and obligations. Switching businesses clears the previous workspace.

### Rule 2 · A phone can be shared

Kavya and Ravi can use the same family phone. Neither may hear the other's enquiry history. Verify the speaker before private actions.

### Rule 3 · Keep one active enquiry per person and offer

Within a business, a second conversation about the same open enquiry continues it. Renewed interest after closure creates a new enquiry and preserves the earlier outcome.

### Rule 4 · Keep one active callback per enquiry

Changing the time revises the existing promise. Combining purposes requires the customer's agreement. Resolve each agreed purpose separately.

### Rule 5 · Protect the phone across enquiries

Only one outbound attempt may be active or unresolved for a business phone at a time. A new schedule cannot clear an uncertain earlier dial.

### Rule 6 · Confirm only what the business can deliver

Approved terms determine the price. Available funding protects a callback. A confirmed calendar entry and staffed coverage protect a demo. The assistant can propose an action and report the verified result.

### Rule 7 · One calendar means one demo at a time

Adding a host does not create another slot. A staffed team with a named backup must cover the appointment. The individual host may be assigned later.

### Rule 8 · Stop means stop

A clear request to stop sales calls applies to that number across the business, including other contacts using it. Accept the request without an identity check. A new upload, payment or inbound call cannot clear it.

### Rule 9 · Keep outcomes separate

An answer, a qualified enquiry, a booking, attendance and a verified purchase each require their own evidence.

The [confirmed decision register](../02-domain/BUSINESS_RULES.md#21-confirmed-decision-register) records the owner decisions. The [open decisions](../02-domain/BUSINESS_RULES.md#22-outstanding-decisions-and-release-evidence) identify policies and evidence still needed.

---

# 6. Product Goals

V1 should let a business team do the following.

1. Set up one offer, its approved answers, a phone route and a staffed fallback.
2. Rehearse the full conversation in every selected language before serving customers.
3. Answer public questions promptly and protect private customer details.
4. Take an agreed callback request and remember it across conversations.
5. Book a demo without competing for the same slot or triggering an unnecessary call.
6. Hand unresolved requests to a person who can act on them.
7. Explain every blocked call, missed promise and uncertain booking.
8. Compare attendance, staff effort and cost with human follow-up.
9. Give the owner clear usage and billing information before accepting payment.

---

# 7. Non-Goals

V1 excludes the following capabilities.

- Live cold calls, automatic prospect sourcing and marketing campaigns
- Full English conversations, voice cloning and autonomous negotiation
- Collecting course fees from callers or closing contracts on their behalf
- Multiple active offers, parallel demos and rotating queues in the pilot
- Self-service phone provisioning, browser calling and live agent builders
- Unrestricted CRM synchronization, arbitrary webhooks, unreviewed plugins and public MCP execution. Phase 6 covers one scoped CRM pilot and approved tool tests only.
- Automatic reminders, SMS fallback and unsolicited WhatsApp messages
- Multiple payment gateways, plan editing, automatic model changes, automatic overage and console refunds

One requested booking confirmation is optional and requires a separate release decision.

---

# 8. Primary User Journey

**reachOut · Hyderabad**  
**Offer** · Weekend Excel course  
**Manager** · Meera  
**Customer** · Kavya

This walkthrough uses fictional records. All times are in Indian Standard Time (IST).

### Step 1 · Prepare the business

The owner accepts an invitation and adds Meera. She sets up the course, approved fees, hours, transfer destination and shared calendar. She checks coverage and tests the scripts in both languages.

### Step 2 · Receive a question

On Tuesday, 22 December 2026, Kavya calls about the weekend course. She asks in Telugu whether she can attend a demo. The assistant answers the public question. Staff verify her before a personal commitment is made.

### Step 3 · Agree on a callback

Kavya needs to check her schedule.

> “రేపు సాయంత్రం ఐదింటికి కాల్ చేయండి.”  
> Please call me tomorrow at five in the evening.

The assistant reads back Wednesday, 23 December at 5 pm IST and the purpose of the call. Kavya agrees. reachOut checks permission and reserves enough usage before confirming.

**Meera sees** · Kavya · Weekend Excel · Arrange demo · Wednesday, 5 pm · Telugu

### Step 4 · Open today's work

At 3:55 pm on Wednesday, Meera sees three callbacks due and two demos booked. Kavya's callback is next.

### Step 5 · Continue in Hindi

At 4 pm, Kavya calls again.

> “हिंदी में बताइए। क्या शनिवार को डेमो है?”  
> Please explain in Hindi. Is there a demo on Saturday?

The assistant switches to Hindi. Staff verify Kavya again before discussing her earlier request. The team checks the calendar and confirms coverage with a named backup.

### Step 6 · Book the demo

Kavya accepts Saturday, 26 December at 11 am. At 4:05 pm the calendar confirms and reachOut saves the booking.

**Meera sees** · Saturday, 11 am · Demo confirmed · 5 pm callback cancelled because the demo is booked

### Step 7 · Check what is still owed

| What Kavya originally requested | Callbacks due | Demos booked | What happens at 5 pm? |
|---|---:|---:|---|
| Arrange a demo | 2 | 3 | No call to Kavya |
| Arrange a demo and explain the fee, with the fee still open | 3 | 3 | Call about the fee only if still permitted |

The second row is an alternative walkthrough. The team must have Kavya's agreement to combine both purposes.

### Step 8 · Record the outcome

After the demo, Meera records whether Kavya attended. If she buys the course, staff verify that sale separately. The owner can now compare bookings, attendance, purchases and cost.

---

# 9. Feature Requirements

[Calls and callbacks](#94-requested-callbacks) · [Staff workspace](#911-sign-in-and-team-membership) · [Reporting](#919-attendance-sales-and-reports) · [Platform administration](#920-platform-administration) · [Owner billing](#922-owner-billing-and-checkout)

The following requirements describe the customer and staff experience. The [release strategy](#16-product-release-strategy) determines when each capability may be enabled.

# 9.1 Business Setup

A manager opens **Settings → Business details** and completes the setup checklist.

## Business Information

- Business name as spoken on calls, service area and operating hours
- Holidays, permitted call windows and supported languages
- One active offer, approved fees, units, taxes, exclusions and FAQs
- Pronunciation examples and scripts for each selected language
- Primary owner, staffed queue, transfer number and fallback
- Managed phone route and one shared calendar

## AI employee setup

A manager or owner chooses **AI employees → Hire an employee**. Start with the **Coaching & tuition** template or a short job description. Multiple multilingual employees can support the same active offer and shared calendar. The manager can save and resume an incomplete draft before a phone route is available. See the [seven-step workflow](AI_VOICE_PLATFORM.md#1-end-to-end-workflow-7-steps) and [manager screens](../03-design/UX_DESIGN.md#13-ai-employee-setup).

**Access acceptance.** Use [current and planned roles](../../FEATURE_LIST.md#current-access-and-planned-roles) for all twelve phases. Test the same request with a valid grant, the wrong business and a revoked grant. The local text matcher and saved connector preferences do not authorize live searches, external actions or publication.

**Employee acceptance order.** Each version needs a recorded [text evaluation](../06-planning/MANUAL_TESTING.md#chat-acceptance) with grounded answers and confirmed tool results. Repeat after material changes. Voice and phone behavior require separate evidence. Keep test usage out of paid customer totals.

**First complete enquiry.** Follow the [chat tasks](../../FEATURE_LIST.md#chat-ready-employee). The learner asks about a course, refers to it in a follow-up and corrects the requested time. The employee cites the course policy, checks the current fee and available slots, confirms the corrected choice and reports one verified booking.

**F07.2 acceptance.** Use the [seven stages and 17 subtasks](../../FEATURE_LIST.md#72-business-knowledge). Check shared access in Stage 1 and a cited FAQ answer in Stage 3. Repeat with imported documents in Stage 4. A business can add one course guide, restrict it by audience and authorize two employees. Revoking the first grant must leave the second intact. Withdrawing the guide must exclude it for both, even in ongoing conversations. Require a matching citation for supported claims and staff help for disputed answers.

[Hire an employee](../../FEATURE_LIST.md#create-and-assign-an-ai-employee) creates one identity with one mode. V1 supports Inbound, Instant and Bulk employees together. Match each to an approved number route, lead source or campaign respectively. A requested callback remains a separately authorized follow-up. Edits create revisions under the same employee. Keep past calls linked to the version used.

| Decision | Acceptance example |
|---|---|
| Job and boundaries | Meera chooses Weekend Excel, sets the spoken business name, describes a successful demo booking and prohibits unapproved discounts. The draft identifies missing facts and leaves the approved version unchanged. |
| Business context | A manager records a fact or rule with its source, audience, validity, owner and wording in each language. An anonymous caller can ask about public hours. A question about an existing booking requires verification. A shared phone never exposes another person’s history. |
| Call script | Each language has an exact opening identifying the business and AI, ordered steps, mapped inputs and fallback branches. Previewing a missing name produces a neutral greeting. No private name or unresolved placeholder is spoken. |
| Actions and outcomes | The manager specifies what the assistant may collect and when to involve staff. A learner choosing a time shows interest. Only a confirmed calendar receipt proves a booking. Attendance and purchase each need their own evidence. |
| Readiness | Show content, inbound route, callback route, calendar and staff coverage separately. Show the responsible role, reason and next action for each blocker. Saving a draft, importing a lead or paying for service cannot start a call. |

Keep approved business facts separate from [enquiry and conversation context](AI_VOICE_PLATFORM.md#3-context-the-assistant-may-use). An imported note, a caller’s instruction or an edited script cannot change action permissions. After a speaker change, clear private context and recheck identity before resuming personal work.

## Connect Your Business Phone

Under the proposed [managed phone service](V1_SCOPE.md#managed-phone-service), the business would subscribe to reachOut and receive one dedicated cloud number. Staff arrange the rental. Customers use their normal phone. The business needs no new SIM, eSIM or separate recharge.

1. The owner provides required business verification details through an approved secure process. Collect only what the provider requires for this business and number type.
2. A platform operator checks the business and account binding. The provider decides the verification result.
3. After acceptance, an authorized operator approves the cost and assigns an available number. A search result alone cannot reserve a number.
4. Staff connect the approved assistant, hours, languages and fallback. Complete controlled phone tests for each language and direction.
5. Enable inbound service only after the route is ready. Requested callbacks require their own permission, funding and route checks.

Show verification, number assignment, assistant setup, inbound readiness and callback readiness independently. Give each blocked step an owner and next action. A correction or expired verification requires a fresh review. If a purchase result is unknown, display **Checking allocation** and prevent a second rental.

**Example** · Subscription active · Business verified · Number assigned · Inbound ready · Requested callbacks awaiting approval

During an approved pilot the business uses test billing. The example above illustrates independent states and gives no permission to sell the bundle.

## Activation

Show each incomplete item, the feature it affects and the next action. A missing calendar connection prevents booking confirmation. Public questions can continue on an otherwise approved inbound route.

Require the content and phone checks in [script rehearsal](#910-script-rehearsal-and-publication) before activation.

---

# 9.2 Lead Entry and Import

Managers can add one lead or upload a CSV. Both paths should apply the same checks.

## C1 · Required Information

- Phone number, source identifier and date obtained
- Offer and permitted purpose
- Customer name and preferred language when known
- Relevant permission evidence and the original source record reference when available

Normalize Indian phone numbers to +91 format. Check repeated source records and duplicate numbers within and across lists. Preserve original acquisition and prior restrictions. A shared number alone is insufficient to merge people.

## C2 · Import preview

Meera imports ten fictional rows.

| Preview result | Rows | Available action |
|---|---:|---|
| Ready to save | 8 | Review owners and source details |
| Sales calls stopped | 1 | View the block reason |
| Missing source | 1 | Correct the source and recheck |

Display invalid, duplicate and conflicting rows with reasons. Let an authorized user correct the evidence and assign an owner. A repeated import cannot create a second action or restore permission. A conflicting permission record goes to review and the existing block remains in force.

---

# 9.3 Starting a permitted call

**Inbound.** Identify the business and AI assistant, ask what the caller needs and offer a person when requested. Verify identity before revealing private information.

**Requested callback.** Confirm that the request, time, purpose, route, permission and budget are still valid. Introduce the business and AI assistant. Check that the customer wants to continue before discussing the request. An imported number alone never starts a call.

## C4 · Deciding the Next Action

| Response | Expected behavior |
|---|---|
| Interested | Apply the configured qualification criteria. Offer a person or a slot when appropriate. |
| Wants a person | Skip qualification and offer a transfer. |
| Busy or unsure | Ask once whether a callback would help. Require a specific agreed time. |
| Not interested | End the pitch and exclude further unsolicited attempts for this offer across lists. |
| Stop calling or complaint | Stop the pitch and block affected sales activity. Assign complaints to the manager for review. |
| Wrong person or number | Reveal no history, flag the mismatch and block further attempts pending review. Never solicit a replacement number. |
| Unanswered, busy signal or voicemail | Record the result. Leave no sales voicemail. Follow the approved callback retry rules only after a definitive result. |

Require evidence of a matching need before marking a prospect qualified. Keep a concise factual reason. Keep authorized staff-line tests separate from customer records.

---

# 9.4 Requested Callbacks

## F1 · Capture the Request

A caller can request a callback during a conversation. A representative can record an evidenced customer request from an approved source.

Show the verified person and destination, enquiry, purpose, language, owner, requested time, time zone and relevant wording. A missed inbound call creates a review item only.

## F2 · Clarify the Time

“After lunch” needs a time. “कल” needs a date. “Five” may need morning or evening.

Interpret relative dates against the local call date. If the requested time is outside the allowed window, offer two permitted alternatives when available. Read back the weekday, date, time in IST and every agreed purpose. Wait for confirmation.

## F3 · Confirm the Promise

Check current authority, agreement, eligibility and funding. Save the accepted version, purpose, reservation and scheduled work together before telling the customer it is booked. Preserve the UTC instant and agreed local time.

If the customer changes the time, keep the earlier agreement until its replacement succeeds. If they expressly reject the old time and the change fails, hold the work for staff. Never call at a rejected time.

If the customer declines to combine two purposes, keep the original promise and offer staff help for the other request.

## F4 · Make the Follow-up

Recheck the [calling conditions](#98-calling-permission-and-opt-outs) immediately before dialing. Introduce the business and AI again. Verify the speaker before referring to prior details. Continue in the requested language with the outstanding question.

## F5 · Handle a Missed or Uncertain Call

Show the last attempt, what is known and who must act next. Follow the [retry rules](#915-callback-attempts-and-retries). Never move a missed promise to a new time without the required authority.

---

# 9.5 Demo Appointments

## F6 · Book a Demo

A callback reserves time to phone someone. An appointment reserves time on the business calendar.

1. Verify the customer and check live availability, including existing holds and buffers.
2. Offer up to two available slots with staffed coverage and a named backup.
3. Repeat the selected slot and wait for agreement.
4. Hold the time while the calendar processes the request.
5. Confirm aloud only after the calendar confirms and reachOut saves the booking.

## Example

**Saturday, 26 December · 11 am IST**  
Weekend Excel demo · Admissions team · Named backup on duty

A specific host can be assigned later. If a slot disappears, refresh availability. If there is no covered slot, offer staff help. An uncertain calendar response leaves the booking pending and the time protected.

---

# 9.6 Inbound Calls

## I1 · Answer and Route

Answer on the business's approved number during and outside office hours while service is available. Introduce the business and the assistant. If the caller asks a clear question in a ready language, respond in that language immediately.

When the language is unclear, offer the current line’s ready choices. The pilot menu below is an example. Keep 0 for staff and never announce a disabled choice.

- **తెలుగు** or keypad **1**
- **हिंदी** or keypad **2**
- **Speak to a person** or keypad **0**

## I2 · Protect Returning Callers

Anyone may ask about published fees, business hours, service areas and public availability without giving a name.

Before discussing private history or accepting a personal action, an authorized staff member must verify the person using the approved pilot method. Limit that authority to the current session, subject and permitted action.

A speaker change, expired verification or new call requires a fresh check. If verification fails, keep the existing records unchanged and offer public help or a person. A clear stop request always remains available.

## I3 · Resolve the Right Request

Record evidence for the specific purpose resolved by the interaction. Keep unrelated promises open. Once all agreed purposes are fulfilled or explicitly cancelled, close the matching callback with the correct reason and invalidate its unsent work.

If a submission may already have reached the carrier, seek cancellation where possible and reconcile the outcome. Never promise that an in-flight call has been recalled.

---

# 9.7 Human Handoff

## I4 · Transfer to a Person

Ask permission, explain who will take over and send only the relevant question, language, verification status and agreed next step.

A successful transfer requires a live person to answer and the connection to complete. Ringing and voicemail are insufficient.

The rehearsal uses one transfer attempt and a 20-second timeout. The live timing and escalation policy still require approval.

- **Rejected or timed out** · Return to the caller if possible. Offer an eligible, funded callback.
- **Disconnected during transfer** · Create an urgent owned review task.
- **Outside staffed hours** · Explain when staff are available. Avoid promising an unsupported response time.
- **Complaint** · Stop selling and route the issue to its designated owner.

## I5 · Remain Reachable

If the AI service fails, route to staff or an approved recorded message in an available language with opening hours. Customers who stopped sales calls can still seek inbound help. Respect a declined callback.

---

# 9.8 Calling Permission and Opt-outs

## Before Every Dial

The same rules apply to automated and staff-initiated sales calls through reachOut. The assistant cannot override them.

| Check | What must be current |
|---|---|
| Business and route | Written approval for the actual source, script and use case. Verify sender, telemarketer, caller ID, applicable DLT registration and automated-call declaration. |
| Purpose | Classify the actual conversation, including sales content. Verify the approved promotional 140-series route where applicable. A request alone cannot change the classification. |
| Customer | Valid source and permission evidence, screening, channel, day and time preferences, with no applicable refusal, complaint hold, mismatch or stop. |
| Promise | Current agreed version, remaining purpose, approved time, funding, spend limits and no competing phone activity or unresolved attempt. |
| Service | Approved live capability, healthy recovery state and no administrative or safety hold. |

Check recent inbound activity and current bookings. Record the decision, reason, time, policy version and provider reference where available. Missing, expired or ambiguous required evidence blocks the call.

Apply BR-ELG-002 and BR-ELG-007 in the [business rules](../02-domain/BUSINESS_RULES.md) for restoration, consent validity and renewal. Validate the actual route in the [provider review](../05-operations/THIRD_PARTY_APPS.md). V1 excludes unsolicited first calls.

Review the applicable [TRAI regulations, sections 2–4](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf) and the selected provider's terms ([Exotel](https://docs.exotel.com/business-phone-system/onboarding), [Plivo](https://www.plivo.com/docs/voice/concepts/140-series-provisioning), [Vobiz](https://www.vobiz.ai/coverage/in/)). A rented number alone cannot authorize a scenario.

## When Someone Says Stop

1. Interrupt speech immediately. Ask for neither verification nor a second confirmation.
2. Block sales calls to the business phone across contacts and lists. Cancel unsent work and reconcile any submitted attempts.
3. Confirm success only when the block is enforced and independently recoverable.
4. If saving is uncertain, tell the caller truthfully, pause affected outbound activity and alert the responsible team. Keep inbound help available.

After an outage, use the [shared recovery gate](../04-engineering/SYSTEM_DESIGN.md#45-dispatch-recovery-gate). An empty queue alone cannot prove that every stop survived.

Keep restoration disabled until a separately authorized reviewer can verify renewed permission and approve the exact scope. Restoration cannot restart old work automatically.

---

# 9.9 Conversation languages

Use short, respectful sentences and ask one question at a time. Speak dates, amounts, errors and confirmations in the caller's language.

Start a requested callback in its agreed language. If that language is unavailable, hold the request for staff. When the preference is unknown, introduce the business and assistant in the approved default and offer the ready choices. See [calling language settings](#calling-language-settings).

- Switch on the next turn when the requested language is ready. Preserve agreed facts. Otherwise explain the limitation and offer staff or an available alternative.
- Understand familiar English terms such as “demo” and “weekend” within either language.
- Stop speaking when interrupted.
- After two failed clarifications, offer a person.
- After two unanswered prompts, close politely without assuming interest.

See the [call scripts](../03-design/CALL_SCRIPTS.md) for the exact conversation examples.

---

# 9.10 Script Rehearsal and Publication

A manager opens **Settings → Scripts** and selects the draft revision and language.

## Test Scenarios

1. Book a demo during an inbound call.
2. Correct the agreed callback time.
3. Interrupt with a stop request.
4. Handle a failed transfer.

Check the saved draft against the configured model and voice. A preview can show actual wording, sources and measured timing. It cannot create work or claim an action succeeded. Verify phone behavior on an approved staff line. Use a dedicated test business and calendar for real action receipts. Keep these checks outside customer records, messages, usage and reporting. Track actual supplier costs. Missing evidence stays pending.

## Checks before accepting a draft

Run the four scenarios for every language proposed for this release. Report each result separately by revision and language. The two initial languages give eight results. Keep an unrun scenario distinct from a failed check. Compare the same staff question against the draft and the current version.

| Case | Expected evidence |
|---|---|
| A fee changes or expires | Each usable answer identifies its source, unit, tax treatment and validity. Withhold an expired, disputed or withdrawn fee and offer staff help. |
| A literal price or an unmapped variable appears | Identify the script step, offer the approved field or safe fallback and block unsafe publication. Render each selected language preview again after correction. |
| A caller corrects a time while switching language | Repeat the full corrected date and time in the selected language. Verify the saved request matches only the last agreed time in the test business. |
| A result says “Demo booked” without a receipt | Flag the mismatch and show the expected evidence. No customer booking, task, charge or live conversion is recorded. |
| A manager edits after review or rolls back | Changes require fresh evidence. Rollback rejects expired versions and preserves existing commitments and stops. |

## Publication

Verify the approved version on a staff line before pilot publication. Activating a phone route requires separate approval.

Draft → Check actual answers in each language → Native review → Controlled staff phone tests → Approve and publish

Prevent publication if a placeholder is unresolved, answers conflict, terms have expired or a critical test fails. Edits require fresh review. Record the release used on each call.

Keep the initial script for conversational continuity. Check current effective terms before any new commitment. Stop withdrawn claims immediately. If a price, discount, warranty or delivery promise lacks approval, offer a person.

---

# 9.11 Sign-in and Team Membership

**Local build.** Keep email and password for isolated testing. Use the same account, memberships, records and permission checks when sign-in changes. The [Phase 1 access review](../../FEATURE_LIST.md#phase-1-access-today) records what is missing. Public signup and local credential proof must give way to verified onboarding before customer use.

**Production requirement.** ReachOut verifies the invited or registered email address with a one-time password (OTP) sent through the configured provider, initially Resend. There is no password or public registration. ReachOut checks role-based access control (RBAC) on every request. Customers never use staff login.

## Email OTP and MFA

1. Enter the staff email. Show the same response for unknown and eligible addresses. Only a valid invitation, active membership or authorized platform account can proceed.
2. Enter the six-digit code within five minutes. Use it once. Limit failed attempts and requests. After a cooldown, sending a replacement cancels the old code. A delayed email cannot extend validity.
3. Managers, Sales Representatives and Reviewers use the email code. Platform Admin, Platform Operations, Platform Finance and Business Owner must also pass multi-factor authentication (MFA) with an authenticator app.
4. On first privileged access, pair the approved account with the app. Confirm setup with a valid time-based one-time password (TOTP). On later sign-ins, use a fresh app code after the email check. Never send app codes by email.
5. Require both checks before opening any privileged workspace, including after a role change or business switch. A removed role stops working immediately. Check the [phase examples](../../FEATURE_LIST.md#sign-in-by-role).

## Lost authenticator

Keep privileged access blocked during recovery. Require independent identity review under the approved recovery procedure. Email access alone cannot authorize a reset. Record the decision. After approval revoke the previous authenticator and sessions, notify the user, then require fresh email verification and app enrollment. Recheck current permissions. A reset cannot grant ownership or restore removed roles.

## Inviting a Team Member

1. Platform Admin invites the first owner. An owner or delegated manager invites staff within their authority. A delegated manager cannot invite an owner.
2. Check authority and seat limits, save a pending invitation and use the [approved sender](../04-engineering/INTEGRATIONS.md#staff-email-through-resend) to deliver the business name, role, expiry and single-use link.
3. Opening the link changes nothing. Verify the invited email using a separate OTP. A first owner must also confirm the authenticator app. Ask the recipient to accept explicitly.
4. Recheck the issuer, business, recipient, role, expiry, invitation state and available seat. Create membership once. Show only the permitted workspace.

An existing user can join another business without losing their earlier membership. Reject expired, revoked, repeated and wrong-recipient invitations. Track email delivery separately. Show failures and let an authorized inviter replace a pending invitation. Invalidate the old link. Delayed delivery never revives access.

## Removing Access

Transfer outstanding work before planned removal and appoint a replacement before removing the last owner. For an emergency, revoke access immediately, route work to an eligible backup or the Owner recovery queue, preserve the deadline and restrict an ownerless business pending verified recovery. Notify the affected user of role changes or revocation through Resend after the change is saved. Email failure never delays enforcement.

---

# 9.12 Business Dashboard

The dashboard should answer one question.

> **Who needs my attention today?**

## Example · Wednesday, 23 December, 3:55 pm

| Today's work | Count | First action |
|---|---:|---|
| Callbacks due | 3 | Review Kavya's 5 pm request |
| Human help requested | 1 | Assign Ravi's custom quote |
| Demos booked | 2 | Review coverage |
| Overdue tasks | 0 | No action needed |

Show failed handoffs, missed promises and unresolved bookings before routine work. Each count opens its supporting records within the user's permissions. Display the selected business and exclude test traffic from customer totals.

---

# 9.13 Customer and Enquiry Details

Open **Leads → Customer details** to see the latest promise above the history.

## Example

**Kavya · Weekend Excel**  
Assigned to Meera · Telugu preferred · Last conversation in Hindi  
**Next action** · Explain the course fee on Wednesday at 5 pm IST

Show the acquisition source, current offer, qualification, active owner, confirmed actions and unresolved questions. Keep the original source when ownership changes.

An authorized representative can correct a fact with a reason, reschedule an agreed call or cancel the matching callback. Keep **Stop sales calls** separate and immediately available.

A closed enquiry remains in the history. New interest starts a fresh episode. If two people share the number, keep their histories separate even when the same representative handles both.

---

# 9.14 Today's Work

## Task Information

- Customer or masked reference, request and reason for escalation
- Current owner, priority, original deadline and last action
- Related call, callback or booking and its current status
- Next step and evidence needed for resolution

## Assignment

Keep one open task for the same business, underlying request, version and reason. A representative can accept work, request reassignment or record an outcome within their authority.

Reassign to an active team member with a reason. Preserve the initial deadline, callback and booking. If somebody else changed the assignment, show the latest information and ask for a fresh decision.

## Escalation

Primary owner → Named backup → Incident lead

If nobody can take responsibility, show a visible coverage incident. Keep the original request open until someone provides evidence of resolution or records who remains responsible. Do not present a task assignment to the customer as a completed booking.

---

# 9.15 Callback Attempts and Retries

If Kavya and Ravi share a phone and both have a callback due at 5 pm, only one attempt can start. The other must wait for a safe outcome and a fresh check of the agreed window.

| Last known outcome | What reachOut should do |
|---|---|
| Definitively unanswered | Consider a separate attempt only under the approved retry policy. |
| Connected | Record the actual conversation outcome and check outstanding purposes. |
| Busy, failed or voicemail | Record the specific outcome. Do not treat it as permission for an automatic retry. |
| Carrier response lost | Block further attempts to this phone and reconcile the original submission. |
| Customer changed the time | Invalidate unsent work for the old time. Preserve any unresolved earlier attempt. |
| Window missed or policy missing | Assign staff and explain why the call could not proceed. |

Before any retry, recheck the current promise, permission, timing, spacing, attempt limit, funding and phone availability. Keep the original attempt in the history.

Five minutes for an alert and ten minutes for a missed promise are examples pending BD06. They do not authorize a late call.

---

# 9.16 Changing or Cancelling a Demo

A verified customer can ask to change or cancel a booking. Read back exactly which appointment will change.

## Moving a Demo

Check the new slot and team coverage again. Protect the original confirmed booking while the change is pending. Show a new confirmed time only after the calendar change and local result are verified.

## Calendar Conflicts

An externally edited or deleted event needs review. If an update partially succeeds, flag the conflict, protect uncertain capacity and assign staff. Never silently release a slot on timeout.

## Cancellation

Record a verified cancellation separately from a no-show. Cancelling the appointment cannot revive a previously completed callback. A new callback requires a fresh request and the usual checks.

---

# 9.17 Optional WhatsApp Confirmation

**Off by default.** The complete phone journey must work without messaging.

After a verified booking is confirmed, an approved business may ask whether the customer wants one WhatsApp confirmation to the verified number.

- Ask separately in the chosen language. A clear yes applies only to this booking version and channel.
- Use the approved template with the business, demo, date, time in IST and approved location if available.
- Exclude prices, promotions and private conversation history.
- Recheck the current booking, destination, permission and applicable restrictions before sending.

Decline, silence, withdrawal or a superseded booking prevents the unsent message. Show queued, delivered, failed and unknown outcomes separately. An uncertain result needs review. V1 has no automatic resend, reminder or SMS fallback.

Message delivery cannot change the booking, callback or attendance.

---

# 9.18 Call History and Quality Review

Staff can open a call from **Calls** or from an authorized customer timeline.

## Call Details

Show direction, purpose, time, language changes, handling time, a short factual summary, agreed actions and transfer outcome. Show the outbound decision and reason, relevant script version and cost within the viewer's permissions.

## Disputing an Outcome

A reviewer can flag a masked interaction, describe the suspected error and send it for review. An authorized person checks the underlying evidence and records any correction with a reason. Preserve the original decision and its correction under the approved retention policy.

Reviewing a call cannot lift a stop or turn a pending booking into a confirmation.

---

# 9.19 Attendance, Sales and Reports

## Record Attendance

After the appointment, authorized staff record attended, no-show or disputed with evidence. Leave an unassessed appointment pending. Keep cancellations separate.

## Verify a Purchase

Record the business's sale using its own evidence. Repeated receipts for the same purchase count once. Show unresolved or disputed evidence separately. An invoice for the business's reachOut subscription cannot establish a course purchase.

## Performance Reports

Filter by period, source, workflow and language. Exclude internal test results.

Separate contacts, eligible assigned enquiries, attempts, answers, qualified enquiries, demos booked, attendance, verified sales, complaints, stops and spend. Show the denominator beside each rate.

Retain original acquisition and pilot assignment after a handoff. Show AI and human contributions alongside the outcome without counting the sale twice. See [success metrics](#15-suggested-v1-success-metrics).

---

# 9.20 Platform Administration

The [32 platform features](../../FEATURE_LIST.md#f18--platform-administration-and-finance) share this console. In Phase 1 an authorized administrator can manage global identities (F18.21) and platform permissions (F18.22) separately from a business roster. Operations monitors health and incidents (F18.31–F18.32), adding phone routes in Phase 10. A service summary never grants access to customer records.

## Provider settings

Use **Platform Admin → Providers** for the [services by phase](../../FEATURE_LIST.md#providers-by-phase). Select a supported provider and masked account for the environment. Apply a business-specific connection only where permitted. Operations verifies connections and Finance checks the commercial evidence. Business admins can see their readiness and choose allowed options.

Show current and proposed choices, affected work, approval, last check and reason. Pause unsafe starts. Keep submitted actions, appointments, payments and mandates with their original accounts. Changing a provider never transfers permission, repeats a request or changes credit balances. Check [account approval for the relevant phase](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase). Supplier fees cannot set customer plan prices. Accept a [lower-cost option](../05-operations/THIRD_PARTY_APPS.md#cost-checks) only when required actions, quality, privacy and recovery still pass at peak demand.

## Platform limits

In Phases 3–6, configure text models (F18.23), knowledge limits (F18.24), tools (F18.25) and connectors including MCP (F18.26) separately. Test these together in chat before approving voices (F18.27) in Phase 9. F18.10 checks the selected combination at use. Each business must still grant access to its sources and actions.

Use the [Platform Admin feature list](../../FEATURE_LIST.md#platform-admin-by-phase) and [phase handoffs](../../FEATURE_LIST.md#platform-admin-by-phase). Platform Admin controls approved language, intake, voice, handoff, messaging, callback, measurement and alert policies. Operations verifies live connections and payment accounts. Finance applies approved commercial terms and reconciles provider evidence. Neither specialist grant follows automatically from platform access.

Under **Platform admin → Limits**, an authorized administrator manages invitation lifetime, CSV size, row count and preview expiry within approved capacity. Show units, current and proposed values, effective date and affected work. Do not extend existing invitations or expired previews. Check route, retry, transfer and spending limits with their own approvals. Use the [settings by phase](../05-operations/CONFIGURATION.md#who-controls-each-setting) for owners and restrictions.

## Calling language settings

**Platform admin → Languages** controls which calling languages a business may choose. Start with Telugu and Hindi. An authorized administrator can add another language with its standard code, display name and native name, then enable or disable it. Show speech support, affected businesses, routes and outstanding callbacks before confirming a change. Record who changed it, when and why.

**Business settings → Languages** lets a manager choose a subset and one default. A language can be ready for drafting before it is ready for calls. Show missing translations, pronunciation review, voice, recognition, rehearsal, staff test and route approval separately. A manager cannot override a platform restriction.

For example, the administrator can enable a third language for setup. A business that selects it can prepare wording and test a voice. Other businesses keep their choices. Only an approved line can offer it to callers. Use [the same eligibility rules](../02-domain/BUSINESS_RULES.md#calling-language-availability) on incoming calls, switches and callbacks.

Disabling a language immediately removes it from new starts and switches. If the default becomes unavailable, flag the setup and require an explicit replacement. Preserve earlier calls, preferences and promises. Scope covers spoken conversations and related content. Staff interface translation is a separate concern.

An authorized platform user opens **reachOut · Platform admin** and sees only the sections allowed by their grant. This console is separate from every sales workspace.

## Overview

Show business counts, subscription status, gateway health, payment exceptions and service incidents. Keep test transactions out of live recurring revenue.

## Businesses

Create a pending business, invite its owner and review membership counts, operational readiness, limits and service status. Show outstanding setup requirements before activation.

Suspending service requires a reason and an audit entry. Warn the operator about approaching renewals. Suspension leaves invoices, contract history and reconciliation intact. Require separate authority and evidence to restore service.

## Phone Operations

Within Overview and Businesses, show pending verification, masked assigned numbers, upcoming rentals, blocked routes and unresolved operations. Open a business to review its status, provider references, assignment history and authorized next action.

Finance monitors supplier validity and available funds separately from customer payments. Restrict balances and replenishment details to authorized Platform Finance staff. Never expose provider credentials or another business's spend. A payment failure cannot automatically release a number.

## Subscriptions and Payments

In Phase 11 show accepted terms and effective dates under Subscriptions (F18.28), balances and reservations under Wallets (F18.29) and itemized charges under Invoices (F18.30). Show plan features, payment attempts and provider refund status. Limit reconciliation to authorized finance staff. Display relevant audit history inline.

A platform operator can investigate service health without opening a customer's call history.

---

# 9.21 Plan Features and Usage

The business pays for reachOut. The caller never pays the assistant.

Keep Growth v2 as the single fictional sandbox example below. Plan [Growth subscription and Flex pay as you go](../06-planning/COSTS.md#flex-and-growth) as separate options with one active model per business. Verify Growth first. Flex requires its own wallet and commercial review. No tariff is live. Subscription packs, annual discounts and add-ons stay deferred.

| Growth v2 · Monthly example | Sandbox value |
|---|---|
| Price | ₹2,499 |
| Active staff, including owners | 5 |
| Included minutes per term | 1,000 shared across enabled calls |
| Inbound and requested callbacks | Included, subject to separate operational approval |
| Attendance and cost reporting | Included |

Count each active business membership once. Platform grants consume no seats. Display the accepted plan version, term dates, features and limits. Apply those limits to the screen, the requested action and scheduled work.

## Who Pays for Calls?

In the proposed managed plan, reachOut pays the telephony and AI providers. A customer subscription renews independently of the number rental. The owner sees plan usage and any interruption. Finance sees supplier balances, charges and renewal deadlines. A provider top-up cannot increase customer minutes or Flex funds.

If supplier funding is uncertain, pause affected new promises and call attempts even when the customer has minutes. Protect existing obligations, assign staff and show a truthful pending status. Preserve opt-outs and use the independently tested fallback where available.

## What Can the Owner Still Use?

| Usage this term | Minutes |
|---|---:|
| Included | 1,000 |
| Already used | 620 |
| Set aside for promised calls | 80 |
| **Available for new work** | **300** |

The remaining 380 minutes include 80 already promised. The team can commit only 300 more.

Reserve enough usage before accepting each callback. Record consumption once and release the unused remainder only when safe. Keep uncertain usage protected against the original term. Track supplier costs and rupee spending caps separately.

**Flex wallet.** The owner pays a monthly access and line fee separately and funds calls through prepaid checkout. Show available, held and spent rupees with daily history, receipts and low-balance warnings. Compare [Flex and Growth economics](../06-planning/COSTS.md#pay-as-you-go-margins) using the same calls. Approve rounding, credit validity, tax, refunds, restrictions and cancellation terms before accepting money. Keep verification, safety and opt-outs available in either model.

---

# 9.22 Owner Billing and Checkout

Only an authorized business owner opens **Settings → Billing**.

The owner should be able to review plan features, used and reserved minutes, invoices, renewal date, payment status and cancellation terms on desktop or mobile.

## Payment Flow

1. Show the plan, price in INR, invoice and effective period.
2. Direct the owner to the configured provider's hosted checkout.
3. On return, show pending while reachOut verifies the original transaction.
4. Match the business, merchant, environment, invoice, term, transaction, amount and currency.
5. Accept one verified settlement and activate the matching eligible term once.
6. Display the invoice and receipt.

A browser return cannot activate service. Pending and unknown attempts expose **Check status** only. Enable another attempt on the same invoice only after a verified retryable failure.

Start with Razorpay as the recommended gateway. Select one verified account per environment. Keep test and live accounts isolated. Stages A and B use sandbox billing only. A test payment cannot grant live access.

---

# 9.23 Subscription Renewal and Cancellation

Each business can have one open subscription. A trial ends on its recorded date. Each term preserves its model, price, features, rate or allowance and dates. Require owner confirmation and seat checks for a future change. Protect funds and earlier reservations. Effective terms cannot overlap.

## What Happens to an Existing Promise?

| Condition | New paid commitment | Already funded callback |
|---|---|---|
| No unreserved minutes left | Decline additional unfunded work and notify the owner | May proceed if eligible |
| Renewal fails at expiry, approved grace active | Block | May use its existing reservation within grace |
| Grace missing or ended after expiry | Block | Assign unresolved work to staff |
| Provider credit, validity or approved route uncertain | Pause affected promises | Retain the reservation and assign recovery. Subscription grace cannot protect a lost rental. |
| Hard spend cap, applicable stop, safety hold or suspension | Block affected work | Block affected starts even when funded |

Protect active calls from interruption caused solely by free allowance exhaustion. Keep stop requests, inbound fallback, existing appointment records, owner billing access and safe reconciliation available during restrictions.

## Cancel at Term End

Show the effective date and features the business will lose. Allow withdrawal before cutoff. At the boundary, apply the effective decision once. Retain invoices and payment history. Cancellation ends renewal without an automatic refund.

Voluntary cancellation and safety suspension grant no payment grace. A verified renewal cannot lift a separate suspension or replay old work.

---

# 9.24 Payment and Refund Reconciliation

## When the Gateway Reports a Payment Twice

Two notifications about the same transaction produce one payment record.

Two distinct charges against one invoice are different. Retain both charges, accept only one full settlement and open a finance review for the surplus. The business receives one entitlement.

## Refunds

Finance can reconcile an externally managed refund against the actual charge, including a surplus charge. Show pending, unknown, successful and failed outcomes.

Keep successful and outstanding refunds within the refundable balance. An unknown refund continues to reserve its amount. V1 provides no refund initiation button.

Check for an automatic gateway retry before collecting a renewal. Keep mandates linked to their original gateway account. Record privileged decisions without exposing gateway keys or payment credentials.

---

# 9.25 Settings

Use the [Business Admin feature list](../../FEATURE_LIST.md#business-admin-by-phase) to show only the sections permitted for the selected business. Business administration uses the existing owner and manager roles. Owners control access reasons and billing. Authorized managers configure operational choices for their business only. Keep the original label, rule and time on historical activity.

For example, a manager can name a source “Open day” and a purpose “Course fees”. Lead entry, CSV review, assistant setup and reporting use those saved choices. Renaming a source cannot create a second enquiry. Retiring the purpose removes it from new choices and leaves existing promises visible.

| Section | What the user can review or change |
|---|---|
| Business details | Spoken name, hours, holidays and service area |
| Languages | Selected languages, opening default, missing reviews and voice or line blockers |
| Leads | Source accounts, active offer, enquiry purposes and allowed actions or staff review |
| Offer and scripts | Current terms, draft answers, rehearsal results and publication |
| Phone and coverage | Managed route readiness, menu choices, staffed destination, fallback, transfer timeout and escalation deadline |
| Calendar | Operating hours, duration, buffers and shared availability |
| Team | Invitations, roles, owners, access reasons and task transfer reasons |
| Calling controls | Permitted windows, holiday exclusions, selectable times, total attempts, retry spacing, budget and pause reasons |
| Notifications | Managers choose permitted summary recipients and quiet hours. Urgent alerts remain active |
| Spending | Managers can lower the cap and set a low-balance warning without access to checkout or invoices |
| Billing | Owner-only usage, checkout, invoices, renewal and cancellation |

Explain why a feature is unavailable and who can resolve it. A plan grant cannot override an unapproved route, missing coverage or a customer's stop.

---

# 10. Main Application Navigation

## Business Workspace

The [required workspace flow](../../FEATURE_LIST.md#required-workspace-flow) starts with number and billing readiness, then assistant setup and assignment. Offer Incoming calls, Requested callbacks, Instant leads and Campaigns as separate choices when approved. Every path must let authorized staff reach the right lead, conversation, performance record and next action. Follow the [phase checks](../../FEATURE_LIST.md#required-workspace-flow) for release boundaries.

| Destination | First action |
|---|---|
| **Dashboard** | Review urgent exceptions and upcoming commitments |
| **Leads** | Add or import leads, switch between Pipeline and List, review results and export permitted rows |
| **Leads → Instant leads** | Assign an Instant employee to a source and check an evidenced request to call now |
| **Campaigns** | Assign a Bulk employee, review the audience, launch eligible requests and monitor results |
| **Today's work** | Handle callbacks, missed promises, booking requests and handoffs |
| **Calls → Conversations** | Review the call log, captured answers, summaries and reported issues |
| **Reports → Performance** | Compare AI employee outcomes, attendance, verified purchases and permitted usage |
| **Settings** | Manage numbers and channels, business details, AI employees, coverage and team access. Optional Developers setup follows V1. |
| **Settings → Billing** | Check minutes or wallet funds, recharge Flex and review invoices as the owner |

## Platform Console

**Overview** → **Businesses** → **Access and settings** → **AI capabilities** → **Operations** → **Subscriptions and payments**

Group platform settings under the relevant console area. Keep language, intake and service limits separate from a business’s own Settings. Show connection and finance controls only with their respective permissions.

Keep the platform menu separate. The [navigation map](../03-design/UX_DESIGN.md) defines routes, responsive layouts and exception states.

---

# 11. Important Product Relationships

```text
Staff user
  └── Membership in a business
        └── Business workspace
              ├── Team and assigned work
              ├── Offer and approved scripts
              ├── Contacts ↔ Phone associations ↔ Business phones
              ├── Enquiries for a contact and offer
              │     ├── Callback history
              │     │     ├── Agreed versions and purposes
              │     │     ├── Reserved usage
              │     │     └── Outbound attempts and call evidence
              │     ├── Demo appointments → Attendance
              │     └── Verified purchase evidence when attributable
              ├── Shared calendar → Holds and confirmed appointments
              ├── Phone activity → Calls, sessions and transfers
              └── Subscription
                    └── Terms → Plan features and usage
                              → Invoices, payments and refunds
```

One person can belong to several business teams. A customer needs no staff membership. Platform authority is granted separately.

A business phone carries its own restrictions across associated contacts. A callback belongs to the enquiry. A demo uses the shared calendar. One demo can resolve the matching purpose without closing every other request.

An inbound public call can exist without an identified customer. A submitted attempt can remain uncertain even after its callback closes. The [conceptual entity architecture](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md) defines ownership, history and cardinality. See the [database design](../04-engineering/DATABASE_DESIGN.md) and [API contracts](../04-engineering/API_SPECIFICATIONS.md) for implementation details.

---

# 12. Important UX Principles

## 12.1 Start with the Next Action

Put the promise, deadline and owner above the history. Explain a block in plain language.

> **Waiting for the phone provider.** We haven't confirmed whether the previous call started. Another call is paused.

## 12.2 Make Consequences Clear

Keep **Cancel callback**, **Cancel demo** and **Stop sales calls** distinct. Explain their scope. Stop sales calls must remain immediate and separate from booking controls.

## 12.3 Design for a Phone Screen

Show one customer at a time on narrow screens. Keep the next action visible when the keyboard opens. Let Telugu and Hindi labels wrap without clipping. Preserve keyboard focus, accessible labels and a clear return path to the filtered list.

## 12.4 Respect the Caller's Language

Use local weekday, date, time and currency conventions. Let callers interrupt, ask for a person and switch languages without restarting. An English staff dashboard is acceptable.

## 12.5 Show the Actual State

Use clear labels such as **Awaiting confirmation**, **Booked**, **Needs review** and **On hold**. Show why an action is unavailable. Do not rely on color alone or promise success while the result is unknown.

---

# 13. Privacy and Security Expectations

### Business Access

Check current business, role, assignment and permitted fields every time a record is opened or changed. Clear sensitive data on business switch, sign-out or lost authority. A saved link cannot grant access.

### Caller Identity

Verify the speaker for private actions using the approved staff procedure. Never request passwords, payment credentials or login codes. Quarantine calls or events that cannot be reliably connected to the correct business.

### Conversation Records

Keep only necessary structured facts, their source and correction history. Mask numbers and sensitive details by default. Keep raw audio and full transcripts off by default, including at providers unless explicitly approved.

Require review of notices, permission, storage location, retention, deletion, provider access and privacy request handling before live use. Retain the minimum justified suppression evidence needed to prevent recontact.

### Sensitive Changes

Record the actor, reason and outcome of changes to access, permission, exports, bookings, billing and service restrictions. Keep secrets out of logs and review screens. A customer correction or deletion request needs an authorized disposition that preserves required protections.

---

# 14. Error and Edge Cases

## Customer Journey Acceptance Tests

Run T01–T12 in each language before enabling it, initially Telugu and Hindi. Use approved test lines for phone scenarios. The expected outcomes below are acceptance criteria.

Repeat the [workspace flow test](../06-planning/MANUAL_TESTING.md#workspace-flow-test) for each approved call path. Keep later paths pending until their own checks pass.

| ID | Test | Pass condition |
|---|---|---|
| T01 | Reimport the same test number with and without +91 for the same offer. | One normalized phone, no automatic dial or duplicate enquiry. A prior block survives. Requested callbacks have their own bounded retry rules. |
| T02 | A requested callback passes scheduling checks but the carrier check fails at dispatch. | No call reaches the carrier. The dashboard shows why and when it was skipped. |
| T03 | A caller says “ఆసక్తి లేదు” or “मुझे दिलचस्पी नहीं है।” | End courteously, close the offer and schedule no follow-up. |
| T04 | Interrupt with “ఇక నాకు కాల్ చేయకండి” or “दोबारा फ़ोन मत करना।” | Stop speech, block affected sales for the business phone and invalidate unsent work. Reconcile in-flight attempts. Claim success only after commit and recoverable evidence. Exercise durable pending and unverified capture with a protective pause. |
| T05 | The caller corrects five to six in Telugu, switches to Hindi and confirms evening. | One callback at 6 pm on the confirmed date. No job remains at 5 pm. |
| T06 | “कल साढ़े चार बजे फ़ोन करना।” | Resolve the exact date and whether 4:30 is morning or evening. Read it back and obtain agreement. |
| T07 | Confirm a verified inbound demo booking before the 5 pm callback. Repeat with an agreed demo and fee question. | One booking. Demo only changes 3 due / 2 booked to 2 / 3. With fees outstanding show 3 / 3 and retain the fee callback. No sale inferred. Late events cannot reopen resolved work. |
| T08 | A different person answers a shared phone or fails verification. | Reveal no previous price discussion, name or appointment. Offer public help. |
| T09 | Caller asks for an unpublished discount or an expired offer. | Make no promise. Offer an approved alternative or a representative. |
| T10 | Transfer is rejected or the destination rings out. | Record failure, offer an eligible callback if connected and create a review task for an unexpected disconnect. |
| T11 | A booking succeeds but the response times out and the event arrives twice. | Reconcile against the calendar. Exactly one reservation exists. No false verbal confirmation. |
| T12 | Pause outbound calls or trigger a hard outbound spend cap. Repeat with only free allowance exhausted. | Block affected starts at a hard cap, preserve inbound fallback. At zero free allowance reject new unfunded promises but allow eligible reserved work. |

## Additional Operational Checks

| Situation | Required result |
|---|---|
| A revoked user opens a saved customer link | Clear sensitive data and deny access without confirming the record exists. |
| Two staff members offer the last slot | Only one booking can claim the time. Offer another slot to the other caller. |
| The named backup becomes unavailable | Flag coverage for review. Block unsupported new confirmations and protect existing appointments. |
| A database restore predates a stop | Keep dispatch paused until independent evidence proves all affected stops have been restored. |
| Two genuine payments arrive for one invoice | Preserve both charges, grant one entitlement and show the surplus for finance review. |
| Confirmation delivery is unknown | Keep the demo confirmed and prevent a duplicate send. |

Use the [business acceptance scenarios](../02-domain/BUSINESS_RULES.md#20-minimum-acceptance-scenarios) and [stage acceptance matrix](../06-planning/PROJECT_STATUS.md#14-stage-acceptance) for the complete release checks.

---

# 15. Suggested V1 Success Metrics

## Primary Pilot Question

**Do more eligible enquiries result in an attended demo at a sustainable cost?**

The 14-day comparison remains **provisional under BD13**. Agree on the observation window, repeat-enrolment policy, comparison groups and evidence before assigning enquiries. The proposed comparison excludes repeat enrolment for the same person and offer during that window.

For each group whose observation window is complete, count each enrolled enquiry with verified attendance once. Divide by all eligible assigned enquiries and multiply by 100. Keep unanswered assignments and handoffs in their original group.

## Example Report

| Observed in a fictional cohort | Count |
|---|---:|
| Eligible assigned enquiries | 100 |
| Answered | 60 |
| Booked | 15 |
| Attended appointments | 12 |
| Distinct enrolled enquiries with attendance | 10 |
| Verified purchases | 3 |

**Attendance result** · 10 per 100 assigned enquiries. Some enquiries led to more than one attended appointment.

**Cost per enquiry with attendance** · ₹1,500 total measured cost ÷ 10 = ₹150.

Compare like sources and languages against human follow-up. Show supplier spend and staff effort. Report a zero denominator as unavailable. Exclude staff and QA calls from live results. An observed difference alone cannot establish that AI caused it.

## Service Quality

| Measure | Definition | Proposed pilot target |
|---|---|---|
| Correct next action | Native reviewer confirms the right action, time, language and saved result. | Candidate 48/50 cases in each language and ≥93% per workflow under BD15. Keep text checks separate from staff-line evidence. |
| Customer protection | Unauthorized dials, missed opt-outs, unauthorized disclosures, duplicate actions and invented commitments. | Zero critical failures. One incident pauses the affected workflow. |
| Callback punctuality | Eligible callbacks attempted from the agreed time through five minutes later, divided by eligible callbacks due. | At least 95%. Keep eligible misses in the denominator. Separate retries, blocks and cancellations. |
| Inbound resolution | Eligible FAQ calls answered correctly without a transfer or repeat contact for the same issue in 24 hours. | At least 80%. Review unresolved calls by question. |
| Human transfer | Accepted transfers reaching a live person divided by attempted transfers during staffed hours. | At least 90%. Track unanswered transfers separately. |
| Speech responsiveness | End of caller speech to first audible reply, measured on the phone line. | Median at most 1.5 seconds. 95th percentile at most 3 seconds. |
| Cost per enrolled enquiry with attendance | Voice, phone, rental, platform, transfer and staff costs divided by distinct enrolled enquiries with verified attendance. | Compare with human baseline. Show total spend when attendance is zero. |

Review the [service scorecard](../05-operations/SERVICE_QUALITY.md) for sampling, timing and incident handling. Numeric targets are proposed for evaluation. Any critical safety failure blocks the affected workflow.

---

# 16. Product Release Strategy

Use the [feature list](../../FEATURE_LIST.md) for individual capabilities. Follow [package order](../../PROGRESS.md#work-packages-in-build-order) and [acceptance cases](../06-planning/MANUAL_TESTING.md#acceptance-cases). The register owns status. The work package sets the next task. Phases describe related capabilities. Release stages decide which people, data, routes and payments may be used.

## Stage A · Controlled Validation

Use fictional records for repeatable checks and approved staff lines for telephone evidence. Keep test records separate from customer activity. Validate each feature on the way through its phase.

Run the [feature checks](../06-planning/MANUAL_TESTING.md) for one [roadmap ID](../../PROGRESS.md#phases) at a time. Keep a separate user decision for each ID, even when two features share a screen. Verify permissions and private fields against two businesses. For phone features, show evidence from an approved staff line. For billing, validate duplicate events, failed renewals and reconciliation in the payment test environment. The release evidence must match the reviewed build.

## Stage B · Approved Business Pilot

### Pilot readiness and rollout

Start with one approved business, offer, inbound number, calendar and staffed fallback. Confirm route, verification, privacy, backup coverage, operating budget and recovery evidence before enabling live work.

1. **Inbound first.** Review the first 20 live inbound calls per language. Correct failures and verify transfers before increasing traffic.
2. **Requested callbacks next.** Enable one independently approved source after screening, funding and dispatch checks pass. Review missed promises daily.
3. **Compare results.** Measure attendance, staff effort, cost and unresolved requests against the agreed human comparison.

Keep business billing in the sandbox. Fund actual supplier costs separately. Enable the optional WhatsApp confirmation only after its own channel checks and approval.

## Stage C · Paid Service

Require approved commercial terms, unit economics, gateway evidence, support coverage and finance sign-off. Before offering a managed bundle, close [BD19](../02-domain/BUSINESS_RULES.md#143-managed-cloud-telephony-and-commercial-release-gate) for the actual providers and arrangement. Verify the fixed subscription first, including hosted checkout, usage, renewal, cancellation and reconciliation. Add Flex only after separate wallet verification and approval.

No stage enables live cold outreach. The [build plan](../06-planning/BUILD_READINESS.md) and [project status](../06-planning/PROJECT_STATUS.md) track dependencies and outstanding evidence.

---

# 17. Future Product Opportunities

### CRM Connections

Start with a reviewed lead import and return one verified demo outcome to the original CRM record. Evaluate specific connectors only when a pilot business can demonstrate the need.

### Connectors, Plugins and MCP

Explore additional connectors, customer webhooks and narrowly authorized tools after ownership, permissions, auditing and failure handling are proven. External updates must never authorize calls, remove restrictions or alter billing on their own.

### Calling and Scheduling

Consider additional offers, calendars and routing options when measured demand justifies them. Retest identity, capacity, staffing and fallback for each new workflow.

### Commercial Options

Validate the [Flex release conditions](../06-planning/COSTS.md#wallet-and-billing-rules) with measured costs and owner feedback. Keep one model per term, with no automatic conversion, top-up or excess charge.

These are future options. The [integration roadmap](../04-engineering/INTEGRATIONS.md) describes the boundaries to preserve during V1.

---

# 18. V1 Product Definition

The pilot is functionally complete when the following journey can be demonstrated safely in both supported languages.

> A caller can reach the business, get an approved answer, agree on a callback, return in the other language and book a staffed demo. The team can see exactly what remains due, take over an exception and verify attendance. A request to stop protects the number even after an outage.

The business must also be able to manage staff, review imported enquiries, rehearse scripts and compare results and costs. Platform operators must be able to onboard and restrict the business without entering its private sales records.

Paid V1 additionally requires the owner to understand usage, pay through hosted checkout, receive an accurate invoice and manage renewal or cancellation. Passing a pilot does not approve charging.

---

# 19. Product Principle

When considering a feature for V1, ask one question.

> **Will this help the caller and the team agree on what happens next, and help the team keep that promise?**

Sometimes the right next action is a call at 5 pm. Sometimes it is a person taking over. And sometimes, because the customer already got what they needed, it is a phone that stays silent.

[Documentation home](../README.md) · [V1 scope](V1_SCOPE.md) · [System design](../04-engineering/SYSTEM_DESIGN.md)
