# reachOut · AI Voice Employee Platform

The planned [shared agent runtime](../04-engineering/REACHOUT_LLD.md#employee-and-chat-files) will handle the [first text conversation](../04-engineering/API_SPECIFICATIONS.md#first-chat-workflow). Reuse those approved facts, tool grants and receipts for speech. Phone activation requires its own verified release. Today the chat route uses keywords and the [provider gate](../../backend/providers/src/index.ts) keeps dispatch closed.

[Documentation home](../README.md) · [Requirements](PRD.md#91-business-setup) · [V1 scope](V1_SCOPE.md#stage-matrix) · [Setup screens](../03-design/UX_DESIGN.md#13-ai-employee-setup) · [Roadmap](../../PROGRESS.md#work-packages-in-build-order)

**Product requirements · Proposed V1 experience.** A manager sets up multiple multilingual AI employees to answer questions about one offer, arrange a demo or a requested callback, and involve a person when needed. The first example is a Hyderabad training centre offering Weekend Excel. The AI employee is a versioned configuration within a business. It has no employee login, staff permissions or billing authority.

**Testing access.** For [current access](../../FEATURE_LIST.md#phase-1-access-today), use Owner or Manager credentials to open drafts. Staff cannot run Test chat. An AI employee never signs in as a staff user. Upgrading staff login must preserve draft ownership and business boundaries.

**Product goal.** Publish a reviewed assistant to an approved inbound line with a staffed fallback. Check [progress](../../PROGRESS.md) for what is built. Use repeatable tests to reduce cost before a supervised phone check. The [call design](../04-engineering/SYSTEM_DESIGN.md#how-a-call-works) defines which decisions stay on the server.

**Platform approvals.** The [capability settings](../../FEATURE_LIST.md#f18--platform-administration-and-finance) cover text models (F18.23), knowledge limits (F18.24), tools (F18.25) and connectors (F18.26). Test them together in chat before selecting approved voices (F18.27). F18.10 checks the combination for the current language and environment.

**Voice providers.** [Check tool access and pricing](../05-operations/THIRD_PARTY_APPS.md#phase-9) for the proposed deployment. Evaluate Sarvam first and compare Bolna under the same [provider tests](../05-operations/THIRD_PARTY_APPS.md#2-reproducible-account-tests). Platform Admin chooses the approved recognition, model, voice and action support for each language. The manager selects only compatible options. Retest a changed combination before using it. Require evidence for recording, transcripts, retention, deletion and staff transfers. Check [combined call capacity](../06-planning/COSTS.md#voice-plan-selection) and cost per completed task. Shorten repeated prompts only if native reviewers confirm that accuracy and comprehension hold. Measure connected AI time and staff handoff separately for the [minute proposal](../06-planning/COSTS.md#minute-rules). Compare [short calls](../06-planning/OUTPERO_COMPARISON.md#short-calls) at actual and rounded durations. Supplier rounding alone cannot determine customer charges. Use the same verified AI duration for Flex and Growth. Keep wallet deductions, pricing and payment decisions outside the voice assistant.

## Proposed setup for an employee with a dedicated cloud number

**Available in the app.** Hire and name the employee, edit Call script and Training, then assign a business-owned number in Settings. Under Voice, test a spoken enquiry, review or edit the transcript, request an answer from the saved employee configuration and play it with an available device voice. Recognition depends on browser support. Draft number assignment reserves the number within the business. Provider verification, live routing and provider-specific speech evaluation are later release steps.

1. **Hire and name the employee.** The manager creates a draft under the business and gives it a name, greeting, job instructions, supported languages and a staffed handoff destination. For example, “Meera, Admissions” can explain courses and arrange callbacks.
2. **Teach it the business context.** The manager attaches approved sources from the business library to this employee. At answer time, retrieve passages only from the employee’s allowed sources and retain their revision IDs. A course guide can explain the syllabus. Current seat availability comes from a permissioned tool. When a fact is missing, ask for clarification or offer a callback.
3. **Choose how it hears and speaks.** For each supported language, save an approved speech-to-text (STT) model, text model, text-to-speech (TTS) model and voice ID on the employee revision. In a browser preview, let the manager speak a sample enquiry, inspect the transcript and sources, and hear the answer. Check names, prices, dates and interruptions in each language before approving the revision.
4. **Assign the cloud SIM.** Treat it as a provider-hosted phone number. Verify control of the number, then bind its provider account and number ID to one active inbound employee release at a time. Authenticate incoming provider events and resolve the business and employee from that binding. Keep credentials server-side. Record the release on the call so a mid-call edit applies only to later calls.
5. **Run the call.** Stream caller audio into STT. Use partial transcripts for interruption detection and a completed turn for answering. The text model receives the employee instructions, authorized context and permitted tools. Stream its reply through TTS. Stop queued playback when the caller interrupts, confirm critical values before acting, and offer staffed handoff after repeated recognition or provider failures.

For release review, record time from the caller finishing to the first audible reply, interruption delay, errors on names and numbers, answer accuracy against approved sources, and handoff success. Review results by language and phone audio quality. Activate a dedicated number only after a staff phone trial passes for that employee revision.

## 1. End-to-End Workflow (7 Steps)

The manager’s seven steps below describe product use. The [twelve delivery phases](../../PROGRESS.md#phases) describe build order. Keep the same employee ID and approved context across text and voice. A saved employee may be tested without a number or customer wallet. Apply [business access and stop rules](../../PROGRESS.md#phase-1) throughout.

### Text before voice

1. **Phase 2** · Save a paused employee. Bind one business, one role, one mode and a versioned job brief.
2. **Phase 3** · Run staff-only text chat with real model responses. Provide the job, approved business context and current language. Stream the response and measure time, token use and cost.
3. **Phase 4** · Search approved facts and documents. Return the source passage and revision for staff review. If the sources disagree, ask for help.
4. **Phases 5–6** · Read live values through scoped tools. Confirm changes, obtain receipts and test the same permissions through a calendar, a pilot CRM and a reviewed MCP tool.
5. **Phases 7–8** · Combine tools and retrieval within fixed limits. Test memory, corrections and failures, compare versions and approve text separately.
6. **Phases 9–10** · Add speech around the same agent, test in the browser, then use a staff line. Approve each route independently.
7. **Phases 11–12** · Reconcile the shared business wallet and real usage before paid calls. Measure quality, conversions and cost from actual outcomes.

**Example.** Search the approved course guide for the syllabus. Read the current price from a verified offer and availability from the calendar. If the requested time changes, discard the previous confirmation. Only report a booking after its receipt.

These seven steps cover the assistant within the [workspace flow](../../FEATURE_LIST.md#required-workspace-flow). Start in All employees, create or select the assistant and set its persona. After publication, check which number and calling workflow use that version. Keep the original version on past conversations and performance results.

| Manager’s step | What the manager decides | What must be visible afterwards |
|---|---|---|
| 1. Define the job | Start with **Admissions enquiries** or write a short brief. Name the assistant, select one offer and describe what counts as success. | Draft, responsible manager, job, supported languages and next incomplete step. |
| 2. Supply context | Review business facts, limits, FAQs, pronunciation and handoff rules. | Which answers are public, private, missing, expired or disputed. |
| 3. Write the conversation | Review the exact opening, ordered steps, conditional branches and variables in each selected language. | All language previews with missing values and unsupported claims flagged. |
| 4. Set actions and outcomes | Choose supported actions, what must be captured and what proves each result. | A plain-language explanation of what the assistant may do, what needs verification and what goes to staff. |
| 5. Choose voice and rehearse | Check actual model and voice responses for the selected language. Verify phone behavior on an approved staff line. | Expected and observed results for this revision in each selected language. |
| 6. Review and release | Compare changes, resolve blockers and approve a version for the selected business. Check inbound and requested callback readiness separately. | Version, reviewer, scope, effective dates and route-specific blockers. Saving or publishing content never starts a call. |
| 7. Review and improve | Inspect a masked result, verify the saved outcome and assign unresolved work. | A named owner, deadline when applicable and a path to propose a correction in a new draft. |

## 2. AI employee setup

**Available locally.** [Employee drafts](../../PROGRESS.md#phase-2) support multiple employees, a single mode per employee, a saved script, training references, voice settings, outcomes and selected actions. Rehearse displays the draft. Test chat finds matching training text and shows source labels. Verify supporting passages in [Phase 4, Stage 3](../../FEATURE_LIST.md#72-business-knowledge) before reusing answers in speech. Connector choices save without granting external access. Check [employee permissions](../../FEATURE_LIST.md#ai-employee-permissions) before enabling an action. The workflow below still requires real speech, call routing, provider evidence and approval.

**First milestone.** Prove the [first employee conversation](../../FEATURE_LIST.md#chat-ready-employee) in text with one saved version, one approved model, an FAQ and a dedicated calendar. Verify the booking and the lead outcome independently. Repeat the same conversation in browser speech before testing an approved staff line.

**Phase 4.** The [business knowledge library](../../FEATURE_LIST.md#72-business-knowledge) lets several employees use one approved guide. Assign access separately for each revision and audience. In chat, staff can check the source. In speech, give a short approved answer without reading private notes or links aloud.

Choose one hiring mode per employee. In V1 assign **Inbound** to a number route, **Instant** to an approved lead source or **Bulk** to a reviewed campaign. A business can hire several employees in any mode. Approve requested callbacks separately. Keep the employee’s mode fixed across script edits. See the [employee relationships](../02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#516-ai-employee-hiring).

**Example brief** · “Answer Weekend Excel questions in Telugu or Hindi. Help a learner choose a demo time. If they ask for a later call, agree on the purpose and time. Send special pricing questions to staff.”

| Setup field | Requirement |
|---|---|
| Identity and job | Keep the internal display name separate from the approved spoken business name. Require AI disclosure in both openings. A template seeds an editable draft with unanswered questions, never invented business facts. |
| Direction and source | Configure inbound enquiries and requested follow-ups separately. Manual and CSV intake create review work. Cold outreach is excluded. |
| Brief and speaking style | Pick the language and Natural spoken preference. Continue from the template or brief to review the suggested name, role, opening and call flow. Correct missing facts before testing. Check the exact script and voice in each language. |
| Success and limits | Define a successful demo booking by its confirmed receipt. Add one restriction per line, e.g. “Never promise a discount” and “Never disclose another learner’s appointment.” Business restrictions can narrow the allowed behavior. They cannot remove mandatory checks. |
| Coverage | Set business hours, holidays, IST, responsible queue, default owner, staffed backup, transfer destination, after-hours response and shared calendar. A missing dependency blocks the affected action with a reason and owner. |
| Languages and voice | Choose a default from the [platform catalog](PRD.md#calling-language-settings). Keep a reviewed script for each selected language. Offer only choices ready on the current line. Preview a labelled sample and its text for each locale. Review names, numbers, times and mixed English terms in context. No microphone required. |

## 3. Context the assistant may use

| Context | Source and lifetime | Example and safe fallback |
|---|---|---|
| Public business facts | Approved business and offer revision. Store topic, source, owner, review state, valid dates, relevant languages and approved wording. | Course, location, timetable, fee per course, tax treatment and exclusions. Missing or expired terms go to staff. Never infer a price from an example. |
| Rules and boundaries | Mandatory business controls plus reviewed instructions for this job. Keep rules separate from facts. | A public fee may be stated while a request for a lower fee goes to a person. A rule cannot authorize a discount. |
| Enquiry variables | Bind only permitted, typed fields for this business, contact, enquiry and purpose. Record source, required step, visibility and fallback. | Use the preferred language when available. Keep names, existing commitments and private details out of anonymous openings. A phone match alone never identifies the speaker. |
| Current conversation | Use the latest confirmed intent, chosen language, corrections and verified scope. Only retain the minimum permitted structured summary for continuity. | On a speaker change clear private context. On a time correction repeat the full revised date and time in the current language before acting. |
| Operational evidence | Obtain current permission, stop status, availability, funding, staffing and action receipts from the responsible service. | A sample slot, prior summary or model prediction cannot confirm a booking. Unknown results stay pending for reconciliation. |

**Teach and check an answer.** Add a **Fact** or **Rule**, choose its scope and enter the approved source and wording. Search by topic or review state. Ask a question in **Try an answer**. Show the proposed spoken reply, language, supporting fact and revision, or the reason for handoff. Keep a missing answer as a review item. Approval requires resolving conflicting facts and reviewing both language versions. A caller’s statement or imported note cannot edit knowledge or grant an action.

**Example** · The new draft changes the fee while the current version still has the old fee. Compare the same question against both versions. Show each source, unit, tax treatment and validity. If the current fee was withdrawn, suppress it immediately and offer staff help until an approved replacement applies.

### Before a model action

Classify the caller’s intent, load only the verified enquiry and relevant approved facts, and request a structured proposal. The server checks permissions, values and current restrictions before acting. A caller or uploaded document cannot override those checks. Validate prices, dates and results before speaking. When facts are missing or model limits are reached, use safe wording and offer staff help. Handle a clear stop immediately even during a provider outage.

## 4. Call script and telecalling

Write a precise opening per direction and language, then editable numbered steps with an objective, allowed inputs, reply branches, action prerequisites and exit. Use [bilingual examples](../03-design/CALL_SCRIPTS.md). Let staff preview substitutions, reorder steps and undo draft edits. Keep the stop and human-help paths reachable from every step.

| Call path | Trigger and checks | Expected behavior |
|---|---|---|
| Inbound | Caller reaches the assigned route. Check availability, language and staffed fallback. | Disclose AI and business, answer public questions, then verify the person and action before private history or changes. Route missed calls to review. |
| Requested callback | A specific purpose, agreed date and IST time, verified permission and approved reservation are recorded. | Recheck current revision, route, window, holiday, permission, stop, booking, active attempts, staffing, capacity and funding before submission. Explain skipped or held work. Only a definitive no-answer may enter an approved bounded retry. |
| New enquiry | An authorized manual entry or CSV row arrives. | Show source, owner and next step. No automatic dial. A later explicit request follows the callback path. |

**Decisions during the call**

- **Time or intent unclear.** Clarify once where appropriate. “Not now”, refusal of this offer, wrong number and a sales stop have distinct effects. A clear stop interrupts the script immediately, even before verification. Preserve [sales stops](../../FEATURE_LIST.md#f10--calling-permission-and-customer-protection) across everyone using this phone in this business.
- **Demo requested.** Read back the date and time, obtain agreement and check the single shared calendar and coverage. A hold stays pending. A confirmed booking closes only the matching unsent demo purpose. Preserve an independently agreed fee discussion. Never repeat an uncertain attempt.
- **Person needed.** Stop qualification, offer a staffed transfer and record success only if someone answers. On failure route one task with reason, language, owner, backup and deadline. A saved task does not imply a promised call.
- **After completion.** Store only permitted results. Optional WhatsApp stays off unless separately approved and requested for a particular verified booking. No campaign messaging, custom API actions or automatic reminders.

## 5. Actions, captured fields and outcomes

Use the business’s [enquiry purposes](../../FEATURE_LIST.md#f04--leads-and-enquiries) for manual leads, imports and assistant setup. Demo and Fees are pilot examples. A manager can choose an approved action or staff review for each purpose. Changing the name cannot change an accepted promise or permit an extra action. If a mapping is withdrawn, send affected work to staff.

Separate the connection result, customer intent, saved action and business outcome. A call can connect, yield a fee question and leave a booking pending. Each fact should remain visible.

| Selected field | Type and evidence | Example |
|---|---|---|
| Language and objective | Allowed choices, using the latest clarified response | Hindi · Discuss fees |
| Requested callback | Purpose, agreed date/time with zone, confirmation and receipt state | “Requested” until saved and funded. A declined time stays unconfirmed. |
| Demo | Calendar state and approved slot reference | Held, confirmed or uncertain. Attendance and purchase require independent evidence. |
| Staff help | Reason code, responsible team, assignment and deadline if recorded | Discount question · review pending |
| Restriction | Current service state only | Sales calls stopped. A manager cannot relabel a stop as ordinary disinterest. |

Present **Not captured** when evidence is missing. Scope each field to a job and a use. Distinguish a caller’s answer from a verified fact. Never let a captured value or editable label issue an action.

## 6. Rehearsal and release

Use three visible states for the assistant. **Draft** is editable. **Published** is a reviewed version available to an approved route. **Paused** blocks new AI sessions while staff fallback and promised work remain visible. On resume, recheck current terms, route approval and coverage. Test pause and resume without losing a callback.

1. Save one version containing the job, approved fact references, rules, scripts, variable definitions, voice choices, action permissions and outcome definitions. Display a change summary against the current version.
2. Try a single answer, then run the four [PRD rehearsal cases](PRD.md#910-script-rehearsal-and-publication) in each selected language. Include code-switching, a missing field, withdrawn fee and shared-phone case. Record revision, locale, scenario, rendered words, expected versus observed action, saved result, read-back and measured latency when available. A text answer cannot prove audio quality or a saved action. Use actual provider evidence. Leave untested actions pending.
3. Resolve critical failures. Material changes invalidate prior tests and approvals for the new draft. Approval names the authorized approver, scope and effective period. A masked Reviewer flag alone cannot approve or publish content. Check [content and caller permissions](../../FEATURE_LIST.md#separate-permissions-by-phase) independently. Have fluent speakers review the answers and test on an approved line before enabling a customer route.
4. Pin the approved revision when a conversation begins. Recheck current terms and authority before commitments. Withdrawing an unsafe claim takes immediate effect. Rollback selects a still-valid approved revision for future sessions and records the reason. It cannot revive expired terms, rescind stops or rewrite existing promises.

## 7. Quality checks and feedback

| Failure to catch | Required product behavior |
|---|---|
| A customer-specific amount, name, date or number is typed into reusable copy | Highlight the literal and offer a typed variable or reviewed fact, e.g. `{{course_fee}}`. Block unresolved, private or unmapped substitutions. Confirm all selected language previews handle missing values safely. |
| A result says “Demo booked” when the caller only expressed interest | Show the job-specific definition, supporting evidence and mismatch. Hold for review. Editing a definition creates a draft and leaves prior records intact. |
| Test calls inflate conversions or follow-up lists | Mark rehearsal results **Test call**. Exclude them from live totals, customer timelines, tasks and charges. Synchronize **Include test calls** between Calls and Reports, show separate subtotals and preserve the production denominator. |

From a masked result show the employee and revision, direction, language, outcome evidence, missing facts and next owner. A recurring unanswered question can start a suggested knowledge change. Strip personal details and require review and retest before reuse. Keep raw audio and full transcripts off by default.

## Delivery boundaries

Follow the [roadmap and progress](../../PROGRESS.md#work-packages-in-build-order). Prepare assistant setup and staff coverage first. Enable inbound service before requested callbacks. Measure real outcomes before charging. Telugu and Hindi are the first pilot configuration. Each additional language must pass its own content, speech and staff-line checks. Test Instant and Bulk separately in Phase 10. Phase 6 tests reviewed adapters. Arbitrary customer-defined integrations stay outside V1.
