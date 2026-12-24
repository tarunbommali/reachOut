> **Historical reference only.** [V1 scope](../01-product/V1_SCOPE.md) supersedes this source for live first contact, tenant design, estimates and screen selection. Use the [current review brief](../03-design/STITCH_GEMINI_MASTER.md) for design work. Do not execute archived instructions.

# reachOut · Google Stitch design brief

Use this entire file as the master prompt for Gemini with browser control. If attaching the file, send this instruction in Gemini.

> Read the attached brief in full. Use browser control to create the private Google Stitch project described here. Start with D01 and complete batches A to F in order. Generate one frame at a time, inspect the result, preserve earlier frames and report the project link and completion checklist. If blocked, tell me the last verified frame and exactly where to resume.

For a short first run, replace “complete batches A to F” with “complete batch A only”. For direct use in Stitch, combine the shared style, the relevant device rule, one numbered prompt and its referenced dialogue. The companion HTML file does this automatically.

For an existing 34-frame project, use “Preserve batches A–D and add only batches E and F, starting at P01. Use the platform rule for P screens and billing rule for B screens.” The complete brief has 48 frames.

## Instructions for Gemini

You are operating the browser as a product designer. Create editable high-fidelity UI mockups in Google Stitch for the reachOut platform admin console in English and a separate business workspace for the fictional Hyderabad training centre reachOut. The phone is the only customer-facing experience. Deliver the designs and a concise handoff. Do not stop after describing a plan.

1. Open https://stitch.withgoogle.com/ in the user's signed-in session. Work in one new private project named “reachOut V1 · reachOut”. On resume, locate the supplied project URL or match the project and existing frame IDs. Leave unrelated projects alone. If sign-in, additional payment or account authorization is required, pause there for the user. Never enter credentials or buy credits.
2. Read the manifest before starting. For a full build create D01 first as the visual reference. In an extension run inspect the existing D01 and begin with P01. Check typography, nav, data and layout before proceeding. Reuse its design system or visual reference wherever the interface allows. If a related frame already exists, duplicate it before editing a variant. Preserve the original. Use the actual controls available. Never infer success from a submitted prompt.
3. For each frame send ONLY the shared style, ONE applicable rule (P uses Platform, B uses Billing, M uses Mobile, D and E use Desktop), the frame title and its prompt, plus the verbatim dialogue snippets named in its “Copy” line. Expand references to earlier IDs into design context as needed. Keep route strings, IDs, acceptance notes and automation instructions out of the visible UI. Never send this whole brief to Stitch as one generation.
4. Wait for each result. Inspect the canvas at readable zoom. If it times out, check the project and recent outputs before resubmitting. Avoid duplicate generations. Name each frame with its ID and title where supported. Record the visible name or URL otherwise. Correct errors in the affected frame only. If a defect persists after two targeted edits, record it and continue with independent frames.
5. Keep all UI actions fictional. Do not upload any real CSV, connect services, submit payments or refunds, dial, book, publish, share, export customer data or change access. Treat generated screen text as sample data. Only interact with Stitch's design controls. No code or production setup is needed.
6. Keep a checklist after every batch. If the interface supports prototype links, wire the paths below without overwriting earlier screens. Otherwise return the link map. If quota or session limits interrupt the run, report verified IDs, pending IDs, project URL, outstanding fixes and the next ID. Resume by inspecting existing work first.

## Scope and page map

The seven business destinations follow the UX sitemap. Billing sits in owner-only Settings. Platform admins use a separate /admin shell with its own authorization. Sign-in is outside the shell. Calls opens a list with a selected detail at /app/calls/:id. A standalone calls index and sign-in URL are unspecified. Use tabs, panels and sheets within the listed areas. A frame is a design state, not a new route.

| Destination | Route | Frames |
|---|---|---|
| Staff sign-in | Before /app | D11 |
| Dashboard | /app/dashboard | D01, D06, E07, M01 |
| Leads | /app/leads and /app/leads/:id | D02, D15–D17, E01, E03, M02, M03, M06 |
| Campaigns | /app/campaigns | D18, D19, E06 |
| Today’s work | /app/tasks | D07, D08, E08, M04 |
| Calls | /app/calls/:id | D03–D05, D09, D10, E02, E04, E05, M05 |
| Reports | /app/reports | D20 |
| Settings | /app/settings | D12–D14 |
| Owner billing | /app/settings/billing | B01–B05 |
| Platform overview | /admin/dashboard | P01 |
| Businesses | /admin/businesses and /admin/businesses/:id | P02–P03 |
| Plans and features | /admin/plans and /admin/features | P04–P05 |
| Subscriptions | /admin/subscriptions | P06 |
| Payment gateways | /admin/gateways | P07 |
| Payments and invoices | /admin/payments | P08 |
| Audit | /admin/audit | P09 |

Use the dated examples below throughout. D01–D06 depict the same simulation. E frames are separate scenarios. The reports cohort is historical. Extra names, illustrative times, font families, budget figures and frame splits are design choices. Business pricing, hours, approvals and launch results remain unconfirmed. Do not fill missing business facts with invented values.

## Shared style

Generate ONE editable, high-fidelity English screen for reachOut. Use the exact capitalization “reachOut” for the product wordmark. In the business workspace, show reachOut separately as the example business. Use fictional data, INR, IST (Asia/Kolkata), 12-hour times and masked identifiers. Role and navigation come from the applicable rule.  Keep subscription billing separate from sales calls. No customer portal, marketing hero, course payment collection, messaging, sourcing, chatbot bubble or decorative stock art.

Warm paper canvas #FFFDF8, ink #241C1D, burgundy #8F2635 for selected navigation, focus and primary buttons with white labels, grouped notes #FAF5EC. Gold #C9A24D only as a thin decorative rule. Use Source Serif 4 or Georgia for 32 px page titles and 22 px section titles, Inter or equivalent sans for 16 px UI, Noto Sans Telugu and Noto Sans Devanagari at generous 1.6 line height. Preserve every native glyph. Use tabular figures, an 8 px spacing rhythm, restrained borders, small corner radii and simple outline icons. Avoid gradients, heavy shadows, giant numbers and grids of identical cards.

Lead with the next action and the customer name when permitted. One visually dominant action per task. Use persistent field labels, visible keyboard focus, 44 px minimum targets, text and icons for statuses. Show date, time in IST and owner for every scheduled item. Explain blocks beside disabled controls. Keep permissions visible and use the navigation defined for this role.

## Desktop rule

On sales screens only, use reachOut, Hyderabad, admissions manager Meera, Weekend Excel and masked numbers like +91 ••••• ••482. Label operational examples Simulation. Keep “Stop sales calls” in direct view on actionable customer and call screens. On sales screens a stop applies to the number across the business immediately, with no verification or second confirmation. No unblock shortcut. Never expose private history on an unverified call. Keep booked, attended and purchased separate.

Desktop web, 1440 px wide, target first viewport 960 px tall, allow vertical scroll. Except at sign-in, keep the same 240 px left sidebar, reachOut wordmark, and exactly this order — Dashboard, Leads, Campaigns, Today’s work, Calls, Reports, Settings. Restrict items by role. Put staff name and role near the foot. Use a 32 px content gutter and 24 px gaps. Prefer a broad work list with a narrower detail pane where useful. Keep the primary task above the fold.

## Mobile rule

On sales screens only, use reachOut, Hyderabad, admissions manager Meera, Weekend Excel and masked numbers like +91 ••••• ••482. Label operational examples Simulation. Keep “Stop sales calls” in direct view on actionable customer and call screens. On sales screens a stop applies to the number across the business immediately, with no verification or second confirmation. No unblock shortcut. Never expose private history on an unverified call. Keep booked, attended and purchased separate.

Mobile web, 390 × 844 px, single column, 16 px gutters, back label on detail views, 26 px serif title. Bottom tabs Dashboard, Leads, Work, More. Put Campaigns, Calls, Reports and Settings under More as permitted. Replace wide tables with labelled rows, detail panes with full screens and dialogs with sheets. Keep the next action visible above the safe area without covering content. Keep stop and blocked status visible even with history collapsed. Allow long Telugu and Hindi to wrap at 360–430 px. No device frame or desktop sidebar.

## Platform rule

Desktop 1440 px wide, 960 px tall. Separate “reachOut · Platform admin” console, 240 px sidebar with Overview, Businesses, Plans, Features, Subscriptions, Gateways, Payments and Audit. Active area as requested. Use aggregate or account-level data only, test mode and masked IDs. Keep platform roles separate from business memberships. No leads, sales actions or staff sidebar. Financial actions are design examples only.

## Billing rule

Desktop 1440 px wide, 960 px tall. reachOut owner inside the standard 240 px business sidebar — Dashboard, Leads, Campaigns, Today’s work, Calls, Reports, Settings. Select Settings, local Billing tab. Show only this business, INR test prices and hosted payment status. No platform controls, customer payment collection or real transactions. Label subscription charges separately from call spend.

## Batch A · Core journey

### D01 · Dashboard before the call

Dashboard selected. Wednesday 23 Dec 2026, 3:55 pm IST. Start with “Today’s work” and a compact four-part summary — 3 callbacks due, 1 human help request, 2 demos booked, 0 overdue tasks. Place “Review tasks” beside overdue and “Open calendar” beside demos. Below, present an agenda with Kavya at 5 pm, Asha at 5:30 pm and Imran at 6 pm, all today with Meera. Select Kavya. Right pane shows her last Telugu request, Weekend Excel and “View customer”. Keep Ravi’s custom quote request visible with owner Meera and “Review request”. No trend chart.

Copy · S2

### D02 · Customer and open promise

Leads selected. Customer detail with Back to leads. Kavya, +91 ••••• ••482, Telugu, Weekend Excel, owner Meera. Highlight “Call back Wed 23 Dec 2026 · 5 pm IST” above history. Show original wording, confirmed source from Tue 22 Dec simulation and the time read-back in a compact expandable note. Add Reschedule, Cancel callback and visible Stop sales calls. Explain inline that changing time replaces the promise, cancellation ends only this callback and stopping blocks sales calls across all offers. Below, show source evidence, latest eligibility, edit with reason and dated activity. No booking yet.

Copy · S2 S3

### D03 · Incoming call before verification

Calls selected. At Wed 23 Dec 2026, 4 pm IST show “Incoming call” with only a masked number, elapsed time, “Hindi · switched from Telugu” and an anonymous caller question. Place “Previous details hidden until verified” prominently. Hold outgoing calls for the number. Hide the name, history, existing promises and any identifying sidebar entries. Allow public FAQ help, approved verification and staff transfer. Show keypad legend 1 Telugu, 2 Hindi, 0 Staff. Provide immediate Stop sales calls. Never request a login code or payment details.

Copy · S4

### D04 · Verified caller choosing a demo

Calls selected. Keep the incoming call layout. Wed 23 Dec 2026, 4:03 pm IST. Show “Verified”, Kavya, Hindi, Weekend Excel and “5 pm callback on hold · today · Meera”. Show Saturday 26 Dec 2026 availability with Meera, 11 am and 3 pm IST, 11 am selected. Place the Hindi slot offer, caller reply and exact read-back in a short preview. Label “Awaiting customer confirmation”. Disable “Book demo” until agreement, allow refresh if a slot disappears. Preserve transfer and stop actions. No success message.

Copy · S5

### D05 · Booking confirmed

Calls selected. At Wed 23 Dec 2026, 4:05 pm IST replace the slot picker with a calendar receipt. “Demo booked” for Kavya, Weekend Excel, Sat 26 Dec 2026 · 11 am IST · Meera. Show “5 pm callback cancelled because the demo is booked.” Timeline lists inbound at 4 pm, verification, customer agreement, one calendar confirmation and cancellation of only the matching promise. Include Hindi confirmation, “Attendance pending”, View booking and Return to dashboard. Show 2 callbacks due and 3 demos booked today. No mark-as-sold action.

Copy · S6

### D06 · Dashboard after the call

Dashboard selected. Match the 3:55 pm dashboard layout exactly, now Wed 23 Dec 2026, 4:05 pm IST. Update the same strip to 2 callbacks due, 1 human help request, 3 demos booked, 0 overdue tasks. Keep Review tasks beside overdue. Only Asha at 5:30 pm and Imran at 6 pm remain on today's agenda with Meera. Keep Ravi’s quote unchanged. In place of Kavya’s due action show “Kavya booked a demo · 5 pm callback cancelled” with View booking. Show Sat 26 Dec, 11 am IST, Meera, attendance pending. No call button for Kavya.

## Batch B · Staff workspace

### D07 · Today’s work queue

Today’s work selected. Wed 23 Dec 2026, 4:05 pm IST. Queue and Calendar tabs. Prioritize failed handoffs and missed promises when present. Show 0 overdue, 1 human request, 2 callbacks and 3 demos booked today. Filter by owner, deadline and type including unconfirmed bookings. Select Ravi’s custom price question, Hindi, assigned to Meera, due today 4:30 pm IST. Detail shows question, last action, next step “Review price with admissions”, Accept task, Reassign and Resolve with reason. Never promise an unpublished discount. Show Asha at 5:30 and Imran at 6 pm with Meera. Kavya appears only in resolved work.

### D08 · Calendar and attendance

Today’s work selected, Calendar tab. Show a readable day agenda for Sat 26 Dec 2026 with Meera’s 11 am IST Weekend Excel demo selected. Kavya, confirmed, attendance pending. Right pane shows linked inbound call, calendar reference, owner, reschedule and cancel with reason. Group attendance separately. Show Attended and No-show disabled until the appointment has taken place. Indicate “Refresh booking” if someone else changes it. Include an availability control for the representative. No inferred purchase.

### D09 · Call history

Calls selected. Show a searchable interaction list with period, workflow, language, owner and result filters. Group inbound, requested follow-up and simulated first contact. Use columns for time IST, masked contact, purpose, language, connection, outcome and next step. Select Kavya’s Wed 23 Dec 2026 4 pm inbound, Telugu → Hindi, answered, demo booked. Include a simulated first contact from Tue 22 Dec with callback requested and a separate unanswered follow-up assigned to review. Show Open call. Keep skipped dispatches distinct from attempted calls.

### D10 · Completed call review

Calls selected, signed in as a masked read-only reviewer with Flag outcome permission. Restrict navigation to permitted call review. Wed 23 Dec 2026, 4–4:05 pm IST, inbound, contact K‑482, Weekend Excel, verified, Telugu → Hindi. Show connection, purpose, script version, duration, billed units and cost pending reconciliation. Structured summary and event timeline show agreement, one confirmed Sat 26 Dec 11 am IST demo with Meera, matching callback cancelled, no transfer and attendance pending. Include flag reason and Submit flag. No export, outbound controls, full transcript, audio or customer edits.

### D11 · Invited staff sign-in

Standalone staff sign-in without app navigation. Quiet centred panel with reachOut wordmark, “reachOut · Sales workspace”, a single “Continue with Google” button, “Invited Google Workspace accounts only” and guidance to contact the manager for access. Small Telugu and Hindi text samples can appear as typographic detail outside the form. No password, registration, role selection or customer login.

### D12 · Business and knowledge setup

Settings selected, manager. Use local tabs Business, Scripts, Phone & access. Show a setup checklist and a form for spoken brand, Hyderabad service area, Weekend Excel, weekend timetable, opening hours, holidays, masked staff phone and supported languages. Group approved benefit, qualification criteria, fee in ₹ per course, tax treatment, effective dates, exclusions, FAQs and pronunciation. Leave fee unfilled with “Enter an approved fee” and block Publish. Offer Save draft, Play Telugu, Play Hindi. Right pane explains which fields affect pricing and which public questions remain available.

### D13 · Bilingual script review

Settings selected, Scripts tab. Dated draft for Weekend Excel beside a published-version history. Put Telugu and Hindi first-contact openings side by side with Play Telugu and Play Hindi controls. Add a compact list of sections for inbound greeting, need and timing, verified callback, time correction, transfer, opt-out and pronunciation. Expand verified follow-up with both alternatives. Show native review and phone test status per language. Block publishing on missing substitutions, expired pricing or conflicting answers. Show Save draft and disabled Publish version with reason. Keep withdrawal separate from editing.

Copy · S1 S8 S7

### D14 · Phone routes and permissions

Settings selected, Phone & access tab. Manager setup checklist with separate masked inbound line, approved callback source pending, promotional route pending written approval, staffed hours, holidays, queue, fallback number or bilingual message, verification method and dedicated calendar. Show independent readiness for inbound, follow-up and cold simulation. Keep live outbound off and live cap ₹0. Include test status by language. Lower section covers invited managers, assigned representatives and masked reviewers, export permissions, retention, recording off and audit history. No secrets or unrestricted enable switch.

### D15 · Lead directory

Leads selected. Search by name or masked phone with owner, language, offer, status and source filters. Provide Add lead and Import CSV. Display ten sample records with row-level reasons, last result and next action. Group 8 eligible for simulation, 1 suppressed and 1 missing a source. Select Kavya, Telugu, Weekend Excel, Wed 23 Dec 2026 at 5 pm IST with Meera. Use a detail pane with Open customer, assignment and correction with reason. Keep suppression visible without opening history. No bulk dial.

### D16 · CSV eligibility preview

Leads selected. Import CSV step Review, between Map fields and Save. Show all 10 rows together, each with masked phone, name, language, source, date obtained, purpose and status. Kavya, Asha, Imran, Neha, Dev, Sita, Arjun and Nila pass simulation. Jai is suppressed and Riya lacks source evidence. Totals 8 eligible, 1 suppressed, 1 missing source. Show Invalid 0 and Duplicate 0 separately. Put “Review source” next to Riya. Explain +91 normalization, cross-list deduplication and persistent suppression. Primary “Save 8 accepted leads”. No calls start here.

### D17 · Add or correct a lead

Leads selected. Open the reusable lead form in a wide drawer on Riya’s missing-source row. “We cannot verify where this number came from.” Show masked Indian phone, optional name and language, owner, product, required source ID, date obtained, permitted purpose and consent evidence where applicable. Include edit reason and Review again. Leave the row excluded until rechecked. Warn that conflicting permission requires review, shared numbers can have separate people and reimport preserves a block. No manual eligibility override.

### D18 · Campaign draft

Campaigns selected, manager. Show one Weekend Excel campaign and a draft editor. Group source and audience, planned route with masked caller ID, Telugu and Hindi openings, date range, allowed hours, daily and total call caps, daily and monthly rupee limits. Use empty fields for unconfirmed business settings. Show simulation as the default. Put budget estimate and checks in a side pane. Provide Save draft and Preview audience. Due callbacks take priority and inbound capacity stays reserved. No active live switch.

### D19 · Campaign simulation preview

Campaigns selected, manager. Prominent “Simulation” with Weekend Excel, 8 eligible for rehearsal out of 10, 1 suppressed, 1 missing source. Show sample hours 10 am–6 pm IST, masked outbound number, estimated practice cost ₹80, practice budget ₹500 remaining and live cap ₹0. Show one attempt per prospect per offer, no auto-redial, both opening previews and internal test restricted to approved staff numbers. Primary Run simulation. Disabled Activate live with explanation “Written approval pending for this source and route”. Recheck at dispatch. No user override.

Copy · S1 S8

### D20 · Performance and spend

Reports selected. Use a completed 14-day example cohort, separate from today. Filters for period, language, workflow, campaign and source. Headline “10 attended per 100 eligible leads assigned”. Use aligned horizontal bars with counts and denominator 100 — assigned 100, answered 60, booked 15, attended 10, purchased 3 per separate team records. Show ₹1,500 measured cost ÷ 10 attendees = ₹150 per attendee. Retain unanswered leads in the denominator. Below, compare AI and staff within matching source and language, cold separately. Include attempts, qualifications, complaints, opt-outs, callback punctuality, transfer completion, FAQ resolution, response latency and spend. Use “No data” for missing measures. If attendance is zero show spend and no ratio.

## Batch C · Exception states

### E01 · Reschedule a callback

Leads selected. Separate training case for Nila, never Kavya. Show the Reschedule callback drawer on Tue 22 Dec 2026. Preserve original wording, source, subject, owner Meera and switch Telugu → Hindi. Show proposed correction from 5 pm to Wed 23 Dec 2026, 6 pm IST. Include morning/evening selection, date picker, permitted window, spoken read-back and explicit agreement required before Save replacement. Explain one active callback remains after saving. Offer two permitted alternatives if outside hours. A different promise needs agreement before replacement.

Copy · S11

### E02 · Booking still being checked

Calls selected. Alternate branch after Kavya agrees to Sat 26 Dec 2026 at 11 am IST with Meera. Calendar response timed out. Replace confirmation with “We are checking whether this slot was booked.” Show “Check status” and an owned review task. Keep the Wed 23 Dec 5 pm callback held during reconciliation. No duplicate submit, no success statement, no cancellation claim and no increase in bookings. If the slot is lost allow refreshed availability.

### E03 · Sales calls blocked

Leads selected. Jai’s masked number with persistent “Sales calls blocked” beside the name. Show the Telugu interruption, saved receipt, one queued callback cancelled and business-wide scope across lists and reimports. Inbound help and transfer remain possible. Disable outreach and explain why. Show the Telugu acknowledgement only after save. No verification, confirm-stop dialog or undo. Keep block evidence and review history separate.

Copy · S15 S13

### E04 · Handoff failed

Calls selected. Ravi asked for a person about a custom price. Hindi, verified, consent to transfer captured, Meera’s sales queue. Show one failed transfer after 20 seconds and disconnected status. Top priority “Urgent review” with owner Meera, open question, last action, assigned deadline Wed 23 Dec 2026 at 4:30 pm IST and Open task. No unsupported discount, automatic callback or successful bridge. Use the Hindi request and transfer permission as brief event excerpts.

Copy · S16 S12

### E05 · Offer declined

Calls selected. Simulated first contact, answered in Hindi. Show a compact outgoing eligibility receipt with purpose, policy version, check time, masked reference and simulated allow decision. Show the caller’s refusal, “Weekend Excel closed” and “No follow-up”. Further unsolicited attempts for this offer are excluded across lists. Keep business-wide Stop sales calls separate and immediately visible. Record connection and intent separately. No retry.

Copy · S14

### E06 · Spend limit reached

Campaigns selected. Independent manager rehearsal of the hard stop. Show practice spend ₹500 of ₹500, ₹0 remaining, 80% alert in history. “New outgoing calls have stopped. Incoming calls are still open.” Show Review spend, affected callback owners notified and active conversations finishing. Itemize reserved versus billed usage and variance. Show paused state, unavailable Resume until budget and eligibility recheck, and Stop campaign cancelling unsent prospect calls. Live activation stays off.

### E07 · Skipped at dispatch

Dashboard selected. Independent rehearsal exception for Dev. At Wed 23 Dec 2026, 3:50 pm IST previous screening passed but the dispatch check expired. Show “Skipped · no call placed”, check time, purpose, policy version, reference, owner and Review source. Keep attempts unchanged. Show an alert explaining unavailable checks stop a dial. No force-call button or retry on uncertain submission.

### E08 · Missed promise and review

Today’s work selected. Separate representative queue with failed handoff and missed promise first. Show a 5 pm IST callback on Wed 23 Dec 2026 delayed by an outage until 5:11 pm. Alert at five minutes and mark missed after ten. Owner Meera, Review now. Separate rows for unanswered requested follow-up and missed inbound, both requiring review. Include last action, assignment, reason, resolve and reschedule only with a customer request. Never auto-redial or silently move to tomorrow.

## Batch D · Mobile

### M01 · Mobile dashboard

Dashboard active. Wed 23 Dec 2026, 3:55 pm IST. Show Review tasks beside 0 overdue, 3 callbacks, 1 human request and 2 demos booked. Lead with Kavya at 5 pm IST, Meera, Telugu, Weekend Excel and View customer. Show Ravi’s custom quote directly below. Compact agenda, no desktop chart.

### M02 · Mobile customer

Leads active. Back to leads, Kavya, masked number, Telugu, Weekend Excel. Show the original Telugu request in full under “Wed 23 Dec 2026 · 5 pm IST · Meera”. Next action Reschedule. Keep Cancel callback and Stop sales calls directly visible with short scope labels. Collapse older history.

Copy · S2

### M03 · Mobile time picker

Leads active. Separate Nila training example. Full-width Reschedule sheet. Show original Telugu correction, date picker for Wed 23 Dec 2026, distinct hour, minute, am/pm and IST controls, 6 pm selected, owner Meera. Show Hindi read-back and agreement before saving one replacement. Keep the action clear of the keyboard. No second active reminder.

Copy · S11

### M04 · Mobile work queue

Work active. Wed 23 Dec 2026 at 4:05 pm IST. Show Ravi’s price exception first, assigned to Meera, due 4:30 pm IST, Accept task. Next show 2 callbacks remaining and 3 demos booked. In resolved work, Kavya’s 5 pm callback was cancelled after booking. Link View booking. Label owners and times, avoid horizontal scrolling.

### M05 · Mobile confirmation

More active, Calls detail with Back to calls. Verified Kavya, Hindi. Show confirmed Weekend Excel demo, Sat 26 Dec 2026 · 11 am IST · Meera. Show the Hindi confirmation, the cancelled Wed 23 Dec 5 pm callback and Attendance pending. Keep View booking and visible Stop sales calls separate.

Copy · S6

### M06 · Mobile blocked customer

Leads active. Back to leads. Jai with masked number, “Sales calls blocked” permanently visible above collapsed timeline. Show Telugu stop request, saved state and one pending callback cancelled across the business. Provide View reason and inbound help. No retry, unblock or hidden status.

Copy · S15

## Batch E · Platform administration

### P01 · Platform control dashboard

Overview selected. Show the platform operator’s queue first. Of 12 fictional businesses, 8 are active, 2 trialing, 1 past due and 1 suspended. Show a pending payment check, a failed webhook and a quota alert with links to their queues. Below, show monthly recurring revenue from active paid plans separately from cash collected, credits and refunds. Add a date range, test gateway health, last sync and Review exceptions. Never show leads, call text, owner payment details or staff navigation.

### P02 · Business directory

Businesses selected. Filter by access status, plan, billing state and onboarding date. List business name, opaque ID, plan revision, seats, monthly usage, renewal and service status. Select reachOut · BIZ-01 · Growth v2 · active · 3 of 5 seats · 620 of 1,000 minutes · next renewal 1 Jan 2027 IST. Provide Add business, invite initial owner and View business. Include a separate suspended example. No impersonation or entry into customer workspaces.

### P03 · Business access and limits

Businesses selected. reachOut · BIZ-01 on Growth v2. Show owner invitation status, effective features, 3/5 seats, 620/1,000 minutes and subscription link. Explain that campaign simulation is included and live calling still requires route approval. Open Suspend service dialog with reason, affected work and confirmation. Indicate that subscriptions and invoices are managed separately, existing calls finish, inbound fallback and opt-outs remain available. Show audit history and a separate restore path requiring rechecks.

### P04 · Plan catalogue and pricing

Plans selected. List Starter v1 at ₹999 per month and Growth v2 at ₹2,499 per month as illustrative test plans. Show subscribers, currency, billing interval, effective date and published or archived status. Open a Growth v3 draft copied from v2. Edit price, interval, trial length and feature set. Offer Compare changes and Publish new version with affected subscribers preview. Existing contracts stay on their pinned prices. Archive stops new sales. Never edit a published price in place.

### P05 · Feature and quota matrix

Features selected. Editable draft grid with stable key, type, unit, reset period and columns for Starter v1, Growth v2 and proposed Growth v3. Published columns locked. Starter includes 2 seats, 250 monthly minutes and inbound. Growth includes 5 seats, 1,000 monthly minutes, inbound, requested callbacks, campaign simulation and advanced reports. Distinguish seat count, metered minutes and on/off features. Show validation for missing limits, Save draft and Preview changes. Lock verification, suppression and consent protections on every tier.

### P06 · Subscription administration

Subscriptions selected. Search by business, plan version, renewal date and status. Include trialing, active, past due, suspended and ended filters, plus cancellation scheduled. Select reachOut, Growth v2, ₹2,499 monthly, 1–31 Dec 2026 IST, renews 1 Jan 2027. Show period history, latest invoice, pending change and verified gateway reference. Offer Preview plan change and Schedule cancellation with reason and audit trail. Payment pending cannot unlock access. Do not imply subscription cancellation deletes the business.

### P07 · Payment gateways

Gateways selected. Separate Sandbox and Live, with Sandbox active. Show fictional Gateway A as test default for INR subscriptions and Gateway B as unconfigured. Detail includes masked merchant ID, supported payment modes and recurring mandate capability, last verified webhook, test connection, event health, default routing and disable impact. Use a credential reference only. No key values, bank fields or real connection. Block live routing while checks are incomplete. Existing renewals stay attached to their original account.

### P08 · Invoices and reconciliation

Payments selected. Tabs Invoices, Attempts, Refunds and Gateway events. Selected example INV-203 for another business, Lotus Training. Show ₹2,499 due, failed attempt followed by a pending attempt. Timeline of verified and duplicate events, gateway and masked reference, Check status and retry disabled until resolved. Offer an unmatched events filter. Show a separate settled payment with refund availability bounded by its remaining paid amount, reason and review. Label gross, refunds and net separately. Never mark paid from a browser redirect.

### P09 · Platform audit log

Audit selected. Read-only activity by time IST, actor, platform role, action, target business or gateway, reason, result and request reference. Show a plan publication, test gateway change and business suspension with before/after details in a drawer. Provide filters and reset. Redact secrets and personal or call content. No editable audit fields, cross-tenant login or billing override.

## Batch F · Business billing

### B01 · Subscription and usage

Settings → Billing. reachOut owner. Growth v2 active at ₹2,499 per month. Show 1–31 Dec 2026 IST, renewal 1 Jan 2027, 3 of 5 staff seats and 620 of 1,000 minutes used. Display effective feature list, Compare plans, Manage renewal, masked payment reference and invoice history. Keep subscription quota, call spend cap and course sales separate. Explain one exhausted limit may restrict new work while opt-out and support remain available.

### B02 · Compare plans

Settings → Billing. Show current Growth v2 ₹2,499/month and Starter v1 ₹999/month. Use a side-by-side comparison. Both have inbound. Growth includes requested callbacks, campaign simulation and advanced reports. Compare 5 versus 2 seats and 1,000 versus 250 minutes per month. Existing 3 seats exceed Starter. Disable downgrade and show Reduce seats first plus a list of features lost. Explain changes start next billing period and usage resets then. All prices illustrative.

### B03 · Hosted checkout and pending payment

Settings → Billing. Separate first subscription scenario for reachOut. Growth v2, monthly, ₹2,499 test total. Show one invoice, renewal terms and selected test gateway. Present the return from hosted checkout with “Verifying payment”, pending status, Check status and return to billing. Disable repeat payment until reconciliation. No activation, card inputs, PIN, keys, QR code or external navigation. Indicate a failed attempt can be retried only once resolved.

### B04 · Invoice and failed renewal

Settings → Billing → Invoices. Alternate Jan 2027 renewal failure for reachOut. Show Past due, Growth v2, ₹2,499 outstanding, invoice period, due date, itemized total, failed attempt with masked reference and retry through hosted checkout. Separate prior paid invoice with Download receipt. Show recovery instructions and exact restricted features. Allow billing access and inbound fallback. Do not show other businesses or grant access on return.

### B05 · Schedule cancellation

Settings → Billing → Manage renewal. reachOut owner, Growth v2. Confirm end-of-period cancellation with exact end 1 Jan 2027, 12 am IST. Show access through 31 Dec, features lost, invoice access retained, no automatic refund and option to keep the subscription. State that the owner can withdraw the scheduled cancellation before the cutoff. Do not erase call history or suppression records. Provide a visible return to billing.

## Dialogue library

Use the matching language only, except in dual-language previews. Preserve script, punctuation and numerals. These are example excerpts for native review. S9 and S10 are optional editor references. Resolve bracketed fields before publication.

### S1 · First contact · Telugu

> నమస్కారం. నేను సహజ స్కిల్స్ ఏఐ అసిస్టెంట్‌ని. మా వీకెండ్ ఎక్సెల్ క్లాసుల గురించి చెప్పడానికి కాల్ చేశాను. ఇప్పుడు ఓ ఇరవై సెకన్లు మాట్లాడొచ్చా?

### S2 · Callback request · Telugu

> ఇప్పుడు మీటింగ్‌లో ఉన్నాను. రేపు సాయంత్రం ఐదింటికి కాల్ చేయండి.

### S3 · Read-back and agreement · Telugu

> సరే. రేపు బుధవారం, డిసెంబర్ ఇరవై మూడో తేదీ, సాయంత్రం ఐదింటికి కాల్ చేయమంటారా?  
> అవును.

### S4 · Caller · Hindi

> हिंदी में बताइए। क्या शनिवार को डेमो है?

### S5 · Slots, choice and read-back · Hindi

> जी, शनिवार को सुबह ग्यारह बजे और दोपहर तीन बजे का समय खाली है। आपको कौन सा समय ठीक लगेगा?  
> सुबह ग्यारह बजे ठीक है।  
> क्या मैं शनिवार, 26 दिसंबर को सुबह ग्यारह बजे का डेमो बुक कर दूँ?

### S6 · Only after calendar confirmation · Hindi

> आपका डेमो बुक हो गया है। अब आज शाम पाँच बजे वाला फ़ोन नहीं आएगा।

### S7 · Verified follow-up · two alternatives

> మీరు అడిగినట్టుగా ఇప్పుడు కాల్ చేశాను. వీకెండ్ ఎక్సెల్ క్లాసుల గురించి మాట్లాడటానికి ఇది సరైన సమయమేనా?  
> आपने इसी समय फ़ोन करने को कहा था। क्या अभी वीकेंड एक्सेल क्लास के बारे में बात कर सकते हैं?

### S8 · First contact · Hindi draft with example fields filled

> नमस्ते। मैं सहज स्किल्स का एआई असिस्टेंट हूँ। मैंने वीकेंड एक्सेल क्लास के बारे में बताने के लिए फ़ोन किया है। क्या अभी बीस सेकंड बात कर सकते हैं?

### S9 · Inbound opening · draft templates

> నమస్కారం. నేను [సంస్థ] ఏఐ అసిస్టెంట్‌ని. మీకు ఎలా సహాయం చేయగలను?  
> नमस्ते। मैं [कंपनी] का एआई असिस्टेंट हूँ। मैं आपकी क्या मदद कर सकता हूँ?

### S10 · Qualification after agreement

> ఈ సేవలో మీకు ముఖ్యంగా ఏం కావాలి?  
> इस सेवा में आपके लिए सबसे ज़रूरी क्या है?

### S11 · Correction, clarification, reply and read-back

> రేపు ఫైవ్‌కి కాదు, సిక్స్‌కి కాల్ చేయండి.  
> మీరు చెప్పింది ఉదయం ఆరింటికా, సాయంత్రం ఆరింటికా?  
> సాయంత్రం  
> तो बुधवार, 23 दिसंबर को शाम छह बजे आपको फ़ोन करें?

### S12 · Transfer permission · two alternatives

> మా సేల్స్ టీమ్‌కి కాల్ కలపనా?  
> क्या मैं आपकी बात हमारी सेल्स टीम से करवा दूँ?

### S13 · Only after the stop is saved · two alternatives

> సరే. ఇకపై మా నుంచి మీకు అమ్మకాల గురించి కాల్స్ రావు. ధన్యవాదాలు.  
> ठीक है। अब हमारी तरफ़ से आपको बिक्री के लिए फ़ोन नहीं आएगा। धन्यवाद।

### S14 · Offer declined · Hindi

> इस कोर्स में दिलचस्पी नहीं है।

### S15 · Stop request · Telugu

> ఇక ఫోన్ చేయకండి.

### S16 · Person requested · Hindi

> मुझे किसी से बात करनी है।

## Prototype and review

Connect the following paths where supported. Link only meaningful actions. Keep conditional branches separate from the main path.

- D11 → D12 → D13 → D14 → D15 → D16 → D17 for source correction. Return to D16 before continuing to D18 → D19.
- D01 → D02. The incoming call opens D03 → D04 → D05 → D06. D05 opens D08 and D06 opens D07. D07 links to D08. D09 opens D10 for an authorized reviewer. D19 links to D20 through Reports.
- D04 can branch to E02. Only a reconciled booking can then go to D05. E04 opens urgent work in E08. E06 opens spend review. M01 → M02, M04 → M05. E01 and M03 are the separate Nila example. Never swap her correction into Kavya’s timeline.

- Platform entry → P01 → P02 → P03 → P06 → P08. Link P04 ↔ P05, P07 → P08 and all audited changes to P09. Keep platform and staff sessions separate.
- Business owner → Settings → B01 → B02 or B05. A new purchase opens hosted checkout and returns to B03. Enter B01 as active only after verified settlement. A later failed renewal opens B04. Never connect a manager or reviewer to platform pages.

Check P01–P09 and B01–B05 for tenant isolation, immutable published prices, one current subscription per business, limited feature access, separate gateway test and live modes, duplicate payment protection, status reconciliation, refunds and scheduled cancellation. Make sure the 3-seat business cannot select a 2-seat plan until resolved. None of these screens should allow bypassing an opt-out or carrier approval.

Inspect the following visual scenarios against the brief. Record missing states as fixes or notes under the relevant ID. Do not claim backend behavior was tested.

| PRD test | Inspect | Expected visible result |
|---|---|---|
| T01 | D16, E03 | Reimport and +91 duplicates preserve the block and one-attempt rule. |
| T02 | E07 | Failed dispatch check has reason and time, zero attempt. |
| T03 | E05 | Refusal closes this offer only. |
| T04 | E03, M06 | Immediate stop, cancelled jobs, no verification. If saving fails, outbound halted and manager alerted. |
| T05 | E01, M03 | Language correction leaves one confirmed 6 pm promise. |
| T06 | E01 | “कल साढ़े चार बजे फ़ोन करना।” requires exact date and am/pm before save. |
| T07 | D01–D06 | 3 callbacks become 2, 2 demos become 3, one booking, no 5 pm call. |
| T08 | D03 | No identity or previous details before verification. Failed verification allows public help only or staff. |
| T09 | D07, D12 | No invented price or discount. |
| T10 | E04, E08 | No connection claim before a bridge. Offer an eligible callback if connected, urgent review if disconnected. |
| T11 | E02, D05 | Pending remains distinct from confirmed. Never show a second reservation. |
| T12 | E06 | Pause or cap stops new dispatch. Active calls finish and inbound stays open. |

Check the empty message “Add your first lead or import a CSV.” and loading message “Checking these numbers. No calls have started.” as alternate D15 and D16 copy. Keep booking conflicts refreshable and unavailable dependencies clearly labelled. Inspect 360 and 430 px previews where available, especially M02, M03 and M05. Report unavailable checks honestly.

For a targeted repair, use “Edit only this frame. Preserve layout, navigation, all unaffected data and earlier screens. Fix [specific defect]. Use this exact replacement [copy]. Return one corrected frame.” If native text fails twice, preserve the layout, record the affected ID and give the exact replacement line in the handoff.

Return the private project URL if visible, frame inventory with actual names or links, prototype connections made, review findings, unresolved items and next ID. For a later session use “Resume the attached brief at [project URL]. Inspect the canvas and prior checklist. Preserve verified frames, resolve pending work and continue with the first missing ID. Return an updated checklist.”
