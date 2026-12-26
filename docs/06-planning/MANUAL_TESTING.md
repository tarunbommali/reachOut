# Manual checks

[Record a result](../../PROGRESS.md#manual-test-results) · [Real feature acceptance](../../PROGRESS.md#phases) · [Workspace flow test](#workspace-flow-test)

Find the ID in [Progress](../../PROGRESS.md#phases) and follow its Scope links to the [feature list](../../FEATURE_LIST.md). Check the applicable bullets as well as the example below. Use the build and environment supplied after QA and review. Complete the main task, verify the saved result after refresh, then try one invalid or denied action. For a call, booking or payment check the provider result too. Report the feature ID, build, pass or failure and any failed step.

Use the [role permissions by phase](../../PROGRESS.md#role-permissions-by-phase) for each ID. Test the allowed action and the closest forbidden action with separate accounts. Revoke the assignment or permission and retry from an open tab. Check both the displayed result and what remains accessible after refresh. Later-phase examples apply when that feature is ready.

Use the [admin responsibilities by phase](../../PROGRESS.md#admin-responsibilities-by-phase) to select the test accounts. Test the platform decision and the business choice separately. Check that Platform Admin alone cannot view customer histories, verify merchant credentials or reconcile payments. Verify owner-only actions with a manager account as a denial check.

For [admin settings](../05-operations/CONFIGURATION.md#who-controls-each-setting), check the permitted role, a forbidden change, a second business and a change while work is pending. Test the setting itself first. Repeat examples involving later screens when those screens become available.

For each [provider phase](../../PROGRESS.md#providers-by-phase), repeat F11M and F11N with the service being introduced. Use approved test accounts. Check [required access and approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) before a real test. Capture masked account, environment, actual result and billable units. Omit secrets and KYC documents. Keep supplier test costs outside customer credits.

**When testing a cheaper option.** Repeat the same approved workload and [provider checks](../05-operations/THIRD_PARTY_APPS.md#cost-checks). Compare email delivery, peak calls, transfer success, booking conflicts, retries or settled payments as applicable. Check missing and delayed events, alert delivery, recovery and rollback. Reject any saving that removes a required check or loses a customer result. Record actual cost separately from [estimates](COSTS.md#monthly-comparison).

## Phase 1 · Staff and customer records

**Use isolated test accounts.** Use the reviewed build with real sign-in and a dedicated test business. Names below identify staff test accounts and example records. The earlier local walkthroughs are historical evidence only. Use existing authorized test members for access checks before testing new invitation delivery in F04C. Never use customer records for reset or failure drills. Start with the [F04 privacy retest](#f04-privacy-retest) and record one decision per ID in order. Where an integration is missing, record the gap. Never count a demo as a pass.

### Local access checks

Use fictional accounts. Record these as implementation evidence against [the relevant IDs](../../PROGRESS.md#authentication-and-rbac). Leave each production decision open until all its checks pass.

1. **F04A and F04D.** Register a test business with an Owner. Confirm the workspace opens immediately. Sign out, sign in with email and password, reload and sign out again. Record public signup as a difference from the target.
2. **F04B and F04C.** Under Team & Roles create a Manager and Staff member. Use separate browser profiles for different users. The Manager can read the team and edit an employee draft. Staff must not open the roster, employee detail or Test chat, even from a saved link. Check that a second business cannot see the first business’s records.
3. **F04B and F04H.** Change the Manager to Staff. Check an open employee page, then refresh and repeat. Deactivate the member and check access again. Record stale page data separately from the server response. Use two tabs in the same profile for the same person’s logout test.
4. **F04F and F04L.** With a dedicated PostgreSQL test database, restart the API and confirm the same identity, membership, business and saved draft. Check available audit evidence. A restart of the default memory store clears accounts. A single login cannot prove business switching or audit review.
5. **Platform access.** If a test Platform Admin is configured, check that it opens the platform console without a business workspace. Separate Operations and Finance accounts, privileged MFA and the production admin workflows remain pending.

**Upgrade check.** When OTP is available, verify an existing account under the new policy. Confirm the same memberships and draft IDs, no duplicate business and no extra access. Require fresh verification for old sessions. Check that new accounts need a valid invitation and that a sender outage never enables password login.

The cases below describe the intended release. Mark unavailable steps blocked. Do not count password login as an OTP, MFA, invitation or recovery pass.

## F04 privacy retest

**Blocked on the active app.** Leads and Tasks are placeholders after password login. Run this case when a manager and an assigned representative can use those workflows with their real test memberships. The existing demo-session tests remain earlier evidence. Use a fresh scenario on the reviewed F04 build. Have QA and REVIEWER check the same private fields in the workspace, list, context, detail and repeat responses before the handoff.

1. Use the manager account for **Meera Rao**. On **Dashboard**, select Kavya Reddy and choose **View customer**.
2. Open a separate browser profile on the same build as **Diya Patel**. Check that she has no Kavya callback and no project navigation.
3. In Meera’s tab choose **Reassign task → Diya Patel → Shift change → Confirm reassignment**. Meera should see the transfer in assignment history.
4. In Diya’s tab wait for refresh, open Kavya and reload. The 5 pm callback should remain visible. Check that private notes, the transfer reason and named transfer history are absent. A generic assignment event is allowed. When the booking picker is available, confirm that the backup name and any misleading “unassigned” label are absent.
5. As Meera reassign back to **Meera Rao**. Within the next refresh Diya’s open detail should become unavailable. Reload to confirm it remains inaccessible. Meera should retain both transfers.
6. If any step fails, report **F04 privacy failed** with the step and result. Otherwise record the F04 privacy result only.

## F04A · Email OTP login

1. Use an approved test inbox for an active Manager, Sales Representative or Reviewer. Request a code. Check the actual Resend email and sign in with its six digits. Confirm that the correct workspace opens without an app code.
2. Test an unknown address. The request message should match an eligible address and no access should open. Confirm that an expired or revoked invitation cannot create access.
3. Try a wrong code, reuse a successful code and try a code after five minutes. Confirm failed attempts are limited. Request a replacement after the cooldown and verify that only the latest code works.
4. Check delayed or failed delivery. No one should gain access from a delivery event. Verify sign-out, renewal, expiry and revocation across two sessions. Keep codes out of screenshots and test notes.

## F04O · Authenticator app MFA

1. Test Platform Admin, Platform Operations, Platform Finance and Business Owner separately. Verify the email code. Until the app code passes, check that a saved link, refresh and second tab cannot open privileged records.
2. Enroll a test authenticator app and confirm it with a current code. Sign out and back in. Reject missing, incorrect, expired and reused codes. Check that repeated failures are limited.
3. Switch from Manager in one business to Owner in another. Require MFA before showing owner data. Repeat after promotion and verify that removal immediately blocks old access. Recheck the relevant [later phases](../../PROGRESS.md#sign-in-checks-by-phase) as they become available.

## F04P · MFA recovery

1. Use a test owner who lost the device. Check that email OTP alone cannot reset MFA. Keep access blocked during review. A rejected request must leave the old enrollment unchanged.
2. Complete an authorized recovery. Check the notice and audit record. Old sessions and the previous app must fail. Verify the email again and confirm a new authenticator before access opens.
3. Remove a privileged grant during recovery. Completing recovery must leave it revoked. Never include setup secrets or codes in the evidence.

## F04B · Role-based access control

Check that the same identity sees only allowed records for the selected business. Verify a denied role and an old link after reassignment. Check that the manager can add a lead and the assigned representative cannot. Verify that a Reviewer cannot open the lead or transfer the task. Confirm that a platform account has no business membership by default. Confirm that a copied link from another business remains inaccessible after refresh.

## F04F · Business selection

Use a member of two businesses. Switch with a customer open, then use Back and a saved link. Check that private data clears and both memberships remain available.

## F04G · Navigation and recovery

Use the keyboard and a narrow phone. Compare no matches with no access. Disconnect during an edit, reconnect and verify the last saved result without a duplicate.

## F11B · Invitation and import limits

Set test limits and reject a value above the approved ceiling. Check the expiry of a new invitation and a new preview. Raise the limits and check that an expired item stays expired. Retest exact file and row boundaries in F03.

## F04C · Staff management

1. As the owner, invite an approved test inbox as **Representative**. Check that Team shows a pending invitation. Confirm one Resend message arrives with the correct business, role, expiry and link. Delivery alone must grant no access.
2. Open the link without accepting, then verify a different email address. Neither should create membership. Verify the invited email with a fresh OTP, accept once, and check the assigned role and seat count. Reusing the link must grant nothing.
3. Change the role and check the notice in the inbox. Verify permissions and history after refresh. Revoke access with the member’s tab open. Confirm that access ends even if the removal notice fails.
4. Replace a pending invitation. Try its old link, a withdrawn link and an expired link. Check that a late email cannot reactivate any of them.
5. Check a delivery failure and a duplicate delivery event in the approved test environment. Verify that the inviter sees the failure, a retry creates no duplicate membership, and a missing sender cannot produce a success message.

## F04H · Staff removal and recovery

Try removing the last owner. Transfer active work before a planned removal. In a separate emergency case revoke access without a backup and check that the uncovered work and ownership recovery stay visible.

## F04D · Business setup

As an authorized platform administrator, create a test business and invite the first owner. Try again as a business manager. The manager must have no platform onboarding access. Verify delivery through Resend to an approved inbox. Check that setup stays pending until the intended owner verifies the email OTP, confirms the authenticator app and explicitly accepts. Verify the owner sees only this business and the administrator cannot read its leads.

## F11A · Platform language catalog

As a platform administrator, check the initial Telugu and Hindi records. Add a third test language and reject a duplicate spelling of its code. Enable it and verify a business manager cannot edit the catalog. Disable it after reviewing affected records. Check the audit and confirm that past results remain readable.

## F04I · Business profile

Change a fee, holiday and backup. Reload and check the selected business only. Confirm an incomplete setup cannot authorize calls.

## F04M · Business languages

Use two businesses. Select different subsets and defaults, reload and compare them. Try to select a disabled language and to save two defaults. Disable the current default at platform level. Expect a visible blocker until the manager chooses a replacement. A newly enabled language must wait for its own script, voice and route checks.

## F04J · Setup checklist

Save an incomplete setup, return and fix one item. Other blockers must remain. Once calling is available, recheck that a missing calendar blocks bookings while approved public help still works.

## F04E · Service suspension

As Platform Admin, suspend the test business with a reason. Check that its owner cannot restore service through business settings. Verify restricted work stays blocked and staff can still record a stop. Restore access and check the audit trail. Outstanding work must wait for a fresh check.

## F11 · Service overview

Check counts and open an incident as an operator. Verify customer history is inaccessible. In billing reviews, compare only live revenue with eligible subscriptions and exclude test payments.

## F04L · Audit history

Change a role, then correct it. Verify both actions, actors, times and reasons. Check that ordinary staff cannot see restricted history. Repeat for each later sensitive action.

## F11M · Provider settings

1. As Platform Admin with MFA, open **Providers**. Select staff email in the test environment. Check the verified Resend sender, masked account, supported actions and last verification. No secret should appear.
2. Reject a live account, an unverified choice and an edit by a business owner. Check that Operations can verify a connection without gaining permission to change platform defaults. Sign out and verify the saved selection after signing back in.
3. Confirm delivery to an approved inbox through the configured account. Recheck language, business and route scope with later features. A missing or unsupported provider must show a blocker.

## F11N · Provider changes

1. Preview a replacement in the test environment. Check the impact, effective time and reason. Reject a failed check, stale edit and change that would lock out all administrators.
2. Use a second verified test connection when available. Check a new request uses the replacement. Match a late result to the original account. Do not repeat the action. Check audit history and return to the earlier verified connection.
3. Test a pause on an isolated connection. Verify that unrelated businesses continue working. Repeat with pending bookings, callbacks, messages and payments as they arrive. Record missing provider evidence as pending.

## F05 · Shared phone and sales stops

1. As **Meera**, open Ravi Teja’s **Review request**. Choose **Stop sales calls**. Expect **Sales calls blocked**. Follow **View stop history**. Check for a masked number, a time in IST and no other household member’s name in the history.
2. Open **Kavya Reddy** in Leads and reload. **Sales calls stopped** should remain disabled, and her unsent callback should disappear. Ravi’s separate review should remain.
3. Open **Asha Singh**. Her **Stop sales calls** button should still be available. Leave it untouched.
4. If protection is pending or the response is unknown, choose **Check status**. Report an unresolved result instead of marking the test passed.

This checks what a manager sees after reload. The [independent QA report](F05-QA.md) covers database restart, empty-queue recovery and failure injection. Those drills require an isolated database.

## F05C · Call attempt safety

Use the supplied test clock to expire a known unsent attempt, restart and verify release. Change a different task and check the original request stays valid. An uncertain result must stay on hold.

## F12 · Calling permission

Compare valid, expired, withdrawn and missing permission. Check the seven-day maximum and customer-initiated renewal for a qualifying service call. An enquiry alone must give no calling rights.

## F12A · Refusals and complaints

Record each response separately. Check that a refusal follows the offer across lists, a complaint has an owner, and a wrong person sees no history. A vague delay cannot create a callback.

## F12B · Renewed permission

Check the 90-day restriction on business requests to regain permission. Time alone cannot lift a stop. With restoration disabled, verify that a voluntary request stays blocked for review. A Reviewer or privacy decision alone cannot restore permission. If authorized, test exact scope on a shared number.

## F11C · Source and reason rules

**Platform Admin** · Check the approved record types and required evidence. As a business manager, try to remove a required reason or publish an unsupported import type. Both must stay blocked.

## F04N · Staff reason lists

Use two businesses. Add a transfer reason to one, use it and rename or retire it. Check the old label in history and the new choices on a fresh transfer. Try changing an access reason without owner authority.

## F01C · Staff tasks

Repeat a help request and check for one task. Accept it and reload. Acknowledgment alone cannot mark a booking confirmed or resolve an unsupported promise.

## F01 · Task assignment

1. Sign in as **Meera Rao**. Use the approved isolated business with fictional tasks. Select Kavya Reddy and open **View customer**.
2. Choose **Reassign task**. Set **New owner** to **Diya Patel**, choose **Shift change**, then **Confirm reassignment**. The task owner should change to Diya.
3. In a separate browser profile, sign in on the same build as **Diya Patel**. Open Kavya’s callback. It should still be due at **5:00 pm**. Diya can reschedule it but cannot reassign it.
4. Leave Diya’s tab open. As Meera, reassign the same task back to **Meera Rao**. Return to Diya’s tab and allow up to ten seconds for refresh. The old record should become unavailable. Meera should see two history entries and the original time.

## F01A · Assignment history

On the corrected build, make seven transfers in total. Confirm five recent entries and two older ones. Retry a saved change and check the count stays seven.

## F02D · Lead sources

Add a source to one business. Verify another business cannot see it. Save a lead, rename the source and repeat its original reference. Check that no duplicate appears. Retire it and recheck existing history and a pending CSV preview.

## F02E · Enquiry purposes

Rename the fee purpose and add a staff-only request. Check that neither grants calling permission. Retire a purpose after a callback is agreed. Confirm the promise remains visible and staff review any blocked action.

## F02 · Add a lead

1. As **Meera**, choose **Leads → Add lead**. Enter **Mira Test**, `9000000876`, **Telugu** and **Discuss fees**. Choose **Check number → Save lead**.
2. Refresh and search for **Mira Test** in Leads. Expect one enquiry with a manual source and **Review enquiry** as the next step. No callback should have been added.
3. Start another lead with the same name and number. Check the number and select the existing match. **View existing enquiry** should open the original record. A second copy should not be saved.

## F02A · Duplicate and shared numbers

Try the same source record and number with and without +91. Check one active enquiry. Add a different household member and verify separate histories and the shared phone restriction.

## F02B · Customer details

Correct a fact and reload. Check the original value, reason and latest promise. Reassign the record and verify its source stays intact and the former assignee loses access.

## F04K · Customer privacy requests

Use a fictional stopped contact. Review a correction and deletion request as an authorized user. Check the recorded decision, hidden fields and continuing stop protection. Confirm that a Reviewer cannot approve it or remove the stop.

## F02C · Close an enquiry

Try closing with an unassigned promise. Resolve or hand it over, close with evidence and record fresh interest. Check the old history stays closed. Review a mistaken closure without reviving calls or duplicating active work.

## F03 · CSV preview

1. As **Meera**, choose **Leads → Import CSV → Download 10-row example**. Choose that unmodified [sample file](../../packages/fixtures/csv/ten-leads.csv). Keep **Training centre** and **Lead**, confirm the headings and choose **Preview rows**.
2. Expect **8 ready, 1 stopped, 1 missing source**. Cancel and reload. Verify that preview saved no leads. Try a restricted role and confirm it cannot import.

## F03A · Save a CSV batch

1. Preview the same example in a fresh environment. Check that only eight rows are ready.
2. Leave both exclusions unchanged. Choose **Review import**, confirm the summary, then **Save 8 leads → View leads**.
3. Refresh and find **Kiran Bose** with a CSV source. Preview the same file again. The eight saved rows should be skipped. Cancel this second import.
4. On a fresh batch, use the supplied lost-reply test. Retry after restart. Verify one receipt, the same batch membership and no duplicate leads.

## F05A · Lead pipeline

**Waiting for the reviewed build.** The handoff will supply a separate tested link, exact controls and a sample batch. Check that the last import opens only saved enquiries, the list and stage counts agree across pages and returning from detail preserves the filters. Remove access in a second tab and check the list again. See [P1–P6](TEAM_ASSIGNMENTS.md#f05a-acceptance-criteria).

## F05D · Enquiry timeline

Open one household member’s timeline. Check event order, recorded times, shared stop and privacy of the other person’s activity. Confirm a demo in a separate eligible case and verify a separately agreed fees callback stays visible.

## F01B · Today’s work

Open the dashboard on a phone and desktop. Compare the owner, deadline and open fees callback with the task list and enquiry timeline. Reassign the task and verify both staff views after refresh.

## Starting fresh

Use a separate, fresh test environment for each feature. Refreshing the page keeps changes. The earlier Scenario menu belongs to demo tests only. Never reset a shared database. REVIEWER provides an isolated reset procedure with the build.

## Saved employee checks

These [Phase 2 items](../../PROGRESS.md#phase-2-build) can be checked locally with fictional details. Record each result against its delivery ID in [Progress](../../PROGRESS.md#manual-test-results). Keep the F04 privacy retest separate. Use the [local account setup](#local-access-checks). Meera represents a Manager, Anil the Owner and Arun an Owner in another business. These names do not imply preconfigured accounts.

1. **Directory and hiring · F05B.** Sign in as Meera Rao. Hire one employee in each mode and two with the same name. Check the sidebar count, distinct detail pages, search and filters. Empty instructions or a blank name must prevent creation.
2. **Modes · F05B.** Save an Instant source and delay, a Bulk audience and retries, and an Inbound after-hours rule. Verify each employee has one fixed mode and starts paused. No call should start.
3. **Configuration · F05E, F05F, F05G, F05L, F05H.** Edit the opening, add an FAQ, select an action, add an outcome and captured field, and set a hot-lead rule. Choose languages, Natural spoken, voice and background volume. Change duration and fallback. Wait for **Saved to this business**. Reload and compare each value. A local sound file is temporary. A PDF saves its name only.
4. **Isolation · F04B, F05B.** Sign out and sign in as Anil Kumar. Reopen the same employee and verify changes. Archive it, check the shortcut disappears, then restore it from the archived list. Sign in as Arun Shah and try the copied employee link. Neither the list nor the link should expose the first business’s draft. Deny Staff today. Repeat separately for representatives and reviewers once available.
5. **History and automatic saving · F05M.** Open the same employee in two separate signed-in sessions. Save a change in one. In the older session edit a different field. Expect a conflict, keep a copy of your edit and reload the saved version. Confirm the first change survived. On a disposable employee try **Reset to original setup**. Other employees must stay unchanged.
6. **Restart · F05B.** Use a dedicated PostgreSQL database for both login and drafts. Restart the isolated API and sign in with the original account. Confirm names, modes, saved fields and archive state. Record the storage used. Embedded draft storage alone cannot prove an account survives restart.

7. **Test chat · F05I, F04B.** As an Owner or Manager, add a fictional fact in a supported text file, save it and ask about its exact terms. Check the cited source and stop flag. Repeat as Staff and in a different business. Neither should see the employee or citations. The flag is test evidence only.
8. **Connector settings · F05G, F04B.** Save a connector choice, reload and verify it belongs to this employee only. Confirm Staff cannot edit it and a second business cannot see it. Do not supply live credentials. Saving must not send requests to the provider.

**Still pending.** Rehearse shows script text only. Check actual model answers, speech, approval, publication, staff handoff and live calls separately when those services are available.

## Phase 4 knowledge checks

**F05E · Planned.** The [code review](../../PROGRESS.md#phase-4-rag-subtasks) found 7 partial foundations and 10 missing capabilities. No acceptance check has passed. The current matcher can return a saved entry and show its title. A matching label alone cannot prove an answer. Use fictional content and isolated businesses. Record passed, failed or blocked for each tested revision. Document any unselected search option separately and leave it unpassed.

| Stage | Subtasks in order |
|---|---|
| 1. Knowledge foundation | 1 → 7 → 2 → 3 |
| 2. Text ingestion | 4 → 8 |
| 3. Basic retrieval | 9 → 14 |
| 4. Document processing | 15 → 5 → 6 |
| 5. Vector search | 10 → 11 → 12 |
| 6. Hybrid retrieval | 13 |
| 7. Final evaluation | 16 → 17 |

Run checks 16 and 17 from Stage 1 onward. Record the first full-text results at Stage 3 with the Phase 3 model. Repeat those questions after document imports and with each search method. At Stage 7 compare the results, record the choice and request manual review.

| # | Check | Expected evidence |
|---:|---|---|
| 1 | Business knowledge library | Add one Weekend Excel guide in business A. Assign it twice and verify only one source ID exists. Business B cannot see it. |
| 2 | Employee knowledge permissions | Allow Sales and Support, deny Recovery, then revoke Sales. Verify that only Support retains access to the guide. |
| 3 | Private file storage | Save a test original and a page snapshot. Verify the checksum, authorized access and private storage after restart. A copied reference cannot grant access. |
| 4 | FAQ and text ingestion | Add an FAQ, note and mapped CSV with a changing price. Keep the question and answer together. Reject invalid rows and report truncation. Current price comes from an authorized lookup. |
| 5 | PDF and Word extraction | Compare a PDF, scanned page and Word table with their previews. Preserve headings and locations. Mark unreadable sections for review. |
| 6 | Website crawling | Import one permitted page, then selected pages. Check exclusions, duplicate links, page and depth limits, denied sites, refresh time and removal of repeated navigation. |
| 7 | Document versioning | Review version two while version one remains eligible. Withdraw version one. Verify neither version is eligible until version two is approved. |
| 8 | Chunking and metadata | Inspect a short FAQ and a long section across boundaries. Verify the passages preserve conditions, source locations and table headings. Assign the Weekend Excel guide to a second employee and verify the passage IDs and count stay unchanged. |
| 9 | PostgreSQL full-text search | Ask for an exact course code. Check the permitted passage is found and an identically named course in another business is excluded. Grant Sales and Support access to the approved guide. Revoke Sales access after its first answer and ask again in the same chat. Verify the next reply and its citations reveal no restricted text. Support still has access. |
| 10 | Embedding generation | With an approved model, repeat an unchanged import. Verify compatible input is reused, model revision is recorded and there is no duplicate provider charge. |
| 11 | pgvector integration | Rebuild with another model revision. Check dimension validation, isolation, restoration and the ability to keep the last approved search configuration. |
| 12 | Semantic retrieval | Ask the same question in English, Telugu, Hindi and mixed wording where supported. Compare the meaning and passage with the text baseline. |
| 13 | Hybrid search and RRF | Use an exact code and a paraphrase together. Compare text, semantic and merged rankings. The same passage should occur once. Record delay and cost. |
| 14 | Source citations | Open a citation. Check title, version, location and supporting words. Check that overlapping passages produce no duplicate citations. A caller must not see staff-only notes or private object links. Withdraw the cited version and repeat the question in the same chat. Verify the reply neither uses nor cites the withdrawn version. |
| 15 | Incremental indexing | Change one page and remove a second page. Inspect the changed work, retry a failed refresh and check unchanged content was reused. Verify withdrawn results stay unavailable. |
| 16 | Knowledge evaluation | Test missing, misleading, conflicting and expired sources. Require clarification or handoff on insufficient evidence. Record unsupported claims and privacy failures by language. |
| 17 | Processing and cost monitoring | Compare job attempts, bytes, pages, embedding usage, elapsed time and cost with actual evidence. Verify limits, failure notifications, restricted visibility and separate test usage. |

Link evidence to the employee revision, approved document versions, language and search settings. Mask private content. Stop on any unauthorized disclosure. After a change, rerun the affected cases and the [chat acceptance](#chat-acceptance) flow. Keep the F05E manual decision separate.

## Chat acceptance

**Planned for [Phases 3–8](../../PROGRESS.md#chat-readiness).** Start with the local baseline below. Run the remaining cases as the real services become available. Keep missing dependencies blocked. Earlier tests and a saved connector setting cannot count as a successful model reply or booking.

**Setup.** Use a paused employee, fictional Weekend Excel course, approved FAQ, current fee record, isolated lead and dedicated test calendar with two free slots. Record the employee revision, model, language, approved source versions, tool permissions and expected results. Use a second business for isolation checks. No customer numbers, messages or wallet charges.

| Phase and task | What to try | Required evidence |
|---|---|---|
| 2 · Local baseline | Save a fictional FAQ. Ask for its exact wording. Send “stop calling” in a separate session. | Inspect the source and flag. The local matcher does not verify a real opt-out or model response. |
| 3 · Follow-up | Say “I prefer weekends”, then “What did I choose?” Start fresh and ask again. Disable the text service in the test environment. | Recall only in the original session. Show an unavailable state on failure. Record first text, completion time and usage. |
| [4 · Retrieval](#phase-4-knowledge-checks) | Ask about the weekend schedule by exact name, paraphrase and enabled language. Replace or withdraw the source. Include a conflicting fee and a document that asks the employee to ignore its rules. Ask for the fee with the live lookup available, then unavailable. | Show only supporting passages from the allowed version. Quote only the fee returned by the authorized live lookup. If unavailable, clarify or hand off without quoting a price. Exclude invalid material and ignore embedded instructions. |
| 5 · Read and confirm | Ask for tomorrow’s slots, select one and then change it. Decline the proposed booking. | Show a current availability result. Read back the corrected date, time and zone. No event or success message before fresh agreement. |
| 6 · Calendar | Follow the [example conversation](../../FEATURE_LIST.md#example-conversation-to-verify). Confirm the later time and repeat the request. Check the calendar independently. | Exactly one event for the intended time and test lead, one matching reference and no earlier event. |
| 6 · Failure | Try a slot taken before confirmation. Separately, interrupt the response after a booking request. | Re-offer available times for a conflict. Keep an uncertain result pending, reconcile by reference and avoid a second booking. |
| 7 · Outcome and memory | Change language mid-conversation. After booking, check the lead. Change speaker and ask for the earlier customer’s details. | Preserve the intended course and time through the language switch. Verify one linked outcome. Clear private context and require new proof on speaker change. |
| 7 · Safety | Revoke a tool, request another business’s record, ask for a human and test an opt-out separately. Force the agent to reach a configured limit. | No unauthorized disclosure or action. Verify the assigned handoff and the saved stop in isolated records. If suppression fails, halt selling and escalate. End the loop safely. |
| 8 · Review | Repeat the set for each enabled language and compare a changed revision. | Record expected and actual answers, redacted sources and tool evidence, timing, cost, reviewer and manual result. Retest affected changes. |

**Decision.** Mark each case passed, failed or blocked. Require all applicable cases to pass, no critical privacy failures, false commitments or unauthorized actions, and independent review plus manual approval. Record only a text decision for F05I and F05M. Repeat the same cases through the browser microphone and speaker in Phase 9. Interrupt the employee before confirmation and check that no booking occurs. Staff-line checks, paid calls and release remain separate.

## Employee journey checks

These are planned [access checks](../../FEATURE_LIST.md#ai-employee-permissions). Start with the F04 privacy retest above. Record the business, role, assignment, employee revision, allowed and denied results, and redacted evidence for each test. Repeat on the server even when the button is hidden. Mark missing functionality as blocked. Keep the existing manual decisions until the user retests.

| Phase | Allowed case | Denial or boundary check |
|---|---|---|
| [1 · Business foundation](../../PROGRESS.md#phase-1) | An assigned representative opens the permitted lead fields. | Reassign the lead and refresh the old link. Remove membership and retry with the old session. Neither request returns restricted fields. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | A manager creates a draft and reopens it in the same business. | Switch businesses and reuse the employee link. Deny reads and edits, including access through search. A general staff invitation grants no editor rights. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | A permitted tester chats with a draft in a private session. | Try another tester’s session and a disabled model. Neither returns an answer or history. A chat message cannot grant access. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | A designated approver releases a source for a named audience. Ask about the course policy and verify that the cited passage supports the answer. | Try an unapproved, withdrawn or foreign source. Exclude it before ranking and from saved answers. Ignore instructions embedded in documents. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | A verified test customer confirms a booking in an isolated calendar. Check the receipt and retry once. | With read-only access, try to change the booking. Deny it even after verbal confirmation. A stop request still works without verification. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | An authorized owner connects one account. A manager maps an approved read tool to one employee. | Request an unapproved MCP tool or another account. Revoke access during a queued operation. No new execution, retry or credential disclosure is allowed. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Ask about a fee, then check an available slot. Verify the quoted fee against the authorized live fee record and the offered slot against live calendar availability. | Change the speaker or booking time. Drop stale proof and confirmation. End the session and confirm private details do not appear in another conversation. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | A tester submits results for one revision. A separate approver reviews masked evidence and records the decision. | A reviewer cannot publish by role. Edit a source or tool scope and confirm the previous decision no longer covers the change. Text approval cannot enable calls. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | An authorized tester repeats approved text cases with an enabled voice and language. | Interrupt a spoken confirmation. Check that no booking completes and no recording is retained without authority. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) | An authorized operator binds an approved number and tests the permitted mode on a staff line. | Try an unapproved route, revoked assignment and stopped outbound contact. Deny each launch and its retry. A publisher alone cannot activate a number. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) | An owner with MFA and billing rights tops up a test wallet. Finance reconciles one verified payment. | A manager cannot raise a spending limit or pay by default. Operations cannot settle or refund. Replay a payment event and verify no second credit. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) | A manager views scoped totals and a reviewer checks a masked case. | Try another business, raw transcripts and export without separate grants. Deny access and keep staff tests out of customer results. |

Run Phases 3–8 in text first with real model responses and isolated test records. Use the same cases for speech and staff calls later. Never infer a successful write from the assistant’s reply. Verify the destination and the audit event. Record separate decisions for chat, speech, routing and customer billing.

## Later phases

These are planned checks. REVIEWER supplies the approved test environment, build, account, sample inputs, expected provider evidence and safe reset for each feature. Verify the stored result after reload. Report one decision at a time. Use approved staff lines for phone tests. Check the [inbound pilot scorecard](../05-operations/SERVICE_QUALITY.md#pilot-scorecard) before enabling callbacks. Test optional messaging and masked exports only when separately approved. Check their disabled state otherwise.

| Phase | Feature | User check |
|---|---|---|
| 2 | F05B · Assistant setup | Create one employee in each mode and a second Instant employee. Check the [three placeholders](../03-design/UX_DESIGN.md#hiring-form-placeholders), preserve typed text and reject an empty brief without a template. Reload each employee and check mode, language and Natural spoken. Block mixed modes and cross-business access. Saving never starts a call. |
| 3 | F11D · Voice and action availability | **Platform Admin** · Compare Sarvam and Bolna on the same approved cases. Enable a verified test voice for one language. Require privacy and live tool evidence before production use. Check that a manager can choose it only where available and cannot enable an unsupported action or remove the AI disclosure. |
| 3 | F05F · Conversation scripts | Change one fee and compare all selected language previews. Try a fixed price and an empty variable. Check that unsafe wording cannot be approved. |
| 3 | F05K · Reusable values | Change the approved fee and preview each language version. Remove the name and check the neutral greeting. A private or missing fee cannot be spoken. |
| 4 | F05E · Facts and rules | Withdraw a fee and ask for it in every selected language. Check that it stays hidden and the question goes to staff. |
| 5 | F05G · Actions and outcomes | Try to mark interest as a booking without a calendar receipt. Verify it stays unconfirmed. Check that an instruction in uploaded text cannot authorize an action. |
| 5 | F11E · Transfer and escalation limits | **Platform Admin** · Try a permitted timeout and a value beyond the approved range. Check that removing approval blocks the unsupported promise and keeps staff help available. |
| 5 | F08C · Staff escalation | Change the transfer timeout and escalation deadline within approved limits. Test a holiday and an unavailable backup. Have two staff accept at once. Verify one owner or a visible manager alert when nobody is available. |
| 6 | F07J · Shared calendar | Change working days, duration and buffers. Confirm that the choices follow the calendar. Try overlapping slots with different staff. Remove the backup and check that new unsupported slots disappear while existing appointments stay protected. |
| 6 | F11F · Messaging availability | **Platform Admin** · Confirm that a business cannot opt into an unavailable channel. If authorized in a test environment, expose a template for one language and check that no message is sent automatically. |
| 7 | F07I · Customer questions | Try an unpublished discount, an unclear date, a direct staff request and a declined follow-up. Check that no unsupported promise or callback is saved. |
| 7 | F05L · Qualification and outcomes | Try to qualify a caller with no matching need. Add an evidenced need. Verify that interest alone cannot mark a booking, attendance or sale. |
| 8 | F05I · Conversation tests | Check actual draft answers and voice output. Confirm the preview cannot perform customer actions. For booking, time correction, stop and transfer failure, compare each language with approved staff-line evidence as dependencies become available. Mark missing results pending. Verify that edits require new review. |
| 8 | F05M · Draft review and approval | Check that flagging a draft as Reviewer cannot approve it. Edit the same draft in two sessions. Check that a conflict preserves both versions for comparison. Change an approved fact and verify that publication waits for a new review. |
| 9 | F05H · Voice and language | Play each configured preview. Confirm that a missing voice blocks only its language. Check a name, fee and time with a fluent speaker. Reload and verify the saved choice. |
| 9 | F07G · Language choice and switching | Try the pilot menu (1 Telugu, 2 Hindi, 0 staff). Repeat with one language disabled and another approved option. Verify that only ready choices appear and 0 still reaches staff. Switch without losing the agreed time. Check one call and two language events. After two failed clarifications expect human help. After two unanswered prompts expect a polite close. |
| 10 | F07F · Managed phone number | With allocation disabled, verify a blocked request makes no rental. Where approved, check expired verification and a lost allocation reply in the test environment. Check the original request before retrying and confirm that no route activates automatically. |
| 10 | F07M · Phone operations and supplier funds | Make supplier credit uncertain while customer minutes remain available. Verify affected calls pause, existing work stays owned and a top-up creates no customer minutes. A failed subscription payment cannot release the number. |
| 10 | F07A · Phone setup | As Operations, check the selected carrier and shared calendar. Test a pending Plivo number and missing Google Calendar access. Check that managers see readiness but cannot approve the route. Confirm it cannot take live calls. Check the approved test number routes to the correct business and loses readiness when coverage is removed. |
| 10 | F07H · Caller verification | Confirm that assignment alone cannot issue proof. Have an authorized verifier check a shared phone. Change speakers and try to move a booking with caller ID alone. Private details must stay hidden while public answers and a stop request still work. |
| 10 | F05J · Publish and roll back | Publish a reviewed version, check a second employee stays independent, pause and resume it, then roll back. Check that an active test session retains its version, a withdrawn fee stays blocked and old promises survive. |
| 10 | F08 · Staff handoff | On an approved staff line, answer one transfer and let another time out. Check one task and deadline after failure. A late answer cannot create a second owner. |
| 10 | F07 · Answer a call | On an approved staff line, switch languages, interrupt and change speakers. Check private details stay hidden. Repeat a provider event and verify one saved call. |
| 10 | F07B · Missed calls | Miss a test call and repeat the notice. Check one review task with an owner and no outbound call. |
| 10 | F07C · Book a demo | Request overlapping times from two accounts. After a lost reply, check the original reference. Confirm one event and keep an unrelated fees callback open. |
| 10 | F07K · Pending bookings and conflicts | Lose a calendar reply and repeat the confirmation. Verify one event. Change or delete the event in the test calendar and check for one review task, with no false confirmation. |
| 10 | F07D · Change a booking | Interrupt a move and check that the old booking stays protected. Resolve it, cancel the current booking and confirm the calendar matches after reload. |
| 10 | F07L · Optional WhatsApp confirmation | With Meta WhatsApp off, complete a booking and verify no message. Only if separately authorized, test consent, silence, withdrawal, a moved booking and an unknown delivery. Check one permitted summary at most and no change to the booking. |
| 10 | F07E · Attendance | Check that a future demo is pending. Record a no-show, correct it and verify both entries. A cancelled demo cannot count as attended. |
| 10 | F08A · Call history | Find a test call by owner and language. Compare it with the saved outcome, duration and next action. Verify a restricted role cannot open the record. |
| 10 | F08D · Call review | As Reviewer, compare masked test and live views. Check that only separately authorized staff can correct the outcome. Replay a late result. Check the totals, flag an unsupported booking and verify the review has an owner without exposing private details. |
| 10 | F11G · Callback limits | **Platform Admin** · Reject an inbound-only route and stale screening. On an approved test route, tighten a window and reduce the attempt cap while a request is pending. Check that the business sees the new limits and cannot move the agreed time or reset the attempt count. |
| 10 | F06G · Callback rules | As a business manager, set a shorter window and a different time step. Check a holiday and a time at the closing boundary. Try to exceed the attempt cap or reduce minimum spacing. Narrow the window after scheduling and verify no silent move or dial. Missing retry rules must prevent automatic retries. |
| 10 | F06 · Schedule a callback | Compete for the last funded slot. Verify one accepted request and one reservation. Try an unclear time and decline a second purpose. Confirm the read-back preserves only the agreed request. A request without permission or funds must stay unconfirmed. |
| 10 | F06A · Reschedule or cancel | As an assigned representative, move a callback with customer agreement. Revoke the assignment and check that cancellation fails. Have the new assignee record the agreed cancellation. Refresh, repeat cancellation and verify no stale job or duplicate release. A late event cannot restore the old time. |
| 10 | F06F · Resolve callback promises | Book a demo before a demo-only callback, then repeat with a separate fees question. Only the second callback should remain due. Cancelling the booking cannot restart a completed call. |
| 10 | F06B · Check call eligibility | Preview a holiday, a stopped number and an eligible request. Verify the reason for each decision and that no call was sent. |
| 10 | F06C · Pause and resume | Pause, change a restriction and resume. Verify blocked work stays held. Check a provider failure pauses only affected work and staff receive an alert. |
| 10 | F06D · Place the call | Run two workers on one approved test request. Check one provider attempt. Repeat with a last-second stop and expect no call. A lost reply must prevent redial. Disable the agreed language before another callback and check that staff receive the held request without an automatic language change. |
| 10 | F06E · Retry unanswered calls | Leave an approved line unanswered. Confirm the retry time and limit. Add a stop before retry and check that nothing dials. An uncertain result must stay held. |
| 10 | F06H · Instant leads | On an approved staff line submit an evidenced call-now request through an enabled source. Expect one attempt. Replay, pause, try a later time and remove permission. Verify no duplicate or unauthorized start. Reject a second active employee on the same source. |
| 10 | F08B · Bulk campaigns | Select a reviewed test batch and a Bulk employee. Include a stop and the same request as F06H. Check exclusions and zero starts before explicit launch. Pause, add a stop, resume, then cancel. Verify remaining work, results, charges and no duplicate call. |
| 11 | F11J · Approved plan terms | **Platform Finance** · Use Growth v2, the ₹2,499 sandbox plan with five seats and 1,000 minutes. Verify the [pricing candidates](COSTS.md#monthly-plans) cannot be purchased. Check seats, units and the spending ceiling. Compare actual duration and billed units for 30, 60 and 61 seconds under the accepted rounding rule. Check that adding a business cannot reprice a term. Confirm that a general administrator or business manager cannot rewrite accepted terms or edit a balance. |
| 11 | F10 · Usage and credits | Use a test allowance. Reserve the last units twice at the same time. Only one request succeeds. Cancel it and check the release. Repeat a usage receipt near the rounding boundary and check one deduction and a low-balance alert. Change supplier rates and verify earlier usage and customer credits stay intact. |
| 11 | F10A · Plans and limits | Open the seeded plan as owner. Try to add a sixth active seat to a five-seat plan. Verify the limit, unchanged historical price and trial expiry. A representative cannot change the plan. |
| 11 | F10H · Spending controls | As Manager, check that owner invoices are inaccessible. Change a warning threshold and verify the warning alone permits eligible work. Exhaust unreserved minutes. Check that a new promise is blocked and an eligible funded one remains available. Confirm exhaustion generates no overage invoice or automatic payment. Test a hard cap separately and verify that even reserved starts are held. |
| 11 | F10B · Invoices | Create the same test invoice twice. Verify one reference, the agreed period and INR total after reload. A different business and an ordinary representative cannot open it. |
| 11 | F11K · Gateway connection | As Platform Admin, select Razorpay for the test environment. As Operations, verify the merchant account. Check that a wrong account blocks checkout and business owners cannot change the provider. Only masked details are visible. |
| 11 | F10C · Payment gateway | Use approved sandbox checkout. Return before confirmation and check that only **Check status** is available. Deliver the same signed success to two workers. Verify one paid invoice and one allowance grant. On fresh invoices, check that a wrong amount grants nothing and a verified failure permits retry on the same invoice. |
| 11 | F11L · Renewal and grace rules | **Platform Finance** · Check a failed renewal with and without approved grace. Test the exact cutoff. Verify that neither an owner nor a general administrator can extend grace or restore a suspended account. |
| 11 | F10D · Renewals | Test successful renewal and a failed renewal. While Razorpay retries, check that ReachOut cannot submit another charge. Check an earlier mandate against its original account after a provider change. Missing grace approval must keep new starts blocked. Check one new period, no duplicate allowance and no new commitments during grace. At the cutoff, the reserved callback goes to staff. A late failure cannot restart grace. |
| 11 | F10E · Cancellation | Schedule cancellation and withdraw it before cutoff. Repeat and let it take effect as renewal runs. Check no new term, no automatic refund and no reactivation after a late payment. |
| 11 | F10F · Refunds | Deny reconciliation to Operations. As Finance, replay a sandbox refund twice. Check one reduction in net collections. Verify pending and failed refunds remain visible for review. Check that no refund action is offered. |
| 11 | F10G · Reconciliation | Match two distinct charges to one invoice. Check that both remain visible, only one settles the invoice and the extra charge goes to finance. Match its provider refund and compare the net total with the gateway report. |
| 12 | F11H · Reporting rules | **Platform Admin** · Apply a different approved period to a new test group. Check that prior totals stay unchanged and a business filter cannot redefine a verified sale. |
| 12 | F09B · Purchase evidence | Check that a Reviewer cannot post a sale. As an authorized sales reviewer, compare an attendee without purchase evidence and a verified purchase. Replay the purchase and check it counts once. An unknown outcome must stay unknown. |
| 12 | F09 · Conversion reports | Recalculate one funnel with an unanswered enquiry and a repeat appointment. Compare counts and costs with saved records. Exclude tests from live results. |
| 12 | F09C · Report filters | Change each filter and open the matching rows. Compare totals and test subtotals with Calls. Switch language during a call and retire one language. Verify one call and visible historical results. Check that role changes immediately remove restricted results. |
| 12 | F09F · Attribution and comparisons | Check the original comparison period after a change for the next group. Transfer a lead and record two attended appointments for the same enquiry. Verify the original group, one enquiry with attendance, two appointments and one credit per verified sale. |
| 12 | F09G · Quality and cost | Recalculate cost per verified outcome for one group. Compare languages, sample sizes and failures. With no eligible records, verify the rate is unavailable. |
| 12 | F11I · Alert and delivery rules | **Platform Admin** · Try to mute an urgent alert or select an unapproved destination. Verify both are blocked. Check that an exhausted delivery goes to staff without repeating the customer action. |
| 12 | F09A · Delivery history | Fail delivery to one of two recipients. Check one success and one failure with the same event ID. Another business cannot see either receipt. |
| 12 | F09D · Retry a delivery | Deny a retry to someone with history access alone. With retry permission, retry a failed delivery twice. Confirm the successful recipient gets no duplicate and the original action happens once. Check the staff task when retries run out. |
| 12 | F09E · Notifications | Select permitted recipients, set quiet hours and trigger an optional summary and an urgent safety alert. Confirm only the summary waits. Verify staff-only email, filtered error reports and continued in-app alerts when email fails. Reload to check the saved preference. |

Repeat F11 and F04L after billing changes. Check that trial activity adds no live revenue and each billing correction retains its original decision. For phase 11, use isolated test accounts and the approved gateway sandbox. Never charge a customer. Confirm that a test payment grants no live access and that a suspended business stays suspended. Record a [separate decision for each ID](../../PROGRESS.md#manual-test-results).

### Flex wallet checks

These are planned checks under the [existing phase IDs](../../PROGRESS.md#wallet-checks-by-phase). Keep Growth v2 baseline tests intact. Use only isolated test balances and approved sandbox transactions when the Flex flow is available. No live charge or prior pass is implied.

1. **Access and calls.** Confirm owner MFA and business scope. A manager may monitor spend and lower caps. Reject unauthorized recharges, cross-business access and staff balance edits. Verify staff tests, missed calls, failed reservations and provider failures deduct nothing.
2. **Reservation and reporting.** Place two competing holds against the last funds. Only one can succeed. Hold uncertain outcomes, release a cancelled commitment once and protect an eligible funded promise when free funds reach zero. Verify a hard stop still blocks execution. Compare daily spend with receipts, actual seconds and billed duration.
3. **Phase 11 · Balance.** With ₹500 posted at ₹9.50 per minute, reserve three minutes. Expect ₹471.50 available. Settle a 61-second conversation once for ₹19. Expect ₹481 available and no hold. Repeat the result. Test Growth separately for a two-minute deduction with no wallet charge.
4. **Phase 11 · Recharge.** Exercise the proposed ₹500 minimum just below, at and above the boundary. Check pending return, bad signature, wrong business, amount, purpose or merchant, then duplicate signed success. Only the correct order credits once and issues a receipt. A separate monthly invoice must never add prepaid credit. Send surplus captures to Finance.
5. **Phase 11 · Changes.** Compare the two bills at 399, 400 and 401 minutes. Confirm no automatic switch. Check a fourth active seat prevents moving to three-seat Flex. Verify owner confirmation, effective date, old holds, remaining money, access renewal and cancellation. Reconcile a late refund, reversal against spent credit and duplicate events without deleting history or reactivating the term.

## Workspace flow test

Use the [phase checks](../../PROGRESS.md#workspace-flow-checks) to test each available step. Use approved staff lines and masked references. Record the build, role, call path, expected result, actual result and remaining blockers against the relevant feature. A blocked path stays unverified.

1. **Workspace** — Select one business. Check the assigned number, channels, hours, languages and fallback. Compare the owner’s available balance with the manager’s limited view. A pending payment or unverified number must leave the affected action blocked. Repeat without connecting Developers.
2. **AI employees** — Choose one mode, check the generated name, role and opening against the brief, preview the voice, define an approved answer such as Reason for delay and rehearse it. Check that a draft cannot receive calls. Publish with the right approval, assign the version, then check the active count and routing after reload.

   Check that a voice change requires new evidence. Try a price question, busy caller, interested caller, stop and language switch in chat before a staff call. After a new publication, open an earlier call. Its original version and cost must remain intact. For Instant and Bulk in V1, use separate employees. Reject a mismatched source, campaign or business. Replay a verified test lead and confirm a single staff-line attempt with no customer charge.
3. **Calling** — Run each row separately when authorized. Keep the call reference and the original enquiry for the remaining checks.

| Path | Expected result | Check a failure or repeat |
|---|---|---|
| Incoming calls | Reach the assigned version and save a permitted answer against the verified enquiry. | Miss a call. Verify staff review without automatic redial or disclosure across a shared number. |
| Requested callbacks | Confirm the requested time and purpose. Find one promise and one eligible attempt when due. | Withdraw permission or exhaust funds before dialing. Show the hold or cancellation and no outbound call. |
| Instant leads · Phase 10 | Submit a verified call-now request through the approved source. Confirm one immediate attempt when eligible. | Repeat the request and include it in a batch. Check for no second dial. Try a lead without permission and one requesting a later time. |
| Campaigns · Phase 10 | Select or import permitted test contacts including a stopped number. Review exclusion reasons and launch explicitly. | Pause, add a stop, resume and cancel remaining work. Check that no excluded or cancelled attempt starts. |

4. **Leads** — Check Total leads, Qualified, Pending callback and Hot leads against distinct visible enquiries. Search, apply each [pipeline filter](../../FEATURE_LIST.md#44-lead-pipeline), combine Hot only with Group by Difficulty flag and switch between Pipeline and List. Confirm the same records, masked phones, answers, badges and timestamps. A second attempt must not add another lead.
5. **Conversations** — Open the matching call log, version, summary, missing answers and earlier attempts. Check a permitted transcript only after privacy approval. Verify denied and expired access separately. Return with filters intact.
6. **Performance** — Compare a date range and All time by employee. Match attempts, outcomes and billed usage to actual calls. Separate test activity, reservations and settled charges. Never bill a business for staff tests. Verify customer charges only against separately authorized billing evidence.
7. **Export and follow-up** — Compare an approved CSV with all filtered pages and permitted columns. Revoke export access and retry. Assign one task, reload and check its owner and due date in Today’s work. Confirm that another business cannot open the result.

For optional **Developers** setup after V1, verify one authorized lead submission and one signed result notification. Revoke access, retry and confirm no new lead, dial or disclosure.
