# reachOut · Roadmap and progress

**24 December 2026 · Development paused · F04 retest pending.** Prepare the signed-in workflow for the [F04 privacy retest](docs/06-planning/MANUAL_TESTING.md#f04-privacy-retest). Final QA, technical review and your approval are pending. No live calls, customer payments or production release have been verified.

**Start with F04.** The current Leads and Tasks pages are placeholders. Connect the existing assignment and privacy rules to signed-in business members before the [privacy retest](docs/06-planning/MANUAL_TESTING.md#f04-privacy-retest). The [access review](#authentication-and-rbac) separates current coverage from release requirements.

- **Authentication** answers “Who signed in?”
- **Role-based access control (RBAC)** answers “What can this person see or change?”
- **Staff management** covers invitations, role changes and revocation.
- **Privacy** keeps restricted fields out of the response and off the screen.

[Chat readiness](#chat-readiness) · [7 stages and 17 RAG subtasks](#phase-4-rag-subtasks) · [Role permissions](#role-permissions-by-phase) · [Admin responsibilities](#admin-responsibilities-by-phase) · [Workspace flow](#workspace-flow-checks) · [Phases](#phases) · [Target ER architecture](docs/04-engineering/DATABASE_DESIGN.md#10-target-postgresql--pgvector-er-architecture-12-phase-plan) · [Completion checks](#when-a-feature-is-complete) · [Manual results](#manual-test-results) · [Open fixes](docs/06-planning/LLD_CHANGES.md) · [Team responsibilities](docs/06-planning/TEAM_ASSIGNMENTS.md#delivery-sequence)

## Phases

**Product rule for all twelve phases.** Ship real workflows only. Use signed-in accounts, saved business data and verified provider results. Show an empty, blocked, pending or failed state when evidence is missing. No account picker, simulation mode, sample dashboard, pretend call or invented success in the product. Keep test helpers outside the shipped app. An isolated QA run cannot establish live readiness.

Follow the numbered phases below. Each ID has one primary phase. The [feature register](#feature-register) keeps the original ID order and Scope links for the frontend and earlier reviews. Use the sequence under each phase for delivery. The [36 tracked items](#built-features-by-phase) include earlier test evidence and map to the existing IDs or internal tools. Verify later dependencies again when they become available. Work on one ID at a time and record QA, technical review and manual approval before moving on.

| Phase | Feature IDs | What the user can do | Status |
|---|---:|---|---|
| [1 · Business foundation](#phase-1) | 42 | Protect staff and lead records. | Partial local build · F04 retest blocked |
| [2 · AI employee management](#phase-2) | 1 | Hire and manage independent employees. | Partial local build |
| [3 · LLM and text chat](#phase-3) | 3 | Talk to one saved employee in text. | Planned · local rule-based chat exists |
| [4 · Knowledge base and RAG](#phase-4) | 1 | Answer from approved business knowledge. | Planned · [7 partial, 10 missing](#phase-4-rag-subtasks) |
| [5 · Tool calling and actions](#phase-5) | 3 | Read live records and safely request changes. | Planned · action choices saved |
| [6 · Connectors, plugins and MCP](#phase-6) | 2 | Connect approved services to selected employees. | Planned · draft settings saved |
| [7 · Agentic RAG and memory](#phase-7) | 2 | Choose the right source and remember only permitted context. | Planned · outcome settings saved |
| [8 · Chat testing and approval](#phase-8) | 2 | Prove the text workflow before voice. | Planned · local Test chat and revisions exist |
| [9 · Voice integration](#phase-9) | 2 | Use the same tested agent through speech. | Planned · voice preferences saved |
| [10 · Numbers and telephony](#phase-10) | 26 | Connect verified lines and prove each calling mode. | Planned |
| [11 · Wallet and billing](#phase-11) | 12 | Control spend and reconcile real payments. | Planned |
| [12 · Analytics and optimization](#phase-12) | 10 | Improve quality and cost from verified results. | Planned |

The **Scope** column links all 110 numbered entries in the [feature list](FEATURE_LIST.md) to 106 delivery IDs. One check can cover related entries, such as CSV preparation and row review. A shared entry can also need separate checks, such as F01 reassignment and F01A transfer history. Verify earlier screens again when a later feature changes their data.

## Built features by phase

[What each item does](FEATURE_LIST.md#built-features-by-phase) · [Employee checks](docs/06-planning/MANUAL_TESTING.md#saved-employee-checks) · [Evidence](docs/06-planning/PROJECT_STATUS.md#employee-build-evidence)

These 36 items include earlier work. In Phase 1, items 5–14 describe earlier lead, task and calling checks. The active signed-in app has a basic dashboard and placeholder Leads and Tasks pages. Item 15 is a frontend snapshot with no current Progress route. Use the [access review](#authentication-and-rbac) for current coverage. Final QA, user approval and release decisions remain open.

### Phase 1 build

| # | Feature | Delivery ID | Status |
|---:|---|---|---|
| 1 | Privacy | F04 | Retest blocked |
| 2 | Authentication | F04A | Partial |
| 3 | Role-based access (RBAC) | F04B | Partial |
| 4 | Staff management | F04C | Partial |
| 5 | Do not call | F05 | Fix required |
| 6 | Call safety | F05C | Fix required |
| 7 | Task assignment | F01 | Fix required |
| 8 | Assignment history | F01A | Fix required |
| 9 | Lead creation | F02 | Local |
| 10 | CSV preview | F03 | Local |
| 11 | CSV import | F03A | Local |
| 12 | Lead pipeline | F05A | Incomplete |
| 13 | Enquiry timeline | F05D | Incomplete |
| 14 | Dashboard | F01B | Verification pending |
| 15 | Feature progress | Internal | Earlier snapshot |

### Phase 2 build

| # | Feature | Delivery ID | Status |
|---:|---|---|---|
| 16 | Employee sidebar | F05B | Built locally |
| 17 | Employee overview | F05B | Built locally |
| 18 | All employees | F05B | Built locally |
| 19 | Hire an employee | F05B | Built locally |
| 20 | Instant mode | F05B | Settings saved |
| 21 | Bulk mode | F05B | Settings saved |
| 22 | Inbound mode | F05B | Settings saved |
| 23 | Call script | F05F | Draft editor built |
| 24 | Training | F05E | Settings saved |
| 25 | Actions | F05G | Settings saved |
| 26 | Outcomes | F05G, F05L | Settings saved |
| 27 | Voice settings | F05H | Settings saved |
| 28 | Language settings | F05B, F05H | Settings saved |
| 29 | Employee settings | F05B | Settings saved |
| 30 | Archive and restore | F05B | Built locally |
| 31 | Database persistence | F05B | Verified locally |
| 32 | Business isolation | F04B, F05B | Verified locally |
| 33 | Configuration history | F05M | Partial |
| 34 | Automatic saving | F05M | Verified locally |
| 35 | Test chat | F05I | Built locally |
| 36 | Connectors | F05G | Settings saved |

**Phases 3–12 remain open.** Local Test chat matches saved training text and shows source labels. Detecting a stop phrase in a test is different from recording a real opt-out. Saved connector settings do not prove account authorization or execution. No live model, retrieval service, speech, customer call or payment has been verified.

## Delivery sequence

Use the [employee journey](FEATURE_LIST.md#employee-journey-by-phase) for the user-facing steps and [manual checks](docs/06-planning/MANUAL_TESTING.md#employee-journey-checks) for test evidence. One agent serves text and voice. A test chat requires neither a number nor a customer wallet. Collect internal costs from the first model request. Keep test records isolated from customers.

### Chat readiness

**Next AI employee milestone · Planned.** Prove one complete conversation in Test chat before adding speech. Keep development paused and F04 as the first pending retest. These tasks group work under existing IDs. They do not grant approval or change delivery order.

**Today** the [chat screen](apps/web/src/features/employees/ChatTab.tsx) sends up to ten prior messages. The [local handler](apps/api/src/routes/employees.ts) ignores them, matches keywords and returns saved text or a script. Source labels and a stop flag are visible. No model conversation, verified opt-out or calendar booking has been demonstrated.

| Checkpoint | Tasks | Evidence needed |
|---|---|---|
| Access and draft | [1](#phase-1) · [2](#phase-2) | An authorized tester opens one paused employee with isolated records. |
| First conversation | [3](#phase-3) · [4](#phase-4) | A real model understands a follow-up, cites an approved passage and declines unsupported claims. |
| First action | [5](#phase-5) · [6](#phase-6) · [7](#phase-7) | The tester corrects a time and confirms once. The calendar has one event and the test lead has one matching outcome. |
| Text approval | [8](#phase-8) | The [manual cases](docs/06-planning/MANUAL_TESTING.md#chat-acceptance) pass for the recorded revision. The user approves text testing results. |
| Reuse in voice | [9](#phase-9) · [10](#phase-10) | Repeat the same cases with browser speech, then on approved staff lines. Test interruptions, silence and handoff separately. |
| Paid usage and reporting | [11](#phase-11) · [12](#phase-12) | Enforce funding before paid traffic. Reconcile test cost separately and exclude tests from customer results. |

Use the [feature breakdown](FEATURE_LIST.md#chat-ready-employee) for the user experience and the [transcript guide](docs/04-engineering/SYSTEM_DESIGN.md#transcript-guide) for design choices. Each task includes its screen, server checks, saved state where needed, validation, failure handling and tests. Leave unfinished parts of a shared ID open.

## Phase 1

### Business foundation

**Partial local build · F04 retest blocked.** Keep the current login simple during local development. Complete privacy, sign-in, MFA, RBAC and business separation before production. Verify administration, consent, opt-outs, audit, tasks, lead intake, imports, pipeline, history and dashboard.

**IDs in order** · F04 → F04A → F04O → F04P → F04B → F04F → F04G → F11B → F04C → F04H → F04D → F11A → F04I → F04M → F04J → F04E → F11 → F04L → F11M → F11N → F05 → F05C → F12 → F12A → F12B → F11C → F04N → F01C → F01 → F01A → F02D → F02E → F02 → F02A → F02B → F04K → F02C → F03 → F03A → F05A → F05D → F01B

**Access for the chat pilot · F04, F04B, F05 and F05B**

- [ ] Use fictional leads and two isolated businesses. Check the tester’s membership and employee access before loading any conversation, source or result.
- [ ] Repeat after a role change and a business switch. Keep signed-in lead lookup, reassignment and writes blocked until the affected privacy checks pass. Test a stop against an isolated record without sending a call.

**Pass check.** Retest F04 first on the signed-in application. Reassignment must hide restricted data, revoked access must fail and an opt-out must survive a retry. Use fictional data until access and privacy gates pass.

### Authentication and RBAC

**Local testing.** Use email and password, one active business at a time and the existing [four roles](FEATURE_LIST.md#current-access-and-planned-roles). Use isolated test accounts and fictional data. Keep server checks on every business request. No email service or authenticator is needed for this step. Test account persistence with PostgreSQL because the default local account store resets on restart.

**Upgrade in place.** Keep user IDs, memberships and permission checks. Reuse the session system but require fresh verification when switching methods. Replace password verification with email OTP for invited or registered users. Add the app challenge for privileged roles before granting access. Use Resend as the first configurable sender. A sender change must never alter a role or membership.

**Before customer use.** Close public signup, verify invitation acceptance, OTP, privileged MFA and recovery, then test revocation across open sessions. Keep password login out of the released flow, including during provider outages. These are remaining Phase 1 requirements under the same IDs.

| ID | Current status | Evidence today | Missing work |
|---|---|---|---|
| **F04** | Retest blocked | Task privacy tests use the earlier demo session. Leads and Tasks are placeholders after password login. | Connect assigned work to current memberships. Retest hidden fields, transfer, removal, retry and fresh login. |
| **F04A** | Partial | Public signup, password login, request limits, protected cookies, session restore, refresh rotation and logout exist. | Close public signup. Add invited or registered email OTP, expiry, replacement, attempt limits and cross-tab session checks. |
| **F04O** | Missing | No authenticator enrollment or challenge. | Require a fresh app code for privileged access, including role changes and workspace switches. |
| **F04P** | Missing | No verified reset process. | Require independent review, revoke old sessions and device, notify and enroll again. |
| **F04B** | Partial | Four roles and 19 permission keys. Team and AI Employees check business and permissions. | Separate staff and platform duties. Add explicit grants and assignment, field and open-session checks. |
| **F04F** | Missing switch | Memberships support multiple businesses. Login selects one active membership. | List active businesses, switch safely, clear prior records and recheck MFA. |
| **F04G** | Partial | Menus, some route checks, mobile navigation, themes and an offline notice exist. | Check every direct link and keyboard path. Distinguish denial, no results, unavailable data and unsaved changes. |
| **F11B** | Missing controls | No platform invitation settings. CSV tests use earlier limits. | Configure invitation expiry and import limits. Preserve the expiry of existing invitations. |
| **F04C** | Partial | An Owner adds Manager or Staff directly, changes roles and deactivates members. Managers can view the roster. | Add delegation, seat checks, emailed invitations, OTP acceptance, withdrawal, replacement and notices. |
| **F04H** | Partial | Owners cannot be edited here. Non-owners can be deactivated. | Protect the last owner during succession, transfer work, cut off urgent access and recover unassigned work. |
| **F04D** | Different flow | Public signup creates an active business and Owner immediately. | Use Platform Admin onboarding with a pending business, invited Owner, OTP, MFA and acceptance. |
| **F04E** | Partial | Database login checks active business status. | Add authorized suspension, reasons, review of affected work and controlled restoration. |
| **F04L** | Partial | PostgreSQL records signup, login, team changes and permission denials. | Add permission-controlled history, reasons, outcomes and linked corrections. |
| **F11M** | Missing | No verified staff email provider selection. | Configure and verify Resend per environment with separate Operations and Admin permissions. |
| **F11N** | Missing | No controlled sender change. | Test, approve, pause and restore senders without losing pending delivery evidence. |
| **F04N** | Missing | No configurable staff reasons in Team & Roles. | Separate access and transfer reasons. Preserve history and mandatory choices. |

Follow the ID order above. Prepare the email sender for F04A, then verify its admin controls separately under F11M and F11N. [Local checks](docs/06-planning/MANUAL_TESTING.md#local-access-checks) and [automated results](docs/06-planning/PROJECT_STATUS.md#phase-1-access-evidence) do not close the production checks or replace manual approval.

## Phase 2

### AI employee management

**Partial local build.** Choose a template or brief, set role, instructions and languages, choose one fixed mode and review the paused employee. Save changes, reopen by ID, archive or restore. Keep employee, manager and offer separate.

**IDs in order** · F05B

**Prepare one employee · F05B**

- [ ] Pick a paused employee and save one role, one mode, one offer, the allowed languages and a handoff rule. Reopen the same revision after sign-in.
- [ ] Open a private Test chat without assigning a phone number or funding a customer wallet. Confirm that another employee’s draft cannot change this session.

**Pass check.** Create Instant, Bulk and Inbound employees, including two with the same name. Check sidebar, search, persistence after sign-out and restart, denied cross-business access and conflicting edits. Manager assignment, readiness and standalone PostgreSQL verification remain open.

## Phase 3

### LLM and text chat

**Planned · local rule-based chat exists.** Select an approved text model and version. Combine instructions, current business facts, permitted variables and language. Stream real replies. Keep session history and record response time, token use and cost per business from the first request.

**IDs in order** · F11D → F05F → F05K

Use F11D for text model availability here. Recheck its action controls in Phase 5 and speech providers in Phase 9. Keep the full ID open until those checks pass.

**Get a real answer · F11D, F05F and F05K**

- [ ] **Choose the model.** Connect one approved text provider through the existing backend. Set the version, timeout, usage limit and safe error message.
- [ ] **Build the conversation.** Load the saved instructions, allowed business facts, language and recent turns for this session. Resolve approved variables. Ask for missing details rather than inventing them.
- [ ] **Test a follow-up.** Stream the reply. Say “I need weekend classes”, then ask “What did I prefer?” Check that a fresh chat forgets it. Measure time to first text, total time, tokens and cost. No tool should run for this case.

**Pass check.** Ask a follow-up, change language and start a fresh session. Check missing context, timeouts and spend limits. No invented price, cross-session disclosure, external action or phone dependency. A script preview is insufficient.

## Phase 4

### Knowledge base and RAG

**Planned · local text notes available.** Ingest FAQs, notes, PDFs, Word files, approved web pages and internal documents. Extract and review text, split by heading, deduplicate, index and track owner, language, audience, employee access, version and expiry. Retrieve only permitted passages and show sources.

**IDs in order** · F05E

#### Phase 4 RAG subtasks

**F05E · Planned · 0 complete · 7 partial · 10 missing.** Partial means some code can be reused. Missing means the capability is absent, even where a placeholder exists. All 17 checks remain open. These seven stages sit inside Phase 4. Subtask numbers match the [manual checks](docs/06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks) and stay the same in build order.

**Current build.** [Training](apps/web/src/features/employees/Configuration.tsx) saves employee-specific entries and references. [Test chat](apps/web/src/features/employees/ChatTab.tsx) reads TXT, Markdown and CSV up to 64 KiB into a note. The [chat handler](apps/api/src/routes/employees.ts) ignores history, ranks up to three keyword matches and replies with the first entry or a script. A link or filename can match without providing evidence. [Draft storage](packages/db/src/employees.ts) and [access tests](tests/employees-auth.test.ts) provide a starting point.

**First usable chat target.** Stage 3 needs the [Phase 3 model](#phase-3). Start with a fictional Weekend Excel FAQ. Ask for a course code, check its citation, then withdraw it and repeat in the same chat. Use approved live records for changing fees and bookings. Keep speech, calls and billing separate.

**Throughout all seven stages.** Start evaluation and cost monitoring (16 and 17) in Stage 1. Repeat the relevant checks after each change. Enable semantic or hybrid search only when measured results justify it. Stage 7 records the final decision.

##### Stage 1 · Knowledge foundation

- [ ] **1. Business knowledge library.** **Partial.** Training entries belong to a single employee. Create one library per business. Start with a reviewed Weekend Excel FAQ. Add the course file when imports are ready. Record owner, language, audience and validity.
- [ ] **7. Document versioning.** **Partial.** Draft history covers the whole employee. Sources have no independent revisions. Keep one document per file, entry or canonical page. Save immutable revisions, approval, effective dates and withdrawal. Preserve the previous valid version during review.
- [ ] **2. Employee knowledge permissions.** **Partial.** Business and employee role checks exist. Individual sources have no grants. Grant selected employee revisions access to the source and approved document versions. Deny other businesses and unassigned employees. Recheck before disclosure.
- [ ] **3. Private file storage.** **Missing.** Original files and page snapshots are never stored. Keep originals and web snapshots in private S3-compatible storage, with a private local option for development. Store protected references, checksums and retention rules in PostgreSQL.

**Check.** Share one approved source with Sales and Support. Revoke Sales access. Support keeps access and other businesses stay excluded.

##### Stage 2 · Text ingestion

- [ ] **4. FAQ and text ingestion.** **Partial.** FAQs and notes work. Text imports silently stop at 4,000 characters. CSV is read as plain text. Save each question with its answer. Validate notes, TXT, Markdown and approved CSV mappings. Report rejected or truncated input. Route changing prices and customer records to structured data.
- [ ] **8. Chunking and metadata.** **Missing.** Saved entries have no searchable passages or source positions. Keep each FAQ intact. Split documents by heading or clause and catalogs by product. Preserve table headings, source position and language. Test overlap only when facts span boundaries.

**Check.** Preview complete FAQ pairs and text passages with their locations. Report skipped rows or lost text.

##### Stage 3 · Basic retrieval

- [ ] **9. PostgreSQL full-text search.** **Missing.** The server matches substrings in saved titles and content. Index passage text. Apply business, revision, audience, language, approval and validity checks before ranking. Record an exact-term baseline using course names, codes and policy terms.
- [ ] **14. Source citations.** **Partial.** Chat shows title and type. The server returns the start of the entry, which may omit the match. Return a short supporting passage, title, version and location to an authorized tester. Check the grant again before showing it. Do not expose private files or unsupported claims.

**Check.** Use the Phase 3 text model to answer from an approved passage, cite it and ask for help when evidence is missing.

##### Stage 4 · Document processing

- [ ] **15. Incremental indexing.** **Missing.** There is no knowledge refresh or indexing job. Detect changes by checksum. Refresh changed pages or passages, reuse compatible vectors and remove stale results. Test withdrawal, deletion, retry and a failed refresh.
- [ ] **5. PDF and Word extraction.** **Missing.** Training saves a PDF name only. Word import is unavailable. Check type and size. Extract headings, tables, page or section locations and text. Use OCR for scans when approved. Flag missing or unreadable sections for review.
- [ ] **6. Website crawling.** **Missing.** Training saves a link without reading the page. Start with one approved URL, then selected pages. Limit allowed sites, depth, page count and refresh frequency. Respect site permissions, skip excluded pages and strip menus and adverts.

**Check.** Refresh a PDF, Word file and approved page. Recover from a failed import and exclude withdrawn content immediately.

##### Stage 5 · Vector search

- [ ] **10. Embedding generation.** **Missing.** No model converts passages to vectors. Test one approved multilingual model. Record model revision, dimensions, input hash, usage and cost. Reuse compatible unchanged input within the business.
- [ ] **11. pgvector integration.** **Missing.** No vector columns, model catalog or vector index exist. Store vectors with their passages in PostgreSQL using pgvector. Enforce compatible dimensions and model versions. Verify a full rebuild and restore before switching indexes.
- [ ] **12. Semantic retrieval.** **Missing.** The server cannot search by meaning. Encode the question with a compatible model. Retrieve only allowed passages. Compare paraphrases and English, Telugu, Hindi and mixed-language cases against text search.

**Check.** Compare multilingual paraphrases with the text baseline. Reuse unchanged embeddings and verify a rebuild.

##### Stage 6 · Hybrid retrieval

- [ ] **13. Hybrid search and RRF.** **Missing.** There are no ranked text and vector lists to merge. Compare exact-term and semantic results. Evaluate BM25 where supported and merge the two ranked lists by passage ID using reciprocal rank fusion (RRF). Remove duplicates and limit context.

**Check.** Compare combined rankings with each search method alone. Keep exact codes and remove duplicate passages.

##### Stage 7 · Final evaluation

- [ ] **16. Knowledge evaluation.** **Partial.** Tests check a citation title and employee access. Retrieval quality is unmeasured. Run the same questions against text, semantic and combined search. Compare supporting passages, citations, refusals, language accuracy, access denials, delay and cost. Record the chosen approach.
- [ ] **17. Processing and cost monitoring.** **Partial.** Test chat shows total response time only. Track queue age, extraction, OCR, embedding usage, storage, retries, failures and search time by business and source version. Enforce limits and keep test spend separate.

**Check.** Record accuracy, access denials, response time and cost for the same questions. Keep the simplest method that passes.

[Feature details](FEATURE_LIST.md#72-business-knowledge) · [Entity relationships](docs/02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#business-knowledge-relationships) · [Database design](docs/04-engineering/DATABASE_DESIGN.md#phase-4-knowledge-storage) · [Acceptance checks](docs/06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks) · [Transcript references](docs/04-engineering/SYSTEM_DESIGN.md#transcript-guide)

**Pass check.** Compare answers with known facts and citations. Withdraw, replace and expire a source. Test conflicting prices, unsupported questions and another business’s documents. Missing evidence must lead to clarification or staff help.

## Phase 5

### Tool calling and actions

**Planned · action choices saved.** Expose narrow backend tools. Read verified lead details, current prices and available slots first. Then test lead updates, staff tasks, callbacks, booking proposals and escalation. Cap time, steps and cost. Handle opt-outs immediately.

**IDs in order** · F05G → F11E → F08C

**Give the employee limited actions · F05G, F11E and F08C**

- [ ] **Read first.** Define named operations for current fees, permitted lead fields and available times. Validate each request on the server. Never give the model direct database access.
- [ ] **Confirm changes.** Check authority, caller proof where required, consent and the exact date, time and time zone. A correction cancels the earlier confirmation. Only a verified result supports a success message.
- [ ] **Handle exceptions.** On a stop, halt selling immediately and record suppression or escalate the failure. For a human request, create one assigned follow-up with a deadline and check its receipt.

**Pass check.** Verify identity, role, purpose and consent. Read back important changes, require confirmation and return a receipt. Retry the same request without duplicate work. Leave uncertain outcomes pending. Use isolated records until live approval.

## Phase 6

### Connectors, plugins and MCP

**Planned · draft settings saved.** Use one adapter contract. Start with the shared Google Calendar. Extend it to one pilot CRM after the booking works. Approve tools, field mappings, credentials and permissions per business. Test a reviewed read-only MCP connection before wider use. Keep optional messaging disabled by default.

**IDs in order** · F07J → F11F

Use F05G’s approved action settings and the [connection checklist](docs/04-engineering/INTEGRATIONS.md#phase-6-connection-checklist) here. The calendar and messaging IDs retain their original scope. Check adapter access, CRM mappings and reviewed MCP tools against F05G and repeat them in the F05I conversation tests.

**Connect one calendar · F07J with F05G**

- [ ] Authorize a dedicated Google Calendar test account. Restrict it to this business and employee. Check open slots against business hours and existing holds without revealing other attendees.
- [ ] After confirmation, recheck the slot, create one test event and match its reference to the requested time. Repeat the request. A timeout stays pending until checked at the destination.
- [ ] Test revocation, conflicting bookings and disconnection. Keep CRM, reviewed read-only MCP tools and optional messaging as separate checks under their existing scope. They are not prerequisites for the first calendar demonstration.

**Pass check.** Verify read-only access first, then controlled changes in an isolated account. Test revocation, expired credentials, duplicate delivery, unsupported tool changes and another business’s records. Disconnect without breaking unrelated tools.

## Phase 7

### Agentic RAG and memory

**Planned · outcome settings saved.** Use one bounded agent to choose an approved answer, knowledge search, live lookup, clarification, confirmed action or handoff. Separate conversation memory, verified customer facts, business knowledge, employee rules and action receipts.

**IDs in order** · F07I → F05L

Combine the knowledge approved in F05E with tools from F05G. Test an initial request, a follow-up, correction, refusal and handoff under F05I. Reuse the same cases in speech and calls.

**Connect the conversation to the tools · F07I and F05L**

- [ ] **Choose the next step.** Answer directly, retrieve a document, read a live value, ask for clarification, request confirmation or hand off. Return each tool result to the model before the next decision.
- [ ] **Limit each turn.** Stop on a final answer, missing approval, repeated failure or the configured time, tool, step or cost limit. Never retry an uncertain write blindly.
- [ ] **Keep the right context.** Carry the learner’s weekend preference through a language change. Clear private details when the speaker changes. Link the verified booking to the isolated lead and record its outcome once. Interest alone is not a booking.

**Pass check.** Mix a policy question with a booking request. Correct the time and switch speakers. Discard stale approvals, clear private context and stop on limits. Distinguish interest, qualification, action success and confirmed outcome.

## Phase 8

### Chat testing and approval

**Planned · local Test chat and revisions exist.** Run real model conversations against a pinned employee, model, tools and source set. Inspect answers, citations, tool inputs and results, masking, cost and latency. Compare revisions and record expected versus actual outcomes by language.

**IDs in order** · F05I → F05M

Record a text decision for this revision. Keep voice, live staff calls and publication evidence open under the same IDs. Never mark the full feature complete from a chat result.

**Approve the text conversation · F05I and F05M**

- [ ] Run the [chat acceptance cases](docs/06-planning/MANUAL_TESTING.md#chat-acceptance) against one saved employee revision, model, source set and tool configuration. Test every enabled language and review each switch.
- [ ] Compare expected and actual replies, source passages, masked tool results, receipts, lead changes, delay and cost. Verify the calendar independently. Include refusals, missing knowledge, revocation, duplicate requests and outages.
- [ ] Block approval on any critical privacy failure, invented commitment or unauthorized action. Record QA, independent content review and the user’s manual decision. Repeat affected cases after a material change. Only approved text can move to browser speech.

**Pass check.** Require zero critical privacy, fabricated commitment or unauthorized-action failures. Retest material changes. Record independent content approval and manual decisions. Approval here covers text only. Repeat speech and phone checks later.

## Phase 9

### Voice integration

**Planned · voice preferences saved.** Start only after [text approval](#phase-8). Connect streaming speech recognition and synthesis around the text agent. Test browser microphone and speaker first. Compare voices and pronunciation, silence, noise, interruptions, language switches and latency.

**IDs in order** · F05H → F07G

**Pass check.** Repeat the approved chat cases in each enabled language, starting with Telugu and Hindi. Require fluent review. Interrupt before confirmation and prove no action occurs. Repeat on an approved staff line in Phase 10.

## Phase 10

### Numbers and telephony

**Planned.** Verify the business, number, supplier funds, screening, route and staff fallback. Publish a reviewed version to an approved test route. Prove inbound first, then requested callbacks, Instant sources and Bulk campaigns separately. Check bookings, attendance, missed calls, summaries and history.

**IDs in order** · F07F → F07M → F07A → F07H → F05J → F08 → F07 → F07B → F07C → F07K → F07D → F07L → F07E → F08A → F08D → F11G → F06G → F06 → F06A → F06F → F06B → F06C → F06D → F06E → F06H → F08B

**Pass check.** Use approved staff lines first. Test handoff, pause, rollback, duplicate triggers, shared stops, retries and no-answer cases. Require verified receipts. Keep recordings and retained transcripts off without approval. Require an approved pilot budget or Phase 11 funding before any billable traffic.

## Phase 11

### Wallet and billing

**Planned.** Apply approved plan terms. Track included minutes, wallet, holds, billed usage and hard limits. Verify invoices, GST, hosted checkout, prepaid recharge, renewals, cancellation, refunds and reconciliation. Keep supplier funds separate from customer credit.

**IDs in order** · F11J → F10 → F10A → F10H → F10B → F11K → F10C → F11L → F10D → F10E → F10F → F10G

**Pass check.** Race two holds against the last balance. Replay payment notifications and verify one credit. Reconcile actual usage, refunds and margins. Block paid customer traffic until funding, spending controls and payment evidence pass.

## Phase 12

### Analytics and optimization

**Planned.** Compare employee, release, language and mode over equal periods. Track qualification, conversion, knowledge gaps, tool failures, response quality, cost per conversation, call and conversion, and business margin. Check alerts, permissions, delivery receipts and retry.

**IDs in order** · F11H → F09B → F09 → F09C → F09F → F09G → F11I → F09A → F09D → F09E

**Pass check.** Match report totals to calls, bookings, purchases and billing. Exclude staff tests. Review proposed improvements before publishing. Rerun regression cases to confirm gains without weakening privacy or quality.

**Approval boundaries.** Phases 3–8 test real services with isolated records. A text pass authorizes voice testing only. Phase 9 needs browser evidence and Phase 10 needs staff-line evidence before any live approval. Within Phase 10, complete inbound review before outbound. Require verified funding and a hard stop before paid customer traffic. Phase 11 owns customer charges. Phase 12 reports actual outcomes. No new team assignment or acceptance is implied.

## Workspace flow checks

Follow the [required workspace flow](FEATURE_LIST.md#required-workspace-flow) in customer order. The delivery sequence puts chat before phone setup. Recheck the complete path with the [end-to-end manual checks](docs/06-planning/MANUAL_TESTING.md#workspace-flow-test).

| Phase | Delivery IDs | What must connect |
|---|---|---|
| [1 · Business foundation](#phase-1) | F04J, F04G, F03A, F05A, F05D, F01C | Find setup blockers, save a batch without dialing, switch Pipeline and List, open the same enquiry and assign follow-up. Add call and outcome filters as their data becomes available. |
| [2 · AI employee management](#phase-2) | F05B | Hire and manage independent employees. Keep mode and identity across edits. |
| [3 · LLM and text chat](#phase-3) | F11D, F05F, F05K | Talk to one saved employee in text. See the [pass check](#phase-3). |
| [4 · Knowledge base and RAG](#phase-4) | F05E | Answer from approved business knowledge. See the [pass check](#phase-4). |
| [5 · Tool calling and actions](#phase-5) | F05G, F11E, F08C | Read live records and safely request changes. See the [pass check](#phase-5). |
| [6 · Connectors, plugins and MCP](#phase-6) | F07J, F11F | Connect approved services to selected employees. See the [pass check](#phase-6). |
| [7 · Agentic RAG and memory](#phase-7) | F07I, F05L | Choose the right source and remember only permitted context. See the [pass check](#phase-7). |
| [8 · Chat testing and approval](#phase-8) | F05I, F05M | Prove the text workflow before voice. See the [pass check](#phase-8). |
| [9 · Voice integration](#phase-9) | F05H, F07G | Use the same tested agent through speech. See the [pass check](#phase-9). |
| [10 · Numbers and telephony](#phase-10) · Inbound | F07F, F07A, F07, F07B, F08A, F08D | Connect the selected published Inbound employee to the verified number. Trace an incoming call or missed call through Leads and Conversations. Keep unidentified calls separate until matched. |
| [10 · Numbers and telephony](#phase-10) · Callbacks | F12, F05, F06, F06B, F06D, F06E | Check the agreed request, stop status, time and funds again before dialing. Update the original enquiry and next action once. |
| [10 · Numbers and telephony](#phase-10) · Instant and Bulk | F06H, F08B | Connect an Instant source and launch a reviewed Bulk campaign. Check shared stops, timing, attempts and funds across employees. |
| [11 · Wallet and billing](#phase-11) · Usage | F10, F10A, F10H | Show plan minutes or Flex funds during setup. Reconcile permitted Performance usage to billing by call, period and all time. |
| [11 · Wallet and billing](#phase-11) · Checkout | F10B, F10C | Verify checkout before adding funds or activating paid access. Return to setup and recheck remaining blockers. |
| [11 · Wallet and billing](#phase-11) · Renewal | F10D, F10E, F10F, F10G | Recheck available funds and call readiness after renewal, cancellation, refund or correction. Preserve previous results and resolve open promises. |
| [12 · Analytics and optimization](#phase-12) | F05A, F05D, F09, F09C, F09F, F09G | Filter by employee, mode and version. Match lead totals, call history, employee performance and authorized exports. Return to the filtered list to follow up. |

**V1 calling scope.** Support all three modes in the same business. Approve each assignment separately. Limit review and publication to the selected employee.

- **Instant leads (F06H)** use an approved source with evidence of a request to call now. An authorized staff member can record that request without public developer access.
- **Bulk campaigns (F08B)** use only eligible requests from a reviewed audience. Require explicit launch and recheck each entry. Cold outreach remains excluded.

**After V1**

- **Developers** extends setup and phase 12 delivery history. Verify optional API and webhook setup, revocation, duplicate delivery and safe failure. A connection grants no permission to dial.
- **Transcript review** extends phase 10 Conversations. Require privacy approval, limited access and retention controls. Check both a permitted transcript and the summary-only experience.

## Providers by phase

See [functional choices](FEATURE_LIST.md#providers-by-phase), [account setup and approvals](docs/05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) and [cost options by phase](docs/06-planning/COSTS.md#provider-budget). No purchase is needed for the F04 privacy retest. The preparation below belongs to the existing feature checks. It does not change their order or status. Operations verifies the account, Finance checks terms and Platform Admin selects approved product services in **Providers**.

| Phase | Recommended services | What to verify |
|---|---|---|
| [1 · Business foundation](#phase-1) | Resend, authenticator app TOTP with otplib, AWS Lightsail Mumbai, managed PostgreSQL, Secrets Manager, SQS, CloudWatch and GitHub Actions | [Verify company DNS and the sender](docs/05-operations/THIRD_PARTY_APPS.md#phase-1). Test email limits and separate events per environment before using Free. Require delivery checks before switching to SES. Test 2 GB hosting under peak load before reducing capacity. Keep database encryption and backups. F04A, F04O, F04P and F04C verify login and invitations. F11M and F11N manage provider settings and changes. Check emergency stop recovery in F05. Infrastructure stays under Operations control. |
| [2 · AI employee management](#phase-2) | ReachOut and PostgreSQL | Save business drafts without a phone line, AI key or paid plan. |
| [3 · LLM and text chat](#phase-3) | Approved text LLM via a provider adapter | Test streaming, language support, privacy, timeouts, tokens and cost before adding speech. |
| [4 · Knowledge base and RAG](#phase-4) | Private document storage and PostgreSQL search | Measure search quality first. Evaluate embeddings and pgvector when needed. Require citations, expiry and tenant filters. |
| [5 · Tool calling and actions](#phase-5) | ReachOut backend tools | Allow named operations only. Check permissions, confirmation, retries and receipts. |
| [6 · Connectors, plugins and MCP](#phase-6) | Google Calendar, one pilot CRM and reviewed MCP tools | Use isolated credentials, limited grants, field mappings, revocation and failure checks. No public marketplace. |
| [7 · Agentic RAG and memory](#phase-7) | Existing model, approved retrieval and live tools | Bound context, calls, time and cost. Clear personal data on speaker change. |
| [8 · Chat testing and approval](#phase-8) | Real model and isolated test accounts | Review the same scenarios by version and language. Exclude internal test spend from customer bills. |
| [9 · Voice integration](#phase-9) | Sarvam Voice Agents first, compare Bolna. Compare [voice tiers](docs/06-planning/COSTS.md#voice-plan-selection) on billed minutes and combined peak calls. Use one integrated service for speech and the model. Use PostgreSQL for facts. | [Confirm the tool tier and privacy terms before funding staff tests](docs/05-operations/THIRD_PARTY_APPS.md#phase-9). F11D, F05H, F05I and F08 verify each language, tool access, retention, actual answers and staffed transfer. Keep unapproved combinations blocked. |
| [10 · Numbers and telephony](#phase-10) · Inbound | Plivo India, Google Calendar and optional Meta WhatsApp Cloud API | [Verify partner rights, business KYC and calendar access](docs/05-operations/THIRD_PARTY_APPS.md#phase-10). F07F, F07M and F07A check dedicated lines, routing, funding and recharge fees. Compare partner quotes without sharing numbers. F07J and F07C check one shared calendar. For optional WhatsApp, F11F and F07L require template approval and consent. |
| [10 · Numbers and telephony](#phase-10) · Outbound | Approved carrier and applicable DLT screening. ReachOut schedules with PostgreSQL and its worker. | [Obtain written route approval and a capacity quote](docs/05-operations/THIRD_PARTY_APPS.md#phase-10). F11G and F06B–F06E check separate outbound authority, fresh screening, holds and retries. F06H and F08B reuse the worker and queue. Skip cancelled and duplicate attempts. A change cannot bypass a stop or repeat an uncertain dial. |
| [11 · Wallet and billing](#phase-11) · Usage | ReachOut ledger in PostgreSQL | [No new account](docs/05-operations/THIRD_PARTY_APPS.md#phase-11). Finance checks each shared minimum once and compares cost per verified outcome. F11J, F10, F10A and F10H reconcile usage and cost separately. Test changes in supplier rates without changing accepted terms. |
| [11 · Wallet and billing](#phase-11) · Checkout | Razorpay hosted checkout | [Complete merchant KYC and separate test and live credentials](docs/05-operations/THIRD_PARTY_APPS.md#phase-11). Compare [gateway fees](docs/06-planning/COSTS.md#payment-costs), payment success and settlement timing. F11K, F10B and F10C verify one account per environment, signed events, pending payments and duplicate protection. |
| [11 · Wallet and billing](#phase-11) · Renewals | Razorpay Subscriptions, refunds and settlements | [Reuse the merchant](docs/05-operations/THIRD_PARTY_APPS.md#phase-11). Compare cards, UPI AutoPay and eMandate by cost per successful renewal and eligibility. Keep existing mandates in place. F11L and F10D–F10G verify mandates, provider retries, grace, cancellation and reconciliation on the original account. |
| [12 · Analytics and optimization](#phase-12) | ReachOut reports, CloudWatch, Sentry for filtered errors and Resend for approved staff alerts | [Check Sentry limits and privacy before sending errors](docs/05-operations/THIRD_PARTY_APPS.md#phase-12). F09G, F11I, F09A, F09D and F09E check redaction, internal delivery and recovery. Limit repetitive logs while retaining alerts and audit evidence. Monitoring failures cannot change customer results. |

**Cost decisions.** Keep the [₹8,000 reference](docs/06-planning/COSTS.md#cost-options). The ₹5,120 pilot and ₹6,290 production example require different approvals. Compare [total cost for the same workload](docs/06-planning/COSTS.md#monthly-comparison) and record the [service checks](docs/05-operations/THIRD_PARTY_APPS.md#cost-checks) before a change. These estimates do not approve a purchase or a provider switch.

**Billing plan.** Compare [Flex pay as you go and Growth subscription](docs/06-planning/COSTS.md#flex-and-growth) against [Outpero and other Indian offers](docs/06-planning/OUTPERO_COMPARISON.md#pay-as-you-go-and-subscriptions). Keep Growth v2 as the single sandbox example. Evaluate Growth first and add Flex after wallet checks. No live payment, repricing, assignment or release follows from this plan.

### Wallet checks by phase

These checks extend the existing IDs. Keep the current order, status and manual approval for each feature. Earlier phases collect evidence without activating billing.

| Phase | What to verify |
|---|---|
| [1 · Business foundation](#phase-1) | F04 permissions and MFA. Only a verified owner can fund the business wallet or accept a billing model. Managers can monitor authorized spend. Deny other businesses and staff. |
| [2 · AI employee management](#phase-2) | A saved draft has no billable calls. |
| [3 · LLM and text chat](#phase-3) | Measure tokens, latency and cost by business and employee. Keep tests outside the customer ledger. |
| [4 · Knowledge base and RAG](#phase-4) | Record extraction, storage, embedding and search costs by source version. |
| [5 · Tool calling and actions](#phase-5) | Limit model turns, tool calls and retries. Keep tool receipts separate from charges. |
| [6 · Connectors, plugins and MCP](#phase-6) | Record adapter fees, quotas and failed deliveries without duplicate charges. |
| [7 · Agentic RAG and memory](#phase-7) | Enforce conversation and tenant budgets even on repeated tool requests. |
| [8 · Chat testing and approval](#phase-8) | Exclude evaluation and regression runs from production margins and customer bills. |
| [9 · Voice integration](#phase-9) | Compare actual speech time, billed units and test spend by provider. |
| [10 · Numbers and telephony](#phase-10) · Inbound | F07F and F07M. Match the dedicated number, business and verified call leg. Separate monthly rental, supplier balances and customer funds. |
| [10 · Numbers and telephony](#phase-10) · Outbound | F06B–F06E. Reserve Flex money or Growth minutes before promises. Protect funded callbacks, release unused holds once and block unknown retries. Keep pilot funding separate. |
| [11 · Wallet and billing](#phase-11) · Usage | F11J, F10, F10A and F10H. Check [wallet balances](FEATURE_LIST.md#164-flex-wallet), customer caps, rate versions, consumption and history. |
| [11 · Wallet and billing](#phase-11) · Checkout | F10B, F11K and F10C. Check hosted recharge, signed results, duplicate events, receipts and separation from monthly invoices. |
| [11 · Wallet and billing](#phase-11) · Renewals | F11L and F10D–F10G. Check access renewal, owner-approved changes, remaining funds, refunds, reconciliation and margins. |
| [12 · Analytics and optimization](#phase-12) | F09G and F09E. Compare daily spend, staff time, effective rates and the alternative bill for eligible usage. Check owner alerts. |

## Sign-in checks by phase

For production, build [email OTP and MFA](FEATURE_LIST.md#sign-in-by-role) once in Phase 1. Recheck them on the listed actions as each phase becomes available. ReachOut checks the current role on every request. An email-only session cannot perform a privileged action.

| Phase | What to verify |
|---|---|
| [1 · Business foundation](#phase-1) | F04A email OTP for all staff. F04O authenticator app MFA for Platform Admin, Platform Operations, Platform Finance and Business Owner. F04P handles lost devices. F04B checks permissions independently. |
| [2 · AI employee management](#phase-2) | Check owner and manager access to each saved ID. Keep production grants explicit. |
| [3 · LLM and text chat](#phase-3) | Bind test sessions to staff, business, employee and revision. |
| [4 · Knowledge base and RAG](#phase-4) | Check source permissions at upload and on every search. |
| [5 · Tool calling and actions](#phase-5) | Recheck identity, role, confirmation and current permissions on each action. |
| [6 · Connectors, plugins and MCP](#phase-6) | Require a scoped connection grant. Test revoked access from an open session. |
| [7 · Agentic RAG and memory](#phase-7) | Reset private context on change of speaker, role or business. |
| [8 · Chat testing and approval](#phase-8) | Separate masked review from approval rights. |
| [9 · Voice integration](#phase-9) | Restrict voice tests to authorized participants. Recheck platform MFA for provider changes. |
| [10 · Numbers and telephony](#phase-10) · Inbound | Check MFA for owner verification details, Operations line setup and Finance supplier funds. Never ask a caller for a staff code. |
| [10 · Numbers and telephony](#phase-10) · Outbound | Managers control their own queue. Require MFA for platform limits and provider controls. |
| [11 · Wallet and billing](#phase-11) · Usage | Check owner MFA for plan and usage views and Finance MFA for approved terms. Managers retain only their spending controls. |
| [11 · Wallet and billing](#phase-11) · Checkout | Check owner MFA for checkout, Operations MFA for gateway setup and Finance MFA for invoice review. |
| [11 · Wallet and billing](#phase-11) · Renewals | Require owner MFA for cancellation and Finance MFA for grace and reconciliation. Recovery never grants a billing permission. |
| [12 · Analytics and optimization](#phase-12) | Require MFA for platform reporting and alert policies. Keep reviews, exports and retries within their own permissions. |

## Admin responsibilities by phase

Business Admin groups the owner and manager of one business. Check each column independently. Ownership alone gives no sales access. The [other roles and restricted actions](#role-permissions-by-phase) have their own checks. Use the linked phase for delivery order and status.

| Phase | [Platform Admin](FEATURE_LIST.md#platform-admin-by-phase) | [Business Owner](FEATURE_LIST.md#business-owner-by-phase) | [Manager](FEATURE_LIST.md#manager-by-phase) |
|---|---|---|---|
| [1 · Business foundation](#phase-1) | Onboard and restrict businesses (F04D, F04E). Review service and audit (F11, F04L). Set languages and limits (F11A, F11B, F11C). Select and change providers (F11M, F11N). | Manage staff, delegation, removal and access reasons (F04C, F04H, F04N). Protect the last owner. | Set profile, languages, checklist, reasons, sources and purposes (F04I, F04M, F04J, F04N, F02D, F02E). Manage leads (F02, F02A, F02B, F02C), imports (F03, F03A) and assignments (F01, F01A). Staff changes require delegation and exclude owners. |
| [2 · AI employee management](#phase-2) | Set platform limits and available languages. | Use local draft access. Production editing needs an explicit grant. | Hire, scope, archive and restore drafts. |
| [3 · LLM and text chat](#phase-3) | Approve models, limits and disclosures. | Review permitted spend. No private chats by default. | Set the job and test the selected model. |
| [4 · Knowledge base and RAG](#phase-4) | Approve storage, embedding models and search, crawl and spend limits. | Delegate library access within the business. | Submit sources, set audiences, assign eligible employees and request approval. |
| [5 · Tool calling and actions](#phase-5) | Approve tool types, timeouts and escalation limits. | Authorize business access within delegated scope. | Choose tools, confirmations and staffed fallback. |
| [6 · Connectors, plugins and MCP](#phase-6) | Approve adapters, tool versions and allowed scopes. | Authorize or revoke business connections with a grant. | Map permitted fields and assign approved tools. |
| [7 · Agentic RAG and memory](#phase-7) | Set retention and agent limits. | Manage permitted retention policy only. | Select permitted context and qualification rules. |
| [8 · Chat testing and approval](#phase-8) | Enforce test requirements. | Approval needs a separate grant. | Run cases and submit a version. |
| [9 · Voice integration](#phase-9) | Approve speech services by language. | No automatic voice approval. | Choose a voice and repeat approved scenarios. |
| [10 · Numbers and telephony](#phase-10) · Inbound | F11F messaging options. F07A readiness review. | Supply F07F verification details. No number assignment. | Select an Inbound employee and check F07A. Set F07G menu, F07J calendar and F07L optional messages. Oversee bookings. |
| [10 · Numbers and telephony](#phase-10) · Outbound | F11G route and retry limits. | No queue access from ownership. | Manage Instant sources (F06H) and Bulk campaigns (F08B). Set F06G rules, review F06B exclusions and pause or resume the business queue (F06C). |
| [11 · Wallet and billing](#phase-11) · Usage | F11 service limits and availability of approved models. | Accept F10A terms and review F10 balances, holds, history and F10H warnings. | Monitor permitted spend and lower F10H caps. No recharge. |
| [11 · Wallet and billing](#phase-11) · Checkout | F11K select the approved gateway. F11 masked health. | F10B invoices and receipts. F10C hosted checkout, wallet recharge and status. | No invoices or checkout. |
| [11 · Wallet and billing](#phase-11) · Renewals | F11 service exceptions only. | Approve a future model change. F10D renewal status and F10E cancellation or withdrawal. | Handle outstanding work. No subscription changes. |
| [12 · Analytics and optimization](#phase-12) | F11H measurement rules. F11I alerts and delivery limits. | No automatic customer reports or export. | Review F09, F09C, F09F and F09G reports. Set F09E optional summaries. |

**Admin settings.** Check [who controls each setting](docs/05-operations/CONFIGURATION.md#who-controls-each-setting) with the feature that uses it. The platform sets approved limits. Business owners and authorized managers choose within them. Check a second business, denied edits, pending work and historical records after each change. Sample dates, people and balances come from test data only.

## Role permissions by phase

Use the [role descriptions](FEATURE_LIST.md#user-roles) with each feature below. These are expected permissions, including denial checks. Repeated IDs refer to the same feature. No entry here changes its status. In Phase 1, test sign-in (F04A), MFA and recovery (F04O, F04P), role checks (F04B), business selection (F04F) and navigation (F04G) with each applicable staff role. A caller has no staff account.

**Current local access.** The [role comparison](FEATURE_LIST.md#current-access-and-planned-roles) covers Platform Admin, Owner, Manager and Staff. The API can provision a Platform Admin at startup. The platform console lacks business onboarding controls. Employee list and Test chat require employee read access. Creating and saving drafts, including connector settings, require write access. Local password login does not establish Resend OTP or privileged MFA. F04B remains local and F04 still needs a privacy retest.

**Permission checks for every phase.** Use the [AI employee permissions](FEATURE_LIST.md#ai-employee-permissions) and [manual cases](docs/06-planning/MANUAL_TESTING.md#employee-journey-checks). Test an allowed action, denial, business switch and revocation. Check the response as well as the screen. Recheck queued work before it runs. Keep a redacted decision record. Sign-in, content approval, publishing, activating a route and spending money are separate decisions.

### Staff and customers

| Phase | [Sales Representative](FEATURE_LIST.md#sales-representative-by-phase) | [Reviewer](FEATURE_LIST.md#reviewer-by-phase) | [Customer](FEATURE_LIST.md#customer-by-phase) |
|---|---|---|---|
| [1 · Business foundation](#phase-1) | F04 assigned fields only. F01B, F01C accept work. F01 request transfer. View assigned F02B, F05A, F05D. No F01A private history, F02 creation or F03 imports. | Masked review only. No leads, tasks or audit access. Escalate any stop immediately. | F12, F12A preferences and refusals. F05 stop without proof. F04K request a correction or deletion. |
| [2 · AI employee management](#phase-2) | No employee editing. | No employee editing. | No draft access. |
| [3 · LLM and text chat](#phase-3) | No unrestricted chat history. | Review permitted masked examples. | No staff test access. |
| [4 · Knowledge base and RAG](#phase-4) | Use approved answers within assigned work. | Flag errors in permitted evidence. | Only public facts until verified. |
| [5 · Tool calling and actions](#phase-5) | Accept assigned tasks with minimum context. | Check masked outcomes. No execution. | Confirm or correct changes. Opt out immediately. |
| [6 · Connectors, plugins and MCP](#phase-6) | No connection setup. | No credential or destination access. | No access to connected accounts. |
| [7 · Agentic RAG and memory](#phase-7) | See assigned summaries only. | Flag unsupported conclusions. | Correct details or ask for a person. |
| [8 · Chat testing and approval](#phase-8) | Assist in assigned tests only. | Review masked evidence. No approval by role. | No staff test access. |
| [9 · Voice integration](#phase-9) | Participate in approved speech checks. | Flag language and pronunciation errors. | Choose a supported language when live. |
| [10 · Numbers and telephony](#phase-10) · Inbound | F07B missed calls, F07C, F07K, F07D assigned bookings, F07E attendance and F08A permitted history. | F08A, F08D masked summaries and flags. No edits or verification. | F07, F07G, F07H, F07I choose language, ask questions and verify private actions. F07J, F07C, F07D choose, move or cancel a demo. F07L separate message choice. |
| [10 · Numbers and telephony](#phase-10) · Outbound | F06, F06A, F06F record agreed requests, changes and resolutions. F06B applies. No forced dial, Instant routing or campaign controls. | Flag masked outcomes via F08D. No callback changes or retries. | F06 agree on time and purposes. F06A change or cancel. F06D decline the call. |
| [11 · Wallet and billing](#phase-11) · Usage | No usage or spend controls. | No plan access. | No business plan access. |
| [11 · Wallet and billing](#phase-11) · Checkout | No invoices or checkout. | No payment access. | No business billing access. |
| [11 · Wallet and billing](#phase-11) · Renewals | F10D assigned follow-up only. | No finance decisions. | Existing bookings and stops remain protected. |
| [12 · Analytics and optimization](#phase-12) | F09E permitted alerts and assigned follow-up. No general reports or exports. | Flag quality issues via F08D. No F09B sales decisions or export. | No reports or internal alerts. |

### Platform specialists and restricted actions

[Platform Admin](FEATURE_LIST.md#platform-admin-by-phase) has neither specialist permission by default. [Separate permissions](FEATURE_LIST.md#separate-permissions-by-phase) apply only to the named action. A product Reviewer can flag a problem. Independent QA, technical review and user approval are delivery checks.

| Phase | [Platform Operations](FEATURE_LIST.md#platform-operations-by-phase) | [Platform Finance](FEATURE_LIST.md#platform-finance-by-phase) | Additional checks |
|---|---|---|---|
| [1 · Business foundation](#phase-1) | Verify connections for F11M and F11N. F05, F05C contain incidents and reconcile uncertain attempts within recovery scope. No stop removal. | No staff, lead or suspension rights. | F04H ownership recovery, F04L audit, F04K privacy and F12B independent restoration each need authority. F12B stays disabled pending approval. |
| [2 · AI employee management](#phase-2) | Check readiness only. | No employee settings. | No automatic publication. |
| [3 · LLM and text chat](#phase-3) | Check availability and request errors. | Review aggregate cost only. | Mask test content. |
| [4 · Knowledge base and RAG](#phase-4) | Monitor indexing without browsing documents. | No source access. | Source approval is separate. |
| [5 · Tool calling and actions](#phase-5) | Contain failed or duplicate operations. | No customer actions. | F08C keeps one task owner. |
| [6 · Connectors, plugins and MCP](#phase-6) | Verify service access and revoke compromised grants. | No integration secrets. | A tool grant never authorizes a call. |
| [7 · Agentic RAG and memory](#phase-7) | Check limits and recovery without private context. | No memory access. | Clear unverified private history. |
| [8 · Chat testing and approval](#phase-8) | Validate isolated test destinations. | Separate test cost from customer spend. | F05M requires approval authority. |
| [9 · Voice integration](#phase-9) | Measure speech delay and failures. | Check supplier rates and trial spend. | Require fluent staff review. |
| [10 · Numbers and telephony](#phase-10) · Inbound | F07F verify and assign line. F07A check route, capacity and calendar. F07M track rentals. | F07M check supplier funds, validity, charges and limits. No line assignment. | F07H authorized verifier. F08D separate correction permission. F07A activation needs route approval. |
| [10 · Numbers and telephony](#phase-10) · Outbound | F06C contain provider failure. F06D, F06E reconcile unknown attempts before any retry. | F07M supplier funding only. No dispatch authority. | Repeat F07H for private actions. F06B, F06D and F06E require fresh eligibility. No one can bypass a stop. |
| [11 · Wallet and billing](#phase-11) · Usage | No commercial terms or credits. | F11J approved model, rates, minimum recharge, limits and metering. | Keep F10 customer units separate from F07M supplier balances. |
| [11 · Wallet and billing](#phase-11) · Checkout | F11K verify the gateway account. No settlement rights. | F10B inspect authorized invoices and recharge orders. F10C review mismatches. | Only the owner starts checkout. No role can mark an invoice paid manually. |
| [11 · Wallet and billing](#phase-11) · Renewals | Monitor service exceptions only. | F11L grace rules, F10F provider refunds and F10G reconciliation. | No discretionary grace extension, refund initiation or duplicate entitlement. |
| [12 · Analytics and optimization](#phase-12) | F09A and F09D only with explicit delivery permissions. | No automatic access to sales evidence or reports. | F09B sales evidence, F09C export, F09A delivery history and F09D internal retries require separate checks. |

The short names group related work like the [frontend folders](docs/04-engineering/FRONTEND_ARCHITECTURE.md#feature-folders). A name can describe planned work. **Local** means an earlier test build has evidence. **Planned** means delivery and verification are still pending. Earlier reviews covered broader features. They remain evidence for those builds only. Each new ID needs its own approval. The older dashboard snapshot is historical. [Release stages](docs/01-product/V1_SCOPE.md#stage-matrix) govern test, pilot and paid access separately.

## Feature register

Use [Authentication and RBAC](#authentication-and-rbac) for current Phase 1 status. The first column preserves the labels read by the frontend snapshot test. The last column gives the primary phase. F05I retains its earlier preview label. See [item 35](#built-features-by-phase) for local Test chat. Keep later speech, call and payment decisions open until tested.

### Staff and leads

#### Sign-in and team access

**Phase 1 production target.** The first configured sender, [Resend](docs/04-engineering/INTEGRATIONS.md#staff-email-through-resend), delivers email codes, invitations and access notices. ReachOut verifies each code and checks the [role requirements](FEATURE_LIST.md#sign-in-by-role). Managers, Sales Representatives and Reviewers use email OTP. Privileged roles also need a code from an authenticator app. A delivery receipt or invitation link never grants access. Earlier local checks do not verify this flow.

| ID · Snapshot | Feature | What must work | Scope | Current access status | Phase |
|---|---|---|---|---|---|
| F04 · Privacy retest first | `team` · Staff privacy | Transfer a task. Hide private notes, transfer reasons and backup names from representatives in every response. Managers retain the audit. Recheck access after removal. | [1.3](FEATURE_LIST.md#13-role-based-access), [13.4](FEATURE_LIST.md#134-customer-privacy) | [Retest blocked](#authentication-and-rbac) | [1](#phase-1) |
| F04A · Local session checks only | `auth` · Email OTP login | Verify an invited or active account with a six-digit Resend email code. Enforce five-minute expiry, single use, resend cooldown and attempt limits. Invalidate replaced codes. Keep unknown addresses private. Check renewal, expiry, sign-out and revocation across tabs. | [1.1](FEATURE_LIST.md#11-email-otp-login) | [Partial](#authentication-and-rbac) | [1](#phase-1) |
| F04O · Planned | `auth` · Authenticator app MFA | Confirm first setup with a time-based app code. Require both email and app codes for the four privileged roles. Block missing, expired or reused codes and require MFA on promotion or switch from email-only access. | [1.5](FEATURE_LIST.md#15-authenticator-app-mfa) | [Missing](#authentication-and-rbac) | [1](#phase-1) |
| F04P · Planned | `auth` · MFA recovery | Keep privileged access blocked while a lost device is reviewed. Require independent approval, revoke sessions and the old authenticator, notify the user and verify a new app. No email-only reset. | [1.6](FEATURE_LIST.md#16-mfa-recovery) | [Missing](#authentication-and-rbac) | [1](#phase-1) |
| F04B · Local | `rbac` · Role-based access control | Check each [role and separate permission](#role-permissions-by-phase) on the server and in the UI. Recheck role, required MFA, business and assignment on direct links, refresh and repeated requests. | [1.3](FEATURE_LIST.md#13-role-based-access) | [Partial](#authentication-and-rbac) | [1](#phase-1) |
| F04F · Planned | `workspace` · Business selection | Show only active memberships. On switch, clear previous data and check MFA before opening an owner workspace. | [1.2](FEATURE_LIST.md#12-business-selection) | [Missing switch](#authentication-and-rbac) | [1](#phase-1) |
| F04G · Planned | `workspace` · Navigation and recovery | Support keyboard, phone, desktop and both themes. Distinguish empty, filtered, denied and unavailable views. Explain unsaved changes offline. | [1.4](FEATURE_LIST.md#14-everyday-navigation) | [Partial](#authentication-and-rbac) | [1](#phase-1) |
| F11B · Planned | `admin` · Invitation and import limits | Platform admins set invitation and CSV preview lifetimes and import size and row limits within approved bounds. Show the effective limits and preserve existing expiry dates when limits increase. | [18.8](FEATURE_LIST.md#188-invitation-and-import-limits) | [Missing controls](#authentication-and-rbac) | [1](#phase-1) |
| F04C · Local | `team` · Staff management | Send the authorized role invitation through the selected sender. Verify the invited email by OTP. Track delivery separately from acceptance. Recheck the inviter, recipient, business, role, expiry and seats. Reject withdrawn, replaced or repeated invitations. Apply role changes and revocation immediately, save history and queue the notice. Delivery failure cannot restore access. | [2.1](FEATURE_LIST.md#21-staff-invitations), [2.2](FEATURE_LIST.md#22-roles-and-team-changes) | [Partial](#authentication-and-rbac) | [1](#phase-1) |
| F04H · Planned | `team` · Staff removal and recovery | Transfer open work before planned removal. Protect the last owner. For urgent revocation, close access immediately and send uncovered work to recovery. A failed email notice cannot delay removal. | [2.3](FEATURE_LIST.md#23-staff-removal-and-recovery) | [Partial](#authentication-and-rbac) | [1](#phase-1) |

#### Business setup and administration

| ID · Snapshot | Feature | What must work | Scope | Current access status | Phase |
|---|---|---|---|---|---|
| F04D · Planned | `admin` · Business setup | Platform Admin creates a business and sends its first owner invitation through the selected sender. Keep the business pending until the owner verifies email, sets up MFA and accepts. Prevent cross-business access. Activation requires an active owner and completed setup checks. | [18.2](FEATURE_LIST.md#182-business-onboarding-and-suspension) | [Different flow](#authentication-and-rbac) | [1](#phase-1) |
| F11A · Planned | `admin` · Platform language catalog | Add, enable and retire languages with an audit trail. Start with Telugu and Hindi. Check affected businesses and promises before disabling. Keep the [language schema](docs/04-engineering/DATABASE_DESIGN.md#46-language-schema) independent of the initial list. | [18.7](FEATURE_LIST.md#187-platform-language-catalog) | — | [1](#phase-1) |
| F04I · Planned | `business` · Business profile | Save the spoken name, service area, local hours, holidays and one offer with fees, units, taxes and exclusions. Set the default owner, transfer number, backup and calling rules. | [3.1](FEATURE_LIST.md#31-business-profile) | — | [1](#phase-1) |
| F04M · Planned | `business` · Business languages | Choose from the platform catalog. Save one default for an active business. Explain missing content, voice and line checks. Keep other businesses and individual preferences unchanged. | [3.5](FEATURE_LIST.md#35-business-languages) | — | [1](#phase-1) |
| F04J · Planned | `business` · Setup checklist | Save progress. Show separate blockers, owners and next steps for content, calendar, staff, inbound calls and callbacks. Refresh each check as the service becomes available. | [3.2](FEATURE_LIST.md#32-setup-checklist) | — | [1](#phase-1) |
| F04E · Planned | `admin` · Service suspension | Platform Admin records the reason for suspension or restoration. Block restricted work, preserve stops and review outstanding tasks before resuming. Warn about approaching renewals. Payment alone cannot reverse a suspension. | [18.2](FEATURE_LIST.md#182-business-onboarding-and-suspension) | [Partial](#authentication-and-rbac) | [1](#phase-1) |
| F11 · Planned | `admin` · Service overview | Show authorized operators business counts, limits, readiness and incidents. Add subscription terms, payment health, exceptions and monthly recurring revenue as billing becomes available. Keep customer records private. | [18.1](FEATURE_LIST.md#181-service-overview) | — | [1](#phase-1) |
| F04L · Planned | `audit` · Audit history | Show staff with audit permission who changed access or service restrictions, when, why and with what result. Include permissions, bookings, exports and billing as each arrives. Keep linked corrections. | [18.6](FEATURE_LIST.md#186-audit-history) | [Partial](#authentication-and-rbac) | [1](#phase-1) |
| F11M · Planned | `admin` · Provider settings | Platform Admin chooses a verified account per service and environment. Show masked readiness, scope, approval and blockers. Start with email. Recheck each later service in its own phase. Operations verifies the connection. Business users cannot edit it. | [18.19](FEATURE_LIST.md#1819-provider-settings) | [Missing](#authentication-and-rbac) | [1](#phase-1) |
| F11N · Planned | `admin` · Provider changes | Preview affected businesses and outstanding work. Test, enable, pause, replace or restore an approved connection for new work. Record reason, actor and effective time. Preserve the original account for earlier work and block uncertain retries. | [18.20](FEATURE_LIST.md#1820-provider-changes) | [Missing](#authentication-and-rbac) | [1](#phase-1) |

#### Stops and calling permission

| ID · Status | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F05 · Correction needed | `stops` · Do not call | Block sales calls for everyone sharing that phone in the business. Show pending or confirmed protection. Preserve bookings and restore the stop after a failure. Accept a stop without verification or confirmation. Cancel unsent work, reconcile calls already submitted and keep incoming help available. Pause affected calls if enforcement is uncertain. | [10.3](FEATURE_LIST.md#103-stop-sales-calls), [10.4](FEATURE_LIST.md#104-stop-status-and-recovery) | [1](#phase-1) |
| F05C · Correction needed | `stops` · Call attempt safety | Save the owner, expiry and callback version. Release only expired attempts proven unsent. Hold uncertain results. Unrelated edits must leave valid requests alone. | [11.7](FEATURE_LIST.md#117-retry-and-uncertain-results) | [1](#phase-1) |
| F12 · Planned | `permissions` · Calling permission | Keep evidence by business, person, number, offer, channel, purpose and validity. Respect preferences and withdrawals. Apply the [service-call limits](docs/02-domain/BUSINESS_RULES.md) only to qualifying cases. | [10.1](FEATURE_LIST.md#101-permission-records) | [1](#phase-1) |
| F12A · Planned | `permissions` · Refusals and complaints | Distinguish a busy caller, refusal of one offer, a complaint, wrong person and a number-wide stop. Hold affected outreach and assign complaints to a manager. | [10.2](FEATURE_LIST.md#102-refusals-and-complaints) | [1](#phase-1) |
| F12B · Planned | `permissions` · Renewed permission | Keep restoration disabled without new proof, independent review and an approved policy. Distinguish voluntary requests from business requests. A review never restarts old work. | [10.5](FEATURE_LIST.md#105-renewed-permission) | [1](#phase-1) |

#### Staff work and assignments

| ID · Snapshot | Feature | What must work | Scope | Current access status | Phase |
|---|---|---|---|---|---|
| F11C · Planned | `admin` · Source and reason rules | **Platform Admin** · Apply approved import record types, evidence requirements and protected reason categories. Keep regional rules and mandatory recovery reasons outside business edits. | [18.9](FEATURE_LIST.md#189-source-and-reason-rules) | — | [1](#phase-1) |
| F04N · Planned | `team` · Staff reason lists | Owners maintain access reasons. Authorized managers maintain task transfer reasons. Retire labels without losing history or changing permissions. Keep mandatory safety reasons available. | [2.4](FEATURE_LIST.md#24-staff-reason-lists) | [Missing](#authentication-and-rbac) | [1](#phase-1) |
| F01C · Planned | `tasks` · Staff tasks | Show the relevant request, urgency, owner, deadline, last action and evidence needed. Accept or acknowledge work. Repeated reports update one open task. | [6.2](FEATURE_LIST.md#62-staff-tasks) | — | [1](#phase-1) |
| F01 · Correction needed | `tasks` · Task assignment | Reassign work without losing the deadline. Check the current owner and version. Two conflicting transfers produce one winner. Allow representatives to request a transfer. Require an active teammate in the same business and a reason. | [6.3](FEATURE_LIST.md#63-assignment-and-transfer-history) | — | [1](#phase-1) |
| F01A · Correction needed | `tasks` · Assignment history | Save who changed the task, names at the time, reason and date. Seven transfers show seven entries across pages. A retry adds none. | [6.3](FEATURE_LIST.md#63-assignment-and-transfer-history) | — | [1](#phase-1) |

#### Customers and enquiries

| ID · Status | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F02D · Planned | `leads` · Lead sources | Managers add, rename and retire source accounts for their business. Use the same choices in forms, imports and reports. Preserve original attribution and duplicate checks. | [4.7](FEATURE_LIST.md#47-lead-sources) | [1](#phase-1) |
| F02E · Planned | `leads` · Enquiry purposes | Managers define purpose labels for the active offer and link each to an approved action or staff review. Keep consent and existing promises separate from the label. | [4.8](FEATURE_LIST.md#48-enquiry-purposes) | [1](#phase-1) |
| F02 · Local | `leads` · Add a lead | Validate phone, source and purpose. Keep contact, enquiry and phone separate. People sharing a number keep private histories. Adding a lead never grants permission to call. Managers check the acquisition date, offer, owner and available permission evidence. Normalize Indian numbers to +91. | [4.1](FEATURE_LIST.md#41-add-a-lead) | [1](#phase-1) |
| F02A · Planned | `leads` · Duplicate and shared numbers | Match source records and equivalent Indian numbers. Open an existing enquiry, identify another household member or send an uncertain match for review. Keep one active enquiry per person and offer. | [4.2](FEATURE_LIST.md#42-duplicate-and-shared-numbers) | [1](#phase-1) |
| F02B · Planned | `leads` · Customer details | Show the latest promise, next action, source, offer, owner, preferred and last spoken languages and open questions. Distinguish reported and verified facts. Record corrections with reasons. | [4.3](FEATURE_LIST.md#43-customer-details) | [1](#phase-1) |
| F04K · Planned | `privacy` · Customer privacy requests | Mask sensitive data and retain only permitted facts and sources. Review corrections and deletion requests. Preserve required stop evidence. Keep recordings and full transcripts off by default. | [13.4](FEATURE_LIST.md#134-customer-privacy) | [1](#phase-1) |
| F02C · Planned | `leads` · Close an enquiry | Require a reason and evidence. Resolve, cancel or assign outstanding commitments first. Keep prior history when interest returns and prevent competing active enquiries. | [4.6](FEATURE_LIST.md#46-enquiry-closure) | [1](#phase-1) |

#### Imports, pipeline and dashboard

| ID · Status | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F03 · Local | `leads` · CSV preview | Check manager access, file limits, invalid rows, stops and duplicates. Apply manual entry rules. Previewing or cancelling must save no leads. Offer a sample, choose the source and record type, map headings and recheck corrected rows and owners. Explain each exclusion. | [5.1](FEATURE_LIST.md#51-file-preparation), [5.2](FEATURE_LIST.md#52-row-review) | [1](#phase-1) |
| F03A · Local | `leads` · Save a CSV batch | Recheck permission and rows on save. Keep batch membership, rejected rows and a receipt. Recover one saved batch after restart or a lost reply. An old receipt cannot replace a newer import. Recheck expired or changed previews. | [5.3](FEATURE_LIST.md#53-save-and-recover-an-import) | [1](#phase-1) |
| F05A · Incomplete | `leads` · Lead pipeline | Check the [Leads & Results requirements](FEATURE_LIST.md#44-lead-pipeline) as data becomes available. Search and filter by batch. List and stage views must show the same permitted records and counts. Check stable paging, access loss and separate open commitments. Retain filters on return. Show conflicting evidence separately from confirmed stages. | [4.4](FEATURE_LIST.md#44-lead-pipeline) | [1](#phase-1) |
| F05D · Incomplete | `leads` · Enquiry timeline | Order saved activity by time. Show the shared stop without another person’s details. Keep a separate fees callback visible after a demo booking. Include source, changes, calls and outcomes. Mark missing times and keep older pages free of duplicates. | [4.5](FEATURE_LIST.md#45-enquiry-timeline) | [1](#phase-1) |
| F01B · Pending verification | `dashboard` · Today’s work | Show each staff member their tasks, owners, deadlines and next actions. Calculate today and overdue from the business clock. Match leads and timeline after a change. Keep sales stops easy to reach on mobile. Open the records behind counts. Put missed promises, failed handoffs and pending bookings ahead of routine work. | [6.1](FEATURE_LIST.md#61-todays-dashboard) | [1](#phase-1) |

**Checks.** Verify continuous integration (CI), [environment settings](docs/05-operations/CONFIGURATION.md) and `.env.example` from a clean checkout. Reject missing required settings. Check `/health`, database readiness and worker progress separately. Verify [outage recovery](docs/05-operations/PRODUCTION_REVIEW.md). Protect production sessions with secure HTTP-only cookies, forged-request checks and sign-in limits. Scope queries, foreign keys and indexes by business. Check list and stages on mobile and desktop. Run both [database timing tests](docs/06-planning/F05A-OPS.md) at 1,000 rows. Target warm p95 ≤ 200 ms.

## Employee features

### AI employee and staff handoff · Partial local build

Owners and managers can create, edit and reopen employee drafts in their own business. The [database](docs/04-engineering/DATABASE_DESIGN.md#saved-employee-configurations) stores each employee separately. The setup switch expresses a request. Calls remain off. The Current build column preserves the earlier snapshot. Items 35–36 above record the newer local Test chat and connector work.

| ID | Feature | What must work | Scope | Current build | Phase |
|---|---|---|---|---|---|
| F11D | `admin` · Voice and action availability | **Platform Admin** · Choose a verified provider, model, recognition and voice by language and environment. Apply supported actions and required disclosures. Leave unverified choices blocked. | [18.10](FEATURE_LIST.md#1810-voice-and-action-availability) | Planned | [3](#phase-3) |
| F05B | `assistant` · Assistant setup | Create and list multiple employees for one offer. Save each employee’s mode, brief, language and Natural spoken setting. Allow multiple employees of the same mode. Keep its identity across revisions. Show the responsible manager, supported languages and missing setup steps. Start from the admissions template or a short brief. Set limits and success criteria before publication. | [7.1](FEATURE_LIST.md#71-assistant-profile) | Partial · local hire and storage | [2](#phase-2) |
| F05E | `knowledge` · Facts and rules | Follow the [17 RAG subtasks](#phase-4-rag-subtasks). Record approved sources, visibility and expiry. Separate facts from instructions. Route missing, private or withdrawn answers to staff. | [7.2](FEATURE_LIST.md#72-business-knowledge) | Partial · references saved | [4](#phase-4) |
| F05F | `scripts` · Conversation scripts | Edit openings, ordered steps, branches and variables. Flag hardcoded prices. Block missing or private values. Set separate AI disclosures for incoming and requested calls. Allow reordering and undo. Keep stop and staff-help paths open throughout. | [7.3](FEATURE_LIST.md#73-conversation-scripts) | Partial · editor built | [3](#phase-3) |
| F05K | `scripts` · Reusable values | Insert approved names, fees and dates. Show the source, permitted use and fallback. Block private or unresolved values in every selected language. | [7.4](FEATURE_LIST.md#74-reusable-values) | Planned | [3](#phase-3) |
| F05G | `actions` · Actions and outcomes | Map the business’s purposes to platform-approved actions. Define required fields and proof for each action. Refuse prohibited claims. Validate identity, role, consent and current state before acting. Define allowed answers, mark missing answers and keep prefilled facts separate from caller responses. | [7.5](FEATURE_LIST.md#75-actions-and-captured-answers) | Partial · settings saved | [5](#phase-5) |
| F05L | `actions` · Qualification and outcomes | Define each result with examples and required evidence. Require a matching need and factual reason to qualify. Define independent evidence for Hot and Difficulty flags. Separate connection, intent, saved action and business outcome. | [7.6](FEATURE_LIST.md#76-qualification-and-outcomes) | Partial · rules saved | [7](#phase-7) |
| F05H | `voice` · Voice and language | Choose a verified voice per selected language from the approved options. Preview names, prices and times in each. Keep approved pronunciation settings. | [7.7](FEATURE_LIST.md#77-voice-selection) | Partial · settings saved | [9](#phase-9) |
| F05I | `rehearsal` · Conversation tests | Check a saved revision against the configured model and voice. Show actual answers, sources, read-backs and measured time by language. Require approved staff-line evidence for phone behavior and actual receipts for actions. Mark unavailable checks pending. Keep staff costs separate from customer usage. | [8.1](FEATURE_LIST.md#81-answer-and-conversation-checks), [8.2](FEATURE_LIST.md#82-review-results) | Text preview only | [8](#phase-8) |
| F05M | `assistant` · Draft review and approval | Compare revisions, keep unsaved edits after failures and resolve competing changes. Require fresh tests after material edits. Record the authorized approver, scope and effective dates. A Reviewer flag cannot approve a draft. | [8.3](FEATURE_LIST.md#83-draft-changes-and-approval) | Partial · revision storage | [8](#phase-8) |
| F11E | `admin` · Transfer and escalation limits | **Platform Admin** · Apply approved limits for transfer attempts, timeout and escalation deadlines. Keep unsupported response promises unavailable. | [18.11](FEATURE_LIST.md#1811-transfer-and-escalation-limits) | Planned | [5](#phase-5) |
| F08C | `tasks` · Staff escalation | Set staffed hours, holidays, backup coverage, transfer timeout and escalation deadlines within approved bounds. Save a reason, deadline and only necessary context. Keep one owner and alert a manager if coverage fails. Escalate from the primary owner to backup and incident lead. Leave uncovered work visible. | [6.4](FEATURE_LIST.md#64-escalation-and-coverage) | Planned | [5](#phase-5) |
| F08 | `handoff` · Staff handoff | Transfer to the staffed line. Let acceptance and fallback compete for the same task. Keep one accountable owner when transfer fails. Ask permission and share minimal context. Count only a live connection. After a disconnect, create an urgent task. | [9.5](FEATURE_LIST.md#95-live-transfer) | Planned | [10](#phase-10) |
| F05J | `assistant` · Publish and roll back | Require publication authority. Compare approved revisions. Record approver, scope and date. Pause, resume or roll back without losing promises or staff fallback. Withdraw unsafe facts immediately. | [8.4](FEATURE_LIST.md#84-publish-pause-and-restore) | Planned | [10](#phase-10) |

**Rehearsal evidence.** F05I starts with real model responses and isolated tool checks in Phase 8. Repeat approved cases with voice in Phase 9 and staff lines in Phase 10. Unavailable checks remain pending.

**Hiring and data checks.** Follow the [entity relationships](docs/02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#516-ai-employee-hiring) and [database design](docs/04-engineering/DATABASE_DESIGN.md#49-ai-employee-hiring). Phases 2–8 cover drafts through chat approval. Phase 9 adds voice. Phase 10 pins the approved assignment and checks each mode separately. Phase 11 shares one business balance across employees. Phase 12 counts each call once across revisions and language switches.

**AI checks.** Classify intent and use only approved facts, verified fields and a short summary. Clear private context on speaker change. Test attempts to override rules through speech or uploads. Validate each proposed action against the role, consent and current state. Check prices, dates and promises before speaking.

Limit time, tokens, tool calls and spend through one model interface. Use fixed wording for disclosures, stops and verified results. Offer staff help when the model times out. Opt-outs must still work. Compare versions on the same examples in each selected language for intent, invented claims, pronunciation, delay, cost and saved outcomes. See [assistant setup](docs/01-product/AI_VOICE_PLATFORM.md) and [call workflow](docs/04-engineering/SYSTEM_DESIGN.md#how-a-call-works).

## Phone and booking features

### Incoming calls and bookings · Planned

#### Phone setup and caller experience

Use approved staff test lines until customer use is authorized. Keep private actions blocked until caller verification passes. Check managed number eligibility separately before any rental. If allocation is not approved, verify the blocked state and keep it off.

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F07F | `routes` · Managed phone number | Platform Operations verifies the business, confirms the approved rental cost and assigns one number. Track masked assignment history, verification expiry and rental renewal. Check uncertain allocations before retry. | [3.3](FEATURE_LIST.md#33-managed-phone-number) | [10](#phase-10) |
| F07M | `admin` · Phone operations and supplier funds | Operations tracks blocked lines and rentals. Finance checks provider balances, validity, charges and replenishment limits. Hold unsafe starts, protect existing obligations and assign recovery. Separate rental from subscription renewal. | [18.3](FEATURE_LIST.md#183-phone-operations-and-supplier-funds) | [10](#phase-10) |
| F07A | `routes` · Phone setup | Operations verifies the line, business, calendar connection and capacity. Managers see readiness for their reviewed assistant. Check route approval, staffing, provider funds and fallback before activation. Check each language against route, voice and reviewed content separately for inbound and callback use. Never activate live service just by paying or renting a number. | [3.4](FEATURE_LIST.md#34-call-readiness) | [10](#phase-10) |
| F07 | `calls` · Answer a call | Verify the provider event. Save call ID, test flag, direction, language, assistant version, outcome receipts and supplier costs from the first call. Verify identity before private actions. Offer public answers without a name. Hold uncertain business matches for review. | [9.1](FEATURE_LIST.md#91-answer-and-route-calls) | [10](#phase-10) |
| F07G | `voice` · Language choice and switching | Map ready languages to distinct menu choices for the current line. Keep 0 for staff. Save each change against the same call. Offer help if a language becomes unavailable. Handle mixed terms, interruptions, silence and failed clarification. | [9.2](FEATURE_LIST.md#92-language-choice-and-switching) | [9](#phase-9) |
| F07H | `calls` · Caller verification | Require authorized staff verification for private details or actions. Limit it to this speaker, call and purpose. Clear it on change, expiry or transfer. Never request credentials. | [9.3](FEATURE_LIST.md#93-caller-verification) | [10](#phase-10) |
| F07I | `calls` · Customer questions | Answer from approved facts. Clarify uncertain amounts and dates. Offer a demo or a person as appropriate. Skip qualification on a staff request. Ask a busy caller about a callback only once. | [9.4](FEATURE_LIST.md#94-respond-to-customer-needs) | [7](#phase-7) |
| F07B | `calls` · Missed calls | Create one staff review task per missed call or message. This gives no permission to dial. When unavailable, give staffed hours or an approved fallback in an available language. | [9.6](FEATURE_LIST.md#96-missed-calls-and-service-interruptions) | [10](#phase-10) |

#### Calendar, bookings and attendance

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F07J | `bookings` · Shared calendar | Generate slots from the connected calendar, working days, duration, buffers and current holds. Allow one demo at a time across staff, including held slots. Require team coverage and a named backup. | [12.1](FEATURE_LIST.md#121-shared-calendar) | [6](#phase-6) |
| F07C | `bookings` · Book a demo | Hold one shared slot across staff with backup coverage. Confirm only a verified calendar event. A timeout keeps the hold. Close only the matching unsent callback. Offer up to two covered times, read back the chosen time and recheck it on agreement. | [12.2](FEATURE_LIST.md#122-book-a-demo) | [10](#phase-10) |
| F07K | `bookings` · Pending bookings and conflicts | Protect a pending slot. Check the original event after a timeout. Send external edits, missing events, overlaps and partial changes to staff for review. | [12.3](FEATURE_LIST.md#123-pending-bookings-and-conflicts) | [10](#phase-10) |
| F07D | `bookings` · Change a booking | Move or cancel a verified booking using its current version. Keep the original commitment until a move is confirmed. Send partial failures to staff. Record the cancellation reason. A cancelled demo is not a no-show. | [12.4](FEATURE_LIST.md#124-move-or-cancel-a-demo) | [10](#phase-10) |
| F11F | `admin` · Messaging availability | **Platform Admin** · Select a verified messaging account. Keep WhatsApp off by default. Expose only approved booking templates for the business and language. Availability alone sends nothing. | [18.12](FEATURE_LIST.md#1812-messaging-availability) | [6](#phase-6) |
| F07L | `messages` · Optional WhatsApp confirmation | Keep off by default. Only with channel approval, manager opt-in, a selected template and an explicit customer yes, send one approved summary in the agreed language to the verified number. Suppress stale or withdrawn requests. Never resend automatically. | [12.5](FEATURE_LIST.md#125-whatsapp-confirmation) | [10](#phase-10) |
| F07E | `attendance` · Attendance | Let authorized staff record attendance, no-show or dispute after the demo. Keep corrections and prior evidence. Never infer a purchase. | [12.6](FEATURE_LIST.md#126-attendance) | [10](#phase-10) |

#### History and review

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F08A | `history` · Call history | Search by language, owner and outcome. Show masked direction, duration, version, permitted answers, summary, failure reason, enquiry, booking or handoff and next action. Filter by period, direction and version. Keep filters on return and provide a masked reference for reporting problems. | [13.1](FEATURE_LIST.md#131-find-a-call), [13.2](FEATURE_LIST.md#132-call-summary) | [10](#phase-10) |
| F08D | `history` · Call review | Check evidence for each outcome. Keep tests separate from live calls, tasks and charges. Handle duplicate or late events. Keep audio and full transcripts off by default. Reviewers flag disputes. Authorized staff link corrections to evidence. Remove personal details before suggesting a knowledge change. | [13.3](FEATURE_LIST.md#133-quality-review) | [10](#phase-10) |

**Optional messaging.** F07L checks the default off state. The phone journey can pass with messaging disabled. Sending a [WhatsApp confirmation](docs/01-product/PRD.md#917-optional-whatsapp-confirmation) requires separate authorization and consent. A delivery failure cannot undo a booking.

Before enabling callbacks, review the first 20 live inbound calls per language against the [pilot scorecard](docs/05-operations/SERVICE_QUALITY.md#pilot-scorecard). Check speech quality, response time, transfers, cost, failures and unresolved commitments.

## Outbound features

### Requested callbacks, Instant leads and Bulk campaigns · Planned

Use an approved pilot budget for reservations and supplier charges. Scheduling or previewing a request cannot dial. Keep dispatch off until the inbound review, route, staff coverage, recovery and funding checks pass. Test dispatch on an approved line before any customer traffic.

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F11G | `admin` · Callback limits | **Platform Admin** · Select the approved outbound carrier and screening service. Apply route windows, traffic ceilings, total attempts including the first, minimum spacing and the allowed retry period. Missing evidence blocks affected work. | [18.13](FEATURE_LIST.md#1813-callback-limits) | [10](#phase-10) |
| F06G | `callbacks` · Callback rules | **Business Admin** · Managers narrow windows, set time steps, holidays, total attempts, spacing and alert deadlines. Generate permitted times and hold affected promises for review after changes. | [11.9](FEATURE_LIST.md#119-callback-rules) | [10](#phase-10) |
| F06 | `callbacks` · Schedule a callback | Save the requested purpose, permission, agreed time in IST, version, funding reservation and job together. Keep dispatch disabled during scheduling checks. Keep one active callback per enquiry. Combine purposes only by agreement. If declined, keep the original promise and offer staff help. Clarify ambiguous dates, offer permitted alternatives and read back the full date, time and purposes. | [11.1](FEATURE_LIST.md#111-record-a-request), [11.2](FEATURE_LIST.md#112-agree-on-a-time) | [10](#phase-10) |
| F06A | `callbacks` · Reschedule or cancel | Change the current request only. Replace the old job safely and release unused funds once. Keep uncertain attempts on hold. Protect the original until its replacement succeeds. If the customer rejects the old time, hold the request for staff and block that time. | [11.3](FEATURE_LIST.md#113-change-or-cancel-a-callback) | [10](#phase-10) |
| F06F | `callbacks` · Resolve callback promises | Close only fulfilled or cancelled purposes. Distinguish completed, replaced, missed, blocked and escalated outcomes. Keep other promises open and ignore stale results. | [11.8](FEATURE_LIST.md#118-resolve-outstanding-promises) | [10](#phase-10) |
| F06B | `eligibility` · Check call eligibility | Preview exclusions without dialing. Check route, version, phone availability, calling hours, holidays, permission, funding and stops. Check caller ID, approved purpose and script, recent inbound activity and existing bookings. Apply the same limits to staff calls. | [11.4](FEATURE_LIST.md#114-check-whether-a-call-can-proceed) | [10](#phase-10) |
| F06C | `callbacks` · Pause and resume | Pause a queue or failing provider. Alert staff and limit traffic per business and provider. Keep stops available under load. Recheck each pending request on resume. | [11.6](FEATURE_LIST.md#116-pause-and-resume-calling) | [10](#phase-10) |
| F06D | `dispatch` · Place the call | Repeat all eligibility checks immediately before dialing. Save one attempt with owner and expiry. Hold unknown results until verified. Never override a stop. Recheck the agreed language. Hold unavailable requests for staff. Introduce the business and assistant in that language. Ask to continue and verify the speaker. Leave no sales voicemail. | [11.5](FEATURE_LIST.md#115-place-the-callback) | [10](#phase-10) |
| F06E | `retries` · Retry unanswered calls | Only a verified final no-answer can retry within the [approved limits](docs/02-domain/BUSINESS_RULES.md) for count, spacing, calling window and funding. Busy, failed and voicemail outcomes cannot trigger automatic retries. Escalate exhausted attempts. | [11.7](FEATURE_LIST.md#117-retry-and-uncertain-results) | [10](#phase-10) |
| F06H | `leads` · Instant leads | Assign a published Instant employee to an approved source. Test an immediate request, later time, missing evidence, pause and duplicate delivery. Apply F06B and F06D before dialing and link the outcome back to the enquiry. | [11.10](FEATURE_LIST.md#1110-instant-leads) | [10](#phase-10) |
| F08B | `campaigns` · Bulk campaigns | Select a batch and a published Bulk employee. Preview exclusions, time and estimated usage. Require explicit launch. Pause, resume or cancel remaining work. Recheck each entry and reconcile pending calls without duplicates across modes. | [11.11](FEATURE_LIST.md#1111-bulk-campaigns) | [10](#phase-10) |

## Reporting features

### Reports and alerts · Planned

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F11H | `admin` · Reporting rules | **Platform Admin** · Apply approved outcome evidence, observation periods and quality measures. Preserve prior group definitions and the separation of live and test results. | [18.14](FEATURE_LIST.md#1814-reporting-rules) | [12](#phase-12) |
| F09B | `outcomes` · Purchase evidence | Only an authorized sales reviewer can verify a purchase from approved business evidence. Keep booking, attendance and purchase separate. Show unknown when evidence is missing. Count repeated evidence once. Separate disputed sales from subscription payments. | [14.1](FEATURE_LIST.md#141-verified-sales) | [12](#phase-12) |
| F09 | `reports` · Conversion reports | Count enquiries, answered calls, interest, callbacks, bookings, attendance and verified purchases. Include unanswered assignments. Distinguish appointments from unique enquiries. Compare cost per outcome. Show the base count for each rate and link to permitted detail. | [14.2](FEATURE_LIST.md#142-conversion-funnel) | [12](#phase-12) |
| F09C | `reports` · Report filters | Check the masked, filtered Leads export separately from report export. Match dates, source, language, owner and test exclusions across totals and detail. Keep the test filter consistent with Calls. Count a call once after a language switch and retain retired languages in historical reports. Keep tests off by default and show separate subtotals without changing live rates. | [14.3](FEATURE_LIST.md#143-filters-and-test-results) | [12](#phase-12) |
| F09F | `reports` · Attribution and comparisons | Preserve original source, assignment, language and owner across transfers. Show AI and staff contributions without double credit. Keep each group’s approved measurement window fixed and separate incomplete groups. | [14.4](FEATURE_LIST.md#144-attribution-and-comparisons) | [12](#phase-12) |
| F09G | `reports` · Quality and cost | Compare employee and version results for the selected period and all time. Recheck customer usage against F10. Compare supplier spend, staff time and cost per verified outcome. Show response time, handoffs, unresolved promises, complaints, stops, critical failures and prevented duplicate calls by language and workflow. | [14.5](FEATURE_LIST.md#145-quality-and-cost) | [12](#phase-12) |
| F11I | `admin` · Alert and delivery rules | **Platform Admin** · Require urgent safety and service alerts. Limit internal delivery destinations and retries to approved choices. | [18.15](FEATURE_LIST.md#1815-alert-and-delivery-rules) | [12](#phase-12) |
| F09A | `events` · Delivery history | Show the original event, recipient, receipt, failure reason and retry history. Keep destinations internal and approved. Mask private details and limit history to authorized staff. | [15.2](FEATURE_LIST.md#152-delivery-history) | [12](#phase-12) |
| F09D | `events` · Retry a delivery | Retry only the failed recipient at an approved destination. Limit retries and assign unresolved failures to staff. Never repeat a booking, call or charge. | [15.3](FEATURE_LIST.md#153-failed-delivery-recovery) | [12](#phase-12) |
| F09E | `alerts` · Notifications | Choose authorized recipients and quiet hours for optional summaries. Keep email alerts limited to approved staff and link to protected details. Keep urgent safety and service alerts available. | [15.1](FEATURE_LIST.md#151-in-app-alerts) | [12](#phase-12) |

**Optional export.** Keep report CSV export off unless separately approved. If enabled, verify permission, masking, audit history and counts against the filtered detail.

## Usage features

### Usage and plans · Planned

Phase 10 requires a funding reservation before promising a pilot callback. Use those same call records to calculate customer usage. A reservation protects a future call. Only confirmed usage counts as spent. Check owner and finance permissions separately.

**Pricing review only.** Flex proposes ₹1,199/month for access and one line, three seats, ₹9.50 per billed AI minute and a ₹500 minimum wallet recharge. Growth proposes ₹4,999/month with one line, five seats and 500 minutes. Both exclude GST. They tie at 400 billed minutes. Keep ₹6,499 as the ten-business reference and Growth v2 at ₹2,499 for 1,000 sandbox minutes. Verify [minute rules](docs/06-planning/COSTS.md#minute-rules), visible charges, warnings and limits. Starter, Business, Scale and subscription minute packs stay deferred.

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F11J | `admin` · Approved plan terms | **Platform Finance** · Apply the approved model, monthly fee, Flex rate, minimum recharge, credit terms, trial period, included features, seats, minutes, metering, rounding and spending ceiling. Preserve accepted periods. No unrestricted editor or forced switch. | [18.16](FEATURE_LIST.md#1816-approved-plan-terms) | [11](#phase-11) |
| F10 | `billing` · Usage and credits | Show available, reserved, consumed and released Flex rupees or Growth minutes. Match wallet history to calls and verified recharges. Record each change once with its reason and source. Apply the approved rounding rule, low-balance alerts and spending limits. Keep supplier costs separate. | [16.2](FEATURE_LIST.md#162-usage-balance), [16.4](FEATURE_LIST.md#164-flex-wallet) | [11](#phase-11) |
| F10A | `plans` · Plans and limits | Show the owner eligible choices and the accepted model, fee, seats, unit price or included minutes and trial dates. Save the agreed terms for each period. Allow one open subscription per business. Block excess seats and unfunded work. No automatic overage or immediate switch. Only apply confirmed changes at a reviewed term boundary. Count each active member once, including owners. Platform operators use no business seats. | [16.1](FEATURE_LIST.md#161-plan-details) | [11](#phase-11) |
| F10H | `billing` · Spending controls | Let managers set lower caps and low-balance warnings for either model within approved limits. Protect active calls and funded reservations when free units run out. A hard limit still blocks affected starts. | [16.3](FEATURE_LIST.md#163-spending-controls) | [11](#phase-11) |

## Payment features

### Invoices and payments · Planned

Use one approved gateway account per environment. Keep gateway credentials on the server and card details on the hosted page. A paid invoice cannot lift a suspension, approve a phone route or give permission to call.

**Recharge checks.** Keep the monthly invoice separate from every prepaid order. Use the approved sandbox for payment checks. Flex needs its own verification before activation. Confirm tax treatment, merchant, signed payment, amount, currency, business and purpose. A return page or pending event cannot grant money or service.

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F10B | `invoices` · Invoices | Create one primary monthly invoice per business and term. Identify each Flex recharge order and receipt separately. Show the agreed amount, currency, due date and status. Keep platform fees separate from a lead’s course purchase. Limit access to the owner and authorized finance staff. Let the owner review terms and print invoices and receipts on mobile or desktop. | [17.1](FEATURE_LIST.md#171-owner-billing) | [11](#phase-11) |
| F11K | `admin` · Gateway connection | **Platform Admin** selects the approved gateway for new payments. **Platform Operations** verifies the single merchant account for the environment. Show masked readiness. Keep secrets in deployment configuration and restrict live activation. | [18.17](FEATURE_LIST.md#1817-gateway-connection) | [11](#phase-11) |
| F10C | `payments` · Payment gateway | Use the gateway assigned to the environment. Open hosted checkout for the owner. A browser return stays pending until the server verifies the signed event, gateway account, environment, transaction, business, payment purpose, invoice or recharge order, applicable period, amount and currency. While pending, allow status checks only. Retry a verified failure against the same invoice or order. Apply one matching effect per verified payment, either one period or one wallet credit. Hold mismatches or excess charges for finance. Issue a receipt after verification. A test transaction cannot activate live access. | [17.2](FEATURE_LIST.md#172-payment-gateway), [17.5](FEATURE_LIST.md#175-wallet-payments-and-model-changes) | [11](#phase-11) |

## Subscription features

### Renewals, cancellations and refunds · Planned

Recheck F11 service totals and F04L audit history against the billing records. Use the original gateway account and saved billing period for every check. Keep payment collection separate from supplier costs.

**Margin review.** Reconcile monthly fees, wallet liabilities, earned usage, gateway charges, refunds and support. [Compare both models](docs/06-planning/COSTS.md#pay-as-you-go-margins). Flex at 100 minutes estimates 40.6% contribution. The mixed example estimates 48.6%. Aim for 45–55% at 70% use and at least 30% at full use. The revised Growth scenario estimates 50.9% and 38.1% respectively. Check rupees per account as well. Review at 10 and 25 paying businesses without repricing existing terms or replacing mandates.

| ID | Feature | What must work | Scope | Phase |
|---|---|---|---|---|
| F11L | `admin` · Renewal and grace rules | **Platform Finance** · Apply the approved renewal conditions, failure reasons, funded grace duration and cancellation cutoff. Preserve published terms and prevent discretionary extensions. | [18.18](FEATURE_LIST.md#1818-renewal-and-grace-rules) | [11](#phase-11) |
| F10D | `subscriptions` · Renewals | Renew Growth or Flex access once. Keep wallet funds separate. Check owner approval, seats and open holds before a scheduled model change. Check for gateway retries first. Retry only a verified final failure on the same invoice. Use only finance-approved grace terms. During grace allow only eligible callbacks already funded. At expiry, send unresolved work to staff. Keep stops and existing bookings available. Block new paid commitments on expiry. Protect billing access and inbound fallback. Prevent overlapping periods. | [17.3](FEATURE_LIST.md#173-renewal-and-payment-failure), [17.5](FEATURE_LIST.md#175-wallet-payments-and-model-changes) | [11](#phase-11) |
| F10E | `subscriptions` · Cancellation | Show the effective end date. Allow withdrawal before the cutoff. Apply cancellation once, stop renewal and preserve history. No automatic refund. Send late payments for ended subscriptions to finance. Show unused-credit terms, protect holds and retain invoices and wallet history. Voluntary cancellation grants no payment grace. | [17.4](FEATURE_LIST.md#174-cancel-a-subscription) | [11](#phase-11) |
| F10F | `refunds` · Refunds | Finance matches provider-reported refunds to the original captured payment. Count each refund once. Hold unknown, failed, excessive or already-spent recharge reversals for review. Staff cannot issue a refund from reachOut. Reserve outstanding refund amounts, including unknowns, against the original charge. Update net collections only on success. | [18.5](FEATURE_LIST.md#185-refund-reconciliation) | [11](#phase-11) |
| F10G | `reconciliation` · Reconciliation | Finance compares gateway records with invoices, payments, wallet deposits, usage, outstanding balances, fees and refunds. Track who resolves missing or extra charges and keep the evidence. A correction cannot grant another period or duplicate credits. Keep recurring authorizations tied to the original account. Retain both genuine charges if one is surplus. | [18.4](FEATURE_LIST.md#184-payment-reconciliation) | [11](#phase-11) |

**Before charging customers.** Test each feature separately using [the manual checks](docs/06-planning/MANUAL_TESTING.md#later-phases). Keep live payments off until [BIL01–08 and commercial checks](docs/06-planning/PROJECT_STATUS.md#6-platform-and-billing-release-checks) pass and [Stage C](docs/01-product/V1_SCOPE.md#stage-matrix) is explicitly approved.

## Assignments by feature

Use one brief for each ID. Include the earlier checks it depends on. Splitting features never delays a required privacy, safety or funding check. Design covers all screen states. Compliance checks permissions and retention. Engineering delivers the UI, API, models, migrations and validation. Operations proves deployment and recovery. QA tests the complete journey independently. REVIEWER checks the evidence and hands the same build to the user. [Earlier handoffs](docs/06-planning/TEAM_ASSIGNMENTS.md#review-record) record past results.

## When a feature is complete

Apply these checks to **every feature** on the same build. Record missing evidence as a blocker.

- **Scope.** Record the user story, acceptance examples and failure cases in the existing feature brief. Verify a complete flow with saved data in an approved environment. Exclude demo pages, test switches and preset outcomes from production.
- **Frontend.** Finish the [screen or phone journey](docs/04-engineering/FRONTEND_ARCHITECTURE.md). Check mobile, desktop, keyboard, both themes, loading, empty, success, denied, offline, stale and error states. Prevent duplicate clicks. Refresh after reconnecting and clear cached data on role loss.
- **API and security.** Validate inputs in the UI and API. Verify identity, business, role and record access on reads, writes and retries. Verify signed provider events. Keep credentials and private data out of browser storage, URLs and logs. Review permissions and retention.
- **Models and database.** Verify [relationships, constraints, indexes and migrations](docs/04-engineering/DATABASE_DESIGN.md). Test competing changes, ordered locks, repeated request keys, restart, restore and rollback. Save related changes and pending events together. Keep external calls outside database locks.
- **Testing and operations.** Run unit, integration and end-to-end tests. Measure latency, connection pool use and queue delays. Trace one request across API, worker and provider with a shared ID. Check health, alerts and [recovery](docs/05-operations/RUNBOOK_RECOVERY.md). Use isolated fixtures for repeated tests. Verify each real integration separately in an approved environment. Missing permission or provider evidence keeps the feature open.
- **Verification.** Run [project checks](README.md#checks) in CI, including `npm run check`, `npm run typecheck`, `npm run test:e2e` and applicable isolated PostgreSQL checks. Cover API, component and browser success and failure paths. Record commands, results and outstanding failures. Fix causes without weakening or skipping regressions.
- **Approval.** Update the existing docs. Independent QA and REVIEWER record evidence. The user tests the reviewed build and explicitly passes it. A failure reopens that feature. Production traffic and payments require separate authorization.

## Shared design choices

Keep one modular Fastify API, PostgreSQL and a worker. Keep durable state outside the API process so another instance can resume work. Use React, TypeScript, Vite, React Router, TanStack Query, shared UI styles and Zod contracts. Load feature screens as needed. Refresh saved data after changes. Use live updates only where delay matters.

**Provider boundaries.** Check current official documentation before integrating telephony, speech recognition, the language model, speech synthesis, email or payments. Use replaceable adapters. Automated tests must use isolated substitutes without paid calls. Run approved provider checks separately.

**Engineering review.** Use [small, focused modules](docs/04-engineering/REACHOUT_LLD.md#target-design-by-phase). Keep one copy of each rule, hide storage details and pass in small interfaces. New providers must pass the same contract tests. Prefer composing simple functions over adding layers. These are the practical checks for SOLID, DRY, KISS and YAGNI.

| Phase | Design to use where needed |
|---|---|
| [1 · Business foundation](#phase-1) | Commands for changes, a shared validation sequence and a storage interface. |
| [2 · AI employee management](#phase-2) | Keep employee identity, original hire and revision separate. Save the current configuration and history together. |
| [3 · LLM and text chat](#phase-3) | Use one text model adapter. Bind each session to a business, employee, revision and language. Measure first response, total time, tokens and cost. |
| [4 · Knowledge base and RAG](#phase-4) | Use metadata filters and approved search results. Track source and chunk versions. Test keyword retrieval before vectors and hybrid search. |
| [5 · Tool calling and actions](#phase-5) | Use typed tools with server-side permissions, confirmation, idempotency and durable receipts. |
| [6 · Connectors, plugins and MCP](#phase-6) | Keep credentials server-side. Pin allowed tool names and schemas. Check revocation at execution. |
| [7 · Agentic RAG and memory](#phase-7) | Bound retrieval, tool calls, retries and spend. Keep business, conversation, customer and action records separate. |
| [8 · Chat testing and approval](#phase-8) | Store versioned cases, expected results and redacted evidence. Invalidate affected approvals on change. |
| [9 · Voice integration](#phase-9) | Stream recognition and synthesis around the text workflow. Cancel interrupted playback and unconfirmed actions. |
| [10 · Numbers and telephony](#phase-10) · Inbound | Provider adapters and explicit booking states. One coordinator manages the call workflow. |
| [10 · Numbers and telephony](#phase-10) · Outbound | A durable queue connects the scheduler and worker. Limit retries and pause unhealthy providers. |
| [11 · Wallet and billing](#phase-11) · Usage | Record usage changes in a ledger. Keep the plan version that applied when the period began. |
| [11 · Wallet and billing](#phase-11) · Checkout | A gateway adapter verifies payment events. Each monthly invoice or Flex recharge order can have many attempts and one accepted settlement for its original purpose. |
| [11 · Wallet and billing](#phase-11) · Renewals | Check renewal and cancellation together at the cutoff. Match refunds to the original charge. |
| [12 · Analytics and optimization](#phase-12) | A transactional outbox saves pending events. Each subscriber records its own receipt. |

Factories, extra repositories, facades and observer classes are optional ways to implement these responsibilities. The required outcome is [safe behavior under concurrent requests](docs/04-engineering/REACHOUT_LLD.md#when-two-actions-compete).

**Scope limits.** Keep cold outreach excluded. Use one approved calendar, one scoped CRM pilot and a reviewed read-only MCP test in Phase 6. Broader CRM sync, public developer tools, a plugin marketplace and recordings require separate approval. Try pgvector only after measuring search gaps. Consider Qdrant, extra infrastructure or more complex orchestration only if the measured workload justifies it.

**Future integrations.** The [archived 0–15 proposal](docs/99-archive/PROGRESS_0-15.md) also covered lead intake webhooks, scoped API keys, custom actions and signed outbound webhooks. These remain deferred. Before enabling them, require revocable credentials, signature and replay checks, and destination validation that blocks private network access and unsafe redirects.

[AI and system design sources](docs/04-engineering/SYSTEM_DESIGN.md#design-references) · [GitHub LLD examples](docs/04-engineering/REACHOUT_LLD.md#reference-choices) · [InterviewReady lessons](docs/04-engineering/lld-sources/SOURCES.txt) · [Outpero review](docs/06-planning/OUTPERO_COMPARISON.md#screenshot-review)

## Manual test results

No personal pass has been recorded. Use the [manual guide](docs/06-planning/MANUAL_TESTING.md) for each handoff. Keep the business outcome and technical evidence separate from your decision.

| Feature | Evidence so far | Your decision |
|---|---|---|
| F04 · Staff privacy | [Retest blocked](docs/06-planning/MANUAL_TESTING.md#f04-privacy-retest) · Task privacy tests use the earlier demo session. Leads and Tasks are placeholders after password login. | Pending |
| F04A · Email OTP login | Partial · Public signup, email and password, session restore, refresh and logout exist. | Pending |
| F04O · Authenticator app MFA | Missing · No authenticator enrollment or challenge. | Awaiting build |
| F04P · MFA recovery | Missing · No verified reset process. | Awaiting build |
| F04B · Role-based access control | Partial · Four roles and 19 permission keys. Team and AI Employees check business and permissions. | Pending |
| F04F · Business selection | Missing switch · Memberships support multiple businesses. Login selects one active membership. | Awaiting build |
| F04G · Navigation and recovery | Partial · Menus, some route checks, mobile navigation, themes and an offline notice exist. | Awaiting build |
| F11B · Invitation and import limits | Missing controls · No platform invitation settings. CSV tests use earlier limits. | Awaiting build |
| F04C · Staff management | Partial · An Owner adds Manager or Staff directly, changes roles and deactivates members. Managers can view the roster. | Pending |
| F04H · Staff removal and recovery | Partial · Owners cannot be edited here. Non-owners can be deactivated. | Awaiting build |
| F04D · Business setup | Different flow · Public signup creates an active business and Owner immediately. | Awaiting build |
| F11A · Platform language catalog | Planned | Awaiting build |
| F04I · Business profile | Planned | Awaiting build |
| F04M · Business languages | Planned | Awaiting build |
| F04J · Setup checklist | Planned | Awaiting build |
| F04E · Service suspension | Partial · Database login checks active business status. | Awaiting build |
| F11 · Service overview | Planned | Awaiting build |
| F04L · Audit history | Partial · PostgreSQL records signup, login, team changes and permission denials. | Awaiting build |
| F11M · Provider settings | Missing · No verified staff email provider selection. | Awaiting build |
| F11N · Provider changes | Missing · No controlled sender change. | Awaiting build |
| F05 · Do not call | [Local recovery tests](docs/06-planning/F05-QA.md) passed. Expired attempts and unrelated edits still need correction. | Pending |
| F05C · Call attempt safety | Expired attempts and unrelated edits still need correction. | Pending |
| F12 · Calling permission | Planned | Awaiting build |
| F12A · Refusals and complaints | Planned | Awaiting build |
| F12B · Renewed permission | Planned | Awaiting build |
| F11C · Source and reason rules | Planned | Awaiting build |
| F04N · Staff reason lists | Missing · No configurable staff reasons in Team & Roles. | Awaiting build |
| F01C · Staff tasks | Planned | Awaiting build |
| F01 · Task assignment | [Reassignment](e2e/reassignment.spec.ts) worked locally. Check the full history beyond five transfers. | Pending |
| F01A · Assignment history | The full history beyond five transfers still needs correction. | Pending |
| F02D · Lead sources | Planned | Awaiting build |
| F02E · Enquiry purposes | Planned | Awaiting build |
| F02 · Add a lead | [Local lead checks](docs/06-planning/F02-QA.md) passed. Verify with real staff access and persistent records. | Pending |
| F02A · Duplicate and shared numbers | Planned | Awaiting build |
| F02B · Customer details | Planned | Awaiting build |
| F04K · Customer privacy requests | Planned | Awaiting build |
| F02C · Close an enquiry | Planned | Awaiting build |
| F03 · CSV preview | [Local import checks](docs/06-planning/F03-QA.md) passed. Verify the saved batch and safe retries. | Pending |
| F03A · Save a CSV batch | [Local import checks](docs/06-planning/F03-QA.md) need a restart and receipt test. | Pending |
| F05A · Lead pipeline | [Pipeline checks](docs/06-planning/F05A-QA.md) remain open for separate callbacks, access and performance. | Incomplete |
| F05D · Enquiry timeline | [Pipeline checks](docs/06-planning/F05A-QA.md) remain open for timeline and separate callbacks. | Incomplete |
| F01B · Today’s work | Verify current work against the corrected pipeline and timeline. | Pending verification |
| F11D · Voice and action availability | Planned | Awaiting build |
| F05B · Assistant setup | Multiple paused employees, directory, modes, archive, restart and business access passed local checks. Manager assignment, readiness and production validation remain open. | Pending |
| F05E · Facts and rules | Training entries and local text notes are saved. Chat shows source labels. The API supplies a short preview. Shared sources, extraction, indexed retrieval, approval and expiry remain pending. | Pending |
| F05F · Conversation scripts | Script sections save locally. Language review, reusable values and safe publishing checks are pending. | Pending |
| F05K · Reusable values | Planned | Awaiting build |
| F05G · Actions and outcomes | Selected actions, captured fields, and curated draft connectors (`google_calendar`, `gmail`, `zoho_crm`, `hubspot`, `custom_webhook` with SSRF URL validation) persist. No live external integration ran. | Pending |
| F05L · Qualification and outcomes | Labels and a hot-lead rule persist. Evidence-based classification is unverified. | Pending |
| F05H · Voice and language | Sample voice, background and language choices persist. Approved speech and pronunciation tests are pending. | Pending |
| F05I · Conversation tests | Interactive Test chat (`POST /v1/employees/:id/chat`) matches keywords against saved entries or returns script text. It shows source labels and a stop flag and supports local TXT, Markdown and CSV notes. Live LLM/speech and staff call receipts remain pending. | Pending |
| F05M · Draft review and approval | Autosave, stored revisions and rejection of stale writes passed local checks. Comparison and approval are pending. | Pending |
| F11E · Transfer and escalation limits | Planned | Awaiting build |
| F08C · Staff escalation | Planned | Awaiting build |
| F08 · Staff handoff | Planned | Awaiting build |
| F05J · Publish and roll back | Planned | Awaiting build |
| F07F · Managed phone number | Planned | Awaiting build |
| F07M · Phone operations and supplier funds | Planned | Awaiting build |
| F07A · Phone setup | Planned | Awaiting build |
| F07 · Answer a call | Planned | Awaiting build |
| F07G · Language choice and switching | Planned | Awaiting build |
| F07H · Caller verification | Planned | Awaiting build |
| F07I · Customer questions | Planned | Awaiting build |
| F07B · Missed calls | Planned | Awaiting build |
| F07J · Shared calendar | Planned | Awaiting build |
| F07C · Book a demo | Planned | Awaiting build |
| F07K · Pending bookings and conflicts | Planned | Awaiting build |
| F07D · Change a booking | Planned | Awaiting build |
| F11F · Messaging availability | Planned | Awaiting build |
| F07L · Optional WhatsApp confirmation | Planned | Awaiting build |
| F07E · Attendance | Planned | Awaiting build |
| F08A · Call history | Planned | Awaiting build |
| F08D · Call review | Planned | Awaiting build |
| F11G · Callback limits | Planned | Awaiting build |
| F06G · Callback rules | Planned | Awaiting build |
| F06 · Schedule a callback | Planned | Awaiting build |
| F06A · Reschedule or cancel | Planned | Awaiting build |
| F06F · Resolve callback promises | Planned | Awaiting build |
| F06B · Check call eligibility | Planned | Awaiting build |
| F06C · Pause and resume | Planned | Awaiting build |
| F06D · Place the call | Planned | Awaiting build |
| F06E · Retry unanswered calls | Planned | Awaiting build |
| F06H · Instant leads | Planned | Awaiting build |
| F08B · Bulk campaigns | Planned | Awaiting build |
| F11H · Reporting rules | Planned | Awaiting build |
| F09B · Purchase evidence | Planned | Awaiting build |
| F09 · Conversion reports | Planned | Awaiting build |
| F09C · Report filters | Planned | Awaiting build |
| F09F · Attribution and comparisons | Planned | Awaiting build |
| F09G · Quality and cost | Planned | Awaiting build |
| F11I · Alert and delivery rules | Planned | Awaiting build |
| F09A · Delivery history | Planned | Awaiting build |
| F09D · Retry a delivery | Planned | Awaiting build |
| F09E · Notifications | Planned | Awaiting build |
| F11J · Approved plan terms | Planned | Awaiting build |
| F10 · Usage and credits | Planned | Awaiting build |
| F10A · Plans and limits | Planned | Awaiting build |
| F10H · Spending controls | Planned | Awaiting build |
| F10B · Invoices | Planned | Awaiting build |
| F11K · Gateway connection | Planned | Awaiting build |
| F10C · Payment gateway | Planned | Awaiting build |
| F11L · Renewal and grace rules | Planned | Awaiting build |
| F10D · Renewals | Planned | Awaiting build |
| F10E · Cancellation | Planned | Awaiting build |
| F10F · Refunds | Planned | Awaiting build |
| F10G · Reconciliation | Planned | Awaiting build |

Record the feature, build, environment, date, QA result, reviewer decision, user result and any failed step here. Do not assign the next feature until the user approves the current one.
