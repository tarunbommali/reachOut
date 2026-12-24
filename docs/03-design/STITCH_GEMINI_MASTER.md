# reachOut · V1 Stitch upgrade

Use this file as the Gemini browser-control prompt. Review 42 reference frames in the existing project. Preserve all original frames. The six reference-only designs are D18, P04, P05, P07, P09 and B02. Never generate, change or link those six for V1.

Use the [employee journey](../../FEATURE_LIST.md#employee-journey-by-phase) for planned states. Show text chat, evidence, approved tools and test results before microphone or phone setup. Keep unverified functions blocked. The 42 reference frames are a screen inventory, separate from the twelve delivery phases.

For a short run, review only D01–D06. For individual screen prompts use the companion HTML library.

**Current UI reference.** Match the [saved employee workflow](../../PROGRESS.md#phase-2-build). Use separate directory, hire and employee detail views. Keep the selected mode fixed after creation. Distinguish a paused draft and its save state from a verified live connection.

## Instructions for Gemini

Use the [role permissions](../../PROGRESS.md#role-permissions-by-phase) for each state. Show the selected role only. Representatives see assigned work, Reviewers see masked outcomes and only owners open business billing. Separate Platform Admin, Operations and Finance controls.

V1 covers 42 editable review states only. Preserve all originals. Leave all F-series concepts untouched. Never generate, edit or link the six excluded states D18, P04, P05, P07, P09 and B02. In a partial review act only on the named subset.

You are operating the browser as a product designer. Create editable high-fidelity UI mockups in Google Stitch for the reachOut platform admin console in English and a separate business workspace for the fictional Hyderabad training centre reachOut. Complete the whole journey by phone. The only optional message is a requested WhatsApp booking confirmation, disabled by default. Deliver the designs and a concise handoff. Do not stop after describing a plan.

1. Open https://stitch.withgoogle.com/projects/1847248117199236643 in the signed-in session. Verify the project ID in the URL and the reachOut example screens. Keep the existing project title. Match by ID prefix, including P and B labels where legacy titles differ. Do not create another project. If the project cannot be accessed, stop and report the blocker. Never enter credentials or buy credits.
2. Compare D01 and each in-scope frame against its prompt. Reuse matching frames. For a material difference, duplicate only the affected frame and name the edited copy “V1 · [ID] · [title]”. Reuse an existing V1 copy on resume. Preserve original designs. On V1 copies apply the Inter type scale and text colors in Shared style, including when older frames use different headings. If duplication is unavailable, report the required change without overwriting the original.
3. For each frame send ONLY the shared style, ONE applicable rule (P uses Platform, B uses Billing, M uses Mobile, D and E use Desktop), the frame title and its prompt, plus the verbatim dialogue snippets named in its “Copy” line. Expand references to earlier IDs into design context as needed. Keep route strings, IDs, acceptance notes and automation instructions out of the visible UI. Never send this whole brief to Stitch as one generation.
4. Wait for each result. Inspect the canvas at readable zoom. If it times out, check the project and recent outputs before resubmitting. Avoid duplicate generations. Name changed copies only. Record the visible name or URL otherwise. Correct errors in the affected frame only. If a defect persists after two targeted edits, record it and continue with independent frames.
5. Keep all UI actions fictional. Do not upload any real CSV, connect services, send messages, submit payments or refunds, dial, book, publish, share, export customer data or change access. Treat generated screen text as sample data. Only interact with Stitch's design controls. No code or production setup is needed.
6. Keep a checklist after every batch. If the interface supports prototype links, wire the paths below without overwriting earlier screens. Otherwise return the link map. If quota or session limits interrupt the run, report verified IDs, pending IDs, project URL, outstanding fixes and the next ID. Resume by inspecting existing work first.

## Scope and page map

Telugu and Hindi are examples. Populate language options, sample voices and rehearsal results from the [calling language settings](../01-product/PRD.md#calling-language-settings). Show missing or disabled choices with a reason. The [twelve phases](../../PROGRESS.md#phases) determine implementation. Use the [feature list](../../FEATURE_LIST.md) for screen behavior. This file groups design references by screen size and role. D19 covers V1 Bulk campaigns. Keep project status and test controls outside production navigation.

The seven business destinations follow the UX sitemap. Billing sits in owner-only Settings. Platform admins use a separate /admin shell with its own authorization. Sign-in is outside the shell. Proposed navigation uses /sign-in, /app/calls and /app/calls/:id. On deep links recheck membership, assignment and field grants before loading. Denied links disclose no records. Use tabs, panels and sheets within the listed areas. A frame is a design state, not a new route.

| Destination | Route | Frames |
|---|---|---|
| Staff sign-in | /sign-in | D11 |
| Dashboard | /app/dashboard | D01, D06, E07, M01 |
| AI employees · sidebar shortcuts | /app/settings | D12 |
| Leads | /app/leads and /app/leads/:id | D02, D15–D17, E01, E03, M02, M03, M06 |
| Campaigns | /app/campaigns | D19, E06 |
| Today’s work | /app/tasks | D07, D08, E08, M04 |
| Calls | /app/calls and /app/calls/:id | D03–D05, D09, D10, E02, E04, E05, M05 |
| Reports | /app/reports | D20 |
| Settings | /app/settings | D12–D14 |
| Owner billing | /app/settings/billing | B01, B03–B05 |
| Platform overview | /admin/dashboard | P01 |
| Businesses | /admin/businesses and /admin/businesses/:id | P02–P03 |
| Subscriptions | /admin/subscriptions | P06 |
| Payments and invoices | /admin/payments | P08 |


Use the dated examples below throughout. D01–D06 illustrate one customer journey. Product screens use actual business records. E frames are separate scenarios. The reports cohort is historical. Extra names, illustrative times, budget figures and frame splits are design choices. Business pricing, hours, approvals and launch results remain unconfirmed. Do not fill missing business facts with invented values.

## Shared style

Generate ONE editable, high-fidelity English screen for reachOut. In the business workspace, show reachOut separately as the example business. Use fictional data, INR, IST (Asia/Kolkata), 12-hour times and masked identifiers. Role and navigation come from the applicable rule. Keep subscription billing separate from sales calls. No customer portal, marketing hero, course payment collection, marketing messages, sourcing, chatbot bubble or decorative stock art.

Use the supplied reachOut artwork at its original proportions. Use reachout-logo.svg on sign-in and in expanded desktop sidebar headers. Keep the business name or Platform admin label separate. Use reachout-icon.svg for collapsed sidebars, compact mobile headers and spinners beside loading text. Use reachout-logo-mono.svg on printable invoices and receipts, including PDFs. Reserve favicon.svg for tabs, bookmarks and home screens. Only show the artwork relevant to this state. Never display filenames or redraw the logo.

Use Inter throughout, with Apple system, Roboto, Segoe UI and sans-serif fallbacks. Primary text #1C1E21, secondary #606770 and underlined links #0064E0. Keep the warm canvas #FFFDF8, grouped surfaces #FAF5EC, burgundy #8F2635 for selected navigation, focus and primary buttons with white labels, and gold #C9A24D only for decorative rules.

Scale typography smoothly from phone to desktop. Each role gives size in px, weight and line height. Screen heading 22–28 / 600 / 1.25, dialog or sign-in title 20–24 / 600 / 1.3, top nav title 17–20 / 500 / 1.3, section heading 17–19 / 500 / 1.35, body 15–16 / 400 / 1.45, input text at least 16 / 400 / 1.45, buttons 15–16 / 600 primary or 500 secondary / 1.2, persistent field labels 13–14 / 400 / 1.2, captions, legal text and footer links 12–13 / 400 / 1.4. Keep inline links at body size and critical statuses prominent. Use tabular numbers for times, usage and money.

Use Noto Sans Telugu and Noto Sans Devanagari with 1.6 line height for Telugu, Hindi and mixed-language previews. Preserve every glyph. Allow labels and buttons to wrap and expand at 200% text size. Use 12 px vertical and 16 px horizontal input padding, 14 px vertical and 20 px horizontal button padding, an 8 px spacing rhythm, restrained borders, small corner radii and simple outline icons. Avoid gradients, heavy shadows and oversized figures.

Lead with the next action and the customer name when permitted. One visually dominant action per task. Use persistent field labels, visible keyboard focus, 44 px minimum targets, text and icons for statuses. Show date, time in IST and owner for every scheduled item. Explain blocks beside disabled controls. Keep permissions visible and use the navigation defined for this role. Represent alternatives as separate variants of the same state. Never combine contradictory statuses. Any example timers and prices are fictional.

## Desktop rule

On sales screens only, use reachOut, Hyderabad, admissions manager Meera, Weekend Excel and masked numbers like +91 ••••• ••482. Show only confirmed data or the actual pending or blocked state. Keep “Stop sales calls” in direct view on actionable customer and call screens. On sales screens a stop applies to the number across the business immediately, with no verification or second confirmation. No unblock shortcut. Never expose private history on an unverified call. Keep booked, attended and purchased separate.

Desktop web, 1440 px wide, target first viewport 960 px tall, allow vertical scroll. Except at sign-in, keep the same 240 px left sidebar, reachOut wordmark, and exactly this order — Dashboard, AI employees, Leads, Campaigns, Today’s work, Calls, Reports, Settings. After Dashboard and before Leads, show the AI EMPLOYEES group for authorized users. Use a small muted uppercase heading. The expanded row has a people outline icon, “All employees”, a right-aligned count of 1 and an up chevron. Indent Farhan beneath it with a fine vertical guide and a pale rose circular F avatar. Below the names, keep a full-width outlined “Hire an employee” button with an accent plus icon, rounded corners and a 44 px target for managers who can create employees. Only the names collapse. Farhan and 1 are design examples. Restrict items by role. Put staff name and role near the foot. Use a 32 px content gutter and 24 px gaps. Prefer a broad work list with a narrower detail pane where useful. Keep the primary task above the fold.

## Mobile rule

On sales screens only, use reachOut, Hyderabad, admissions manager Meera, Weekend Excel and masked numbers like +91 ••••• ••482. Show only confirmed data or the actual pending or blocked state. Keep “Stop sales calls” in direct view on actionable customer and call screens. On sales screens a stop applies to the number across the business immediately, with no verification or second confirmation. No unblock shortcut. Never expose private history on an unverified call. Keep booked, attended and purchased separate.

Mobile web, 390 × 844 px, single column, 16 px gutters, back label on detail views, Inter screen heading using the shared responsive scale (about 22 px at 390 px width). Bottom tabs Dashboard, Leads, Work, More. Put AI employees, Campaigns, Calls, Reports and Settings under More as permitted. Under AI employees, keep All employees, the expandable list of names and the authorized Hire an employee action together. Replace wide tables with labelled rows, detail panes with full screens and dialogs with sheets. Keep the next action visible above the safe area without covering content. Keep stop and blocked status visible even with history collapsed. Allow long Telugu and Hindi to wrap at 360–430 px. No device frame or desktop sidebar.

## Platform rule

Desktop 1440 px wide, 960 px tall. Separate “reachOut · Platform admin” console, 240 px sidebar with Overview, Businesses, Subscriptions and Payments. Active area as requested. Use aggregate or account-level data only, test mode and masked IDs. Keep platform roles separate from business memberships. No leads, sales actions or staff sidebar. Financial actions are design examples only.

## Billing rule

Desktop 1440 px wide, 960 px tall. reachOut owner inside the standard 240 px business sidebar — Dashboard, AI employees, Leads, Campaigns, Today’s work, Calls, Reports, Settings. Show the AI employees group only with employee access. Select Settings, local Billing tab. Show only this business, INR test prices and hosted payment status. No platform controls, customer payment collection or real transactions. Label subscription charges separately from call spend. At 360–430 px stack labels and values, keep the total, billing status and primary action visible, and use a full-width sheet for confirmations. Avoid sideways scrolling. Use one responsive design per state.

## Batch A · Core journey

### D01 · Dashboard before the call

Dashboard selected. Wednesday 23 Dec 2026, 3:55 pm IST. Start with “Today’s work” and a compact four-part summary — 3 callbacks due, 1 human help request, 2 demos booked, 0 overdue tasks. Place “Review tasks” beside overdue and “Open calendar” beside demos. Below, present an agenda with Kavya at 5 pm, Asha at 5:30 pm and Imran at 6 pm, all today with Meera. Select Kavya. Right pane shows her last Telugu request, Weekend Excel and “View customer”. Keep Ravi’s custom quote request visible with owner Meera and “Review request”. No trend chart. Use 3 due and 2 booked before either branch. Label Kavya’s purpose Book a demo, or Book a demo + Fees only in the agreed two-purpose variant.

Copy · S2

### D02 · Customer and open promise

Leads selected. Customer detail with Back to leads. Kavya, +91 ••••• ••482, Telugu, Weekend Excel, owner Meera. Highlight “Call back Wed 23 Dec 2026 · 5 pm IST” above history. Show the active enquiry, sole purpose “Book a demo”, agreed revision and reserved usage status. Show original wording, confirmed source from Tue 22 Dec inbound enquiry and the time read-back in a compact expandable note. Add Reschedule, Cancel callback and visible Stop sales calls. Explain inline that changing time replaces the promise, cancellation ends only this callback and stopping blocks sales calls across all offers. Below, show source evidence, latest eligibility, edit with reason and dated activity. No booking yet. Show current enquiry, agreed purposes, revision and reserved units. Declined combination preserves the original. Reject stale receipts. An unfunded replacement never confirms. Hold a refused prior time for staff. Show mutually exclusive history variants for local skip (zero attempts), carrier accepted, verified no-answer, allowed retry scheduled with next time, submission unknown, cancellation requested and staff disposition. Disable dialing across people and revisions while the phone is occupied or uncertain.

Copy · S2 S3

### D03 · Incoming call before verification

Calls selected. At Wed 23 Dec 2026, 4 pm IST show “Incoming call” with only a masked number, elapsed time, “Hindi · switched from Telugu” and an anonymous caller question. Place “Previous details hidden until verified” prominently. Hold outgoing calls for the number. Hide the name, history, existing promises and any identifying sidebar entries. Allow public FAQ help, staff verification and transfer. Invalid or expired proof keeps private details hidden. Show keypad legend 1 Telugu, 2 Hindi, 0 Staff. Provide immediate Stop sales calls. Never request a login code or payment details. Test two people sharing one phone. Only an authorized signed-in verifier may issue or revoke proof for the subject, session and action. Show method reference, verifier, result, issue and expiry, never secrets. Failure, expiry or speaker change clears cached private panels immediately. Keep Stop sales calls available.

Copy · S4

### D04 · Verified caller choosing a demo

Calls selected. Keep the incoming call layout. Wed 23 Dec 2026, 4:03 pm IST. Show “Verified by staff” for the current session, Kavya, Hindi, Weekend Excel and “5 pm callback on hold · today · Meera”. Show Saturday 26 Dec 2026 availability with Meera, 11 am and 3 pm IST, 11 am selected. Place the Hindi slot offer, caller reply and exact read-back in a short preview. Label “Awaiting customer confirmation”. Disable “Book demo” until agreement, allow refresh if a slot disappears. Preserve transfer and stop actions. No success message. Test two people sharing one phone. Only an authorized signed-in verifier may issue or revoke proof for the subject, session and action. Show method reference, verifier, result, issue and expiry, never secrets. Failure, expiry or speaker change clears cached private panels immediately. Keep Stop sales calls available. Require staffed Admissions and named backup Priya covering this slot. Host may be pending. Without coverage show staff review instead of confirmation.

Copy · S5

### D05 · Booking confirmed

Calls selected. At Wed 23 Dec 2026, 4:05 pm IST replace the slot picker with a calendar receipt. “Demo booked” for Kavya, Weekend Excel, Sat 26 Dec 2026 · 11 am IST · Meera. Show “5 pm callback cancelled because the demo is booked.” Timeline lists inbound at 4 pm, verification, customer agreement, one calendar confirmation and cancellation of only the matching promise. This example has one purpose. In a separate partial variant retain a still-agreed fee callback and omit the cancellation claim from text, dialogue and totals. Include Hindi confirmation, “Attendance pending”, View booking and Return to dashboard. Show 2 callbacks due and 3 demos booked today. No mark-as-sold action. Optional, off-by-default variant only after verified booking — show “Send one WhatsApp confirmation?” with separate Yes and No choices, neither selected. No offer when disabled. Do not delay booking, mix consent with booking or show delivered before provider evidence. Use the Hindi permission question only in the enabled variant. With fees pending show 3 due and 3 booked. Use the Hindi line matching the disposition. Require staffed Admissions and named backup Priya covering this slot. Host may be pending. Without coverage show staff review instead of confirmation. The optional choice depends on the confirmed booking alone, regardless of remaining fees.

Copy · S6 S17

### D06 · Dashboard after the call

Dashboard selected. Match the 3:55 pm dashboard layout exactly, now Wed 23 Dec 2026, 4:05 pm IST. Update the same strip to 2 callbacks due, 1 human help request, 3 demos booked, 0 overdue tasks. Keep Review tasks beside overdue. Only Asha at 5:30 pm and Imran at 6 pm remain on today's agenda with Meera. Keep Ravi’s quote unchanged. In place of Kavya’s due action show “Kavya booked a demo · 5 pm callback cancelled” with View booking. Show Sat 26 Dec, 11 am IST, Meera, attendance pending. No call button for Kavya. For the demo-only example show 2 callbacks due and 3 demos booked. Alternate agreed demo + fees example replaces the cancellation and resolved row with “Demo booked · Fees still due at 5 pm”. Show 3 callbacks due and 3 demos booked, one new booking. No cancellation wording or sale in this variant.

## Batch B · Staff workspace

### D07 · Today’s work queue

Today’s work selected. Wed 23 Dec 2026, 4:05 pm IST. Queue and Calendar tabs. Prioritize failed handoffs and missed promises when present. Show 0 overdue, 1 human request, 2 callbacks and 3 demos booked today. Filter by owner, deadline and type including unconfirmed bookings. Select Ravi’s custom price question, Hindi, assigned to Meera, due today 4:30 pm IST. Detail shows question, last action, next step “Review price with admissions”, Accept task, Reassign and Resolve with reason. Reassign manually to one active staff member of this business. Show the previous owner, retain the deadline and keep the same task. Never promise an unpublished discount. Show Asha at 5:30 and Imran at 6 pm with Meera. Kavya appears only in resolved work. For the demo-only example show 2 callbacks due and 3 demos booked. Alternate agreed demo + fees example replaces the cancellation and resolved row with “Demo booked · Fees still due at 5 pm”. Show 3 callbacks due and 3 demos booked, one new booking. No cancellation wording or sale in this variant. Show mutually exclusive history variants for local skip (zero attempts), carrier accepted, verified no-answer, allowed retry scheduled with next time, submission unknown, cancellation requested and staff disposition. Disable dialing across people and revisions while the phone is occupied or uncertain. Show original deadline, named backup, escalation and a visible incident if uncovered. A stale reassignment prompts refresh and preserves the deadline.

### D08 · Calendar and attendance

Today’s work selected, Calendar tab. Show a readable day agenda for Sat 26 Dec 2026 with Meera’s 11 am IST Weekend Excel demo selected. Kavya, confirmed, attendance pending. Right pane shows linked inbound call, calendar reference, owner, reschedule and cancel with reason. Group attendance separately. Show Attended and No-show disabled until the appointment has taken place. Indicate “Refresh booking” if someone else changes it. Show one shared calendar, one demo at a time. Changing the host cannot free the slot. Mark a changed booking with an already sent summary for staff review. No inferred purchase. When messaging is enabled show the one confirmation status separately from attendance. Include Not requested, Pending, Sent, Delivered, Failed and Unknown as alternate labels. No automatic resend. Require staffed Admissions and named backup Priya covering this slot. Host may be pending. Without coverage show staff review instead of confirmation. Show capacity 1 across hosts, including buffers. Distinguish held, confirmed and unknown. During an uncertain move protect old and new intervals, count a confirmed hold once. Competing requests must choose another time.

### D09 · Call history

Calls selected. Show a searchable interaction list with period, workflow, language, owner and result filters. Group inbound calls and requested follow-ups. Use columns for time IST, masked contact, purpose, language, connection, outcome and next step. Select Kavya’s Wed 23 Dec 2026 4 pm inbound, Telugu → Hindi, answered, demo booked. Include an inbound enquiry from Tue 22 Dec with callback requested and a separate unanswered follow-up assigned to review. Show Open call. Keep skipped dispatches distinct from attempted calls. Show mutually exclusive history variants for local skip (zero attempts), carrier accepted, verified no-answer, allowed retry scheduled with next time, submission unknown, cancellation requested and staff disposition. Disable dialing across people and revisions while the phone is occupied or uncertain.

### D10 · Completed call review

Calls selected, signed in as a masked read-only reviewer with Flag outcome permission. Restrict navigation to permitted call review. Wed 23 Dec 2026, 4–4:05 pm IST, inbound, contact K‑482, Weekend Excel, verified, Telugu → Hindi. Show connection, purpose, script version, duration, billed units and cost pending reconciliation. Structured summary and event timeline show agreement, one confirmed Sat 26 Dec 11 am IST demo with Meera, matching callback cancelled, no transfer and attendance pending. Show the actual action, script revision, response time when measured and a reviewer choice Correct or Needs review. Include flag reason and Submit flag. Show assigned review status and no restore permission. No export, outbound controls, full transcript, audio or customer edits. The cancellation is demo-only. If fees remain, show the open objective. Flags cannot restore eligibility.

### D11 · Invited staff sign-in

D11 depicts the production flow. For a comparison with the current build, use the [local password form](../../apps/web/src/features/auth/LoginPage.tsx). Keep the same workspace and role after upgrading verification. Exclude public registration from the release design.

Standalone staff sign-in without workspace navigation. Show the logo above “Sign in”, an email field and “Send code”. Show the same confirmation for unknown addresses. Next show a six-digit code field, five-minute expiry, resend cooldown and an option to correct the address. For [privileged roles](../../FEATURE_LIST.md#sign-in-by-role) show authenticator setup, confirmation, app code entry and lost-device recovery as distinct D11 states. Do not display real setup secrets. Require explicit invitation acceptance after verification. Show expired invitation, failed verification, pending review and access denied states. No role selector, password or public registration. Clear old records on workspace change.

### D12 · Business and knowledge setup

Settings selected, manager. Show the expanded AI EMPLOYEES group below Dashboard with All employees, count 1, Farhan and the outlined plus button Hire an employee. Use local tabs Business details, Scripts, Phone & access. Show All employees with the active count, name, mode, status, assignment and published version for each employee. Keep Hire an employee available after the first hire. Show the persistent label “What should your AI employee do?”, a language selector, Natural spoken, Templates, a brief and Continue. Three single-select cards change the empty brief hint. Instant — “Call people who ask to speak now, find out what they need and offer a demo.” Bulk — “Call learners on the approved list at their requested times and confirm who wants a demo.” Inbound — “Answer incoming calls, explain the course and help callers book a demo.” Keep typed text on a mode change. Never save or submit the hint as instructions. Begin with a template or brief, spoken brand, Weekend Excel objective, responsible manager and promises to avoid. Keep disclosure, privacy and stop rules locked. Show Hyderabad service area, weekend timetable, opening hours, holidays, masked staff phone and supported languages. Group approved benefits, qualification criteria, fee in ₹ per course, taxes, exclusions, FAQs and pronunciation. Leave fee unfilled with “Enter an approved fee or remove the fee claim.” Keep Save draft available. Show searchable Facts and Rules with source, audience, owner, validity and review status. In Try an answer show a fictional discount question, language, supporting rule, revision and staff fallback. Link to the missing fact. Keep the current version unchanged.

### D13 · Bilingual script review

Settings selected, Scripts tab. Show the selected employee, mode and revision. Save and review changes for that employee only. Compare a dated Weekend Excel draft with the current reviewed version. Show Telugu and Hindi inbound openings with business and AI disclosure, language choice and labelled voice samples with text alternatives. Expand a verified follow-up step. Show ordered steps, Move up, Move down, Undo edit, typed inputs and missing-value fallback. Flag a fixed fee and offer Insert course fee. Show required proof for actions, captured answers and what qualifies as a saved outcome. Show actual draft answers and voice output for this revision and language. Display approved staff-line checks separately. Show measured time and a receipt only when available. Keep missing results pending. Show a two-language matrix for inbound booking, time correction, stop and failed transfer. Mark changed wording Needs retest. Show Save draft and Request review with blockers for unresolved substitutions, expired or conflicting facts and missing checks. Keep withdrawal, native review, staff phone tests and pilot publication separate.

For the planned text review, show an employee answering a follow-up with a source, then asking the tester to confirm a corrected appointment time. Keep pending and confirmed results distinct. Use the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) for separate examples. Keep voice and calling unavailable until their own checks pass.

D12 uses one [business knowledge library](../../FEATURE_LIST.md#72-business-knowledge). Show a selected course guide, its review state and separate employee assignments. D13 lets the tester inspect a supporting FAQ in Stage 3 and a document section in Stage 4 of the [knowledge plan](../../PROGRESS.md#phase-4-rag-subtasks). Include a withdrawn-source example where the employee asks for help.

Copy · S9 S7 S1 S8

### D14 · Phone routes and permissions

Settings selected, Phone & access tab. Manager setup checklist with separate masked inbound line, approved callback source pending, staffed hours, holidays, queue, fallback number or bilingual message, verification method and dedicated calendar. Show independent readiness for Inbound, requested callbacks, Instant sources and Bulk campaigns. Show the assigned employee for each. Include assistant version, available capacity, IST calling window and the next owner for each blocker. Route missed callers to staff review. Without a line, show draft answers only and keep phone checks pending. Keep live outbound off and live cap ₹0. Include test status by language. Lower section covers invited managers, assigned representatives and masked reviewers, export permissions, retention, recording off and audit history. Show one managed number and one staff queue with a default owner and manual reassignment. No self-service telephony. Add a compact assisted setup state with verification, masked number, provider status and blocked activation. Show who fixes a rejection. No real documents. Add optional WhatsApp booking confirmation set to Off, with separate approved Telugu and Hindi template status. Block activation while configuration or approval is missing. No secrets or unrestricted enable switch. Show staffed team, named backup and coverage gaps. Host assignment is separate. Keep retention values pending approval.

### D15 · Lead directory

Leads selected. Search by name or masked phone with owner, language, offer, status and source filters. Provide Add lead and Import CSV. Display ten sample records with row-level reasons, last result and next action. Group 8 ready to import, 1 suppressed and 1 missing a source. Select Kavya, Telugu, Weekend Excel, Wed 23 Dec 2026 at 5 pm IST with Meera. Use a detail pane with Open customer, assignment and correction with reason. Keep suppression visible without opening history. No bulk dial. In Instant leads, show the source, assigned Instant employee, last request, result and any hold reason. Require a verified request to call now.

### D16 · CSV eligibility preview

Leads selected. Import CSV step Review, between Map fields and Save. Show all 10 rows together, each with masked phone, name, language, source, date obtained, purpose and status. Kavya, Asha, Imran, Neha, Dev, Sita, Arjun and Nila pass validation. Jai is suppressed and Riya lacks source evidence. Totals 8 eligible, 1 suppressed, 1 missing source. Show Invalid 0 and Duplicate 0 separately. Put “Review source” next to Riya. Explain +91 normalization, cross-list deduplication and persistent suppression. Primary “Save 8 accepted leads”. No calls start here. A replay preserves the source episode. A genuine later request after closure starts a new enquiry. Neither supplies consent.

### D17 · Add or correct a lead

Leads selected. Open the reusable lead form in a wide drawer on Riya’s missing-source row. “We cannot verify where this number came from.” Show masked Indian phone, optional name and language, owner, product, required source ID, date obtained, permitted purpose and consent evidence where applicable. Include edit reason and Review again. Leave the row excluded until rechecked. Warn that conflicting permission requires review, shared numbers can have separate people and reimport preserves a block. No manual eligibility override. Separate a replayed source event from a verified new enquiry after closure. Preserve original acquisition.

### D19 · Bulk campaigns

Campaigns selected, manager. Choose a saved audience and a published Bulk employee. Show the eligible count, exclusions by reason, next permitted times, estimated usage and shared funding limits. Require an explicit Launch campaign action after review. Show running, paused, cancelled and completed states with per-entry results. Resume rechecks each entry. Cancel stops remaining campaign starts and keeps outstanding promises visible to staff. Link to the enquiry and call result. Keep controls disabled with a reason when authority, routing or funding is missing.

Copy · S1 S8

### D20 · Performance and spend

Reports selected. Provisional BD13 example, mature 14-day cohort. Headline “10 of 100 assigned enquiries attended a demo”. Count each eligible enrolled enquiry with verified attendance once, including unanswered assignments in the denominator. Show 60 answered, 15 booked, 12 attended appointments across 10 enquiries, 3 independently verified purchases. ₹1,500 measured spend ÷ 10 = ₹150 per enquiry with attendance. No attendance means spend only. Zero assigned means unavailable. Label lead records, contacts, enquiries and attempts separately. Keep handoffs in the original arm. Compare AI and staff within matching source and language. Exclude staff tests. Show qualifications, complaints, opt-outs, punctuality, transfer completion, FAQ resolution and latency. No uplift claim.

## Batch C · Exception states

### E01 · Reschedule a callback

Leads selected. Separate training case for Nila, never Kavya. Show the Reschedule callback drawer on Tue 22 Dec 2026. Preserve original wording, source, subject, owner Meera and switch Telugu → Hindi. Show proposed correction from 5 pm to Wed 23 Dec 2026, 6 pm IST. Include morning/evening selection, date picker, permitted window, spoken read-back and explicit agreement required before Save replacement. Show one active callback per enquiry. Read back each purpose and get explicit consent before combining. Save only after funding. If rejected, preserve prior history and hold a refused time. Offer two permitted alternatives if outside hours. A different promise needs agreement before replacement. Show current enquiry, agreed purposes, revision and reserved units. Declined combination preserves the original. Reject stale receipts. An unfunded replacement never confirms. Hold a refused prior time for staff.

Copy · S11

### E02 · Booking still being checked

Calls selected. Alternate branch after Kavya agrees to Sat 26 Dec 2026 at 11 am IST with Meera. Calendar response timed out. Replace confirmation with “We are checking whether this slot was booked.” Show “Check status” and an owned review task. Keep the Wed 23 Dec 5 pm callback held during reconciliation. No duplicate submit, no success statement, no cancellation claim and no increase in bookings. If the slot is lost allow refreshed availability. For an uncertain move protect both intervals until reconciled. No second submission. Require staffed Admissions and named backup Priya covering this slot. Host may be pending. Without coverage show staff review instead of confirmation.

### E03 · Sales calls blocked

Leads selected. Jai’s masked number with persistent “Sales calls blocked” beside the name. Show the Telugu interruption, saved receipt, one queued callback cancelled and business-wide scope across lists and reimports. Inbound help and transfer remain possible. Disable outreach and explain why. Show the Telugu acknowledgement only after save. For pending or unverified receipt replace success with a review state. Keep outbound paused. No verification, confirm-stop dialog or undo. Keep block evidence and review history separate. Use three exclusive states. Saved only after commit plus independently recoverable evidence. Otherwise replace saved details with “Request captured · Saving pending” for durable pending or “Capture unverified · Urgent review” for failure. In either uncertain state pause outbound, show owner and Check status, never claim success. No force-unblock.

Copy · S15 S13

### E04 · Handoff failed

Calls selected. Ravi asked for a person about a custom price. Hindi, verified, consent to transfer captured, Meera’s sales queue. Show one failed transfer after 20 seconds (fixture only) and disconnected status. Top priority “Urgent review” with owner Meera, open question, last action, assigned deadline Wed 23 Dec 2026 at 4:30 pm IST and Open task. No unsupported discount, automatic callback or successful bridge. Use the Hindi request and transfer permission as brief event excerpts. Show original deadline, named backup, escalation and a visible incident if uncovered. A stale reassignment prompts refresh and preserves the deadline.

Copy · S16 S12

### E05 · Offer declined

Calls selected. Requested callback, answered in Hindi. Show a compact outgoing eligibility receipt with purpose, policy version, check time, masked reference and verified eligibility result. Show the caller’s refusal, “Weekend Excel closed” and “No follow-up”. Further unsolicited attempts for this offer are excluded across lists. Keep business-wide Stop sales calls separate and immediately visible. Record connection and intent separately. No retry.

Copy · S14

### E06 · Spend limit reached

Internal spend-limit check for scheduling (F06), dispatch (F06D), retries (F06E) and spending controls (F10H). Show an affected callback on hold, the reason, remaining reserved usage and the staff owner. Keep incoming calls and stop requests available. An ordinary allowance shortage and a hard safety cap have different effects.

### E07 · Skipped at dispatch

Dashboard selected. Independent rehearsal exception for Dev. At Wed 23 Dec 2026, 3:50 pm IST previous screening passed but the dispatch check expired. Show “Skipped · no call placed”, check time, purpose, policy version, reference, owner and Review source. Keep attempts unchanged. Show an alert explaining unavailable checks stop a dial. No force-call button or retry on uncertain submission.

### E08 · Missed promise and review

Today’s work selected. Separate representative queue with failed handoff and missed promise first. Show a 5 pm IST callback on Wed 23 Dec 2026 delayed by an outage until 5:11 pm. Use illustrative settings of a five-minute alert and missed after ten. Owner Meera, Review now. Separate rows for exhausted no-answer attempts and missed inbound, both requiring review. Show attempt number and policy outcome. Include last action, assignment, reason, resolve and reschedule only with a customer request. An eligible definitive no-answer may show the next bounded retry. Unknown status shows reconciliation, no retry or date rollover. Show mutually exclusive history variants for local skip (zero attempts), carrier accepted, verified no-answer, allowed retry scheduled with next time, submission unknown, cancellation requested and staff disposition. Disable dialing across people and revisions while the phone is occupied or uncertain. Show original deadline, named backup, escalation and a visible incident if uncovered. A stale reassignment prompts refresh and preserves the deadline.

## Batch D · Mobile

### M01 · Mobile dashboard

Dashboard active. Wed 23 Dec 2026, 3:55 pm IST. Show Review tasks beside 0 overdue, 3 callbacks, 1 human request and 2 demos booked. Lead with Kavya at 5 pm IST, Meera, Telugu, Weekend Excel and View customer. Show Ravi’s custom quote directly below. Compact agenda, no desktop chart. Use 3 due and 2 booked before either branch. Label Kavya’s purpose Book a demo, or Book a demo + Fees only in the agreed two-purpose variant.

### M02 · Mobile customer

Leads active. Back to leads, Kavya, masked number, Telugu, Weekend Excel. Show the original Telugu request in full under “Wed 23 Dec 2026 · 5 pm IST · Meera”. Next action Reschedule. Keep Cancel callback and Stop sales calls directly visible with short scope labels. Collapse older history. Show current enquiry, agreed purposes, revision and reserved units. Declined combination preserves the original. Reject stale receipts. An unfunded replacement never confirms. Hold a refused prior time for staff. Show mutually exclusive history variants for local skip (zero attempts), carrier accepted, verified no-answer, allowed retry scheduled with next time, submission unknown, cancellation requested and staff disposition. Disable dialing across people and revisions while the phone is occupied or uncertain.

Copy · S2

### M03 · Mobile time picker

Leads active. Separate Nila training example. Full-width Reschedule sheet. Show original Telugu correction, date picker for Wed 23 Dec 2026, distinct hour, minute, am/pm and IST controls, 6 pm selected, owner Meera. Show Hindi read-back and agreement before saving one replacement. Use a scrollable sheet with compact time controls, collapsible source note and an action row above the visible keyboard. Show the full selected date and time close to Save. Test 360 px with keyboard open. No second active reminder. Show current enquiry, agreed purposes, revision and reserved units. Declined combination preserves the original. Reject stale receipts. An unfunded replacement never confirms. Hold a refused prior time for staff.

Copy · S11

### M04 · Mobile work queue

Work active. Wed 23 Dec 2026 at 4:05 pm IST. Show Ravi’s price exception first, assigned to Meera, due 4:30 pm IST, Accept task. Next show 2 callbacks remaining and 3 demos booked. In resolved work, Kavya’s 5 pm callback was cancelled after booking. Link View booking. Label owners and times, avoid horizontal scrolling. For the demo-only example show 2 callbacks due and 3 demos booked. Alternate agreed demo + fees example replaces the cancellation and resolved row with “Demo booked · Fees still due at 5 pm”. Show 3 callbacks due and 3 demos booked, one new booking. No cancellation wording or sale in this variant. Show mutually exclusive history variants for local skip (zero attempts), carrier accepted, verified no-answer, allowed retry scheduled with next time, submission unknown, cancellation requested and staff disposition. Disable dialing across people and revisions while the phone is occupied or uncertain. Show original deadline, named backup, escalation and a visible incident if uncovered. A stale reassignment prompts refresh and preserves the deadline.

### M05 · Mobile confirmation

More active, Calls detail with Back to calls. Verified Kavya, Hindi. Show confirmed Weekend Excel demo, Sat 26 Dec 2026 · 11 am IST · Meera. For demo only show the Hindi confirmation, the cancelled Wed 23 Dec 5 pm callback and Attendance pending. Use View booking as the only sticky primary action. Keep Stop sales calls visible in a separate labelled customer controls area near the header with a 44 px outlined target and generous separation. Never stack it directly below View booking. Immediate stop, no menu, confirmation or undo. For the demo-only example show 2 callbacks due and 3 demos booked. Alternate agreed demo + fees example replaces the cancellation and resolved row with “Demo booked · Fees still due at 5 pm”. Show 3 callbacks due and 3 demos booked, one new booking. No cancellation wording or sale in this variant. Use only the matching Hindi booking line. If messaging is independently enabled, offer a separate opt-in after verified booking on either branch. Require staffed Admissions and named backup Priya covering this slot. Host may be pending. Without coverage show staff review instead of confirmation.

Copy · S6 S17

### M06 · Mobile blocked customer

Leads active. Back to leads. Jai with masked number, the applicable protection status always visible above the collapsed timeline. For committed, recoverable suppression show “Sales calls blocked”. Show Telugu stop request, saved state and one pending callback cancelled across the business. Provide View reason and inbound help. No retry, unblock or hidden status. Use three exclusive states. Saved only after commit plus independently recoverable evidence. Otherwise replace saved details with “Request captured · Saving pending” for durable pending or “Capture unverified · Urgent review” for failure. In either uncertain state pause outbound, show owner and Check status, never claim success. No force-unblock.

Copy · S15

## Batch E · Platform administration

### P01 · Platform control dashboard

Overview selected. Show the Platform Admin queue first. Of 12 fictional businesses, 8 are active, 2 trialing, 1 past due and 1 suspended. Show a pending payment check, a failed webhook and a quota alert with links to their queues. Below, show monthly recurring revenue from active paid plans separately from cash collected, credits and refunds. Add a date range, status for the single configured gateway with a visible Test or Live label, last sync and Review exceptions. Include recent redacted admin activity inline. Never show leads, call text, owner payment details or staff navigation. Only one test gateway. Add rental due and shared funding risk alerts. Finance alone sees supplier funds. No recharge button. Show Providers inside Overview for Platform Admin. List service, environment, masked connection, approval, last check and blockers. Preview impact and require a reason before a change. Operations verifies accounts. Never use an estimated saving as proof of readiness or as customer pricing. No gateway credentials, standalone audit, catalogue or feature editor links.

### P02 · Business directory

Businesses selected. Filter by access status, plan, billing state and onboarding date. List business name, opaque ID, plan revision, seats, monthly usage, renewal and service status. Select reachOut · BIZ-01 · Growth v2 · active · 3 of 5 seats · 620 of 1,000 minutes · next renewal 1 Jan 2027 IST. Provide Add business, invite initial owner and View business. At 1280–1366 px use four columns — business, plan, usage and status. Stack ID and renewal as secondary lines. Move invitation and onboarding details to a drawer. Include a separate suspended example. No impersonation or entry into customer workspaces. Break down the December allowance as 620 consumed, 80 reserved and 300 free.

### P03 · Business access and limits

Businesses selected. reachOut · BIZ-01 on Growth v2. Show owner invitation status, effective features, 3/5 seats, 1–31 Dec 2026 IST minutes (620 consumed + 80 reserved + 300 free = 1,000) and subscription link. Explain that payment cannot authorize a call. Open Suspend service dialog with reason, affected work and confirmation. Indicate that subscriptions and invoices are managed separately, existing calls finish, inbound fallback and opt-outs remain available. Show an inline read-only audit trail with time, actor, reason and result. Show due work routed to staff without automatic replay. Show a separate restore path requiring rechecks. The plan and grant list are read-only. Payment cannot lift a suspension. Show an operator-only variant with KYC, rental and independent route status. Pending allocation blocks a repeat purchase. No automatic release.

### P06 · Subscription administration

Subscriptions selected. Search by business, plan version, renewal date and status. Include trialing, active, past due, suspended and ended filters, plus cancellation scheduled. Select reachOut, Growth v2, ₹2,499 monthly, 1–31 Dec 2026 IST, renews 1 Jan 2027. Show period history, latest invoice, pending change and verified gateway reference. Allow review of owner-scheduled cancellation with reason and audit trail. No plan switching. Replace internal locks and version codes with “This subscription changed. Refresh to continue.” Keep plan names readable. Payment pending cannot unlock access. Do not imply subscription cancellation deletes the business.

### P08 · Invoices and reconciliation

Payments selected. Tabs Invoices, Attempts, Refunds and Gateway events. Selected example INV-203 for another business, Lotus Training. Show ₹2,499 due, failed attempt followed by a pending attempt. Timeline of verified and duplicate events, gateway and masked reference, read-only status for platform staff, Check status for finance and no retry until resolved. Offer an unmatched events filter. Distinguish duplicate notices from a second actual capture. Show one accepted settlement and any surplus charge under review. Link provider refunds to their actual capture as read-only adjustments. No refund initiation or routing configuration. Label gross, refunds and net separately. Never mark paid from a browser redirect.

## Batch F · Business billing

Keep Growth v2 as the single baseline example for these screens. For a future [Flex variation](../06-planning/COSTS.md#wallet-and-billing-rules), show the monthly line fee separately from available and held INR, daily usage and owner recharge status. Do not mix the test allowance with a live balance. Exclude subscription packs and annual discounts.

### B01 · Subscription and usage

Settings → Billing. reachOut owner. Growth v2 active at ₹2,499 per month, clearly marked test pricing. No automatic overage. Show 1–31 Dec 2026 IST, renewal 1 Jan 2027, 3 of 5 staff seats and 620 of 1,000 minutes consumed, 80 reserved for existing callbacks and 300 available. Display fixed plan features, Manage renewal, masked payment reference and invoice history. Keep subscription quota, call spend cap and course sales separate. Do not label all 380 unused minutes available. Only 300 are free. Show a separate example with an active subscription and calling paused for provider review. Hide supplier balances. At zero free minutes block new promises, preserve eligible funded callbacks, opt-outs and support. For this owner only, show separate examples of payment under review (Check status only, no repeat checkout), one accepted invoice settlement, an additional actual charge under review and a verified provider refund linked to that charge. No second entitlement or refund button.

### B03 · Hosted checkout and pending payment

Settings → Billing. Separate first subscription scenario for reachOut. Growth v2, monthly, ₹2,499 test total. Show one invoice, renewal terms and selected test gateway. Present the return from hosted checkout with “Verifying payment”, pending status, Check status and return to billing. Disable repeat payment until reconciliation. No activation, card inputs, PIN, keys, QR code or external navigation. Indicate a failed attempt can be retried only once resolved. For this owner only, show separate examples of payment under review (Check status only, no repeat checkout), one accepted invoice settlement, an additional actual charge under review and a verified provider refund linked to that charge. No second entitlement or refund button.

### B04 · Invoice and failed renewal

Settings → Billing → Invoices. Alternate Jan 2027 renewal failure for reachOut. Show Past due, Growth v2, ₹2,499 outstanding, invoice period, due date, itemized total, failed attempt with masked reference and retry through hosted checkout. Separate prior paid invoice with Download receipt. Show recovery instructions and exact restricted features. New promises blocked. Show only funded eligible work within approved grace, otherwise assign to staff. No invented grace duration. Allow billing access and inbound fallback. Do not show other businesses or grant access on return. For this owner only, show separate examples of payment under review (Check status only, no repeat checkout), one accepted invoice settlement, an additional actual charge under review and a verified provider refund linked to that charge. No second entitlement or refund button. Show the grace cutoff only if approved. At cutoff hand off to staff. Payment never lifts an independent suspension.

### B05 · Schedule cancellation

Settings → Billing → Manage renewal. reachOut owner, Growth v2. Confirm end-of-period cancellation with exact end 1 Jan 2027, 12 am IST. Show access through 31 Dec, features lost, invoice access retained, no automatic refund and option to keep the subscription. State that the owner can withdraw the scheduled cancellation before the cutoff. Do not erase call history or suppression records. Provide a visible return to billing.

## Dialogue library

Use the matching language only, except in dual-language previews. Preserve script, punctuation and numerals. These are example excerpts for native review. S9 and S10 are optional editor references. Resolve bracketed fields before publication.

### S1 · First contact · Telugu

> నమస్కారం. నేను రీచ్‌అవుట్ ఏఐ అసిస్టెంట్‌ని. మా వీకెండ్ ఎక్సెల్ క్లాసుల గురించి చెప్పడానికి కాల్ చేశాను. ఇప్పుడు ఓ ఇరవై సెకన్లు మాట్లాడొచ్చా?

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

### S6 · Hindi alternatives after a verified booking receipt

Demo only, after the unsent callback is cancelled and no attempt is outstanding
> आपका डेमो बुक हो गया है। अब आज शाम पाँच बजे वाला फ़ोन नहीं आएगा।

Agreed fee call still scheduled
> आपका डेमो बुक हो गया है। फ़ीस पर बात करने के लिए शाम पाँच बजे की कॉल अभी तय है।

Callback outcome uncertain
> आपका डेमो बुक हो गया है।

### S7 · Verified follow-up · two alternatives

> మీరు అడిగినట్టుగా ఇప్పుడు కాల్ చేశాను. వీకెండ్ ఎక్సెల్ క్లాసుల గురించి మాట్లాడటానికి ఇది సరైన సమయమేనా?  
> आपने इसी समय फ़ोन करने को कहा था। क्या अभी वीकेंड एक्सेल क्लास के बारे में बात कर सकते हैं?

### S8 · First contact · Hindi draft with example fields filled

> नमस्ते। मैं रीचआउट का एआई असिस्टेंट हूँ। मैंने वीकेंड एक्सेल क्लास के बारे में बताने के लिए फ़ोन किया है। क्या अभी बीस सेकंड बात कर सकते हैं?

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

> ఈ నంబర్‌కు అమ్మకాల కాల్స్ ఆపేలా నమోదు చేశాను. ధన్యవాదాలు.  
> इस नंबर पर बिक्री के फ़ोन रोकने का अनुरोध दर्ज हो गया है। धन्यवाद।

### S14 · Offer declined · Hindi

> इस कोर्स में दिलचस्पी नहीं है।

### S15 · Stop request · Telugu

> ఇక ఫోన్ చేయకండి.

### S16 · Person requested · Hindi

> मुझे किसी से बात करनी है।

### S17 · Optional booking permission after confirmation · Telugu and Hindi

> మీ డెమో వివరాలను ఈ నంబర్‌కు వాట్సాప్‌లో పంపమంటారా?  
> क्या मैं आपके डेमो की जानकारी इस नंबर पर व्हाट्सऐप से भेज दूँ?

## Prototype and review

Connect the following paths where supported. Link only meaningful actions. Keep conditional branches separate from the main path. Inspect role-denied links, proof expiry, keyboard focus order and return, Telugu and Hindi wrapping, mobile scrolling, 44 px targets and prototype navigation. Record each unverified interaction.

- D11 → D12 → D13 → D14 → D15 → D16 → D17 for source correction. Return to D16 to verify the saved batch.
- D01 → D02. The incoming call opens D03 → D04 → D05 → D06. D05 opens D08 and D06 opens D07. D07 links to D08. D09 opens D10 for an authorized reviewer.
- D04 can branch to E02. Only a reconciled booking can then go to D05. E04 opens urgent work in E08. E06 opens spend review. M01 → M02, M04 → M05. E01 and M03 are the separate Nila example. Never swap her correction into Kavya’s timeline.

- Platform entry → P01 → P02 → P03 → P06 → P08. Keep gateway health in Overview, entitlements and audit details in the business view.
- Owner → Settings → B01 → B05. A first purchase returns to B03. Activate only after verified settlement. A later failed renewal opens B04. Preview all four owner states at 360, 390 and 430 px.

Check role separation, immutable monthly price, one active subscription, one configured gateway, test isolation, duplicate protection and end-of-period cancellation. Verify the laptop directory at 1280 and 1366 px. A script rehearsal never changes customer data. A failed or declined optional confirmation never changes the booking or recreates the callback.

Inspect the following visual scenarios against the brief. Record missing states as fixes or notes under the relevant ID. Do not claim backend behavior was tested.

| PRD test | Inspect | Expected visible result |
|---|---|---|
| T01 | D16, E03 | Preserve the block after a repeated import. Never dial from an import. Requested retries have their own checks. |
| T02 | E07 | Failed dispatch check has reason and time, zero attempt. |
| T03 | E05 | Refusal closes this offer only. |
| T04 | E03, M06 | Immediate stop without verification. Check saved, durable pending and unverified separately. Both uncertain states pause outbound with owner and status link. |
| T05 | E01, M03 | Language correction leaves one confirmed 6 pm promise. |
| T06 | E01 | “कल साढ़े चार बजे फ़ोन करना।” requires exact date and am/pm before save. |
| T07 | D01–08, M01, M04–05 | Demo only moves 3 due / 2 booked to 2 / 3. With agreed fees pending show 3 / 3, one booking and no cancellation claim. Require team and backup for both. |
| T08 | D03 | No identity or previous details before verification. Failed verification allows public help only or staff. |
| T09 | D07, D12 | No invented price or discount. |
| T10 | E04, E08 | No connection claim before a bridge. Offer an eligible callback if connected, urgent review if disconnected. |
| T11 | E02, D05 | Pending remains distinct from confirmed. Never show a second reservation. |
| T12 | E06, B01, B04, P03 | Hard cap blocks affected starts. Zero free units preserves eligible funded work. Check expiry and suspension independently. |

Check the empty message “Add your first lead or import a CSV.” and loading message “Checking these numbers. No calls have started.” as alternate D15 and D16 copy. Keep booking conflicts refreshable and unavailable dependencies clearly labelled. Inspect 360 and 430 px previews where available, especially M02, M03 and M05. Report unavailable checks honestly.

For a targeted repair, use “Edit only this frame. Preserve layout, navigation, all unaffected data and earlier screens. Fix [specific defect]. Use this exact replacement [copy]. Return one corrected frame.” If native text fails twice, preserve the layout, record the affected ID and give the exact replacement line in the handoff.

Return the private project URL if visible, frame inventory with actual names or links, prototype connections made, review findings, unresolved items and next ID. For a later session use “Resume the attached brief at [project URL]. Inspect the canvas and prior checklist. Preserve verified frames, resolve pending work and continue with the first missing ID. Return an updated checklist.”
