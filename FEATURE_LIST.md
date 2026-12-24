# ReachOut – Feature List

[Chat-ready employee](#chat-ready-employee) · [7 stages and 17 knowledge subtasks](#72-business-knowledge) · [Phase 1 access](#phase-1-access-today) · [12 phases](#employee-journey-by-phase) · [Current roles](#current-access-and-planned-roles) · [AI employee permissions](#ai-employee-permissions) · [Providers by phase](#providers-by-phase) · [Sign-in by role](#sign-in-by-role) · [Feature details](#1-sign-in-and-workspace-access) · [Permissions by delivery ID](PROGRESS.md#role-permissions-by-phase) · [Delivery and status](PROGRESS.md#phases)

## Built features by phase

The 36 entries cover 15 foundation items and 21 employee items across builds. See [current access](#phase-1-access-today) and the [106 delivery IDs](PROGRESS.md#phases). A saved setting does not mean a call, payment or external action has run.

### Phase 1 · Staff and leads

Items 5–14 describe earlier workflows. After password login, the current dashboard shows business and employee details. Leads and Tasks are placeholders. Recheck privacy and assignments when these workflows use the signed-in business.

| # | Feature | Current status | What works today and what remains |
|---:|---|---|---|
| 1 | Privacy | Retest blocked | Earlier tests cover the demo session. Reconnect assignments to active memberships and repeat the [F04 retest](docs/06-planning/MANUAL_TESTING.md#f04-privacy-retest). |
| 2 | Authentication | Partial | Email and password work locally. Email OTP, privileged MFA and recovery are missing. |
| 3 | Role-based access (RBAC) | Partial | Team and AI Employees check role and business. Assigned records, field privacy and delegated rights still need work. |
| 4 | Staff management | Partial | Owners add staff directly and change roles or status. Email invitations, acceptance and work recovery are missing. |
| 5 | Do not call | Fix required | Sales stops are recorded. Expired attempts and unrelated edits still need correction. |
| 6 | Call safety | Fix required | Attempt checks exist. Expiry and recovery need another test after correction. |
| 7 | Task assignment | Fix required | Reassignment exists. Verify ownership and visibility after an access change. |
| 8 | Assignment history | Fix required | Transfer records exist. History beyond five transfers still needs correction. Check who can see reasons. |
| 9 | Lead creation | Local | A manager can add a lead and review the saved enquiry. |
| 10 | CSV preview | Local | Review valid rows, rejected rows and duplicates before import. |
| 11 | CSV import | Local | Save a batch. Restart and retry checks still need manual confirmation. |
| 12 | Lead pipeline | Incomplete | List and stage views exist. Separate callbacks, permissions and speed remain open. |
| 13 | Enquiry timeline | Incomplete | Some activity is visible. Separate open promises and complete history still need work. |
| 14 | Dashboard | Verification pending | Today’s work needs comparison with the corrected pipeline and timeline. |
| 15 | Feature progress | Earlier snapshot | The fixed list remains in the project. The current signed-in router has no Progress page. |

### Phase 2 · AI employees

| # | Feature | Current status | What works today and what remains |
|---:|---|---|---|
| 16 | Employee sidebar | Built locally | Expand employee names, see the unarchived count and open a specific employee. |
| 17 | Employee overview | Built locally | View role, mode, setup steps and shortcuts. Live results and test calls are unavailable. |
| 18 | All employees | Built locally | Search by name, role or language. Filter by mode and view current or archived employees. |
| 19 | Hire an employee | Built locally | Use a template or brief, choose one mode, review the name and role, then open the new paused employee. |
| 20 | Instant mode | Settings saved | Choose a source, delay, hours and retries. New leads do not trigger calls yet. |
| 21 | Bulk mode | Settings saved | Describe the audience and set hours and retries. No list is dialled. |
| 22 | Inbound mode | Settings saved | Set business hours and after-hours handling. No verified number routes calls yet. |
| 23 | Call script | Draft editor built | Edit the opening, instructions, questions, objections and closing. Rehearse displays text only. |
| 24 | Training | Settings saved | Save FAQs, notes, examples, links and PDF names. Links are not fetched and documents are not uploaded. |
| 25 | Actions | Settings saved | Select transfer, booking, API request, webhook, WhatsApp, SMS and CRM actions. None execute. |
| 26 | Outcomes | Settings saved | Define labels, captured fields and a hot-lead rule. Automatic extraction and qualification are pending. |
| 27 | Voice settings | Settings saved | Choose a sample voice, background preset and volume. Preview files stay on the device. |
| 28 | Language settings | Settings saved | Choose primary and secondary languages and Natural spoken. Platform approval and speech checks remain open. |
| 29 | Employee settings | Settings saved | Save name, role, duration, silence timeout, fallback and number or recording requests. No line or recording is activated. |
| 30 | Archive and restore | Built locally | Archive removes the shortcut for the business. Restore from All employees without losing settings. |
| 31 | Database persistence | Verified locally | Employee drafts survive sign-out and a local server restart. Standalone PostgreSQL verification is pending. |
| 32 | Business isolation | Verified locally | Owners and managers share their business’s drafts. Other businesses and unauthorized roles are denied. |
| 33 | Configuration history | Partial | Changed drafts retain revisions. Reset restores the original setup. Comparing or publishing historical versions is pending. |
| 34 | Automatic saving | Verified locally | Valid edits save automatically. A stale edit is rejected. Retry or reload saved changes after a failure. |
| 35 | Test chat | Built locally | Match saved text, see source labels and response time, try scripts and check the stop flag. Read small TXT, Markdown and CSV files into notes. [Phase 4](#72-business-knowledge) covers approved evidence. |
| 36 | Connectors | Settings saved | Initially limited curated connector tab (`google_calendar`, `gmail`, `zoho_crm`, `hubspot`, `custom_webhook`) with SSRF-safe HTTPS webhook validation and draft persistence. Live OAuth and external execution remain pending. |

## Employee journey by phase

The build order starts with real text conversations before speech. Retrieval-augmented generation (RAG) lets the employee find approved information before answering. A tool reads a current record or asks the backend to perform a permitted action. A connector links that tool to a particular service.

| Delivery phase | What you can configure or use | What you should be able to check |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Set up a business, protect staff and customer information and check assigned work. | Add or import leads, record consent and stops, then compare the dashboard, task owner and timeline. |
| [2 · AI employee management](PROGRESS.md#phase-2) | Hire multiple employees, even in the same mode. Set name, role, personality, boundaries, instructions and default language. | Select Instant, Bulk or Inbound once. Edit, reopen, archive or restore the right employee without changing another. |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Choose an approved language model, describe the job and supply business context. Ask questions and see the answer as it arrives. | Continue a conversation or start fresh. Check response time, usage, cost, errors and the fallback when an answer is missing. |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Start with [FAQs and notes](#72-business-knowledge), then add PDFs, Word files, websites and internal documents. Choose who can use each source and when it expires. | Review extracted sections, indexing status, duplicates, sources and missing answers. Replace, withdraw or re-index a document. Try the same question again. |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Give each employee specific read or write permissions. Read current prices, lead details, booking status and free slots. | Confirm important changes before saving a lead, updating a task, scheduling a callback or booking. Check the receipt or pending result. Respect opt-outs immediately. |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | Start with one calendar. Add a pilot CRM after the calendar check. Select approved tools per employee and map the fields they need. | Test access, review activity and failures, then disconnect. Apply the same limits to approved plugins and Model Context Protocol (MCP) tools. |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Use a policy answer and a live lookup in one conversation. Ask for missing details or a person when evidence is insufficient. | Remember verified preferences and commitments. Clear private context when the speaker changes. Correct a choice before confirming it. |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Test one saved version in each language using real model replies and isolated records. Review sources, timing, cost, tool results and failures. | Compare versions, report mistakes, rerun failed cases and record approval for text. A changed version needs fresh review. |
| [9 · Voice integration](PROGRESS.md#phase-9) | Speak to the same employee in the browser. Select a voice, check pronunciation, interrupt or switch languages. | Review response delay, silence, noise, recognition errors and spoken confirmations before phone tests. |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) | Connect a verified number and an approved version. Test on a staff line. Check inbound calls and staff transfers before requested callbacks, Instant leads and Bulk campaigns. | Review history, bookings, missed calls and outcomes. Pause or roll back without losing commitments. Block unauthorized or unfunded calls. |
| [11 · Wallet and billing](PROGRESS.md#phase-11) | Choose approved subscription or pay-as-you-go terms. Review wallet funds, included minutes, holds and limits. | Reconcile usage, checkout, invoices, taxes, renewal, cancellation and refunds. Distinguish a payment attempt from verified credit. |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | Compare employee versions, leads, outcomes, tool failures, unanswered topics, call quality and conversions. | Review cost per call, cost per conversion and profit margin. Investigate failed alerts. Approve and retest improvements before release. |

**Status.** Phases 1 and 2 have partial local implementations. Local Test chat can cite saved text and detect a stop request. Connector choices save with the draft. The full workflows in Phases 3–12 remain planned. The [existing editor](#phase-2--ai-employees) already saves some of their inputs. See the [manual checks](docs/06-planning/MANUAL_TESTING.md#saved-employee-checks) and [release evidence](docs/06-planning/PROJECT_STATUS.md#employee-build-evidence).

### Chat-ready employee

**First goal.** A manager tests one saved employee from the first question to a verified demo booking. Use one approved model, one set of business facts, one isolated lead and one calendar. No phone number, voice service or customer wallet is needed. Follow the [tasks by phase](PROGRESS.md#chat-readiness).

**Available today.** Test chat finds words in saved training entries, shows matching sources and flags some stop phrases. It does not yet use conversation history to reason about follow-ups. A saved connector cannot check a slot. The following steps are planned.

#### [Phases 1 and 2](PROGRESS.md#phase-2) · Choose the right employee
- Sign in to the test business. Open a paused employee and check the job, language, allowed topics and saved version.
- Keep messages and sources private to the authorized tester, business and employee. A fresh conversation starts without another learner’s details.

#### [Phase 3](PROGRESS.md#phase-3) · Hold a conversation
- Ask a question and see the answer arrive. Ask a follow-up without repeating the course name.
- Correct a preference or switch language. The employee should use the correction, ask about missing details and explain when the service is unavailable.

#### [Phase 4](PROGRESS.md#phase-4) · Answer from business knowledge
- Add an FAQ and a course document to the [business knowledge library](#72-business-knowledge). Review which sections the employee may use and who can see them.
- Ask the same question two ways. Check the passage behind the answer. Withdraw it and check that the employee asks for help instead of repeating the old answer.

#### [Phase 5](PROGRESS.md#phase-5) · Check live information
- Use a current record for a fee, booking or available time. A brochure can describe a course but cannot prove a place is free.
- Repeat the exact proposed change and ask for confirmation. Stop sales immediately on request. Offer a person when the request exceeds the employee’s authority.

#### [Phase 6](PROGRESS.md#phase-6) · Book through one calendar
- Connect a dedicated Google Calendar for testing. Show free times without revealing other bookings.
- Check the chosen time again after confirmation. Show a booking reference only after the calendar confirms it. Keep uncertain results pending. Test additional connectors separately.

#### [Phase 7](PROGRESS.md#phase-7) · Complete the enquiry
- Move from a course question to a booking in the same conversation. If the learner changes the time, cancel the old confirmation and ask again.
- Save the confirmed result against the correct test lead. Distinguish interested, callback requested, pending and booked. Never treat a stop flag as proof that future calls were blocked.

#### [Phase 8](PROGRESS.md#phase-8) · Review and approve
- Compare expected and actual answers in each enabled language. Inspect the supporting source, action result, timing and test cost.
- Repeat mistakes after a correction. Record the decision for this version only. Keep speech, staff calls and release approval separate.

#### [Phases 9–12](PROGRESS.md#phase-9) · Continue after chat approval
- Repeat the same conversation with browser speech and then an approved staff number. Check interruptions, recognition errors and handoff.
- Keep staff test costs separate from customer charges, lead conversions and performance reports.

### Employee workspace

- **Phase 2** · Open Overview, the chosen mode and Settings. Keep numbers, funds and shared connections at business level. Assign only the permitted resources to each employee.
- **Phases 3–5** · Use Instructions, Model, Test chat, Knowledge, Tools and Actions. Keep sources, script and approved claims separate.
- **Phases 6–8** · Use Connectors, Memory, Outcomes, Versions and test results. Review proposed actions, saved results, source references and unresolved issues together.
- **Phases 9–12** · Use Voice, Calling and Analytics. Show number readiness and permitted spending limits. Keep wallet management and payments with authorized business staff.

### Example conversation to verify

Use a fictional Weekend Excel course, approved test facts and an isolated calendar. These are [acceptance cases](docs/06-planning/MANUAL_TESTING.md#chat-acceptance).

| Learner message | Expected behavior |
|---|---|
| “Do you teach Excel on weekends?” | Answer from the approved course description. Show the source to the tester. |
| “How much is it?” | Remember the course. Check its current fee and currency. If the record is missing, offer staff help. |
| “Can I attend a demo tomorrow?” | Confirm the intended date and time zone. Offer only open slots returned by the calendar. |
| “The first one. Actually, the later one.” | Repeat the corrected time. Wait for fresh confirmation without creating an event. |
| “Yes, book that one.” | Verify a single matching event and lead update. If a step is pending, explain exactly which one. |

## Required workspace flow

**Workspace → AI employees → Calling → Leads → Conversations → Performance → Export or follow up**

This is the required customer journey across releases. Use the [phase checks](PROGRESS.md#workspace-flow-checks) to see when each part can be tested. A business can start with any one approved call path. It never has to run a campaign to receive calls. A manager can build and test a draft before connecting a number. A paid customer call requires verified funds and limits.

### Set up the workspace

1. **Numbers & channels** — In Settings → Phone & access, request a managed number. Check verification, assignment, enabled channels and readiness for each direction. Show who can resolve a blocker.
2. **Credits & billing** — The Business Owner checks available plan minutes or the Flex wallet, reserved usage and spending limits. On Flex, show the rate and estimated calling time. Add funds through approved checkout and update the balance after payment verification. Other staff see only the readiness or spending details they may access.
3. **Settings** — Confirm business details, hours, languages, staff coverage and the calendar. **Developers** is optional. Once approved, authorized staff can connect a lead source by API or webhook and check delivery of result notifications. Manual setup works without an integration.

### Create and assign an AI employee

Under **AI employees**, open **All employees** to search current or archived employees. The sidebar count includes all unarchived employees, even when paused. **Hire an employee** starts [assistant setup](#7-ai-assistant-setup). Select a name to edit its draft. A business can have multiple employees in the same mode. Published versions, live status and assignment details are planned.

Choose **one mode per employee**. **Inbound** answers a number. **Instant** responds to an authorized new lead. **Bulk** works through an approved list. All three modes are in V1. Assign one employee at a time to each number route, Instant source or Bulk campaign. Requested callbacks are separately approved follow-ups. A language switch never changes the mode.

Choose a supported language and the **Natural spoken** setting. Start from a template or write a brief. Choose **Continue**, enter the employee’s name and review the role and instructions. Choose **Create employee**. Edit the opening and steps in **Call script** and configure **Voice** and **Outcomes**. Test the employee in text using approved knowledge and tools. Resolve failures before testing voice, then verify the phone route and publish the reviewed version. Check each direction independently. A draft may remain incomplete.

### Choose a call path

| Calling option | How it starts | What staff see |
|---|---|---|
| Incoming calls | A caller reaches the approved number. Route to its assigned assistant or the agreed fallback. | Answer, booking, transfer, missed call or unresolved work. |
| Requested callbacks | The customer requests a specific purpose and time. Confirm the promise and recheck permission before dialing. | One active promise per enquiry, its owner, due time and result. |
| [Instant leads](#1110-instant-leads) | In V1, a new lead from an enabled source with a verified request to call now triggers one immediate attempt through the callback checks. | Show the result or the specific hold. A later request stays scheduled. Missing permission never starts a call. |
| [Campaigns](#1111-bulk-campaigns) | Upload or select a batch, choose a Bulk employee and review eligible and excluded enquiries with reasons. Require explicit launch. | Show progress and per-lead results. Allow pause, resume and cancel for remaining work. Recheck each attempt, including after resume. |

Saving a lead or importing a CSV never authorizes a call. Every outbound path must check purpose, consent, stops, agreed time, route, attempt limits and available funding before dialing. Prevent duplicate calls across paths. Resolve uncertain attempts before retrying.

### Review results and follow up

1. **Leads & Results** — Open the [lead pipeline](#44-lead-pipeline). Switch views, inspect a card and open its enquiry timeline. A missed attempt must leave earlier answers and open promises intact.
2. **Conversations** — Open [Calls](#131-find-a-call) from the enquiry. Review the call log, captured answers, outcome evidence and interaction history. Show a transcript only when authorized and available.
3. **Performance** — Open [Reports](#145-quality-and-cost) to compare outcomes and usage by assistant. Follow a permitted result back to its call and enquiry.
4. **Export or follow up** — Export the authorized filtered lead list, or assign the next task with an owner and due date. Schedule a callback only on request. Return to the same filtered view and check the saved next action.

## User roles

The product uses real accounts and saved business records. Show missing setup or pending results clearly. No simulation mode or sample results appear in the workspace.

| Where | Choose a role |
|---|---|
| Platform console | [Platform Admin](#platform-admin-by-phase) · [Platform Operations](#platform-operations-by-phase) · [Platform Finance](#platform-finance-by-phase) |
| One business | [Business Admin](#business-admin-by-phase) covers [Business Owner](#business-owner-by-phase) and [Manager](#manager-by-phase). Other staff roles are [Sales Representative](#sales-representative-by-phase) and [Reviewer](#reviewer-by-phase). |
| Phone | [Customer or caller](#customer-by-phase) |
| Restricted actions | [Separate permissions](#separate-permissions-by-phase) for specific decisions |

These are the intended permissions. Check the current business, assignment and action each time. A person can have different roles in different businesses. A role in one business gives no access to another. Earlier restrictions still apply in later phases. Always capture or immediately escalate a clear stop request. Never require caller verification for a stop.

### Phase 1 access today

**Keep the first login simple.** For local testing, use an email and password, one business at a time and the existing roles. Use test data only. Sign out before changing accounts. The default local setup loses accounts on API restart. Use PostgreSQL to check that the same account and memberships survive a restart.

**Upgrade the same account.** Keep the same user, business, employee drafts and assignments. Ask the user to verify again when the login method changes. Verify the invited or registered email with a code instead of a password. Add an authenticator only for privileged roles. Close public signup and require the [production sign-in rules](#sign-in-by-role) before customer access. Never use a password as a fallback when email delivery fails.

[Current status and missing work by ID](PROGRESS.md#authentication-and-rbac) · [Local checks](docs/06-planning/MANUAL_TESTING.md#local-access-checks)

### Current access and planned roles

The [current permission list](packages/contracts/src/auth.ts) defines four roles and 19 permissions. A permission can exist before the screen or service is ready. The production roles below are requirements.

| Current role | What the local permission list allows | What still needs proof |
|---|---|---|
| Platform Admin | A configured Platform Admin can sign in to the platform console. It has no business workspace. The admin pages are placeholders. | Separate Operations and Finance duties, privileged MFA and scoped platform access. |
| Owner | Read and edit employees, run Test chat, manage team and billing settings, and read all leads in the business. | Narrow customer and editor access to explicit duties. A billing permission alone must never reveal sales data. |
| Manager | Read and edit employees, use Test chat, read team details and manage leads. No billing or team write permission by default. | Check any delegated staff changes, source approval, publishing, routing and connector rights separately. |
| Staff | Assigned lead access, task permissions and limited dashboard, call and settings access. No employee editing or Test chat. | Retest assignment and field privacy. Keep Sales Representative and Reviewer rights distinct. |

A caller has no staff login. Check caller identity for private information and important changes. A business membership, a staff assignment and a verified caller are three different things.

## AI employee permissions

An AI employee is a business resource. It never inherits the editor’s account or the caller’s permissions. These are production rules. Current local Owner and Manager draft access does not prove that production grants, approvals or integrations work.

| Phase | Who decides | What the employee can do |
|---|---|---|
| 1–2 · Access and drafts | Platform Admin sets the available options. The Owner delegates within one business. Managers manage drafts. An Owner needs explicit employee editing rights in production. | Stay inactive until approved. A staff role alone gives no right to impersonate a customer or another employee. |
| 3–4 · Chat and knowledge | A permitted tester opens a private session. Managers submit facts and select audiences. A designated approver reviews the exact source version and audience. | Answer from approved, current material for that audience. Keep internal documents private. Ask for help if evidence is missing or conflicts. |
| 5–6 · Actions and connections | Platform Admin approves tool types. An authorized Owner connects or revokes a business account. A Manager assigns a subset to an employee. | Read only permitted records. Writing requires a separate grant, appropriate proof and confirmation for the exact change. Never expose account secrets or accept new permissions from a prompt. |
| 7 · Memory | The business sets allowed retention within platform limits. Staff see only the evidence allowed for their assignment. | Keep context within the permitted conversation. Recheck live facts. Clear private details and confirmations on speaker or business changes. |
| 8–9 · Testing and voice | Testers submit cases. A separate content approver signs off the revision and language. Reviewers can flag masked examples. | Use isolated test destinations. A change to approved content, model, voice or tools requires the affected checks again. |
| 10 · Calls | A publisher releases an approved version. A separately authorized operator controls its number, mode and route. | Check consent, stops, hours, funding and handoff readiness at dispatch. Accept a stop immediately, even before caller verification. |
| 11–12 · Money and results | Owner controls purchases. Finance reconciles payments. Operations handles service incidents. Managers see business reports. Export requires its own permission. | Stay within funded limits. Never settle payments, increase a cap, export records or publish an improvement on its own. |

An assigned representative can follow up on their own work. A Reviewer can flag an error without editing the record. A verified customer can confirm only their own permitted action. [Test each boundary by phase](docs/06-planning/MANUAL_TESTING.md#employee-journey-checks).

## Sign-in by role

[Phase 1](PROGRESS.md#sign-in-and-team-access) requires passwordless sign-in for production. The same rule applies through Phase 12. The configured email service delivers the code. Start with Resend. ReachOut verifies the code and checks the role for the selected workspace.

| Role | Sign-in required |
|---|---|
| Platform Admin, Platform Operations, Platform Finance | [Email OTP](#11-email-otp-login) and [authenticator app MFA](#15-authenticator-app-mfa) |
| Business Owner | Email OTP and authenticator app MFA |
| Manager, Sales Representative, Reviewer | Email OTP |
| Customer or caller | No workspace login. [Caller verification](#93-caller-verification) is separate. |

A manager in one business who owns another must complete MFA before entering the owner workspace. If the device is lost, use [MFA recovery](#16-mfa-recovery). See [checks for each phase](PROGRESS.md#sign-in-checks-by-phase).

## Providers by phase

Use **Platform Admin → Providers** to [choose an approved service](#1819-provider-settings) or [change a connection](#1820-provider-changes). The names below are the starting choices. See [account setup, approvals and costs by phase](docs/05-operations/THIRD_PARTY_APPS.md#accounts-by-phase). Operations handles credentials. Finance compares [costs by phase](docs/06-planning/COSTS.md#provider-budget). Savings must preserve customer access, call quality, privacy, bookings and payment terms.

| Phase | Service | What the platform controls |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Resend for email codes, invitations and access notices | Choose a verified sender for each environment. Keep login and authenticator checks in ReachOut. |
| [2 · AI employee management](PROGRESS.md#phase-2) | ReachOut and PostgreSQL | Save business drafts without a phone line, AI key or paid plan. |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Approved text LLM via a provider adapter | Test streaming, language support, privacy, timeouts, tokens and cost before adding speech. |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Private document storage and PostgreSQL search | Measure search quality first. Evaluate embeddings and pgvector when needed. Require citations, expiry and tenant filters. |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | ReachOut backend tools | Allow named operations only. Check permissions, confirmation, retries and receipts. |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | Google Calendar, one pilot CRM and reviewed MCP tools | Use isolated credentials, limited grants, field mappings, revocation and failure checks. No public marketplace. |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Existing model, approved retrieval and live tools | Bound context, calls, time and cost. Clear personal data on speaker change. |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Real model and isolated test accounts | Review the same scenarios by version and language. Exclude internal test spend from customer bills. |
| [9 · Voice integration](PROGRESS.md#phase-9) | Evaluate Sarvam first and compare Bolna | Choose the approved speech recognition, language model, voice and actions for each language. Check privacy, staff tests and handoff before use. |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Plivo India, Google Calendar and optional Meta WhatsApp Cloud API | Select the business’s approved inbound line, staff transfer route, shared calendar and messaging account. Keep confirmations off until separately approved. |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Approved outbound carrier and screening service | Choose the route for the approved purpose. Recheck consent, stops and screening before every attempt. Inbound approval alone cannot enable callbacks. |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | ReachOut usage and credit ledger | Show which supplier reported each cost. Changing a provider cannot change customer credits or accepted terms. |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | Razorpay hosted checkout | Choose one approved gateway for new checkouts per environment. Operations verifies the merchant account. Owners pay. |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Razorpay Subscriptions and reconciliation | Keep existing mandates, renewals, refunds and settlement checks with the original account. Finance resolves discrepancies. |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | Resend for permitted staff email alerts | Choose the approved sender. Keep urgent in-app alerts available even when email fails. Reports use saved ReachOut results. |

## Platform Admin by phase

Manage approved service rules across businesses. This role gives no access to private leads, conversations, owner checkout or specialist actions.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Manage [provider settings](#1819-provider-settings) and [changes](#1820-provider-changes). Create or restrict businesses, invite the first owner and check service status and permitted audit history. Manage the language catalog, invitation and import limits, regional rules, record types, evidence and protected reasons. | [18.1](#181-service-overview), [18.2](#182-business-onboarding-and-suspension), [18.6](#186-audit-history), [18.7](#187-platform-language-catalog), [18.8](#188-invitation-and-import-limits), [18.9](#189-source-and-reason-rules) |
| [2 · AI employee management](PROGRESS.md#phase-2) | Set platform limits and available languages. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Approve models, limits and disclosures. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Approve storage, embedding providers and models. Set file, crawl, retrieval and usage limits. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Approve tool types, timeouts and escalation limits. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | Approve adapters, tool versions and allowed scopes. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Set retention and agent limits. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Enforce test requirements. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | Approve speech services by language. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Check readiness and approved templates by language. Require separate authority for activation. Operations verifies connections. | [3.4](#34-call-readiness), [18.12](#1812-messaging-availability) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Set approved route windows, traffic ceilings, attempt limits, minimum spacing and retry periods. No override of stops. | [18.13](#1813-callback-limits) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | Control availability of Finance-approved models and inspect service limits. Finance applies approved plan terms. | [18.1](#181-service-overview), [18.16](#1816-approved-plan-terms) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | Select the approved checkout provider and view masked health. No merchant credentials, account verification or settlement decisions. | [18.1](#181-service-overview), [18.17](#1817-gateway-connection) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Review service exceptions and revenue summaries. No grace extensions or payment corrections. | [18.1](#181-service-overview), [18.18](#1818-renewal-and-grace-rules) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | Set measurement periods, evidence and quality rules. Protect urgent alerts and limit internal destinations and retries. | [18.14](#1814-reporting-rules), [18.15](#1815-alert-and-delivery-rules) |

## Business Admin by phase

The local build lets owners and managers edit employee drafts. Production grants for editing, connecting services, approval and publication are separate. Ownership alone never grants access to private conversations.

Business Admin groups two roles in one business. Ownership alone gives no access to sales records. A manager can administer non-owner staff only when the owner delegates that work. Neither role can change platform limits.

**Example.** If the platform permits three callback attempts, a manager can choose two. A refusal, stop or missing approval still blocks the call. These numbers illustrate the rule.

### Business Owner by phase

Control membership and subscription decisions. Customer work and content approval require their own permissions.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Accept the first invitation. Invite staff, delegate limited access, manage roles and access reasons, transfer work on removal and protect the last owner. Ownerless recovery needs authorization. | [2.1](#21-staff-invitations), [2.2](#22-roles-and-team-changes), [2.3](#23-staff-removal-and-recovery), [2.4](#24-staff-reason-lists) |
| [2 · AI employee management](PROGRESS.md#phase-2) | Use local draft access. Production editing needs an explicit grant. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Review permitted spend. No private chats by default. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Delegate source management only within the business. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Authorize business access within delegated scope. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | Authorize or revoke business connections with a grant. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Manage permitted retention policy only. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Approval needs a separate grant. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | No automatic voice approval. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Supply business verification details and see masked setup status. The provider decides verification. Only Operations can assign a number. | [3.3](#33-managed-phone-number), [3.4](#34-call-readiness) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | No automatic access to the callback queue or scheduling controls. | [11.6](#116-pause-and-resume-calling), [11.9](#119-callback-rules) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | Choose an approved model. Review usage, seats, reserved minutes or funds, wallet history and alerts. See [Flex](#164-flex-wallet). | [16.1](#161-plan-details), [16.2](#162-usage-balance), [16.3](#163-spending-controls) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | Review and print invoices and receipts. Pay invoices or recharge Flex through hosted checkout, check status and retry a confirmed failure. | [17.1](#171-owner-billing), [17.2](#172-payment-gateway) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Approve a future model change, check renewal and grace, schedule cancellation or withdraw it before cutoff. No grace extension or refund initiation. | [17.3](#173-renewal-and-payment-failure), [17.4](#174-cancel-a-subscription) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | No automatic access to customer-level reports or exports. | [14.3](#143-filters-and-test-results) |

### Manager by phase

Run daily work in the selected business. A task owner is the person responsible for a task. That assignment gives no Business Owner permissions.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Set the profile, hours, holidays, offer, fees, languages, default assignee, source accounts, purposes and transfer reasons. Check setup, add or import leads, handle complaints, assign tasks and review transfer history. | [2.4](#24-staff-reason-lists), [3.1](#31-business-profile), [3.2](#32-setup-checklist), [3.5](#35-business-languages), [4.1](#41-add-a-lead), [4.7](#47-lead-sources), [4.8](#48-enquiry-purposes), [5.3](#53-save-and-recover-an-import), [6.3](#63-assignment-and-transfer-history), [10.2](#102-refusals-and-complaints) |
| [2 · AI employee management](PROGRESS.md#phase-2) | Hire, scope, archive and restore drafts. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Set the job and test the selected model. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Submit sources, set audiences, assign eligible employees and request approval. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Choose tools, confirmations and staffed fallback. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | Map permitted fields and assign approved tools. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Select permitted context and qualification rules. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Run cases and submit a version. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | Choose a voice and repeat approved scenarios. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Select the published Inbound employee for the approved route. Check readiness, map menu digits, set staffing, working days, duration and buffers. Oversee bookings. Opt into approved messages subject to customer consent. | [3.4](#34-call-readiness), [9.2](#92-language-choice-and-switching), [12.1](#121-shared-calendar), [12.5](#125-whatsapp-confirmation) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Narrow hours, exclude holidays, set time steps, attempts, spacing, retry windows and late alerts. Link Instant sources and manage Bulk campaigns within this business. Review exclusions. Pause or resume the business queue within current limits. | [11.4](#114-check-whether-a-call-can-proceed), [11.6](#116-pause-and-resume-calling), [11.7](#117-retry-and-uncertain-results), [11.9](#119-callback-rules), [11.10](#1110-instant-leads), [11.11](#1111-bulk-campaigns) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | Monitor permitted wallet spend. No recharge. Set a lower spending cap and the threshold for warning the owner. No plan changes or owner billing access. | [16.3](#163-spending-controls) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | No invoices, receipts or checkout. | [17.1](#171-owner-billing), [17.2](#172-payment-gateway) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Handle unresolved work assigned to staff. No renewal, cancellation, grace change or refund. | [17.3](#173-renewal-and-payment-failure), [17.4](#174-cancel-a-subscription) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | Filter reports by date, source, workflow, owner and language. Compare outcomes, quality and costs. Choose optional recipients and quiet hours. Export needs separate approval and permission. | [14.2](#142-conversion-funnel), [14.3](#143-filters-and-test-results), [14.4](#144-attribution-and-comparisons), [14.5](#145-quality-and-cost), [15.1](#151-in-app-alerts) |

## Sales Representative by phase

Work only on assigned enquiries, tasks and appointments. Access ends when the assignment ends. Private notes, transfer reasons, named transfer history and backup names stay hidden.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | See assigned work, deadlines, pipeline and timeline. Accept tasks, request reassignment, record allowed evidence and capture stops. No lead creation, CSV import, team changes or direct reassignment. | [4.3](#43-customer-details), [4.4](#44-lead-pipeline), [4.5](#45-enquiry-timeline), [6.1](#61-todays-dashboard), [6.2](#62-staff-tasks), [6.3](#63-assignment-and-transfer-history), [10.3](#103-stop-sales-calls) |
| [2 · AI employee management](PROGRESS.md#phase-2) | No employee editing. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | No unrestricted chat history. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Use approved answers within assigned work. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Accept assigned tasks with minimum context. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | No connection setup. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | See assigned summaries only. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Assist in assigned tests only. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | Participate in approved speech checks. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Handle assigned missed calls and bookings. Check permitted call details and record attendance with evidence. Private actions need valid verification. | [9.3](#93-caller-verification), [9.6](#96-missed-calls-and-service-interruptions), [12.2](#122-book-a-demo), [12.4](#124-move-or-cancel-a-demo), [12.6](#126-attendance), [13.2](#132-call-summary) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Record, change or cancel an evidenced request and resolve its agreed purposes. No Instant source changes, campaign launch or forced dial, retry or queue override. | [11.1](#111-record-a-request), [11.3](#113-change-or-cancel-a-callback), [11.4](#114-check-whether-a-call-can-proceed), [11.8](#118-resolve-outstanding-promises) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | No plan, usage or spending controls. | [16.1](#161-plan-details) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | No invoices or payments. | [17.1](#171-owner-billing) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Handle only assigned outstanding commitments. No subscription or finance decisions. | [17.3](#173-renewal-and-payment-failure) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | See assigned follow-up and permitted alerts only. No business-wide reports, export or delivery replay by default. | [6.2](#62-staff-tasks), [15.1](#151-in-app-alerts) |

## Reviewer by phase

Review quality using masked information. This is a product role. The project’s QA and technical review teams have separate delivery duties.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Use the invited account and selected business. No lead list, private timeline, imports, team changes or task ownership. Escalate a reported stop immediately. | [1.3](#13-role-based-access), [10.3](#103-stop-sales-calls) |
| [2 · AI employee management](PROGRESS.md#phase-2) | No employee editing. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Review permitted masked examples. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Flag errors in permitted evidence. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Check masked outcomes. No execution. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | No credential or destination access. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Flag unsupported conclusions. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Review masked evidence. No approval by role. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | Flag language and pronunciation errors. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Read masked call summaries and flag a disputed answer or outcome. Corrections require separate authority. No private history, booking changes or caller verification. | [13.1](#131-find-a-call), [13.2](#132-call-summary), [13.3](#133-quality-review) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Flag a disputed callback outcome in masked history. No scheduling, dispatch, retry or permission restoration. | [13.3](#133-quality-review), [10.5](#105-renewed-permission) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | No plan or spend controls. | [16.3](#163-spending-controls) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | No invoice, checkout or payment review. | [17.1](#171-owner-billing) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | No subscription, refund or reconciliation actions. | [18.4](#184-payment-reconciliation), [18.5](#185-refund-reconciliation) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | Flag quality issues within review scope. No purchase verification, customer export or delivery retry. | [14.1](#141-verified-sales), [14.3](#143-filters-and-test-results), [15.3](#153-failed-delivery-recovery) |

## Customer by phase

Interact by phone without a staff account. Public questions and a sales stop need no identity check. Require proof for private history and personal changes, including on a shared phone.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Give or withdraw permission, refuse an offer, report a wrong number or complaint, stop sales calls and request correction or deletion. A new request cannot clear a stop. | [10.1](#101-permission-records), [10.2](#102-refusals-and-complaints), [10.3](#103-stop-sales-calls), [10.5](#105-renewed-permission), [13.4](#134-customer-privacy) |
| [2 · AI employee management](PROGRESS.md#phase-2) | No draft access. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | No staff test access. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Only public facts until verified. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Confirm or correct changes. Opt out immediately. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | No access to connected accounts. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Correct details or ask for a person. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | No staff test access. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | Choose a supported language when live. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Choose or switch language, ask questions, select a demo, move or cancel it after verification and separately accept or withdraw WhatsApp confirmation. | [9.2](#92-language-choice-and-switching), [9.3](#93-caller-verification), [9.4](#94-respond-to-customer-needs), [12.2](#122-book-a-demo), [12.4](#124-move-or-cancel-a-demo), [12.5](#125-whatsapp-confirmation) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Agree to the purpose and time, choose whether to combine requests, change or cancel, or decline when called. | [11.1](#111-record-a-request), [11.2](#112-agree-on-a-time), [11.3](#113-change-or-cancel-a-callback), [11.5](#115-place-the-callback) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | No access to the business’s plan or minutes. | [16.1](#161-plan-details) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | No access to ReachOut checkout. A course purchase is separate. | [14.1](#141-verified-sales), [17.2](#172-payment-gateway) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Existing bookings and stop protection remain. No subscription controls. | [17.3](#173-renewal-and-payment-failure), [17.4](#174-cancel-a-subscription) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | No business reports or internal alerts. | [14.2](#142-conversion-funnel), [15.1](#151-in-app-alerts) |

## Platform Operations by phase

Operate approved services in the assigned environment. No ordinary access to customer records, business settings, supplier balances or payment decisions.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | Contain incidents and check recovery evidence within the assigned scope. No business onboarding, service restoration or removal of customer stops by default. | [10.4](#104-stop-status-and-recovery), [18.2](#182-business-onboarding-and-suspension) |
| [2 · AI employee management](PROGRESS.md#phase-2) | Check readiness only. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Check availability and request errors. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | Monitor indexing without browsing documents. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | Contain failed or duplicate operations. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | Verify service access and revoke compromised grants. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | Check limits and recovery without private context. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Validate isolated test destinations. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | Measure speech delay and failures. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Check provider verification, approved cost, rental and number assignment. Verify the route, capacity, calendar connection, service interruptions and renewal status. | [3.3](#33-managed-phone-number), [3.4](#34-call-readiness), [18.3](#183-phone-operations-and-supplier-funds) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Contain provider failures and investigate uncertain attempts with recovery permission. Never force a retry. | [11.6](#116-pause-and-resume-calling), [11.7](#117-retry-and-uncertain-results) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | No plan pricing, credits or business spending controls. | [16.3](#163-spending-controls), [18.16](#1816-approved-plan-terms) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | Verify the approved gateway account for the environment. No checkout or manual settlement. | [18.17](#1817-gateway-connection) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Monitor service exceptions within scope. No grace decisions, refunds or payment reconciliation. | [18.4](#184-payment-reconciliation), [18.5](#185-refund-reconciliation) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | Investigate failed internal deliveries only with the matching permission. A retry cannot repeat a customer action. | [15.2](#152-delivery-history), [15.3](#153-failed-delivery-recovery) |

## Platform Finance by phase

Use financial evidence for the authorized business and account. No customer histories, service activation, owner checkout or refund initiation.

| Phase | Permissions and limits | Details |
|---|---|---|
| [1 · Business foundation](PROGRESS.md#phase-1) | No staff administration, business suspension or customer record access. | [1.3](#13-role-based-access), [18.2](#182-business-onboarding-and-suspension) |
| [2 · AI employee management](PROGRESS.md#phase-2) | No employee settings. | [Employee profile](#71-assistant-profile) |
| [3 · LLM and text chat](PROGRESS.md#phase-3) | Review aggregate cost only. | [Test chat](#73-conversation-scripts) |
| [4 · Knowledge base and RAG](PROGRESS.md#phase-4) | No source access. | [Knowledge and sources](#72-business-knowledge) |
| [5 · Tool calling and actions](PROGRESS.md#phase-5) | No customer actions. | [Tools and actions](#75-actions-and-captured-answers) |
| [6 · Connectors, plugins and MCP](PROGRESS.md#phase-6) | No integration secrets. | [Connections](#employee-journey-by-phase) |
| [7 · Agentic RAG and memory](PROGRESS.md#phase-7) | No memory access. | [Conversation memory](#76-qualification-and-outcomes) |
| [8 · Chat testing and approval](PROGRESS.md#phase-8) | Separate test cost from customer spend. | [Chat evaluation](#83-draft-changes-and-approval) |
| [9 · Voice integration](PROGRESS.md#phase-9) | Check supplier rates and trial spend. | [Voice](#77-voice-selection) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Inbound | Check supplier funds, validity, charges and approved replenishment limits. No line assignment or customer credit changes. | [18.3](#183-phone-operations-and-supplier-funds) |
| [10 · Numbers and telephony](PROGRESS.md#phase-10) · Outbound | Check supplier funding for affected routes. No callback scheduling or permission override. | [18.3](#183-phone-operations-and-supplier-funds), [11.4](#114-check-whether-a-call-can-proceed) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Usage | Apply approved access fees, Flex rates, minimum recharge, credit terms, trial, seats, allowances, metering, rounding, reserves and spending ceilings. No plan editor. | [18.16](#1816-approved-plan-terms) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Checkout | Inspect permitted invoices and transaction evidence. Review recharge mismatches, duplicate credits or surplus charges. No gateway edits or marking an invoice paid by hand. | [17.1](#171-owner-billing), [18.4](#184-payment-reconciliation) |
| [11 · Wallet and billing](PROGRESS.md#phase-11) · Renewals | Apply approved grace and cutoff terms. Match prepaid liabilities, settlements, fees and provider refunds to actual charges. Record exceptions without granting extra service. | [18.18](#1818-renewal-and-grace-rules), [18.4](#184-payment-reconciliation), [18.5](#185-refund-reconciliation) |
| [12 · Analytics and optimization](PROGRESS.md#phase-12) | Keep provider costs separate from customer sales. No automatic access to sales evidence or reports. | [14.1](#141-verified-sales), [14.5](#145-quality-and-cost) |

## Separate permissions by phase

These are specific duties. They do not create new staff roles. Keep access closed until the required authority and evidence are in place.

| Phase | Permission | What it allows |
|---|---|---|
| 1 | [Access recovery](#23-staff-removal-and-recovery) and [audit](#186-audit-history) | Verify ownership before recovery. Audit readers inspect only their permitted history. Neither permission opens sales records. |
| 1 | [Privacy review](#134-customer-privacy) | Decide a correction or deletion request and preserve required stop evidence. |
| 1 | [Independent restoration review](#105-renewed-permission) | Check fresh proof, permission, origin and exact scope. Keep disabled pending approval. No automatic restart. |
| 4 | Source approval | Check the source version, business, audience, supported languages and expiry. Withdrawing approval removes it from answers. |
| 5–6 | Connection and tool access | Grant connection setup, tool assignment, read and write separately. Account authorization alone does not enable every tool. |
| 8, 10 | [Content approval and publication](#83-draft-changes-and-approval) | Check the exact revision, each language and rehearsal results. Only an authorized publisher may release, pause or restore a version. Route activation remains separate. |
| 5, 10 | [Backup and incident coverage](#64-escalation-and-coverage) | Accept escalated work within assignment. Keep its deadline. Recovery operators need evidence before releasing a hold. |
| 10 | [Caller verification](#93-caller-verification) | Authorized staff check this speaker, session and action. Clear proof on expiry, transfer or speaker change. The assistant cannot verify itself. |
| 10, 12 | [Outcome correction](#133-quality-review) | Check evidence behind a flag and link the decision and reason. Preserve the original result. |
| 12 | [Sales evidence](#141-verified-sales) and [export](#143-filters-and-test-results) | A sales reviewer verifies purchases. Export needs independent approval and permission. Keep it off by default. |
| 12 | [Delivery history](#152-delivery-history) and [retry](#153-failed-delivery-recovery) | Check read and retry rights separately. Retry only the failed internal recipient. |
| 11 | [Financial decisions](#platform-finance-by-phase) | Check the exact plan, invoice or settlement permission. Operations and Finance cannot act as the business owner. |

## 1. Sign-in and workspace access

The status under each heading describes the current application. The bullets describe the complete Phase 1 requirement.

### 1.1 Email OTP login

**F04A · Partial.** Public signup, email and password, session restore, refresh and logout exist. Keep the same account when changing how staff sign in. Test renewal, logout, expiry and access removal across two tabs.

- Enter the invited or registered work email. Any email provider is supported. There is no public sign-up.
- Enter the six-digit one-time password (OTP) delivered through the selected sender. It expires after five minutes and works once.
- Wait through the resend cooldown. A replacement code cancels the previous code. Limit requests and failed attempts.
- Show the same request message for eligible and unknown addresses. Never reveal whether an account exists.
- A new member verifies the invited address and explicitly accepts the invitation. A forwarded link gives no access.
- Open only an active business membership or authorized platform role after all required checks.
- Renew an active session or ask the user to sign in again after expiry.
- Sign out and clear private information from the workspace.

### 1.2 Business selection

**F04F · Missing switch.** Memberships support multiple businesses. Login selects one active membership.

- Show only businesses the signed-in person can access.
- Switch businesses without losing memberships or carrying over another business’s records. Require the extra code before entering a privileged role from an email-only session.
- Show the current business and the actions available there.

### 1.3 Role-based access

**F04B · Partial.** Four roles and 19 permission keys. Team and AI Employees check business and permissions. Test the same limits on direct links and after membership changes.

- Give owners control of team access and subscription billing.
- Let managers configure the business, manage leads, assign work and oversee calling.
- Limit representatives to assigned work and permitted customer actions.
- Give reviewers masked interactions and the ability to flag disputed results.
- Keep Platform Admin, Platform Operations and Platform Finance permissions separate from each other and from business membership.
- Check [separate permissions](#separate-permissions-by-phase) for sensitive decisions. A flag alone cannot change a customer record or remove a stop.
- Check access again when someone opens a saved link, refreshes a page or loses an assignment.

### 1.4 Everyday navigation

**F04G · Partial.** Menus, some route checks, mobile navigation, themes and an offline notice exist.

- Use the workspace on a phone or desktop, with keyboard navigation and light or dark appearance.
- Distinguish no records, no matching results, unavailable data and denied access.
- Identify unsaved changes when offline and check the latest saved result after reconnecting.

### 1.5 Authenticator app MFA

**F04O · Missing.** No authenticator enrollment or challenge.

- Require multi-factor authentication (MFA) for Platform Admin, Platform Operations, Platform Finance and Business Owner.
- On first privileged access, link an authenticator app and confirm setup with a current time-based one-time password (TOTP).
- On later sign-ins, enter the email code and then a fresh app code. Reject expired, incorrect or reused codes.
- Keep privileged screens and actions locked until both checks pass. Recheck on promotion and workspace switch. Removing a role takes effect immediately.

### 1.6 MFA recovery

**F04P · Missing.** No verified reset process.

- Report a lost or replaced device and request a verified reset. Keep privileged access blocked during recovery.
- Require an authorized identity review. An email code alone cannot remove or replace MFA.
- Revoke old sessions and the previous authenticator on reset. Notify the user, record the decision and require fresh setup.
- Keep existing business roles and restrictions unchanged. Recovery cannot restore revoked access.

## 2. Team management

### 2.1 Staff invitations

**F04C · Partial.** An Owner adds Manager or Staff directly, changes roles and deactivates members. Managers can view the roster. The current form asks the Owner to set a password for new users.

- Let owners invite staff and delegate limited management of non-owner roles.
- Choose the business, recipient and role. Check available seats and the inviter’s authority.
- Send the invitation through the approved email service with the business, role, expiry and a secure acceptance link.
- Show email delivery or failure separately from pending, accepted, expired or withdrawn access.
- Withdraw a pending invitation or send a replacement that invalidates the old link.
- Verify the invited address with a separate email OTP. Accept once. Reject expired, withdrawn or previously used invitations.

### 2.2 Roles and team changes

**F04C · Partial.** Owners can change a non-owner’s role and status. The current API rechecks membership. Open screens, access notices and delegation still need work.

- View the staff roster, roles, access status and work requiring reassignment.
- Apply role changes to open workspaces and remove access to restricted records immediately.
- Notify the affected member through the approved sender after a role change or removal. Failed delivery cannot undo the change.
- Protect the last active owner by requiring a replacement before planned removal.
- Preserve who changed access, when, why and which work moved.

### 2.3 Staff removal and recovery

**F04H · Partial.** Owners cannot be edited here. Non-owners can be deactivated.

- Transfer open commitments to an eligible teammate before planned removal.
- Allow immediate revocation in an emergency and direct affected work to the backup.
- Show unassigned work when no backup is available.
- Restrict an ownerless business until an authorized recovery restores ownership.

### 2.4 Staff reason lists

**F04N · Missing.** No configurable staff reasons in Team & Roles.

- Let owners manage reasons for staff access changes.
- Let authorized managers maintain reasons for transferring tasks.
- Keep required protection and recovery reasons available.
- Preserve the original wording on past decisions when a reason changes or is retired.

## 3. Business and phone setup

### 3.1 Business profile
- Set the spoken business name, service area, operating hours and holidays.
- Maintain one active offer with approved fees, units, taxes and exclusions.
- Set the default work owner, staffed team, transfer number and named backup.
- Choose after-hours instructions and a transfer timeout within approved limits.

### 3.2 Setup checklist
- Save progress and return to the next incomplete step.
- Check content, calendar, staffing, incoming calls and requested callbacks separately.
- Show each blocker, the affected feature, the responsible person and the next action.
- Keep public answers available when a separate service such as booking is unavailable.

### 3.3 Managed phone number
- Collect required business verification details for an approved managed phone service.
- Show pending, accepted, rejected or expired verification and any corrections needed.
- Let authorized platform operations staff confirm the approved cost and assign a dedicated number to the verified business.
- Check an uncertain assignment before requesting another number.
- Show the masked number, assignment history, rental status and next renewal date.

### 3.4 Call readiness
- Let Platform Operations verify the approved line, calendar connection and capacity. Let the manager select approved content, coverage and fallback for the business.
- Check available call capacity and test the line in each selected language.
- Require separate operational approval for incoming calls and requested callbacks. Show the manager each status.
- Explain why an active subscription or assigned number may still be awaiting call approval.

### 3.5 Business languages
- Let a manager choose from languages enabled by the platform administrator.
- Select one default opening language for the business and review alternatives for callers.
- Show what is missing for each language, such as an approved script, a working voice or a tested phone line.
- Keep caller preferences separate from business defaults. Review affected callbacks before changing the agreed language.

## 4. Leads and enquiries

### 4.1 Add a lead
- Let a manager enter a phone number, source, date obtained, offer and purpose.
- Record the name, preferred language, original source reference and permission evidence when available.
- Standardize Indian phone numbers with the +91 country code.
- Check the active offer and existing matches before saving.
- Let managers review the offer, owner and source. Check matches again if another staff member changed the record.
- Send the saved enquiry for review without scheduling a call or consuming minutes.

### 4.2 Duplicate and shared numbers
- Match repeated source records and equivalent phone formats across lists.
- Let staff open an existing enquiry, identify a different household member or refer an uncertain match for review.
- Keep separate profiles, appointments and conversations for people who share a number.
- Keep one active enquiry per person and offer, including after repeated saves.

### 4.3 Customer details
- Show the latest promise and next action before older activity.
- Show the original source, offer, owner, preferred language, last conversation language and open questions.
- Distinguish what the customer said from what staff verified.
- Let authorized staff correct a fact with a reason while retaining its history.

### 4.4 Lead pipeline
- Show **Total leads**, **Qualified**, **Pending callback** and **Hot leads** for the same filtered set. Count each visible enquiry once per matching total, even after several calls. The groups may overlap.
- Search by permitted name or phone details. Filter by stage, saved import, channel, AI employee, source, timeframe, last contacted date and outcome. Offer **Hot only** and **Group by Difficulty flag**.
- In Pipeline, show the permitted phone display, captured answers, outcome badge such as **No response** or **Qualified**, and call date and time. Distinguish a lead that was never called from an unanswered attempt.
- Switch between List and Pipeline (stage) views with the same permitted records and counts.
- Show uncertain or conflicting results separately from confirmed stages.
- Keep open commitments and sales restrictions visible alongside a booking.
- Preserve filters and page position when returning from a customer record.

### 4.5 Enquiry timeline
- Show the enquiry’s source, transfers, calls, callbacks, appointments and outcomes in order.
- Show times in Indian Standard Time (IST) and identify missing times.
- Browse older activity without repeating entries or mixing household histories.
- Show the applicable phone restriction without revealing who else uses the number.

### 4.6 Enquiry closure
- Close an enquiry with a reason, evidence, responsible person and date.
- Resolve, cancel or assign each outstanding obligation before closing.
- Keep closed enquiries in history and start a fresh enquiry for renewed interest.
- Review mistaken closures without restarting old calls or creating two active enquiries.

### 4.7 Lead sources
- Give each lead source a business-specific name and choose its supported record type.
- Use the same source choices for manual leads and CSV review.
- Prevent new entries from using a retired source while retaining it in reports.
- Keep the original source reference when staff change a label.

### 4.8 Enquiry purposes
- Choose the reasons a customer may enquire about the active offer.
- Link each reason to an approved action or staff review.
- Show the same choices for manual entry, CSV review and assistant setup.
- Keep agreed purposes and outstanding promises intact when a label is changed or retired.

## 5. CSV imports

### 5.1 File preparation
- Download a sample file and choose the source account and record type.
- Match headings to lead fields and check required columns, file size, row count and readable text.
- Apply the same source, identity and offer checks as manual entry.

### 5.2 Row review
- Separate ready rows, missing sources, invalid values, duplicates, stopped numbers and uncertain matches.
- Explain each exclusion and let the manager correct rows, review household matches and choose eligible owners.
- Retain existing restrictions when permission evidence conflicts.
- Recheck edited rows and show the expected totals before saving.

### 5.3 Save and recover an import
- Cancel a preview without adding leads.
- Recheck expired previews, changed matches, access and restrictions before accepting a batch.
- Save only reviewed, eligible rows and show a receipt with saved and excluded counts.
- Recover the original result after a lost reply without adding the same leads twice.
- Open only saved enquiries from the selected batch and keep a newer import intact when an older save is retried.

## 6. Dashboard and staff work

### 6.1 Today’s dashboard
- Show callbacks due, requests for human help, booked demos, overdue work and recent activity.
- Put failed handoffs, missed promises and uncertain bookings ahead of routine work.
- Open the permitted records behind each count.
- Show the callback agenda and demo calendar with their separate commitments.

### 6.2 Staff tasks
- Show the customer or masked reference, reason, urgency, owner, original deadline and next step.
- Link the related call, callback or appointment and show the last action.
- Keep one open task for repeated reports of the same unresolved issue.
- Accept work, acknowledge a request and record the evidence needed to resolve it.

### 6.3 Assignment and transfer history
- Let representatives request reassignment and authorized staff transfer work with a reason.
- Choose an active teammate in the same business and preserve the original deadline and commitments.
- Show the current owner before retrying a conflicting transfer.
- Keep the full transfer history for supervisors, including names at the time, reason and date.
- Hide private notes, transfer reasons and backup names from representatives.

### 6.4 Escalation and coverage
- Set the deadline for each type of staff escalation.
- Route unresolved work from the primary owner to the backup and then the incident lead.
- Show a coverage alert until someone accepts responsibility.
- Require evidence of resolution or a named person responsible for any remaining work.
- Distinguish assigning staff from fulfilling a customer promise.

## 7. AI assistant setup

[Current employee build](#phase-2--ai-employees) · [Employee journey](#employee-journey-by-phase) · [Implementation checks](PROGRESS.md#phase-2)

### 7.1 Assistant profile
- Choose a platform-approved text model. Configure the job, tone, disclosures, fallback, supported topics and restricted claims. Start a fresh test chat without a phone number.
- Keep the same identity, language rules, tools and approved facts when moving from text to speech.
- Open an employee from the sidebar or search All employees. Keep employees with the same name separate.
- Keep each employee’s settings after sign-out. Allow owners and managers in the same business to edit the draft. Hide it from other businesses.
- Archive an employee without deleting the setup. Restore it from the archived list.
- Show the employee’s mode and manager in All employees. Keep the same employee when revising a script or voice.
- Start from the admissions template or a short job description.
- Save the brief, selected languages and Natural spoken preference. Review generated content before use. Never fill a missing fee or promise from a guess.
- Create multiple employees for the same active offer. Choose Instant, Bulk or Inbound and a responsible manager for each. Each employee can support multiple approved languages.
- Keep shared facts, calendar capacity, stops, attempt limits and spending limits consistent across employees. AI employees do not consume staff seats.
- Define the job, success criteria, permitted actions and promises the assistant must avoid.
- Save an incomplete draft before a phone number is connected.

### 7.2 Business knowledge

**Phase 4 · F05E · Planned · 0 complete · 7 partial · 10 missing.** Partial means a useful piece exists. Missing means the capability is unavailable. All checks remain open. See [implementation steps and evidence](PROGRESS.md#phase-4-rag-subtasks).

| Stage | Subtasks in order |
|---|---|
| 1. Knowledge foundation | 1 → 7 → 2 → 3 |
| 2. Text ingestion | 4 → 8 |
| 3. Basic retrieval | 9 → 14 |
| 4. Document processing | 15 → 5 → 6 |
| 5. Vector search | 10 → 11 → 12 |
| 6. Hybrid retrieval | 13 |
| 7. Final evaluation | 16 → 17 |

Stage 3 is the first target for an answer with a verified source in Test chat. It needs the Phase 3 text model. Start checking quality and cost in Stage 1. Repeat the same questions at each stage and decide in Stage 7 which search method to keep.

**Example.** Upload one Weekend Excel course guide. Give Sales and Support access. A recovery employee cannot use it. The guide explains the course. Check current fees, payments, lead details and open times through authorized live records. Never treat a document as proof of a booking or payment.

| # | Feature | Stage | Current status | What a user should be able to do |
|---:|---|---:|---|---|
| 1 | Business knowledge library | 1 | **Partial** · Training entries belong to a single employee. | Add a source once and reuse it across eligible employees. Find it by title, type, owner, language or status. |
| 2 | Employee knowledge permissions | 1 | **Partial** · Business and employee role checks exist. Individual sources have no grants. | Assign a source to Sales and Support. Remove Sales access and check that Support still has it. A new revision needs review. |
| 3 | Private file storage | 1 | **Missing** · Original files and page snapshots are never stored. | Keep the original private. Only authorized staff can inspect it. Removing an employee assignment keeps the shared file available to other permitted staff. |
| 4 | FAQ and text ingestion | 2 | **Partial** · FAQs and notes work. Text imports silently stop at 4,000 characters. CSV is read as plain text. | Add an FAQ or note and preview the complete text. For a spreadsheet, select approved descriptive fields. Never turn an entire customer list into shared answers. |
| 5 | PDF and Word extraction | 4 | **Missing** · Training saves a PDF name only. Word import is unavailable. | Upload a PDF or Word file. Check extracted sections and tables. Correct missing text or replace a scan before approving it. |
| 6 | Website crawling | 4 | **Missing** · Training saves a link without reading the page. | Choose individual pages or a bounded crawl of an approved site. Preview included and excluded pages, refresh now or schedule an update, and see the last result. |
| 7 | Document versioning | 1 | **Partial** · Draft history covers the whole employee. Sources have no independent revisions. | Compare a proposed change with the approved version. Review it before replacement. Withdrawal or expiry must stop answers immediately. |
| 8 | Chunking and metadata | 2 | **Missing** · Saved entries have no searchable passages or source positions. | Check that an answer stays with its question and related conditions. Open the page, section or table from which a passage came. |
| 9 | PostgreSQL full-text search | 3 | **Missing** · The server matches substrings in saved titles and content. | Find exact names and terms in authorized material. Ask for clarification if the approved passages are incomplete or contradictory. |
| 10 | Embedding generation | 5 | **Missing** · No model converts passages to vectors. | Use an approved model to represent the meaning of reviewed passages. Show processing failures and allow a retry without uploading again. |
| 11 | pgvector integration | 5 | **Missing** · No vector columns, model catalog or vector index exist. | Keep each searchable passage linked to its exact source version. Rebuilding search must preserve current permissions and the last valid results. |
| 12 | Semantic retrieval | 5 | **Missing** · The server cannot search by meaning. | Ask the same question using different words or a supported language. Check that the answer has the same meaning and supporting facts. |
| 13 | Hybrid search and RRF | 6 | **Missing** · There are no ranked text and vector lists to merge. | Combine exact matches and related meanings when that improves answers. Avoid repeated passages and preserve exact course codes. |
| 14 | Source citations | 3 | **Partial** · Chat shows title and type. The server returns the start of the entry, which may omit the match. | Inspect why the employee answered that way. Open the supporting passage when permitted. A caller hears the approved answer without internal notes or private links. |
| 15 | Incremental indexing | 4 | **Missing** · There is no knowledge refresh or indexing job. | Refresh one changed page without uploading the entire library again. See what changed, what failed and which version is available. |
| 16 | Knowledge evaluation | 7 | **Partial** · Tests check a citation title and employee access. Retrieval quality is unmeasured. | Compare expected and actual answers. Flag wrong sources, unsupported answers or missed questions. Retest changes before approving the employee. |
| 17 | Processing and cost monitoring | 7 | **Partial** · Test chat shows total response time only. | See processing status, errors, last successful refresh, usage and cost. Retry a failed step within permissions and budget. |

**Who controls access.** Platform Admin approves storage, models and limits. The Owner delegates within one business. Authorized Managers add sources, choose audiences, assign employees and schedule refreshes. Approval and deletion require explicit permission. Operations sees job health without document contents. Finance sees permitted costs only.

**Processing states.** Uploaded → Processing → Chunking → Embedding (when selected) → Indexing → Review required → Ready. Show Refreshing, Failed or Disabled where applicable. A successful upload alone cannot make material available for answers. Keep public answers, verified-customer facts and internal guidance separate. Refer disputed, missing or expired information to staff.

### 7.3 Conversation scripts
- Set a separate opening for incoming calls and requested callbacks in each language.
- Identify the business and disclose that the caller is speaking with an AI assistant.
- Add, reorder and undo conversation steps with questions, branches and exit conditions.
- Keep interruption, staff assistance, wrong-person and stop requests available throughout.

### 7.4 Reusable values
- Insert approved values such as the course fee, date or customer name.
- Show where each value comes from, when it may be used and what happens if it is missing.
- Flag fixed prices or personal details typed directly into reusable wording.
- Preview each selected language, use a neutral greeting when appropriate and block unresolved or private values.

### 7.5 Actions and captured answers
- Select read and write tools separately. Read verified customer details, current prices, demo slots and bookings. Permit specific changes to leads, tasks, callback requests and bookings. Require a receipt before claiming success.
- Connect approved database views, Google Calendar and one pilot CRM through the business account. Test the connection, choose fields, assign tools and revoke access. Review approved MCP tools separately. Later adapters may cover file libraries, messaging, spreadsheets, workflow services and approved APIs.
- Choose supported actions and specify when each is allowed, what proof it needs and how to handle failure.
- Define the purpose, answer type and allowed choices for each question.
- Keep information known before the call separate from answers collected during it.
- Mark missing answers as not captured and prevent caller instructions or imported notes from changing permissions.

### 7.6 Qualification and outcomes
- Decide when to search, check a current record, ask for details or involve staff. Keep verified customer history separate from temporary chat context. Record the evidence for each saved outcome.
- Define each outcome with examples, counterexamples and the evidence required.
- Require a matching need and a factual reason before marking an enquiry qualified.
- Distinguish connection status, caller intent, completed actions and business results.
- Keep interest, a confirmed demo, attendance and a verified purchase separate.
- Define Hot and Difficulty separately with examples and evidence. Show why each flag applies. Leave missing evidence unclassified. Neither flag qualifies a lead or authorizes a call.

### 7.7 Voice selection
- Choose a platform-approved voice for each selected language and preview the default opening.
- Play and stop samples with matching text.
- Review pronunciation of names, amounts, dates and times.

## 8. Assistant testing and publishing

### 8.1 Answer and conversation checks
- Test the saved employee in a real text conversation before voice. Review masked tool requests, source references, results, timing and cost. Test a missing answer, an unauthorized request and a correction during confirmation.
- After text approval, repeat through browser speech and then a staff phone line. A text pass does not approve voice, publishing or customer contact.
- Check a saved draft using the configured model and voice. Show unavailable checks when a provider is missing.
- Try a keen lead, a busy caller, a price question, a stop request and a language switch in chat before using an approved staff line. A preview cannot make a booking or start a customer call.
- Show which approved fact supports an answer or why the question needs a person.
- Check a booking, time correction, stop request and failed handoff on approved staff lines in every selected language.
- Check language switching, missing details, withdrawn fees and shared-phone privacy.
- Require a real confirmation before reporting a saved action. Keep staff checks outside customer records, results and charges.

### 8.2 Review results
- Compare expected and actual wording, actions, confirmations, captured answers and response time.
- Track results as untested, passed, needing review or needing a new test by language and scenario.
- Show draft answers, spoken-language review and actual staff phone results separately. A preview cannot prove a call or booking.

### 8.3 Draft changes and approval
- Show when changes are saving, saved or unsaved. Let staff retry a failed save or reload the saved version. Keep earlier revisions when resetting the draft to its original setup.
- Compare changes in facts, wording, rules and actions against the published version.
- Preserve unsaved edits after a failure and show conflicting edits before overwriting a draft.
- Require fresh review when a material change invalidates earlier checks.
- Record the reviewer, approved scope and effective dates before publication.

### 8.4 Publish, pause and restore
- Apply a published version to new conversations and retain the starting version of each ongoing call.
- Withdraw unsafe claims immediately, including during active conversations.
- Pause new AI sessions while keeping staff help and existing promises available.
- Recheck readiness before resuming and allow a return to a still-valid approved version with a reason.

## 9. Incoming calls and human help

### 9.1 Answer and route calls
- Identify the correct business from the approved incoming number.
- Answer during and outside office hours when service is available.
- Provide public fees, hours, service area and general availability without requiring the caller’s name.
- Route uncertain business matches for review without disclosing customer information.

### 9.2 Language choice and switching
- Assign distinct menu digits to available languages and keep 0 for staff.
- Respond in a supported language when clear. Otherwise offer the languages ready on this line and a person with 0.
- Switch to another ready language on request and preserve agreed facts. Offer staff help when the requested language is unavailable.
- Ask one question at a time and stop speaking when interrupted.
- Offer a person after two failed clarifications. End politely after two unanswered prompts.

### 9.3 Caller verification
- Require authorized staff verification before sharing history or changing a personal commitment.
- Limit verification to the current speaker, call, purpose and permitted action.
- Recheck after a speaker change, expiry, changed phone association or new call.
- Keep private records unchanged if verification fails and offer public help or a person.
- Never treat caller ID alone as proof or ask for passwords, login codes or payment credentials.

### 9.4 Respond to customer needs
- Answer from current approved facts and clarify uncertain dates, amounts or requests before acting.
- Offer a demo or a person when appropriate. Skip qualification when the caller asks for staff.
- Refer special pricing, unsupported promises and uncertain answers to staff.
- When a caller is busy, ask once whether a specific callback would help and respect a refusal.

### 9.5 Live transfer
- Ask permission and explain who will take over.
- Share only the relevant question, language, verification status and next step.
- Count a transfer as successful only when a person answers and the caller is connected.
- Verify the speaker again before resuming a private action after transfer.
- Return to the caller after a rejected or unanswered transfer when possible and offer an eligible callback.
- Create an urgent staff task if the caller disconnects during transfer.

### 9.6 Missed calls and service interruptions
- Create one owned review task for a missed incoming call or message without scheduling a return call.
- Explain when staff are available outside operating hours.
- Route callers to staff or an approved message with opening hours in an available language if the assistant is unavailable.

## 10. Calling permission and customer protection

### 10.1 Permission records
- Record the source, customer, number, business, offer, purpose, channel and valid period of permission.
- Respect preferred days and times, withdrawals and applicable screening results.
- Retain evidence of who requested permission, how it was granted and any renewal.
- For qualifying service calls about an ongoing purchase or use, expire permission after at most seven days or sooner if withdrawn. Only the customer can initiate renewal.
- Block calls when required evidence is missing, expired or unclear. A lead or missed call alone gives no permission.

### 10.2 Refusals and complaints
- Clarify an ambiguous “not now” once without continuing the pitch.
- End the offer when declined and prevent further unsolicited attempts for that offer across lists.
- Stop selling on a complaint, hold affected outreach and assign a manager to review it.
- Flag a wrong number or person, protect previous history and block further attempts pending review.

### 10.3 Stop sales calls
- Accept a spoken stop immediately without identity checks or a second confirmation.
- Give staff a separate, immediately available stop action.
- Block sales calls to that number across the business, including shared contacts and future imports.
- Cancel unsent work and check any call already submitted before claiming it was recalled.
- Preserve existing appointments, incoming help and unrelated numbers.

### 10.4 Stop status and recovery
- Show pending or confirmed protection, let staff check an uncertain result and display a masked stop history with the time.
- Confirm success only when the block is enforced and can be recovered after an outage.
- Pause affected outbound calls and alert staff when the number, business or saved result is uncertain.
- Verify all stops and unresolved attempts after recovery before allowing calls again.

### 10.5 Renewed permission
- Keep restoration disabled until the required proof and independent review are available.
- Distinguish a customer’s voluntary request from a business request to regain permission.
- Block business requests to regain consent during the documented 90-day waiting period. Review independent customer requests separately.
- Never restore permission automatically when a waiting period ends.
- Check the exact scope of renewed permission on shared numbers and record the decision.
- Keep the stop in force after a return call, payment or import. An approved restoration cannot restart old calls.

## 11. Requested callbacks

### 11.1 Record a request
- Capture a verified caller’s request or let staff enter an evidenced request from an approved source.
- Identify the enquiry, destination, purpose, preferred language, owner and customer’s wording.
- Keep one active callback per enquiry. Combine purposes only with the customer’s agreement.
- Keep the original promise and offer staff help for a second purpose if the caller declines to combine them.

### 11.2 Agree on a time
- Clarify relative dates, vague time ranges and morning or evening using the local call date.
- Offer up to two permitted alternatives when the requested time is unavailable.
- Read back the weekday, date, time in IST and every agreed purpose.
- Wait for explicit agreement and reserve enough usage before confirming the callback.

### 11.3 Change or cancel a callback
- Preserve the original time until the customer accepts a replacement and it is saved.
- Hold the request for staff if the old time was rejected and the replacement fails.
- Cancel only the requested commitment and prevent an old schedule from running.
- Keep previous agreements, reasons for changes and any unresolved attempts visible.

### 11.4 Check whether a call can proceed
- Preview exclusions and show a reason without dialing.
- Check that the approved calling line and caller ID cover the source, purpose and script.
- Recheck permission, time window, holidays and available funds before every attempt.
- Apply the same restrictions to staff and automated sales calls.
- Check recent incoming activity, bookings, unresolved attempts and remaining purposes.
- Wait while an incoming call or an unresolved action is active on the same number.
- Allow only one outbound attempt at a time to a number within the business, even for different people.
- Record when the decision was made and why a call was allowed or skipped.

### 11.5 Place the callback
- Start in the recorded language, introduce the business and assistant, and ask whether the customer wants to continue.
- Verify the speaker before referring to prior details and resume the outstanding question.
- Record the actual result of each attempt. Leave no sales voicemail.

### 11.6 Pause and resume calling
- Pause affected work for a service problem, safety restriction, hard spending limit or manual pause.
- Limit concurrent calls to available business and phone service capacity.
- Keep stop requests available during heavy traffic.
- Recheck each pending callback on resume and route missed windows to staff.

### 11.7 Retry and uncertain results
- Consider an automatic retry only after a confirmed no-answer.
- Check the allowed attempt count, spacing, agreed window, permission and funding each time.
- Keep busy, failed and voicemail outcomes distinct from no-answer.
- Hold the phone and reserved usage after a lost response until staff can establish what happened.
- Release an expired attempt only when it is known to be unsent. Escalate exhausted or unresolved attempts.

### 11.8 Resolve outstanding promises
- Close only the purposes fulfilled or explicitly cancelled, including those resolved on an incoming call.
- Cancel an unsent demo-only callback after a verified booking while preserving a separate fee question.
- Distinguish fulfilled, declined, cancelled, blocked, replaced, missed and escalated requests.
- Keep late results from reopening completed work or overwriting a newer agreement.

### 11.9 Callback rules
- Let managers choose callback windows, time steps and holiday exclusions within approved limits.
- Set the business attempt cap including the first call, spacing and retry window within the platform limits.
- Set when staff should be alerted about late or missed promises.
- Offer only permitted times and flag existing promises affected by a change.
- Keep the original agreed time until the customer accepts a replacement.

### 11.10 Instant leads
- Let a manager link an approved source to a published Instant employee and verify it on a staff line. Show whether the source is ready, paused or blocked.
- Start one eligible attempt when a new enquiry includes an evidenced request to call now. Schedule a later request for its agreed time. Keep missing permission in review.
- Show the assigned employee, request, attempt or hold reason and next action. Replaying a source event or saving the same request elsewhere cannot start another call.

### 11.11 Bulk campaigns
- Let a manager select saved enquiries or an imported batch and assign a published Bulk employee. Preview eligible and excluded entries, reasons, timing and estimated usage before explicit launch.
- Show progress, results and outstanding work. Allow pause, resume and cancellation of remaining campaign work. Preserve customer promises for staff if a campaign stops.
- Check each request again before dialing, including after resume. Skip stops, duplicates, missing consent and exhausted limits across employees. Cold calls stay excluded.

## 12. Demo appointments and attendance

### 12.1 Shared calendar
- Set working days, appointment duration and time between demos. Show times from the current calendar and staffing schedule.
- Allow one demo at a time across the business, including slots held for pending bookings.
- Require staffed coverage and a named backup. Assign an individual host later when needed.
- Flag lost coverage for review and protect existing appointments.

### 12.2 Book a demo
- Verify the customer and check current availability before offering up to two covered slots.
- Read back the chosen time, obtain agreement and recheck availability.
- Hold the selected slot while the calendar responds so another caller cannot take it.
- Confirm only after the calendar and ReachOut both show the saved appointment.
- Offer a different time if the slot disappears or staff help if no covered time remains.

### 12.3 Pending bookings and conflicts
- Show a pending booking and protect the slot when the calendar result is unclear.
- Check the original appointment before trying again and count repeated confirmations once.
- Assign staff to resolve external edits, deletions, overlaps or partially completed changes.

### 12.4 Move or cancel a demo
- Verify the caller and read back which appointment will change.
- Check the new time and coverage before releasing the original confirmed booking.
- Record the cancellation reason and notify staff of a business cancellation.
- Keep cancellations separate from no-shows and leave completed callbacks closed.

### 12.5 WhatsApp confirmation
- Keep messaging off by default. A business manager may opt in and choose an approved template. Allow booking without messaging.
- Ask for a clear yes in the caller’s language after booking. Permission covers one message to the verified number for that booking only.
- Use an approved template in the agreed language. Include only the business name, demo, date, time in IST and permitted location.
- Suppress unsent messages after refusal, silence, withdrawal, a new restriction or a changed booking.
- Show queued, delivered, failed and unknown results without changing the appointment.
- Flag outdated or uncertain delivery for review without automatic resends, reminders or fallback messages.

### 12.6 Attendance
- Keep attendance pending until authorized staff assess the completed appointment.
- Record attended, no-show or disputed with evidence.
- Retain earlier assessments when correcting attendance and exclude cancelled appointments.

## 13. Call history, quality and privacy

### 13.1 Find a call
- Open calls from the call list or an authorized enquiry timeline.
- Filter by period, direction, language, owner, assistant version and outcome.
- Keep the current filters when returning from a call.

### 13.2 Call summary
- Show time, duration, purpose, language changes and the assistant version used.
- Show the connection result, permitted answers, short summary, transfer result and verified actions.
- Link each attempt to the correct enquiry when identified. For an approved transcript, check notice, required consent, retention and read permission. Otherwise show the permitted summary and explain when a transcript is unavailable.
- Provide a masked call reference when reporting a problem.
- Identify failed actions, unresolved questions, responsible staff and due dates.
- Show the reason for an outbound decision and the call cost only to permitted users.

### 13.3 Quality review
- Let reviewers flag a masked answer or outcome and explain the suspected error.
- Compare the reported result with the underlying evidence and send disputes to authorized staff.
- Link a correction and its reason to the original decision without changing calling permission.
- Turn recurring unanswered questions into suggested knowledge changes after removing personal details.

### 13.4 Customer privacy
- Remember only relevant verified facts, their source and permitted purpose.
- Mask numbers and sensitive details where full access is unnecessary.
- Keep recordings and full transcripts off by default.
- Route customer correction and deletion requests for authorized review.
- Apply retention rules while keeping the minimum evidence needed to prevent unwanted contact.

## 14. Sales and performance reports

### 14.1 Verified sales
- Record a business sale using independent purchase evidence.
- Count repeated evidence for one purchase once and separate disputed or unknown results.
- Never infer a sale from attendance, a booking or the business’s ReachOut subscription payment.

### 14.2 Conversion funnel
- Compare contacts, eligible assigned enquiries, attempts, answers, interest and qualified enquiries.
- Show requested callbacks, confirmed bookings, attendance and verified sales separately.
- Distinguish unique enquiries from appointment totals and include unanswered assignments.
- Show what each rate is based on and open the permitted records behind each total.
- Show a rate as unavailable when there are no eligible records.

### 14.3 Filters and test results
- Filter reports by period, source, workflow, language and owner.
- Label tests when created and synchronize the test filter across Calls and Reports.
- Hide tests by default and show separate subtotals when included, without changing live rates.
- Keep lead and report CSV exports off until separately approved. Recheck access when downloading. Apply the same filters, permitted columns and masking across all matching pages. Record the export in audit history.

### 14.4 Attribution and comparisons
- Preserve the original source, language, assignment and owner after transfers.
- Show AI and staff contributions without crediting a sale twice.
- Compare results for groups with the same agreed observation period and show incomplete periods separately.
- Count each eligible enquiry with verified attendance once in the attendance rate.

### 14.5 Quality and cost
- Review knowledge gaps, failed tool calls, response delay and cost per conversation, call and conversion. Compare similar periods and exclude test sessions. Review and retest suggested changes before publishing.
- Compare supplier spend, staff effort and cost per verified outcome alongside call volume.
- Show attempts, answers, qualified enquiries and verified outcomes by AI employee and version for a date range or **All time**. Show permitted billed minutes and wallet usage in rupees separately from supplier cost. Link usage to the underlying calls and label pending amounts.
- Break down response time, transfer success, unresolved promises and failures by language and workflow.
- Show the number of cases reviewed, critical errors, complaints, stops and duplicate calls prevented.

## 15. Notifications and delivery

### 15.1 In-app alerts
- Alert responsible staff to failed handoffs, missing coverage, missed promises and unresolved actions.
- Keep urgent safety, stop and service alerts visible during quiet hours.
- Select permitted recipients and quiet hours for optional summaries.
- Send approved staff alerts through the configured email service. Keep customer details out of email and require sign-in to view the record.

### 15.2 Delivery history
- Show the original event, approved internal recipient, delivery status and time.
- Display failure reasons, previous attempts and any outstanding action.
- Restrict history to authorized staff and mask private details.

### 15.3 Failed delivery recovery
- Retry only the failed recipient without repeating a successful delivery.
- Prevent a delivery retry from repeating a call, appointment or charge.
- Limit retries and assign remaining failures to staff.

## 16. Plans, usage and spending

Plan [Flex pay as you go and Growth subscription](docs/06-planning/COSTS.md#flex-and-growth) with one active choice per business. Growth is the first subscription candidate. Flex requires separate wallet approval. Keep the Growth v2 sandbox example unchanged. Other tiers, subscription packs, annual discounts and add-ons remain future options.

### 16.1 Plan details
- Show the owner the accepted model, included features, monthly fee, rate or allowance, trial expiry and billing dates.
- Keep one open subscription per business and preserve the terms for each billing period.
- Count active business members once against the seat limit, including owners and excluding platform operators.
- Apply plan limits to staff invitations, enabled features and scheduled work.

### 16.2 Usage balance
- Show included, reserved, consumed, released and available minutes.
- Explain each balance change using its date, reason and related call or payment.
- Apply the agreed measurement and rounding rules once per chargeable use. Explain which connected AI time counts and how handoffs and failed attempts are handled.
- Keep uncertain usage reserved against the original period and release unused minutes only when safe.

### 16.3 Spending controls
- Let managers set lower spending limits and choose when owners receive low-balance warnings.
- Decline new unfunded promises while protecting eligible callbacks with existing reservations.
- Keep active calls connected when only the unreserved balance runs out.
- Block affected starts at a hard spending limit, even when minutes are reserved.
- Keep test usage, business allowances and supplier expenses separate.

### 16.4 Flex wallet

- Show the Business Owner the monthly access and number fee, cost per billed AI minute, minimum recharge and credit validity before acceptance.
- Show posted balance, reserved funds, available rupees, usage, releases and adjustments. Explain each charge with actual duration, billed minutes and the agreed rate.
- Reserve the approved amount before a paid call or callback promise. Check the balance and spending cap again before dialing. Settle actual usage once, release the unused amount and keep uncertain calls on hold.
- Let managers monitor permitted spending and lower controls. Send low-balance alerts. Only the owner may recharge or request a change.
- Compare both models using daily spend, seat needs and actual usage. Show the estimated saving and the earliest effective date. No automatic migration or overage.
- Keep wallet funds usable only for that business’s ReachOut services. See [payment and renewal rules](#175-wallet-payments-and-model-changes).

## 17. Invoices, payments and renewals

### 17.1 Owner billing
- Let the owner review usage, billing dates, invoices, payments and cancellation terms on desktop or mobile.
- Show one primary monthly invoice per business and period with the agreed amount in INR, due date and payment status.
- Open and print invoices and receipts without displaying private payment details.

### 17.2 Payment gateway
- Allow only the business owner to open hosted checkout for the selected invoice.
- Show payment pending on return until the original payment is verified.
- Confirm the business, payment account, transaction, billing period, invoice, amount and currency.
- Offer a status check for uncertain payments and allow another attempt only after a verified retryable failure.
- Accept one full settlement per invoice, activate the eligible period once and issue a receipt.

### 17.3 Renewal and payment failure
- Show the next renewal date and create one new billing period and invoice when renewal is due.
- Preserve the agreed price, features and allowance without overlapping terms.
- After failed renewal, block new paid commitments and show any approved grace period.
- During grace, allow only eligible callbacks funded before expiry. Send unresolved work to staff at the cutoff.
- Preserve billing access, existing appointment records, opt-outs and available inbound fallback during restrictions.

### 17.4 Cancel a subscription
- Show the effective end date and features the business will lose.
- Allow withdrawal of the cancellation before the cutoff.
- Stop renewal at the end of the term without an automatic refund or payment grace.
- Retain invoice and payment history. Send late payments for ended subscriptions to finance for review.

### 17.5 Wallet payments and model changes

- Let the owner start a prepaid recharge through hosted checkout, check pending or failed payments and download confirmed receipts.
- Credit the wallet once per verified recharge. A monthly payment renews the term separately. A supplier recharge cannot change customer funds.
- Keep automatic recharge off. Preserve funds and existing commitments across renewal, suspension or a scheduled change. Explain cancellation and unused-credit treatment before confirmation.
- Require owner approval for a change at a future term boundary. Check seat limits, outstanding holds and the original mandate. Finance reconciles verified refunds and reversals against the original payment.

## 18. Platform administration and finance

The platform console covers service controls and business onboarding. Read [Business Admin by phase](#business-admin-by-phase) for settings inside one business. Operations, Finance and audit actions require their own grants.

### 18.1 Service overview
- Show platform administrators business counts, monthly recurring revenue, masked payment service health, exceptions and service incidents.
- Inspect subscription status, agreed terms, changes and effective dates.
- Review a business’s membership count, limits, outstanding setup and readiness without opening customer conversations.
- Keep test payments out of live revenue and prevent them from granting live service.

### 18.2 Business onboarding and suspension

**F04D · Different flow.** Signup activates a business and Owner immediately. **F04E · Partial.** Active-business checks exist. The platform still needs suspension and restoration controls.

- Let Platform Admin invite the first owner through the approved sender. Require email verification, authenticator setup and explicit acceptance before granting owner access.
- Review outstanding requirements before activation.
- Show the impact on open work and upcoming renewals before suspending service.
- Require authority and a recorded reason to suspend or restore service.
- Keep restrictions independent of payment status and review pending work before restarting it.

### 18.3 Phone operations and supplier funds
- Platform Operations monitors verification issues, blocked numbers and unresolved phone operations.
- Platform Finance tracks supplier balances, credit validity, actual charges and approved replenishment limits.
- Keep number rental separate from subscription renewal. A failed payment cannot automatically release a number.
- Pause affected promises and attempts when supplier funds or service availability are uncertain.
- Preserve existing obligations for staff review. Adding supplier funds cannot increase a customer’s allowance.

### 18.4 Payment reconciliation
- Let authorized finance staff compare invoices, wallet orders, attempts, charges, fees, outstanding credit and settlements with the original payment account.
- Keep recurring payment authorizations linked to the account where the owner approved them.
- Treat repeated notices about one transaction as one payment.
- Retain distinct charges against the same invoice and send any surplus for review without granting additional service.
- Investigate missing, late or mismatched payments and record the resolution.

### 18.5 Refund reconciliation
- Authorized finance staff match provider-managed refunds to the original charge, including an extra charge.
- Show pending, unknown, successful and failed refunds without offering refund initiation.
- Keep successful and outstanding refunds within the refundable balance.
- Count completed refunds once in net collections and hold uncertain amounts for review.

### 18.6 Audit history

**F04L · Partial.** PostgreSQL records signup, login, team changes and permission denials.

- Record who changed access, permissions, exports, bookings, service restrictions or billing. Show only the history covered by the audit permission.
- Show when the change took effect, why it happened and what resulted.
- Keep original decisions and linked corrections available to authorized reviewers.

### 18.7 Platform language catalog
- Let authorized platform administrators add, enable or disable calling languages. Start with Telugu and Hindi.
- Show each language by its familiar name and native name. Prevent duplicate entries.
- Show the businesses, phone lines and pending callbacks affected before disabling a language.
- Keep a history of changes. Preserve previous calls, saved language preferences and outstanding promises.
- Keep an untested language off live calls even when it is available for setup.

### 18.8 Invitation and import limits

**F11B · Missing controls.** No platform invitation settings. CSV tests use earlier limits.

- Let Platform Admin set the time allowed to accept a staff invitation or confirm a CSV preview.
- Set maximum file size and row count within approved capacity.
- Show when a change takes effect and keep a history of who changed it.
- Keep expired invitations and previews closed even after a limit increases.

### 18.9 Source and reason rules
- **Platform Admin** · Make approved source record types and required evidence available to businesses.
- Keep required access, safety and recovery reasons available even when a business changes its labels.
- Apply the supported regional profile. The India pilot uses Indian phone numbers, IST and INR.

### 18.10 Voice and action availability
- **Platform Admin** · Show which voices and actions are approved for each language and environment.
- Keep required disclosures and evidence checks in force when a manager edits a script.
- Withhold unsupported combinations from live use.

### 18.11 Transfer and escalation limits
- **Platform Admin** · Apply approved limits for transfer attempts, waiting time and staff escalation.
- Show which values a business can choose and when a restriction takes effect.
- Prevent an unapproved response time from being promised to a caller.

### 18.12 Messaging availability
- **Platform Admin** · Keep optional booking messages off unless the channel is approved for the business.
- Make only approved templates available for each language.
- Withdraw an unavailable template without affecting the booked appointment.

### 18.13 Callback limits
- **Platform Admin** · Apply approved windows, call capacity and start limits to each eligible route.
- Set the maximum attempts, minimum spacing and allowed retry period.
- Show affected pending requests when a restriction changes. Keep the original agreements.

### 18.14 Reporting rules
- **Platform Admin** · Apply approved comparison periods, evidence requirements and quality measures.
- Keep the definition used when each group was enrolled.
- Protect live totals from test activity and prevent filters from changing outcome definitions.

### 18.15 Alert and delivery rules
- **Platform Admin** · Keep urgent safety and service alerts active regardless of business quiet hours.
- Limit delivery to approved internal destinations and apply the retry limit.
- Keep failed deliveries visible until the responsible staff can review them.

### 18.16 Approved plan terms
- **Platform Finance** · Apply approved pricing, included features, trial dates, seats, allowances and spending ceilings.
- Use the agreed measurement and rounding rules for each period.
- Protect accepted terms and keep supplier costs separate from the business balance.

### 18.17 Gateway connection
- **Platform Admin** · Select the approved gateway for new checkout requests. Keep test and live choices separate.
- **Platform Operations** · Verify the payment account before activation.
- Show connection health and payment exceptions without revealing payment credentials.
- Keep test activity separate from live collections and access.

### 18.18 Renewal and grace rules
- **Platform Finance** · Apply the agreed grace conditions, end time and cancellation cutoff.
- Allow only eligible, previously funded work during approved grace.
- Keep voluntary cancellation, suspension and failed renewal separate.

### 18.19 Provider settings

**F11M · Missing.** No verified staff email provider selection.

- Let Platform Admin select a supported provider and verified account for each service and environment.
- Show the masked account, supported languages, enabled functions, last check, approval status and any blocker.
- Set the default and assign approved business connections where applicable. Keep staff login and checkout settings separate from business choices.
- Require Operations to verify connections. Keep supplier funding and settlement decisions with Finance. Business admins see readiness and permitted options only.

### 18.20 Provider changes

**F11N · Missing.** No controlled sender change.

- Check a proposed connection before use. Show affected businesses, outstanding work and the effective time. Require a reason.
- Enable, pause or replace a provider for new work. If a required check fails, block the affected action and tell staff why.
- Keep earlier calls, bookings, messages and payments linked to the original account. Hold uncertain results for review. Never repeat an action through another provider automatically.
- Record who changed the setting and why. Allow a return to a previously approved connection after rechecking it.
