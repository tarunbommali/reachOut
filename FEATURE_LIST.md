# ReachOut – Feature List

This is the source of truth for scope and implementation status. The 18 modules contain 122 sub-features, including 32 platform features. Follow [build order and approvals](PROGRESS.md) for delivery. Verified means the named checks passed on isolated data. Independent QA, personal acceptance and deployment are separate.

[Modules](#master-feature-index) · [Employee chat](#chat-ready-employee) · [Workspace flow](#required-workspace-flow) · [Permissions](#user-roles) · [Services](#providers-by-phase)

Each ID maps to one [base acceptance case](docs/06-planning/MANUAL_TESTING.md#acceptance-cases). For example, `F06.3` belongs to [WP02](docs/work-packages/wp02-callback-privacy.md) and uses [TC-F06.3](docs/06-planning/MANUAL_TESTING.md#wp02). Package readiness, test evidence and user approval are separate. Nested RAG tasks remain under F07.2. Numbered regressions such as `TC-F06.3-01` stay under their base case.

## Master Feature Index

| ID | Feature | Phase(s) | Sub-features |
|---|---|---:|---:|
| [F01](#f01--sign-in-and-workspace-access) | Sign-in and workspace access | 1 | `F01.1`–`F01.6` (6) |
| [F02](#f02--team-management) | Team management | 1 | `F02.1`–`F02.4` (4) |
| [F03](#f03--business-and-phone-setup) | Business and phone setup | 1, 10 | `F03.1`–`F03.5` (5) |
| [F04](#f04--leads-and-enquiries) | Leads and enquiries | 1 | `F04.1`–`F04.8` (8) |
| [F05](#f05--csv-imports) | CSV imports | 1 | `F05.1`–`F05.3` (3) |
| [F06](#f06--dashboard-and-staff-work) | Dashboard and staff work | 1, 5 | `F06.1`–`F06.4` (4) |
| [F07](#f07--ai-assistant-setup) | AI assistant setup | 2–9 | `F07.1`–`F07.7` (7) |
| [F08](#f08--assistant-testing-and-publishing) | Assistant testing and publishing | 8–10 | `F08.1`–`F08.4` (4) |
| [F09](#f09--incoming-calls-and-human-help) | Incoming calls and human help | 10 | `F09.1`–`F09.6` (6) |
| [F10](#f10--calling-permission-and-customer-protection) | Calling permission and customer protection | 1, 10 | `F10.1`–`F10.5` (5) |
| [F11](#f11--requested-callbacks) | Requested callbacks | 10 | `F11.1`–`F11.11` (11) |
| [F12](#f12--demo-appointments-and-attendance) | Demo appointments and attendance | 6, 10 | `F12.1`–`F12.6` (6) |
| [F13](#f13--call-history-quality-and-privacy) | Call history, quality and privacy | 1, 10, 12 | `F13.1`–`F13.4` (4) |
| [F14](#f14--sales-and-performance-reports) | Sales and performance reports | 12 | `F14.1`–`F14.5` (5) |
| [F15](#f15--notifications-and-delivery) | Notifications and delivery | 12 | `F15.1`–`F15.3` (3) |
| [F16](#f16--plans-usage-and-spending) | Plans, usage and spending | 11 | `F16.1`–`F16.4` (4) |
| [F17](#f17--invoices-payments-and-renewals) | Invoices, payments and renewals | 11 | `F17.1`–`F17.5` (5) |
| [F18](#f18--platform-administration-and-finance) | Platform administration and finance | 1–12 | `F18.1`–`F18.32` (32) |

## Ordered Feature & Sub-feature Specifications

**Work Package** identifies the [local assignment](docs/work-packages/README.md), [deferred area](PROGRESS.md#deferred-packages) or [remaining work](PROGRESS.md#remaining-work) for each ID. Follow [package dependency order](PROGRESS.md#work-packages-in-build-order) for delivery. Phase numbers remain a reference for later checks. WP01 verifies all 122 IDs and has no product ID of its own. The 17 knowledge subtasks inherit F07.2 and count only under that parent.

### F01 · Sign-in and workspace access

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F01.1** | Email OTP login | 1 | WP09 | Partial | Signup, password login, refresh and logout work locally. Login after an API restart restored business records. Production still needs six-digit Resend OTPs, five-minute expiry, single use, resend delays, identical responses for unknown accounts, verified invite acceptance and cross-tab session expiry. |
| **F01.2** | Business selection | 1 | WP09 | Missing | Show only businesses the signed-in person can access; switch workspace without leaking records; require MFA re-check when entering an Owner role from email-only session. |
| **F01.3** | Role-based access (RBAC) | 1 | WP02 | Partial · business access verified | Owner controls access. Both membership routes revoke sessions when roles change or staff leave. Restoring access requires a new login. Manager handles manual entry and CSV. Staff see assigned work only. Review-only staff cannot receive sales work. Cross-business access is denied. Full Reviewer, Operations and Finance grants remain open. |
| **F01.4** | Everyday navigation | 1 | WP09 | Partial · navigation tested | Desktop and mobile navigation, keyboard return, dark mode, protected project links and pipeline errors were tested. Check all empty, no-match, unavailable, denied, offline and unsaved states across the product. |
| **F01.5** | Authenticator app MFA | 1 | WP09 | Missing | Required TOTP for Platform Admin/Ops/Finance and Business Owner. Confirm enrollment with live TOTP; require Email OTP + fresh TOTP on login/promotion/switch; reject replay. |
| **F01.6** | MFA recovery | 1 | WP09 | Missing | Request verified reset on lost device; block privileged access during review; require independent identity approval (email OTP alone cannot reset MFA); revoke old sessions & TOTP on reset. |

### F02 · Team management

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F02.1** | Staff invitations | 1 | WP03 | Partial · local invitations verified | Owners can issue, resend and revoke local invitations. Only the intended recipient can accept a current offer once. Verified identity and email delivery remain open. |
| **F02.2** | Roles and team changes | 1 | WP03 | Partial · access changes verified | Role changes apply across tabs and clear restricted work, including open imports. Protect the last owner, log who changed access, when and why, and send notices via Resend. |
| **F02.3** | Staff removal and recovery | 1 | WP03 | Partial · local recovery verified | Both membership routes move open enquiries and callbacks in the removal transaction. Planned removal requires an eligible successor when work is open. Emergency removal uses a valid backup or Owner recovery. WP03 still covers the wider roster, last-Owner safeguards and business policies. |
| **F02.4** | Staff reason lists | 1 | WP03 | Missing | Owner manages access-change reasons; delegated Manager maintains task-transfer reasons; preserve mandatory safety/recovery reasons and original wording on historical decisions. |

### F03 · Business and phone setup

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F03.1** | Business profile | 1 | WP04 | Planned | Set spoken business name, service area, operating hours, holidays, one active offer (fees, units, taxes, exclusions), default work owner, staffed team, transfer number, named backup & after-hours rules. |
| **F03.2** | Setup checklist | 1 | WP04 | Planned | Save progress and resume next incomplete step; check content, calendar, staffing, inbound & callbacks separately; show each blocker, owner & next action; keep public answers active if booking is down. |
| **F03.3** | Managed phone number | 10 | Deferred · Voice | Planned | Collect business verification details; show pending/accepted/rejected/expired state; Platform Ops confirms cost and assigns dedicated number; check uncertain assignments before retrying; display masked number, rental & renewal date. |
| **F03.4** | Call readiness | 10 | Deferred · Voice | Planned | Platform Ops verifies line, calendar & capacity; Manager selects approved content, coverage & fallback; test each selected language; require separate operational approval for inbound vs. requested callbacks. |
| **F03.5** | Business languages | 1 | WP04 | Planned | Manager selects from platform-enabled languages (`te-IN`, `hi-IN`, etc.) and picks one default opening language; show per-language readiness blockers (script, voice, line); keep caller preference separate. |

### F04 · Leads and enquiries

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F04.1** | Add a lead | 1 | WP05 | Partial · manual entry verified | Managers preview the phone, source, offer and purpose. Check matches and stops, then cancel or save once, even after a lost reply. Saving never schedules a call or spends minutes. Owners and managers can assign a separate callback with a deadline, optional phone suffix and private note. |
| **F04.2** | Duplicate and shared numbers | 1 | WP05 | Partial · household checks verified | Match Indian phone formats across manual entries and imports. Keep one open enquiry per person and offer. Shared numbers share stops within the business. Keep histories separate and send unclear matches for review. |
| **F04.3** | Customer details | 1 | WP02 | Partial · scoped details | Details show the assigned enquiry, masked reference, owner, purpose and callback time. Only supervisors see private callback notes. A shared number never grants access to another enquiry or its history. Still needed are the latest promise, next action, source, offer, preferred and last language, open questions, verified facts and audited corrections. |
| **F04.4** | Lead pipeline | 1 | WP05 | Partial · pipeline verified | Search or filter saved enquiries by import. Keep counts consistent across list and stage views, preserve filters on return and retry stale results. Finish qualification, callback and hot lead totals, uncertain outcomes and channel, employee, source, time and outcome filters. |
| **F04.5** | Enquiry timeline | 1 | WP05 | Partial · scoped timeline verified | Show each enquiry’s source, assignments, calls, callbacks, appointments and outcomes in IST. Staff see transfer times. Supervisors also see names and reasons. Close the timeline when access ends. |
| **F04.6** | Enquiry closure | 1 | WP05 | Planned | Close with reason, evidence, actor & date; resolve/cancel/assign open obligations first; keep closed enquiries in history; start fresh enquiry on renewed interest without reopening old calls. |
| **F04.7** | Lead sources | 1 | WP05 | Planned | Business-specific source names & supported record types shared by manual entry & CSV review; prevent new entries on retired sources while keeping historical reports intact. |
| **F04.8** | Enquiry purposes | 1 | WP05 | Planned | Define reasons a customer enquires about the active offer; link each to an approved action or staff review; keep agreed purposes on open promises intact if labels change. |

### F05 · CSV imports

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F05.1** | File preparation | 1 | WP09 | Partial · CSV validation verified | Managers can download a sample and preview a CSV. Check UTF-8, headings, file size and row count. Add source accounts, record types and column mapping using the manual entry rules. |
| **F05.2** | Row review | 1 | WP09 | Partial · row review verified | Mask phone numbers in review. Flag missing sources, invalid rows, duplicates, shared phones and stops. Let managers correct rows and select owners. Recheck edits and keep existing stops even when a row claims consent. |
| **F05.3** | Save and recover an import | 1 | WP09 | Partial · import recovery verified | Cancel without saving or save reviewed rows once with a receipt. Recheck access, preview expiry, matches and stops. Retry a lost reply without duplicating leads or overwriting a newer import. |

### F06 · Dashboard and staff work

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F06.1** | Today’s dashboard | 1 | WP02 | Partial · signed-in dashboard verified | The dashboard counts visible callbacks due today in the business timezone. Earlier overdue work stays overdue across midnight. Counts move with the assignment on refresh. Local booking states and the callback agenda stay separate. Prioritizing failed handoffs and uncertain bookings remains open. |
| **F06.2** | Staff tasks | 1 | WP02 | Partial · assignment verified | Active views refresh every five seconds and recheck access on return. Planned removal hands open work to an eligible teammate. Emergency removal uses a backup or Owner recovery. Direct links and retries recheck ownership. Keep customer, purpose, deadline and owner visible. Urgency, next steps, linked appointments and calls, one task per issue, acceptance and resolution evidence remain open. |
| **F06.3** | Assignment and transfer history | 1 | WP02 | Transfers verified · QA pending | Owners and Managers can transfer callbacks to active Managers or sales Staff in the same business. The deadline survives handoff and restart. One competing change wins. Retrying the same request returns the original result. Supervisors see who changed ownership, when and why, including staff coverage. Staff see generic events only. |
| **F06.4** | Escalation and coverage | 5, 10 | WP11 | Planned | Set deadlines per escalation type; route unresolved work primary → backup → incident lead; show coverage alert until accepted; require resolution evidence or named owner. |

### F07 · AI assistant setup

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F07.1** | Assistant profile | 2 | WP06 | Draft persistence verified | A new owner recovered an edited Instant draft after the API restarted. A repeated hire retained one employee and two revisions. Browser tests covered all three modes, sidebar navigation, same-name isolation, archive and restore. Hire multiple employees in one business, including several for the same offer. Keep one mode per employee (`Instant`, `Bulk` or `Inbound`). Save a paused draft before connecting a number, reopen it after login, archive and restore it. Model selection, manager assignment and readiness checks remain open. Configure the job, tone, disclosures, fallback and topics before publication. |
| **F07.2** | Business knowledge (RAG) | 4 | Deferred · RAG | 7 partial, 10 missing | Shared business knowledge library across 7 stages and 17 subtasks (`F07.2.01`–`F07.2.17` below). Approved facts only; never treat a document as proof of a booking or payment. |
| **F07.3** | Conversation scripts | 2–3 | WP06 | Draft editor built | Separate openings for inbound vs. callback per language; AI disclosure; reorder/undo steps, branches & exits; keep interruption, staff help, wrong-person & stop available throughout. |
| **F07.4** | Reusable values | 3 | WP11 | Planned | Insert approved variables (fee, date, customer name); show source & fallback; lint/flag hardcoded prices or PII in wording; preview per language & block unresolved/private values. |
| **F07.5** | Actions and captured answers | 5–6 | WP11 | Settings saved | Separate read vs. write tool grants (Google Calendar, pilot CRM, curated connectors, approved MCP); require confirmation & receipt for writes; separate pre-call known data from in-call captured answers. |
| **F07.6** | Qualification and outcomes | 7 | Deferred · RAG | Settings saved | Coordinate search, live tool lookup & staff handoff; define outcomes, Hot & Difficulty flags with factual evidence/counterexamples; keep verified history separate from temporary chat context. |
| **F07.7** | Voice selection | 9 | Deferred · Voice | Settings saved | Choose platform-approved voice per language, background preset & volume; play/stop samples; review pronunciation of names, amounts, dates & times. |

#### 7.2 Business knowledge

**Phase 4 · Planned · 0 complete · 7 partial · 10 missing.** Stages run in order: **1** (`1→7→2→3`) → **2** (`4→8`) → **3** (`9→14`) → **4** (`15→5→6`) → **5** (`10→11→12`) → **6** (`13`) → **7** (`16→17`). Processing states: `Uploaded → Processing → Chunking → Embedding (optional) → Indexing → Review required → Ready`. See [PROGRESS.md](FEATURE_LIST.md#72-business-knowledge).

| ID | Subtask | Stage | Status | What a user should be able to do |
|---|---|---:|---|---|
| **F07.2.01** | Business knowledge library | 1 | Partial | Add a source once and reuse across eligible employees; filter by title, type, owner, language or status. |
| **F07.2.02** | Employee knowledge permissions | 1 | Partial | Grant/revoke a source per employee; removing one employee keeps another’s access intact; new revisions require review. |
| **F07.2.03** | Private file storage | 1 | Missing | Store original files and web snapshots privately; only authorized staff can inspect originals. |
| **F07.2.04** | FAQ and text ingestion | 2 | Partial | Add FAQs/notes without silent 4,000-char truncation; select approved descriptive spreadsheet fields without exposing customer lists. |
| **F07.2.05** | PDF and Word extraction | 4 | Missing | Upload PDF/Word; inspect extracted sections/tables; fix missing text or replace scans before approval. |
| **F07.2.06** | Website crawling | 4 | Missing | Bounded crawl of approved site/pages; preview included/excluded pages; refresh manually or on schedule. |
| **F07.2.07** | Document versioning | 1 | Partial | Compare proposed changes against approved version; withdrawal or expiry blocks answers immediately. |
| **F07.2.08** | Chunking and metadata | 2 | Missing | Keep Q&A pairs and conditions together; link each passage to its page, section or table. |
| **F07.2.09** | PostgreSQL full-text search | 3 | Missing | Find exact names and terms in authorized material; ask for clarification when passages are incomplete or conflict. |
| **F07.2.10** | Embedding generation | 5 | Missing | Generate vectors with an approved model; show failures and allow retry without re-uploading. |
| **F07.2.11** | pgvector integration | 5 | Missing | Link vectors to exact source versions; rebuild search while preserving permissions and last valid results. |
| **F07.2.12** | Semantic retrieval | 5 | Missing | Search by meaning across phrasing and supported languages while preserving exact supporting facts. |
| **F07.2.13** | Hybrid search and RRF | 6 | Missing | Merge exact keyword and semantic vector results; deduplicate passages and preserve exact course codes. |
| **F07.2.14** | Source citations | 3 | Partial | Inspect the exact supporting passage when permitted; callers hear approved answers without internal notes or private links. |
| **F07.2.15** | Incremental indexing | 4 | Missing | Refresh a single changed page without re-uploading the library; see diffs, failures and active version. |
| **F07.2.16** | Knowledge evaluation | 7 | Partial | Compare expected vs. actual answers; flag wrong sources, unsupported claims or missed questions before approval. |
| **F07.2.17** | Processing and cost monitoring | 7 | Partial | View indexing status, errors, last refresh, token usage and cost; retry failed steps within budget. |

### F08 · Assistant testing and publishing

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F08.1** | Answer and conversation checks | 8–9 | WP11 | Partial · keyword matching | Test chat matches saved text. It does not yet use a live language model or maintain a conversation. Test in real text chat (missing answer, unauthorized request, confirmation edit) before browser speech and isolated staff-line tests; keep test checks outside customer records and billing. |
| **F08.2** | Review results | 8 | WP11 | Planned | Track untested / passed / needs review / needs retest by language & scenario; separate draft text, speech review & staff-line results. |
| **F08.3** | Draft changes and approval | 2, 8 | WP06 | Partial | Auto-save with saving/saved/unsaved states, retry/reload & conflict detection; compare draft vs. published; require fresh review on material changes; record reviewer, scope & effective dates. |
| **F08.4** | Publish, pause and restore | 10 | Deferred · Voice | Planned | Apply published version to new calls while ongoing calls keep starting version; withdraw unsafe claims immediately; pause new AI sessions; recheck readiness on resume/rollback. |

### F09 · Incoming calls and human help

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F09.1** | Answer and route calls | 10 | Deferred · Voice | Planned | Identify business from approved incoming number; answer in/after hours; provide public fees/hours/availability without caller name; route uncertain matches for review. |
| **F09.2** | Language choice and switching | 10 | Deferred · Voice | Planned | Distinct menu digits per ready language (`0` for staff); switch language mid-call preserving agreed facts; barge-in on interrupt; offer staff after 2 failed clarifications, end politely after 2 unanswered prompts. |
| **F09.3** | Caller verification | 10 | Deferred · Voice | Planned | Require verification before sharing history or changing personal commitments; scope proof to speaker, call, purpose & action; recheck on speaker change/expiry; never use caller ID alone or ask for passwords/OTP/payment details. |
| **F09.4** | Respond to customer needs | 10 | Deferred · Voice | Planned | Answer from approved facts; clarify uncertain dates/amounts; skip qualification when caller asks for staff; refer special pricing/unsupported promises to staff; ask once about callback if busy. |
| **F09.5** | Live transfer | 10 | Deferred · Voice | Planned | Ask permission & explain who takes over; pass minimum context (question, language, verification status, next step); count transfer successful only when human answers; return to caller or create urgent task on failure/disconnect. |
| **F09.6** | Missed calls and service interruptions | 10 | Deferred · Voice | Planned | Create one owned review task per missed call without auto-scheduling a callback; explain hours/availability in caller's language when assistant is unavailable. |

### F10 · Calling permission and customer protection

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F10.1** | Permission records | 1 | WP10 | Planned | Record source, customer, phone, business, offer, purpose, channel, validity & renewal evidence; expire service-call permission after ≤7 days; block calls if missing/expired/unclear. |
| **F10.2** | Refusals and complaints | 1 | WP10 | Planned | Clarify ambiguous "not now" once; end offer on decline and block further unsolicited attempts for that offer; stop selling on complaints & assign manager review; flag wrong number. |
| **F10.3** | Stop sales calls | 1, 10 | WP10 | Partial · staff stops verified | Accept a stop before verification. Block sales calls to everyone sharing that number in the business, including newly imported contacts. Keep appointments and inbound help available. Verify voice requests and handling of queued and active calls. |
| **F10.4** | Stop status and recovery | 1 | WP10 | Partial · local recovery verified | Keep pending stops visible after refresh. After a lost reply, check the original request and show masked history. If evidence is missing after a restart or restore, pause outbound calls and alert staff until recovery is verified. |
| **F10.5** | Renewed permission | 1 | WP10 | Planned | Keep restoration disabled until independent review & proof; block business-initiated consent recovery during 90-day wait; never auto-restore when period ends; never restart old calls. |

### F11 · Requested callbacks

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F11.1** | Record a request | 10 | Deferred · Voice | Planned | Capture verified caller or evidenced staff request; record enquiry, destination, purpose, language, owner & wording; one active callback per enquiry; combine purposes only with explicit agreement. |
| **F11.2** | Agree on a time | 10 | Deferred · Voice | Planned | Resolve relative dates/vague times against local call date; offer ≤2 alternatives; read back weekday, date, IST time & purposes; wait for explicit agreement & reserve usage before confirming. |
| **F11.3** | Change or cancel a callback | 10 | Deferred · Voice | Partial · local rescheduling | Assigned callbacks have a Reschedule control and a saved change route. Verify old and new deadlines after restart, stale edits, failed replacement and cancellation separately. Preserve the original promise until a replacement is accepted and saved, or refer it to staff if rejected. |
| **F11.4** | Check whether a call can proceed | 10 | Deferred · Voice | Planned | Preview exclusions without dialing; recheck line, purpose, script, consent, stops, time window, holidays, funds & active inbound/outbound occupancy (1 outbound per phone at a time) before dialing. |
| **F11.5** | Place the callback | 10 | Deferred · Voice | Planned | Start in recorded language, introduce business & assistant, ask to continue, verify speaker before private details, record actual attempt result; leave no sales voicemail. |
| **F11.6** | Pause and resume calling | 10 | Deferred · Voice | Planned | Pause for service/safety/spend/manual hold; enforce concurrency caps; keep stops available under load; recheck pending callbacks on resume & route missed windows to staff. |
| **F11.7** | Retry and uncertain results | 10 | Deferred · Voice | Planned | Auto-retry only on confirmed no-answer within cap, spacing, window, consent & budget; keep busy/failed/voicemail distinct; hold phone & funds on lost response until reconciled; escalate exhausted attempts. |
| **F11.8** | Resolve outstanding promises | 10 | Deferred · Voice | Planned | Close only fulfilled/cancelled purposes (including via inbound); cancel unsent demo-only callback after verified booking while keeping separate fee questions; prevent late results from reopening closed work. |
| **F11.9** | Callback rules | 10 | Deferred · Voice | Planned | Manager sets windows, time steps, holiday exclusions, attempt cap, spacing, retry window & late-alert thresholds within platform limits; preserve original agreed time on existing promises. |
| **F11.10** | Instant leads | 10 | Deferred · Voice | Planned | Link approved source to published Instant employee (verified on staff line); trigger 1 immediate attempt on evidenced "call now" request; schedule future times; deduplicate replays across sources. |
| **F11.11** | Bulk campaigns | 10 | Deferred · Voice | Planned | Select saved enquiries or import batch + published Bulk employee; preview eligible/excluded counts & cost before explicit launch; allow pause/resume/cancel; recheck stops/duplicates/limits on every attempt. |

### F12 · Demo appointments and attendance

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F12.1** | Shared calendar | 6, 10 | Deferred · Integrations | Planned | Set working days, duration & buffers; one demo at a time across business (including pending holds); require staffed coverage + named backup; flag lost coverage for review. |
| **F12.2** | Book a demo | 10 | WP10 | Partial · local booking only | Local booking and confirmation were exercised. Verify the caller, offer up to two staffed slots, read back and recheck. Only confirm a real booking after the calendar and ReachOut both save it. |
| **F12.3** | Pending bookings and conflicts | 10 | WP10 | Partial · local hold verified | A pending slot survives navigation in local tests. Verify protection during calendar outages, query the original event before retry and send external edits, deletions or overlaps to staff. |
| **F12.4** | Move or cancel a demo | 10 | WP10 | Planned | Verify caller & confirm which booking changes; verify new slot & coverage before releasing old booking; record reason & notify staff; keep cancellations distinct from no-shows. |
| **F12.5** | WhatsApp confirmation | 10 | WP10 | Planned | Off by default; Manager opts in & picks approved template; require explicit caller yes per booking; send 1 message in agreed language; suppress on refusal/stop/change; never auto-resend. |
| **F12.6** | Attendance | 10 | WP10 | Planned | Pending until authorized staff record `attended` / `no-show` / `disputed` with evidence; append corrections preserving prior assessments; exclude cancelled bookings. |

### F13 · Call history, quality and privacy

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F13.1** | Find a call | 10 | Deferred · Voice | Planned | Open from call list or enquiry timeline; filter by period, direction, language, owner, assistant version & outcome; preserve filters on back navigation. |
| **F13.2** | Call summary | 10 | Deferred · Voice | Planned | Show time, duration, purpose, language switches, assistant version, connection result, summary, transfer & verified actions; gate transcripts on consent/retention/permission; mask cost/decision reasons by role. |
| **F13.3** | Quality review | 10 | Deferred · Voice | Planned | Reviewer flags masked answers/outcomes; route disputes to authorized staff; append corrections with reason preserving original result; feed anonymized unanswered topics into knowledge suggestions. |
| **F13.4** | Customer privacy | 1 | WP02 | Assignment privacy verified · QA pending | Staff lose list and detail access after reassignment. Private notes, transfer reasons, named history and backups stay hidden. Back, reload and late replies after account changes cannot restore restricted details. Broader privacy work remains. Mask personal data, keep only verified relevant facts, leave recordings and full transcripts off by default and route correction or deletion requests to authorized reviewers while preserving stop evidence. |

### F14 · Sales and performance reports

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F14.1** | Verified sales | 12 | WP12 | Planned | Record sales from independent purchase evidence; deduplicate repeated evidence; separate disputed/unknown results; never infer sales from attendance, bookings, or ReachOut subscription payments. |
| **F14.2** | Conversion funnel | 12 | WP12 | Planned | Compare contacts, assigned enquiries, attempts, answers, interest, qualified, callbacks, bookings, attendance & verified sales; drill down to permitted records; show unavailable when denominator is 0. |
| **F14.3** | Filters and test results | 12 | WP12 | Planned | Filter by period, source, workflow, language & owner; hide test calls by default with separate subtotals when toggled; keep CSV exports off unless separately approved, rechecking permissions & auditing downloads. |
| **F14.4** | Attribution and comparisons | 12 | WP12 | Planned | Preserve original source, language, assignment & owner across transfers; show AI & staff contributions without double-counting sales; compare cohorts over equal observation periods. |
| **F14.5** | Quality and cost | 12 | WP12 | Planned | Track knowledge gaps, tool failures, latency, cost per call/conversion, supplier spend vs. billed minutes/wallet INR, transfer success, errors, complaints, stops & prevented duplicates by version/language. |

### F15 · Notifications and delivery

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F15.1** | In-app alerts | 12 | WP12 | Planned | Alert staff on failed handoffs, missing coverage, missed promises & unresolved actions; keep urgent safety/stop/service alerts active during quiet hours; email alerts via Resend with sign-in required (no PII in email). |
| **F15.2** | Delivery history | 12 | WP12 | Planned | Show event, internal recipient, status, time, failure reason & attempt history; restrict to authorized staff with masked details. |
| **F15.3** | Failed delivery recovery | 12 | WP12 | Planned | Retry only the failed recipient without repeating successful deliveries, calls, bookings, or charges; cap retries & escalate remaining failures to staff. |

### F16 · Plans, usage and spending

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F16.1** | Plan details | 11 | WP08 | Planned | Show Owner the active model (Growth subscription or Flex), features, fee/rate, trial expiry & billing dates; 1 open subscription per business; count active members (incl. Owners, excl. Platform ops) against seat cap. |
| **F16.2** | Usage balance | 11 | WP08 | Planned | Show included, reserved, consumed, released & available minutes; explain every balance change with call/payment link; apply metering/rounding once; hold uncertain usage until reconciled. |
| **F16.3** | Spending controls | 11 | WP08 | Planned | Managers can lower spending caps & set low-balance owner alerts; block new unfunded promises while honoring existing reservations; keep active calls connected on unreserved depletion unless hard cap hit. |
| **F16.4** | Flex wallet | 11 | WP08 | Planned | Show access/number fee, per-minute rate, min recharge & validity; show posted, reserved & available INR; reserve before call/callback & settle actuals once; Owner-only recharges & model switches; compare Growth vs. Flex savings. |

### F17 · Invoices, payments and renewals

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F17.1** | Owner billing | 11 | WP08 | Planned · preview only | Owners can preview sample billing documents for printing. Real usage, dates, invoices, payments and cancellation terms still require billing integration. |
| **F17.2** | Payment gateway | 11 | WP13 | Planned | Owner-only Razorpay hosted checkout; show pending on return until verified; validate business, account, transaction, period, invoice, amount & currency; settle once per invoice & retry only after definitive failure. |
| **F17.3** | Renewal and payment failure | 11 | WP13 | Planned | Generate next period & invoice on renewal preserving agreed terms; on failure block new paid commitments & show grace; during grace run only pre-funded callbacks; keep billing/opt-outs/inbound fallback accessible. |
| **F17.4** | Cancel a subscription | 11 | WP13 | Planned | Show effective end date & lost features; allow withdrawal before cutoff; stop renewal at term end without auto-refund; retain history & route late payments to Finance. |
| **F17.5** | Wallet payments and model changes | 11 | WP13 | Planned | Owner prepaid recharge via hosted checkout; credit once per verified recharge; auto-recharge off; preserve funds across renewal/suspension; schedule model switches at future term boundary. |

### F18 · Platform administration and finance

Each feature appears under its first delivery phase. The phase column includes later work on the same ID. Phases 2, 7 and 8 reuse platform settings during employee setup and chat testing. Platform Admin manages policy, Operations verifies services and Finance manages commercial terms. [Role boundaries](#platform-admin-by-phase) apply to every row. [Manual checks](docs/06-planning/MANUAL_TESTING.md#platform-console-checks) are separate from implementation status.

#### Phase 1 · Business access and operations

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.1** | Service overview | 1, 11 | WP07 | Planned | Show business counts, readiness and masked summaries from F18.31 and F18.32 without opening customer conversations. In Phase 11 add subscription terms, monthly recurring revenue, gateway health and payment exceptions. Exclude test payments. |
| **F18.2** | Business onboarding and suspension | 1 | WP07 | Partial | Local signup creates an active business. The platform flow needs a pending business, first Owner invitation, email OTP, authenticator MFA, explicit acceptance and setup review. Preview impact before authorized suspension or restoration. Record the reason, preserve stop capture and keep payment status separate. |
| **F18.6** | Audit history | 1 | WP07 | Partial | PostgreSQL records signup, login, team & permission denials locally. Target: log all access, export, booking, restriction & billing changes with actor, timestamp, reason & outcome scoped by audit permission. |
| **F18.7** | Platform language catalog | 1 | WP04 | Planned | Platform Admin adds, enables, or disables calling languages (`te-IN`, `hi-IN`, etc.) with native/display names; show impacted businesses/lines/callbacks before disabling; keep untested languages off live calls. |
| **F18.8** | Invitation and import limits | 1 | WP07 | Missing | Platform Admin sets invitation/CSV preview expiry, max file size & row count with effective timestamps & audit history; keep expired items closed even if limits increase. |
| **F18.9** | Source and reason rules | 1 | WP07 | Planned | Platform Admin defines approved source record types, required evidence, mandatory safety/recovery reasons & regional profile (`+91`, IST, INR). |
| **F18.19** | Provider settings | 1 | WP12 | Missing | Platform Admin selects provider & verified account per service/env (masked account, health, languages, blockers); Ops verifies connections; Finance handles funding/settlement. |
| **F18.20** | Provider changes | 1 | WP12 | Missing | Check proposed connection, impacted businesses & effective time with reason; enable/pause/replace for new work while keeping historical calls/payments/bookings bound to original account. |
| **F18.21** | Global users | 1 | WP09 | Planned | Authorized Platform Admins can find an account by name or email, check its status, disable or restore access and revoke sessions. Show affected businesses first. Require a reason, protect the last administrator and record the decision. Business membership stays with the Owner. |
| **F18.22** | Platform RBAC | 1 | WP09 | Planned | Assign Platform Admin, Operations and Finance grants separately. Check the action, environment, current grant and MFA before access. Deny self-promotion and remove revoked access from open sessions. Platform grants alone never expose customer records. |
| **F18.31** | System health | 1, 10 | WP12 | Planned | Operations checks database readiness, worker activity and verified provider health by environment. Distinguish unknown, degraded and unavailable services. Add number and route checks in Phase 10. Never expose credentials or customer data. |
| **F18.32** | Incidents | 1, 10 | WP12 | Planned | Operations records impact, severity, owner, containment and recovery evidence. Keep unresolved work visible. In Phase 10, hold affected routes until verified recovery. Preserve stop capture and never replay uncertain calls automatically. |

#### Phase 3 · Text models and availability

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.10** | Voice and action availability | 3, 5, 9 | WP11 | Planned | Check which approved capabilities can run together for the selected language and environment. Enforce disclosures and evidence before text, tool use and speech. Use the catalogs in F18.23, F18.25, F18.26 and F18.27. A listed capability alone cannot authorize an action. |
| **F18.23** | AI models | 3 | WP11 | Planned | Approve text models by provider, environment and language. Set token, time and cost limits. Reject unavailable combinations and show the reason in employee setup. Keep past conversations tied to the model used. |

#### Phase 4 · Knowledge

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.24** | Knowledge settings | 4 | Deferred · RAG | Planned | Set allowed source types, document size and crawl limits, approved embedding models and indexing limits. Each business controls its documents, audience and approvals. Platform settings grant no access to source text or retrieved passages. |

#### Phase 5 · Tools and escalation

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.11** | Transfer and escalation limits | 5 | WP11 | Planned | Platform Admin sets transfer attempt, wait-time & escalation ceilings; prevent unapproved response times from being promised. |
| **F18.25** | Tools | 5 | WP11 | Planned | Approve named tool versions, allowed actions, timeouts and confirmation rules. Separate reads from writes. Recheck the business and employee grant at execution and prevent a retried request from repeating a write. |

#### Phase 6 · Connectors

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.26** | Connectors and MCP | 6 | Deferred · Integrations | Planned | Approve connector and MCP versions, environments and maximum permissions. Each business authorizes its own account and narrower scopes. Block new use after revocation and preserve receipts without exposing secrets. |

#### Phase 9 · Voice

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.27** | Voices | 9 | Deferred · Voice | Planned | Approve voices by language, provider, tier and environment. Track pronunciation and speech checks separately from preview availability. Block unsupported voices and retain past selections in history. |

#### Phase 10 · Telephony and messaging

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.3** | Phone operations and supplier funds | 10 | Deferred · Voice | Planned | Platform Ops monitors verification, blocks & line rentals; Finance tracks supplier balances & replenishment caps; failed customer payment never auto-releases a rented line; pause affected promises if supplier funds uncertain. |
| **F18.12** | Messaging availability | 10 | WP10 | Planned | Keep booking WhatsApp messages off unless channel approved; publish approved templates per language; withdraw unavailable templates without affecting bookings. |
| **F18.13** | Callback limits | 10 | Deferred · Voice | Planned | Platform Admin sets route windows, traffic ceilings, max attempts, min spacing & retry periods; show affected pending callbacks without rewriting existing agreements. |

#### Phase 11 · Billing and finance

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.4** | Payment reconciliation | 11 | WP13 | Planned | Finance compares invoices, wallet orders, attempts, charges, fees & settlements against original merchant account; deduplicate notices; quarantine surplus charges without granting extra service. |
| **F18.5** | Refund reconciliation | 11 | WP13 | Planned | Finance matches provider-managed refunds (pending/unknown/succeeded/failed) to original capture within refundable balance without offering console refund initiation. |
| **F18.16** | Approved plan terms | 11 | WP13 | Planned | Platform Finance sets pricing, included features, trials, seats, allowances, metering/rounding & spend ceilings; keep supplier costs separate. |
| **F18.17** | Gateway connection | 11 | WP13 | Planned | Platform Admin selects gateway per environment; Platform Ops verifies merchant account; separate test vs. live collections & hide credentials. |
| **F18.18** | Renewal and grace rules | 11 | WP13 | Planned | Platform Finance sets grace conditions, end time & cancellation cutoff; permit only pre-funded work during grace; separate voluntary cancellation, suspension & failed renewal. |
| **F18.28** | Subscriptions | 11 | WP13 | Planned | Finance inspects accepted plan versions, effective dates, changes, renewal, grace and cancellation history. Keep previous terms intact. Business Owners manage their own subscription choices. |
| **F18.29** | Wallets | 11 | WP13 | Planned | Finance reviews balances, reservations and usage against the ledger. Require separate authority, a reason and one receipt for each permitted adjustment. Never edit balances directly or grant credit twice. |
| **F18.30** | Invoices | 11 | WP13 | Planned | Finance reviews invoice lines, taxes, billing periods, payment references and outstanding amounts. Link corrections and refunds to the original invoice. Separate test and live records and restrict each Owner to their own business. |

#### Phase 12 · Reporting and alerts

| ID | Sub-feature | Phase | Work Package | Status | Key Requirements & Acceptance Criteria |
|---|---|---:|---|---|---|
| **F18.14** | Reporting rules | 12 | WP12 | Planned | Platform Admin sets comparison periods, evidence & quality rules; preserve original cohort definitions & protect live totals from test activity. |
| **F18.15** | Alert and delivery rules | 12 | WP12 | Planned | Keep urgent safety/service alerts active regardless of quiet hours; limit internal destinations & retry caps; keep failed deliveries visible until reviewed. |

---

### Chat-ready employee

**First goal.** A manager tests one saved employee from the first question to a verified demo booking using one approved model, one set of business facts, one isolated lead and one calendar. Follow the [tasks by phase](FEATURE_LIST.md#chat-ready-employee).

| Learner message | Expected behavior |
|---|---|
| “Do you teach Excel on weekends?” | Answer from approved course description (`F07.2`). Show source to tester. |
| “How much is it?” | Remember course (`F07.6`). Check current fee and currency (`F07.5`). Offer staff help if missing. |
| “Can I attend a demo tomorrow?” | Confirm date & time zone. Offer only open slots from calendar (`F12.1`). |
| “The first one. Actually, the later one.” | Repeat corrected time. Wait for fresh confirmation without creating an event. |
| “Yes, book that one.” | Verify single matching event & lead update (`F12.2`). If pending, explain which step is pending. |

## Required workspace flow

**Workspace → AI employees → Calling → Leads → Conversations → Performance → Export or follow up**

### Set up the workspace

1. **Numbers & channels** — Request a managed number (`F03.3`), check verification, assignment, channels and readiness (`F03.4`).
2. **Credits & billing** — Owner checks plan minutes or Flex wallet, reserved usage and spending limits (`F16.1`–`F16.4`).
3. **Settings** — Confirm business details, hours, languages, staff coverage and calendar (`F03.1`, `F03.5`, `F12.1`).

### Create and assign an AI employee

Under **AI employees**, open **All employees** to search current or archived employees. **Hire an employee** starts [assistant setup](#f07--ai-assistant-setup). Choose **one mode per employee** (`Inbound`, `Instant`, or `Bulk`), choose supported languages and **Natural spoken**, edit **Call script**, configure **Voice** and **Outcomes**, test in text (`F08.1`), then test voice (`F07.7`) and publish (`F08.4`).

| Calling option | How it starts | What staff see |
|---|---|---|
| Incoming calls (`F09`) | Caller reaches approved number; route to assigned assistant or fallback. | Answer, booking, transfer, missed call or unresolved work. |
| Requested callbacks (`F11.1`–`F11.9`) | Customer requests specific purpose & time; recheck permission before dialing. | One active promise per enquiry, owner, due time and result. |
| Instant leads (`F11.10`) | New lead from enabled source with evidenced "call now" request triggers 1 immediate attempt. | Result or specific hold; missing permission never starts a call. |
| Bulk campaigns (`F11.11`) | Upload/select batch, choose Bulk employee, preview exclusions & launch explicitly. | Progress, per-lead results, pause/resume/cancel with per-attempt rechecks. |

## User roles

| Where | Roles |
|---|---|
| Platform console | [Platform Admin](#platform-admin-by-phase) · [Platform Operations](#platform-operations-by-phase) · [Platform Finance](#platform-finance-by-phase) |
| One business | [Business Admin](#business-admin-by-phase) ([Business Owner](#business-owner-by-phase) & [Manager](#manager-by-phase)) · [Sales Representative](#sales-representative-by-phase) · [Reviewer](#reviewer-by-phase) |
| Phone | [Customer or caller](#customer-by-phase) |
| Restricted actions | [Separate permissions](#separate-permissions-by-phase) |

### Phase 1 access today

For local testing, use email/password, one business at a time and existing roles. The running API requires PostgreSQL. With the [current schema](backend/db/schema.sql), business accounts, manual leads, callback assignments, private notes and employee drafts survived an API restart and fresh login. See [automated evidence and limits](docs/06-planning/PROJECT_STATUS.md#browser-regressions). The [restart check](docs/06-planning/MANUAL_TESTING.md#standalone-employee-persistence) passed with authentication and employees in the same PostgreSQL database. Production sign-in closes public signup and enforces [Sign-in by role](#sign-in-by-role).

**WP02 · Implementation complete, review pending.** All six callback fixes passed local automated checks on 2026-12-26. Follow the [WP01 and WP02 walkthrough](docs/06-planning/MANUAL_TESTING.md#wp01-and-wp02-manual-testing) for account setup and expected outcomes. The [14 regressions](docs/06-planning/MANUAL_TESTING.md#wp02-regressions) cover these fixes. Feature labels still reflect the full product scope. [Independent QA, technical review and your manual approval](PROGRESS.md#manual-test-results) remain pending.

### Current access and planned roles

Restricted review uses a Staff membership with `review_only`. It gives no general sales access. Owner-only team administration and Manager-only manual entry and CSV review have separate checks. Employee Test chat currently matches text and cannot run live actions.

The [current permission list](shared/contracts/src/auth.ts) defines four roles and 19 permissions:

| Current role | What the local permission list allows | What still needs proof |
|---|---|---|
| Platform Admin | Sign in to platform console (admin pages are placeholders). | Separate Operations and Finance duties, privileged MFA and scoped platform access. |
| Owner | Read/edit employees, run Test chat, manage team & billing settings, read all business leads. | Narrow customer/editor access to explicit duties; billing permission alone must never reveal sales data. |
| Manager | Read/edit employees, use Test chat, read team details and manage leads. | Check delegated staff changes, source approval, publishing, routing and connector rights separately. |
| Staff | Assigned lead access, task permissions and limited dashboard, call and settings access. | Independent assignment review remains open. Keep Sales Representative and Reviewer rights distinct. |

## AI employee permissions

An AI employee is a business resource and never inherits the editor’s account or caller’s permissions:

- **Phases 1–2:** Stays inactive until approved; staff role gives no right to impersonate a customer or another employee.
- **Phases 3–4:** Answers only from approved, current material for the permitted audience.
- **Phases 5–6:** Reads only permitted records; writes require explicit grant, proof, and confirmation; never exposes secrets.
- **Phase 7:** Clears private details and confirmations on speaker or business change.
- **Phases 8–9:** Uses isolated test destinations; material changes invalidate prior approvals.
- **Phase 10:** Checks consent, stops, hours, funding and handoff readiness at dispatch; accepts stops without verification.
- **Phases 11–12:** Stays within funded limits; never settles payments, raises caps, exports records or self-publishes.

## Sign-in by role

| Role | Sign-in required |
|---|---|
| Platform Admin, Platform Operations, Platform Finance | [Email OTP (`F01.1`)](#f01--sign-in-and-workspace-access) and [authenticator app MFA (`F01.5`)](#f01--sign-in-and-workspace-access) |
| Business Owner | Email OTP and authenticator app MFA |
| Manager, Sales Representative, Reviewer | Email OTP |
| Customer or caller | No workspace login. [Caller verification (`F09.3`)](#f09--incoming-calls-and-human-help) is separate. |

## Providers by phase

See [account setup, approvals and costs by phase](docs/05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) and [costs by phase](docs/06-planning/COSTS.md#provider-budget).

| Phase | Service | What the platform controls |
|---|---|---|
| 1 · Business foundation | Resend | Verified sender per environment for OTP, invitations & access notices. |
| 2 · AI employee management | ReachOut & PostgreSQL | Business drafts without phone line, AI key or paid plan. |
| 3 · LLM and text chat | Approved text LLM adapter | Streaming, language support, privacy, timeouts, tokens & cost. |
| 4 · Knowledge base and RAG | Private object storage & PostgreSQL search (`pgvector`) | Citations, expiry & tenant filters. |
| 5 · Tool calling and actions | ReachOut backend tools | Named operations, permissions, confirmations, retries & receipts. |
| 6 · Connectors, plugins and MCP | Google Calendar, pilot CRM & reviewed MCP tools | Isolated credentials, limited grants, field mappings & revocation. |
| 7–8 · Agentic RAG & testing | Existing model, retrieval & isolated test accounts | Bounded context/cost; exclude internal test spend from customer bills. |
| 9 · Voice integration | Sarvam (evaluate first) / Bolna | Speech recognition, LLM, voice & actions per language. |
| 10 · Numbers and telephony | Plivo India, Google Calendar, optional Meta WhatsApp Cloud API & carrier screening | Approved inbound/outbound lines, transfer routes, shared calendar & screening. |
| 11 · Wallet and billing | ReachOut ledger & Razorpay (Checkout + Subscriptions) | Usage/credit ledger, hosted checkout, mandates, refunds & reconciliation. |
| 12 · Analytics and optimization | Resend (alerts) & ReachOut results | Staff email alerts; urgent in-app alerts stay active if email fails. |

## Platform Admin by phase

Use [the 32 platform features](#f18--platform-administration-and-finance) within the current grant. Platform access alone gives no access to private leads, conversations, owner checkout, Operations or Finance actions.

| Phase | Platform Admin responsibility |
|---|---|
| 1 | Separate grants and account actions (F18.22, F18.21), audit decisions (F18.6), onboard businesses (F18.2) and view service summaries (F18.1). Configure languages, limits, policies and approved providers (F18.7–F18.9, F18.19–F18.20). |
| 2–4 | Apply the language catalog to employee drafts. Approve text models in Phase 3 and knowledge settings in Phase 4 (F18.10, F18.23–F18.24). |
| 5–8 | Approve tools and escalation bounds in Phase 5, then connectors and MCP in Phase 6 (F18.10–F18.11, F18.25–F18.26). Recheck these grants during agent and chat acceptance. |
| 9–10 | Approve voice combinations (F18.10, F18.27), messaging and callback limits (F18.12–F18.13). Operations controls live route readiness. |
| 11–12 | Select the approved gateway and show service totals (F18.17, F18.1). Set reporting and alert rules (F18.14–F18.15). |

## Business Admin by phase

### Business Owner by phase
Controls membership (`F02`), billing (`F16`, `F17`), and delegation within one business. Ownership alone never grants access to sales records or content approval.

### Manager by phase
Runs daily work (`F03`–`F15`): business setup, leads, imports, tasks, AI employee drafts, knowledge submissions, calling rules, campaigns, and reports. Cannot change platform limits or owner billing.

### Sales Representative by phase
Works only on assigned enquiries, tasks and appointments (`F04.3`–`F04.5`, `F06.2`, `F11.1`–`F11.8`, `F12.2`–`F12.6`, `F13.2`). Access ends when assignment ends; private notes, transfer reasons and backup names stay hidden.

### Reviewer by phase
Reviews quality using masked summaries and flags disputed outcomes (`F13.3`). Cannot edit customer records, verify callers, restore permissions, or export data.

### Customer by phase
Interacts by phone without a staff account (`F09`, `F10`, `F11`, `F12`). Public answers and sales stops need no identity check; private history and booking changes require caller verification (`F09.3`).

### Platform Operations by phase
Checks system health and manages incidents in Phases 1 and 10 (F18.31–F18.32). Verifies connections for F18.19–F18.20, line rentals and route readiness for F03.3, F03.4 and F18.3, and the Phase 11 merchant account for F18.17. Verification cannot change provider defaults.

### Platform Finance by phase
Checks supplier funding in Phase 10 (F18.3). In Phase 11 manages plan terms and grace rules (F18.16, F18.18), reviews subscriptions, wallets and invoices (F18.28–F18.30) and reconciles payments and provider refunds (F18.4–F18.5). No console refund initiation.

## Separate permissions by phase

| Phase | Permission | What it allows |
|---|---|---|
| 1 | Access recovery & audit (`F01.6`, `F18.6`) | Verify ownership before recovery; inspect permitted audit history without opening sales records. |
| 1 | Privacy review (`F13.4`) | Decide correction/deletion requests while preserving stop evidence. |
| 1 | Independent restoration review (`F10.5`) | Check fresh proof & scope before restoring a blocked number; no auto-restart. |
| 4 | Source approval (`F07.2`) | Approve/withdraw source versions, audiences, languages & expiry. |
| 5–6 | Connection & tool access (`F07.5`) | Grant connection setup, tool assignment, read & write separately. |
| 8, 10 | Content approval & publication (`F08.3`, `F08.4`) | Approve exact revisions & languages; release/pause/restore versions separately from route activation. |
| 5, 10 | Backup & incident coverage (`F06.4`) | Accept escalated work preserving deadlines; recovery operators verify evidence before releasing holds. |
| 10 | Caller verification (`F09.3`) | Authorized staff verify speaker, session & action; clear proof on expiry, transfer or speaker change. |
| 10, 12 | Outcome correction (`F13.3`) | Resolve flagged outcomes preserving original results. |
| 12 | Sales evidence & export (`F14.1`, `F14.3`) | Verify purchases; export filtered lists only with explicit permission & audit entry. |
| 12 | Delivery history & retry (`F15.2`, `F15.3`) | Inspect delivery logs and retry only failed internal recipients. |
| 11 | Financial decisions (`F18.4`, `F18.5`, `F18.16`, `F18.18`, `F18.28`–`F18.30`) | Manage plan terms, settlement & refund reconciliation separately from owner actions. |
