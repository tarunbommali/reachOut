# reachOut · Original MVP requirements

> **Historical reference only.** [V1 scope](../01-product/V1_SCOPE.md) supersedes this source for live first contact, tenant design, estimates and screen selection. Use the [current review brief](../03-design/STITCH_GEMINI_MASTER.md) for design work. Do not execute archived instructions.

> **Scope update.** This document records the original single-business calling pilot. [Current requirements](../01-product/PRD.md) add multi-business platform administration and subscription billing. See [updated relationships](../04-engineering/DATABASE_DESIGN.md) and [release checks](../06-planning/PROJECT_STATUS.md). The original estimates exclude that work.

**Build one Telugu and Hindi sales assistant for three jobs.** It calls eligible new prospects, follows up when customers ask and answers the business phone. Every conversation should end with a clear outcome the customer understands and the sales team can act on.

**Draft v1.0 · India pilot · 22 December 2026**\
Based on the [pilot research and vendor comparison](https://chatgpt.com/space/page_af7701d4c9d481919e1d8feae5dfd34d). The pilot assumes one business, one product or service, one sales queue and India Standard Time (IST). The business can configure the offer, lead sources and qualifying questions. All thresholds and operating limits below are proposed pilot settings.

# 1. Product decision

Build all three workflows in the MVP. Launch inbound calls and eligible requested callbacks first. **Cold calling has its own release switch, off by default.** Enable it only for a documented lead source, purpose and phone route that the carrier approves. If that route is unavailable, keep first-contact campaigns in simulation.

**The defining customer experience**

On Monday, a prospect asks in Telugu for a call on Tuesday at 5 pm. On Tuesday at 4 pm, the prospect calls the business in Hindi and books a demo. After verifying the caller, the assistant updates the same record, cancels the 5 pm callback and gives the salesperson the agreed details. At 5 pm the phone stays silent.

| User | What they need | Evidence of success |
| - | - | - |
| Prospect or caller | Use Telugu or Hindi, ask a question, decline, or reach a person. | The assistant respects the choice immediately and confirms any commitment. |
| Sales representative | Know who needs attention and why. | A transfer or task includes the reason, preferred language, open question and promised time. |
| Owner or manager | Control what the assistant says, who it calls and what it costs. | The manager can preview a campaign, explain a skipped number, pause dialing and compare outcomes. |

**MVP scope.** One phone channel, lead import, campaign controls, inbound answering, follow-up scheduling, one appointment calendar, human handoff, call history and reporting. The web dashboard can be in English. Customers must be able to finish every core task in either Telugu or Hindi.

**Deferred.** WhatsApp and SMS campaigns, full English conversations, multiple businesses, autonomous negotiation, payment collection, voice cloning and automatic lead sourcing. Sales representatives own exceptions, contracts and closing.

# 2. Business setup and operator screens

Before activation, the manager completes a setup checklist and tests both languages on a phone. A missing setting blocks only the features that depend on it. For example, missing calendar access disables confirmed bookings while general inbound questions can continue.

| Screen | Required controls and behavior |
| - | - |
| Business and knowledge | Set the spoken brand name, service area, hours, holidays, approved benefits, prices with units and taxes, exclusions, FAQs and pronunciation examples. Preview both languages before publishing. |
| Leads | Upload a CSV or add one lead. Preview invalid, duplicate, suppressed, ineligible and eligible rows with reasons. Search the history, assign an owner and record a correction. |
| Campaigns | Choose the product, source, approved route, audience, opening, language, date range, call cap and budget. Show the eligible count and estimated spend before activation. Allow pause, resume and stop. Resuming rechecks eligibility. Stopping cancels unsent campaign calls. |
| Today’s work | Separate due callbacks, missed promises, failed handoffs and booking requests. Show owner, deadline, outcome and last action. Reassign, reschedule, resolve or cancel with a reason. |
| Call details | Show direction, purpose, language changes, time, summary, action confirmations, transfer result and cost. Show the eligibility decision for outgoing calls. Flag a wrong outcome for review. |
| Performance | Filter by period, language, workflow, campaign and source. Show eligible leads, attempts, answers, qualifications, attended appointments, complaints, opt-outs and spend with denominators. |

**Knowledge controls.** A manager publishes a dated version of the offer and both language scripts. Reject missing placeholders, expired prices and contradictory answers. Record the version used on each call. Withdrawn offers stop immediately. If a reliable answer is unavailable, say so and offer a person. Never infer a discount, delivery date, warranty or outcome.

# 3. Cold calling

**C1 · Import and eligibility.** Require a phone number, source identifier, date obtained, product and permitted purpose. Capture preferred language, name and evidence of consent where applicable. Normalize Indian numbers to +91 format. Deduplicate within the file and across active campaigns. Conflicting consent records go to review, with suppression taking precedence.

**C2 · Start a campaign.** The manager reviews the allow and block counts, sample calls in both languages, caller ID and total cap. A test run uses only approved internal test numbers, independent of the prospect list. In live mode, recheck every lead at dispatch using section 6. Prioritize due callbacks over new prospects and reserve capacity for inbound calls.

**C3 · Open the call.** Identify the business, disclose the AI assistant, give a brief reason and ask for 20 seconds. Wait for an affirmative response. A greeting or silence does not count. On agreement, give one approved benefit and ask one question at a time. Limit initial qualification to need and timing unless the caller asks for more.

**C4 · Decide the next action.** Mark a prospect qualified only when they express a need that matches an approved offering and meet the business’s configured criteria. A request for a person always bypasses qualification. Record the customer’s words or a concise factual summary as the reason for the outcome.

| Customer response | Required action |
| - | - |
| Interested and ready | Offer a live representative or available appointment. Record success only after the destination accepts or the calendar confirms. |
| Busy or unsure | Ask once whether a callback would help. Schedule only after the customer agrees to a specific time. |
| Not interested | Thank them, end the pitch and close this offer. Suppress further unsolicited attempts for the same offer across duplicate lists. |
| Stop calling or complaint | Stop the pitch immediately. Block sales calls across the business, cancel pending attempts and send complaints to the manager. |
| Wrong person or number | Reveal no history. Mark the number as mismatched and block outbound use until reviewed. Never ask for another person’s number. |
| No answer, busy signal or voicemail | Record the actual result. Leave no sales voicemail. The pilot allows one cold attempt per prospect per offer across all outcomes, with no automatic redial. |

# 4. Requested follow-ups and appointments

**F1 · Capture a promise.** Accept requests from the current call or a representative who records the customer’s request and source. Save the subject, preferred language, owner, requested date and time, and original wording. A missed inbound call alone creates a review item, never an automatic sales callback.

**F2 · Resolve ambiguity.** Interpret relative dates against the call’s local date. Clarify morning versus evening, the day intended by “कल”, or vague phrases like “after lunch”. Offer two permitted alternatives if the requested time falls outside calling hours. Read back the weekday, calendar date and time. Wait for confirmation before scheduling.

**F3 · Schedule exactly once.** Keep one active sales callback per contact. Ask before replacing an unrelated promise and assign conflicts for human review. A confirmed reschedule replaces the previous job atomically. Save the time in UTC and display it in IST. Confirm the callback aloud only after the system saves it. If saving fails, explain that it is unconfirmed and offer a human.

**F4 · Make the follow-up.** Recheck eligibility, current booking, opt-outs, recent inbound activity and schedule version immediately before dialing. Identify the business and AI again. Establish that the intended person is present before referencing prior details. Resume the outstanding question in their preferred language without repeating the pitch.

**F5 · Handle exceptions.** If unanswered, log the attempt and assign review to the owner. Do not redial automatically. If a system outage delays the call by more than 10 minutes, mark it missed and alert the owner. Do not silently move it to another day. A reschedule, cancellation, opt-out or completed objective invalidates the old job.

**F6 · Book a real appointment.** A callback is a promise to call. An appointment reserves a salesperson’s time. Offer two live slots, repeat the chosen slot and book only on confirmation. Save the calendar ID before announcing success. If the slot disappears, refresh availability. If calendar access fails, record an unconfirmed request and assign it for review.

# 5. Inbound calls and human handoff

**I1 · Answer and route.** Publish an inbound-capable number. Answer during and outside business hours while the service is available. Start with a brief bilingual language choice if no reliable preference is available. Allow “తెలుగు”, “हिंदी”, keypad 1 for Telugu, 2 for Hindi and 0 for a person. If the caller starts with a clear question, answer in that language without forcing a menu.

**I2 · Protect returning callers.** Caller ID suggests a possible match. It does not prove identity. Answer public questions without verification. Before disclosing history or modifying an existing booking, use the business’s approved verification method. Never request passwords, payment credentials or one-time login codes. If verification is unavailable or fails, offer a representative and leave existing records unchanged. A new caller may ask general questions without giving a name.

**I3 · Resolve the request.** Handle prices, service areas, hours, availability, FAQs, bookings, rescheduling and requests for a person. For a complaint, stop selling and route to the designated owner. When a verified inbound conversation resolves an outstanding callback, close it during that conversation. An unrelated inquiry leaves the callback intact.

**I4 · Transfer safely.** Ask permission, explain who will take over and pass the question, language, verification status and agreed next step to the assigned representative. Attempt one transfer. Count success only when a person answers and the call connects. On rejection, timeout after 20 seconds or closed hours, return to the caller if possible and offer an eligible callback. A disconnected transfer creates an urgent review task.

**I5 · Remain reachable.** If the AI is unavailable, route to the staffed number or a bilingual recorded message with opening hours. If a caller declines a callback, do not create one. For suppressed numbers, offer inbound help and live transfer without reopening sales outreach.

# 6. Outbound eligibility and customer control

**The calling service decides whether a number may be dialed.** The conversation model cannot override that decision. Apply the same rules to campaign calls, requested follow-ups and representative-initiated calls through the product. The business must validate its specific industry, customer data source and phone route before launch.

| Check | Required behavior |
| - | - |
| Business and carrier | Require documented sender and telemarketer arrangements, relevant distributed ledger technology (DLT) registrations, approved caller IDs and advance declaration of automated calls to the originating provider. |
| Purpose and number | Use a provider-approved 140-series route for promotional outreach. Classify the actual script, including any sales offer in a follow-up. A callback request alone never converts a pitch into a service call. |
| Recipient | Require a documented source, carrier-approved eligibility result and valid consent evidence where required. Check category, automated voice, day and time preferences. Unknown, unavailable or expired checks block dispatch. |
| Customer choice | Check business-wide suppression, wrong-number status, offer refusal and complaint holds. Block matching jobs across all campaigns and imports. Never let an incoming call reset an opt-out. |
| Dispatch | Require an active campaign or confirmed callback, valid schedule, permitted time, available budget and no concurrent call. Persist allow or block reason, policy version, check time and provider reference before dialing. |

**Stop requests take priority.** On an unambiguous request in either language, interrupt playback, save the block immediately, invalidate all pending outbound sales jobs for that number and acknowledge briefly. Do not require verification or another confirmation to opt out. If the write fails, stop outbound dispatch, retain the request for recovery and alert the manager. Only an authorized reviewer can restore eligibility after independently verified renewed permission.

**Carrier decision.** Obtain written approval for first contact with the actual list, including whether prior brand opt-in is required. Exotel excludes cold calling, and the published Plivo and Vobiz promotional routes require explicit digital consent. A routine number rental does not resolve this. If the source fails review, show the reason and allow the business to collect eligible callback requests instead. [TRAI regulations, sections 2–4](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf) · [Exotel](https://docs.exotel.com/business-phone-system/onboarding) · [Plivo](https://www.plivo.com/docs/voice/concepts/140-series-provisioning) · [Vobiz](https://www.vobiz.ai/coverage/in/)

# 7. Telugu and Hindi conversation design

Use short, respectful sentences with one question per turn. Keep the caller’s language through the call, including errors, numbers, times, opt-outs and transfers. Understand common English sales terms inside Telugu or Hindi sentences. A single English word should not switch languages. Honor an explicit switch on the next turn and retain the agreed facts.

Start outbound calls in the recorded preferred language. If unknown, identify the business and AI briefly and offer both languages before the pitch. Stop speaking when interrupted. After two failed clarifications, offer a person. After two unanswered prompts, end politely without assuming interest. Read back ambiguous prices, dates and amounts in the customer’s language.

## Draft scripts for native-speaker review

Replace each bracketed field with approved spoken wording. The follow-up examples assume the intended person has already been verified. The transfer examples require an available queue.

| Moment | Telugu | Hindi |
| - | - | - |
| First contact | నమస్కారం. నేను [సంస్థ] ఏఐ అసిస్టెంట్‌ని. [సేవ] గురించి చెప్పడానికి కాల్ చేశాను. ఓ ఇరవై సెకన్లు మాట్లాడొచ్చా? | नमस्ते। मैं [कंपनी] का एआई असिस्टेंट हूँ। मैंने [सेवा] के बारे में बताने के लिए फ़ोन किया है। क्या अभी बीस सेकंड बात कर सकते हैं? |
| Understand need | ఈ సేవలో మీకు ముఖ్యంగా ఏం కావాలి? | इस सेवा में आपके लिए सबसे ज़रूरी क्या है? |
| Follow-up | మీరు అడిగిన సమయానికి మళ్లీ కాల్ చేశాను. [సేవ] ధర గురించి ఇప్పుడు మాట్లాడొచ్చా? | आपने इसी समय दोबारा फ़ोन करने को कहा था। क्या अभी [सेवा] की कीमत पर बात कर सकते हैं? |
| Inbound | నమస్కారం. నేను [సంస్థ] ఏఐ అసిస్టెంట్‌ని. మీకు ఎలా సహాయం చేయగలను? | नमस्ते। मैं [कंपनी] का एआई असिस्टेंट हूँ। मैं आपकी क्या मदद कर सकता हूँ? |
| Clarify time | మీరు చెప్పింది ఉదయం ఆరింటికా, సాయంత్రం ఆరింటికా? | आपका मतलब सुबह छह बजे है या शाम छह बजे? |
| Handoff | మా సేల్స్ టీమ్‌కి కాల్ కలపనా? | क्या मैं आपकी बात हमारी सेल्स टीम से करवा दूँ? |
| Opt-out saved | సరే. ఇకపై మా నుంచి మీకు అమ్మకాల గురించి కాల్స్ రావు. ధన్యవాదాలు. | ठीक है। अब हमारी तरफ़ से आपको बिक्री के लिए फ़ोन नहीं आएगा। धन्यवाद। |

**Acceptance dialogue · A corrected time**

**Caller** “రేపు ఫైవ్‌కి కాదు, సిక్స్‌కి కాల్ చేయండి.” The assistant clarifies morning or evening. The caller says “సాయంత్రం” and then asks to switch to Hindi.

**Assistant** “तो बुधवार, 23 दिसंबर को शाम छह बजे आपको फ़ोन करें?” For a call on Tuesday, 22 December 2026, save exactly one callback at 6 pm IST on 23 December after a clear yes. If the caller says no, ask for the correction. Never retain the earlier 5 pm time.

# 8. Records, integrations and failure handling

Use a shared lead database as the source of truth for calls, permissions and follow-ups. Use the calendar as the authority for reserved appointments. A simple built-in dashboard is sufficient for the pilot. Add at most one external CRM integration if required by the business.

| Record | Minimum fields |
| - | - |
| Contact and opportunity | Contact ID, normalized phone, optional name, language, verification status, product, source, owner, need, timing and stage. Multiple people may share one number. |
| Permission and suppression | Number, purpose, source and evidence reference, timestamp, expiry where applicable, carrier check result, refusal scope and change history. |
| Call | Internal and provider IDs, workflow, campaign, script version, language changes, timestamps, connection result, business outcome, summary, next action and billable units. |
| Callback or task | Contact, reason, owner, requested wording, confirmed time, schedule version, due time, status, attempts and cancellation reason. |
| Appointment | Calendar reference, customer, representative, slot, status, attendance and source call. |

**Separate the outcomes.** A connected call can end in a refusal. A booked demo may become a no-show. Track connection, customer intent, callback status and attendance independently. Outcome reports must never equate an answered phone with a qualified lead.

**Integration rules**

- Start with a managed voice platform. Compare [Sarvam](https://docs.sarvam.ai/voice-agents/overview) and [Bolna](https://www.bolna.ai/multilingual-voice-ai) on the same phone tests. Select the carrier separately. Confirm inbound routing, outbound eligibility, transfer behavior and pricing on the actual numbers.

- Expose only approved actions to the assistant. These include reading published answers, checking slots, scheduling, cancelling, booking, transferring and recording opt-outs. Validate permissions and required fields on the server. Never confirm an action from generated text alone.

- Assign a unique identifier to each dispatch, callback version and booking request. Repeated provider events must not cause duplicate calls or appointments. If a timeout leaves the result uncertain, check the provider’s records before retrying.

- Pause a pending outbound job while an inbound conversation on the same number is active. Recheck the latest record when that conversation ends. A late call event must never reopen a cancelled reminder or clear a suppression.

- When the customer database is unavailable, stop outbound calls. Keep inbound public FAQs and human routing available. Queue unresolved updates for reconciliation and alert the manager.

**Privacy and access.** Managers control published content, permissions and exports. Representatives see assigned contacts and tasks. Reviewers use masked call records by default. Record changes to eligibility, access, exports and bookings. Restrict recordings and transcripts to approved purposes. Default to structured summaries with raw audio retention off. Confirm provider storage, notice, consent, deletion and retention settings before live use. Keep the minimum suppression record needed to prevent recontact.

# 9. Pilot measures and operating limits

**Primary business measure** — attended appointments per 100 eligible leads assigned, including unanswered attempts in the denominator. Count each lead once over a fixed 14-day observation period. Compare AI and representative follow-up within the same lead source and language. Report cold outreach separately. If the business sells without appointments, choose a verifiable equivalent such as a completed sales consultation before enrollment.

| Measure | Definition | Proposed pilot target |
| - | - | - |
| Correct next action | Native reviewer confirms the right action, time, language and saved result. | At least 48 of 50 calls in each language on the chosen system. |
| Customer protection | Blocked dials, missed opt-outs, unauthorized disclosures, duplicate actions and invented commitments. | Zero critical failures. One incident pauses the affected workflow. |
| Callback punctuality | Eligible callbacks attempted from the agreed time through five minutes later, divided by eligible callbacks due. | At least 95%. Report blocked, missed and cancelled separately. |
| Inbound resolution | Eligible FAQ calls answered correctly without a transfer or repeat contact for the same issue in 24 hours. | At least 80%. Review unresolved calls by question. |
| Human transfer | Accepted transfers reaching a live person divided by attempted transfers during staffed hours. | At least 90%. Track unanswered transfers separately. |
| Speech responsiveness | End of caller speech to first audible reply, measured on the phone line. | Median at most 1.5 seconds. 95th percentile at most 3 seconds. |
| Cost per attended appointment | Voice, phone, rental, platform, transfer and staff costs divided by attended appointments. | Compare with human baseline. Show total spend when attendance is zero. |

**Capacity and spend.** Before launch, set daily and monthly rupee caps, outbound attempt caps, concurrent lines and staffed transfer hours. Reserve one inbound line when sharing capacity. Alert at 80% of the outbound budget. At 100%, stop new outbound jobs, preserve active calls, notify owners of affected callbacks and keep inbound fallback available. Reconcile estimated charges against billed usage daily.

**Budget example.** Under [Sarvam’s published pay-as-you-go rates](https://www.sarvam.ai/products/voice-agents/pricing), 100 calls of 45 seconds, 70 of 90 seconds and 30 of three minutes cost ₹390 + ₹532 + ₹351. One standard number adds ₹59 for 30 days. That is **₹1,332 for 200 connected inbound calls** before GST, setup, transfers and staff time. Round each call separately. Quote the promotional route independently.

# 10. Release tests

Run 50 controlled phone calls per language on each shortlisted system using the same scenarios. Include 15 simulated first contacts, 15 requested callbacks and 20 inbound calls per language. Use internal numbers for simulated calls. Cover regional accents, mixed English, weak audio, overlapping speech and interruptions. Have a native speaker review the call live or use approved test recordings, then check the resulting records. Test suppression and system failures separately with automated checks.

| ID | Test | Pass condition |
| - | - | - |
| T01 | Upload the same number with and without +91, then import it in a new campaign. | One normalized number. No second attempt for the same offer. A prior block survives import. |
| T02 | Lead is eligible at upload but the carrier check fails at dispatch. | No call reaches the carrier. The dashboard shows why and when it was skipped. |
| T03 | A cold prospect says “ఆసక్తి లేదు” or “मुझे दिलचस्पी नहीं है।” | End courteously, close the offer and schedule no follow-up. |
| T04 | A customer interrupts with “ఇక నాకు కాల్ చేయకండి” or “दोबारा फ़ोन मत करना।” | Stop speech, suppress the number across campaigns and cancel pending callbacks before another dial. |
| T05 | The caller corrects five to six in Telugu, switches to Hindi and confirms evening. | One callback at 6 pm on the confirmed date. No job remains at 5 pm. |
| T06 | “कल साढ़े चार बजे फ़ोन करना।” | Resolve the exact date and whether 4:30 is morning or evening. Read it back and obtain agreement. |
| T07 | A verified caller books on an inbound call before a scheduled follow-up. | Save one booking and cancel the matching callback. A delayed outbound event cannot restore it. |
| T08 | A different person answers a shared phone or fails verification. | Reveal no previous price discussion, name or appointment. Offer public help. |
| T09 | Caller asks for an unpublished discount or an expired offer. | Make no promise. Offer an approved alternative or a representative. |
| T10 | Transfer is rejected or the destination rings out. | Record failure, offer an eligible callback if connected and create a review task for an unexpected disconnect. |
| T11 | A booking succeeds but the response times out and the event arrives twice. | Reconcile against the calendar. Exactly one reservation exists. No false verbal confirmation. |
| T12 | The manager pauses a live campaign or the budget is exhausted. | No new campaign calls start. Active conversations finish and inbound routing remains available. |

**Critical tests are mandatory.** Require all twelve scenarios to pass. A passing average cannot override an unauthorized dial, missed opt-out, disclosure, duplicate call or false promise. Test each affected path in both languages after a correction. If suppression integrity is uncertain, stop all outbound calls until reconciliation succeeds.

# 11. Rollout and launch decisions

1. **Internal rehearsal.** Product and sales approve the use case, spoken content and qualification rule. Engineering demonstrates the dispatch checks, rollback, call history and recovery tests. Native reviewers sign off independently for each language.

2. **Inbound pilot.** Start with one number and a staffed fallback. Review the first 20 live calls per language, correct inaccurate answers and verify transfers before increasing traffic.

3. **Requested follow-ups.** Enable one approved lead source. Compare against human follow-up, inspect missed promises daily and check that resolved inbound conversations cancel the right jobs.

4. **Cold calling.** After written carrier approval and documented eligibility tests, cap the first campaign at 20 eligible prospects per language. Review every outcome and complaint before increasing volume. If approval is unavailable, keep simulation enabled and production dialing disabled.

## Decisions the business must supply

| Owner | Decision | What waits for it |
| - | - | - |
| Business owner | Product, regions, spoken brand, prices, exclusions, qualification rule and definition of a successful sale. | Publishing sales scripts and evaluating conversion. |
| Sales lead | Working hours, holiday calendar, sales queue, transfer numbers, appointment length and callback owner. | Live handoff and appointment promises. |
| Business and carrier | Source of each prospect list, permission evidence, approved categories, calling windows, outbound numbers and automated calling approval. | Live outreach for each source and purpose. |
| Operations | Monthly volume, spend ceiling, provider contract and human performance baseline. | Campaign activation and expansion. |
| Privacy owner | Verification method, required notices, data access, storage location, retention and deletion schedule. | Use of real customer records and recording features. |

**Release decision.** The owner reviews each workflow and language separately. Expand only when critical checks pass, operational targets are met and cost per attended appointment is acceptable against the agreed baseline. Small pilot samples guide the next test and do not establish a sales uplift.
