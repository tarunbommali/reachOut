# reachOut · Product guide

**Planning · Example pilot in Telugu and Hindi**

The [current build](../04-engineering/API_SPECIFICATIONS.md#registered-routes) saves employee drafts and matches text in Test chat. The [planned chat journey](../04-engineering/API_SPECIFICATIONS.md#first-chat-workflow) adds approved sources and confirmed actions. A saved setting alone cannot place a call or confirm a booking. To check progress, follow the [employee journey](../../FEATURE_LIST.md#chat-ready-employee) from saved settings to verified results.

---

**Multiple AI employees for one business.** The platform administrator enables available languages. The manager chooses a default and checks readiness for each line. The [example pilot](PRD.md#calling-language-settings) starts with Telugu and Hindi. It answers inbound questions and follows up on verified requests. Staff verify private details. The pilot calendar fits one demo at a time. A staffed team with a named backup covers the booking even if the host is assigned later. The sales team sees what happened and what to do next.

## Who chooses the settings?

The [platform console](../../FEATURE_LIST.md#platform-admin-by-phase) sets the available models, knowledge limits, tools, connectors and voices. A Manager selects permitted options for the business. Operations handles service problems. Finance reviews subscriptions, wallet entries and invoices. A platform account does not grant access to customer conversations.

Use [Platform Admin](../../FEATURE_LIST.md#platform-admin-by-phase) for approved options and service limits. Use [Business Admin](../../FEATURE_LIST.md#business-admin-by-phase) to choose how one business operates. Business owners manage access and billing. Managers choose working hours, transfer coverage, lead sources, purposes, demo availability and callback rules within the permitted limits. A staff member sees why a choice is unavailable. See [settings by phase](../05-operations/CONFIGURATION.md#who-controls-each-setting).

**Example.** Platform Admin selects the approved phone provider. Operations confirms the number belongs to Meera’s business. Meera chooses an available voice and sets staffed hours. If the line loses approval, she sees the reason and who can help. Her team keeps the original bookings. A supplier discount does not change her plan, remaining credits or promised callbacks. See the [provider choices](../../FEATURE_LIST.md#providers-by-phase) and [business verification steps](../05-operations/THIRD_PARTY_APPS.md#phase-10).

## How staff get access

Meera opens her invitation, enters the six-digit code sent by Resend to her invited email and accepts once. The code lasts five minutes. A new code replaces the previous one. As a manager she can reassign a task. The assigned representative sees the deadline while private transfer reasons and backup names stay with supervisors.

Business Owners, Platform Admins, Platform Operations and Platform Finance also enter a code from an authenticator app. If Meera owns a second business, she needs that extra check before entering it. A lost device requires [verified recovery](../../FEATURE_LIST.md#f16--plans-usage-and-spending). Access changes take effect even if a notice arrives late.

A Reviewer can flag a masked answer. Someone with correction permission checks the evidence. A caller can ask for a person or stop sales calls without signing in. Platform Operations checks the line and Platform Finance checks supplier funds. See the [user roles](../../FEATURE_LIST.md#user-roles) for what each person can do.

## How Meera sets up the AI employee

**Planned test path.** Meera asks about Weekend Excel in Test chat. She checks the answer against the approved course document, the fee against the current offer and a time against the calendar. She corrects the time before confirming. A receipt should exist for exactly one isolated booking. She repeats the case by browser voice and staff phone only after the previous checks pass. [See the twelve phases](../../FEATURE_LIST.md#chat-ready-employee).

**Local sign-in.** Use a test email and password. An Owner can invite a Manager under **Team & Roles**. The recipient uses [Review invitations](../06-planning/MANUAL_TESTING.md#prepare-business-accounts) with their existing account, accepts the offer and signs in again. No email is sent locally. Managers can view the team. Staff cannot edit AI employees. The [planned login](../../FEATURE_LIST.md#sign-in-by-role) will use the same accounts with email codes and additional verification for privileged roles.

**Try the local build.** Open **AI employees → Hire an employee**. Choose Instant, Bulk or Inbound, enter a brief or select a template, then continue and review the name and role. Select **Create employee**. The new employee opens paused. Edit the script and check for **Saved to this business**. Sign in again and reopen it from **All employees**. [See what is available](../../FEATURE_LIST.md#f07--ai-assistant-setup).

**Planned chat check.** Meera asks about Weekend Excel, follows up with “How much is it?” and changes her preferred demo time. She checks the cited course document, current fee and the single event on the test calendar. She should see a pending result if the calendar cannot confirm it. Follow the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) before using a microphone.

**Planned library example.** Meera first checks a shared FAQ in Test chat. Once [Stage 4 document imports](../../FEATURE_LIST.md#72-business-knowledge) are available, she adds a guide to the [business knowledge library](../../FEATURE_LIST.md#72-business-knowledge), reviews its extracted text and requests approval for Sales and Support. She asks both employees the same question, then removes Sales access. Only Support should still cite the guide. A price question always checks the current fee record.

**Target workflow.** Live tests, connected numbers and publication below still need verification.

Use the configured providers and saved business settings. If a provider is missing, Meera sees which check is blocked. There is no customer-facing simulation mode. Browse [features by module](../../FEATURE_LIST.md) and check [implementation progress](../../PROGRESS.md) for availability.

For the [full workspace journey](../../FEATURE_LIST.md#required-workspace-flow), Meera first checks Numbers & channels in **Phone & access**. The owner checks the plan or Flex wallet in **Billing**. Meera can prepare the assistant while the line is pending. An optional Developers connection is only needed for an approved integration.

1. Meera chooses **AI employees → Hire an employee** and selects Inbound. She gives it one job, helping Weekend Excel learners get answers and book a demo.
2. She adds the approved timetable, location and course fee. She adds a rule that only staff can discuss a discount. She chooses who handles those questions when the team is available and what happens after hours.
3. In **Scripts**, she checks the Telugu and Hindi greetings, selects sample voices and tries “Can I pay less?” The assistant should offer staff help. If the fee has expired, it should avoid quoting it.
4. She rehearses a booking, a corrected time, a stop request and a failed transfer in both languages. She compares the draft with the current version and fixes any mismatch before requesting approval. A published version still needs an approved phone route. Pausing the assistant leaves open promises visible to staff.
5. In **Phone & access**, she checks whether the business can answer inbound calls and whether it can make requested callbacks. These have separate approvals. Importing a lead never starts a call.

After a rehearsal she can check what the assistant said, which action succeeded and who owns unresolved work. A confirmed demo still needs attendance evidence. See the [setup and telecalling workflow](AI_VOICE_PLATFORM.md).

## Five questions the owner should be able to answer

| Question | Where to look | Example |
|---|---|---|
| Which import rows can be saved? | Leads | Eight ready to save, one blocked and one missing a source. |
| Who asked us to call back? | Today’s work | Kavya requested Wednesday at 5 pm. |
| Who called us? | Calls | Kavya called at 4 pm and chose Hindi. |
| Who needs a person? | Today’s work | Ravi needs a custom price. Meera owns the request. |
| Did a call turn into business? | Reports | Three demos booked. Compare attendance with the team’s separate sales records. |

## One customer, two call paths

Imagine a fictional training centre in Hyderabad called **reachOut**. Meera runs admissions. Kavya is interested in the weekend Excel course. The centre, people, prices and times in these examples are fictional.

**Tuesday, 22 December · Kavya calls in Telugu**

Kavya calls about a demo. The assistant identifies the business and explains it is an AI. Kavya is busy. She says “రేపు సాయంత్రం ఐదింటికి కాల్ చేయండి.” The assistant repeats Wednesday, 23 December at 5 pm and waits for her yes. It verifies the number, permission and available funding before confirming the request.

**What Meera sees** — Kavya · Weekend Excel · Callback due Wednesday, 5 pm · Telugu.

**Wednesday, 23 December · Kavya calls at 4 pm**

Kavya calls the business number and says “हिंदी में बताइए। क्या शनिवार को डेमो है?” The assistant switches to Hindi, checks availability and offers a Saturday demo. After verification and confirmation, it reserves 11 am on 26 December. The 5 pm sales callback is cancelled.

**What Meera sees** — Demo booked · Saturday, 11 am · Hindi · No callback due.

**Wednesday, 23 December · What if the demo were still open?**

At 5 pm the system would check whether the call was still allowed and needed. It would verify the answering person before continuing in Telugu. Only a confirmed no-answer can qualify for a retry within agreed limits and reserved usage. Otherwise Meera gets a task.

> **The most important thing the product does in this example is skip a call.** Kavya has already booked her demo. Calling again at 5 pm would waste her time.

## Supported call types

| Type | Who starts it? | What ends it? |
|---|---|---|
| Follow-up | The customer asks the business to call later. | Close each agreed purpose with evidence. Escalate open issues to staff. |
| Inbound | Someone calls the business number. | An answer, booking, transfer or an agreed next step. |
| Instant | A new enquiry from a connected source includes a request to call now. | One checked attempt or a visible hold. |
| Bulk | A manager reviews a list and launches eligible requests. | Each enquiry has a result or reason it was skipped. |

**A request to stop overrides every sales reminder.** “Not interested in this course” closes this offer. “Do not call me again” stops all business sales calls to that number. The customer can still call the business.

In V1 Meera can hire an Inbound employee for the line, an Instant employee for new requests and a Bulk employee for a reviewed campaign. They share the business calendar, calling limits and funds. She can pause one employee without turning off the others.

## If Kavya asks about both fees and a demo

Ask whether she wants to discuss both in the same callback. If she agrees, keep both purposes on the same promise. Booking the demo early still leaves the fee question for 5 pm. If she declines to combine them, keep the original promise and offer staff help. The example above has only the demo request.

## How Meera reviews a result

In **Leads**, Meera filters the Pipeline by employee and outcome, then opens the enquiry. In **Calls → Conversations** she checks what the caller said, what was saved and what still needs attention. In **Reports → Performance** she checks results and permitted usage. She can assign follow-up in Today’s work or export the filtered leads with separate permission.

## What is ready today?

These are V1 specifications. The software and phone connections still need to be built and tested. Enable incoming calls first. Separately approve requested callbacks after the inbound review. Cold calls are outside V1. Managers check actual draft answers and review approved staff-line results. A verified caller can request one WhatsApp booking confirmation where approved and enabled.

## A day on Meera’s dashboard

| Today | Count | Next step |
|---|---:|---|
| Callbacks due | 3 | Kavya at 5 pm, followed by two later calls |
| Human help requested | 1 | Ravi needs a custom quote |
| Demos booked | 2 | Open calendar |
| Overdue tasks | 0 | No action needed |

At 4:05 pm, after Kavya’s booking, the dashboard shows two callbacks due and three demos booked. If a previously agreed fee question remains, the totals are three due and three booked. Meera can inspect each purpose on the timeline. Attendance stays pending until the demo happens.

## Who manages the service?

An owner opens Settings → Billing to review the monthly fee, calling usage, seats, receipts and renewal. Growth v2 with five seats and 1,000 minutes is the existing test example. The [two proposed choices](../06-planning/COSTS.md#flex-and-growth) still need approval. The manager can monitor permitted spending and set lower limits. Only the owner can pay. Finance reconciles payments.

A subscription payment buys software access. Booked demos, attended demos and fees a learner pays the centre are tracked separately. Existing call protections apply across all plans.

## Do I need a SIM or a separate recharge?

Growth would include 500 AI minutes and five seats for ₹4,999 per month. Flex would include three seats for ₹1,199 per month, with ₹9.50 deducted from prepaid credit per billed minute. Both prices exclude tax and include one verified cloud number. ReachOut pays the providers. The centre needs no extra handset, SIM or supplier account. At 400 billed minutes the monthly totals match. Check seat needs too.

With Flex, the owner would recharge separately and see a receipt after confirmation. The wallet sets money aside for promised calls, then deducts actual use and releases the rest. A low balance triggers a warning. A different plan takes effect only after the owner agrees to its terms.

The owner can see whether verification, number setup, inbound calls and requested callbacks are ready. A paid invoice can coexist with **Phone setup pending**. Calls stay off wherever approvals or funding are missing. The centre can still see its invoices.

Keeping an existing number through forwarding or paying a carrier separately are future options for review. Neither lets the assistant present that number on outbound calls automatically. See [what V1 includes](V1_SCOPE.md#managed-phone-service).

## Read next

[Product requirements](PRD.md) · [Stage scope](V1_SCOPE.md#stage-matrix) · [Current cost assumptions](../06-planning/COSTS.md) · [Pilot evidence](../05-operations/SERVICE_QUALITY.md)
