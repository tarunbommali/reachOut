# Manual checks

[Acceptance cases](#acceptance-cases) · [Set up accounts](#prepare-business-accounts) · [WP01](#wp01-progress-walkthrough) · [WP02](#callback-privacy-review) · [Record results](#record-wp01-and-wp02-results) · [Record decisions](../../PROGRESS.md#manual-test-results)

Use the [registered route list](../04-engineering/API_SPECIFICATIONS.md#registered-routes) to identify current behaviour. For future [phase contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts), record the tested revision, role, business, action, response and persisted outcome. Leave unavailable dependencies blocked. Repeat the [first chat workflow](../04-engineering/API_SPECIFICATIONS.md#first-chat-workflow) after access changes.

**API checks by phase.** Follow the [status conventions](../04-engineering/API_SPECIFICATIONS.md#contract-review) for the proposed contract. Keep current local behaviour separate.

| Phases | Evidence to capture |
|---|---|
| 1–2 | Test Owner, Manager and Staff separately. Check a scoped denial, a hidden cross-business record, an unchanged stale draft after a conflict and the expected CSRF check. |
| 3–4 | Reconnect after a partial turn. Confirm one message, authorized history and a permitted passage. Follow an import job to completion, then verify separate approval and assignment. |
| 5–8 | Confirm one proposal once, retry under the original key and revoke access. Check the receipt, the denial after revocation and the exact revision under review. |
| 9–10 | Check language changes, immediate opt-out, provider evidence and each calling mode. A pending callback or booking needs a final receipt before confirmation. |
| 11–12 | Replay a verified payment event, check one credit and compare scoped totals with masked exports. Retry only a failed delivery. |

[Record a result](../../PROGRESS.md#manual-test-results) · [Real feature acceptance](../../PROGRESS.md#phases) · [Workspace flow test](#workspace-flow-test)

Find the [acceptance case](#acceptance-cases) in package order. Match the ID after `TC-` to its [feature row](../../FEATURE_LIST.md#master-feature-index). Check the applicable bullets as well as the example below. Use the build and environment supplied after QA and review. Complete the main task, verify the saved result after refresh, then try one invalid or denied action. For a call, booking or payment check the provider result too. Report the feature ID, build, pass or failure and any failed step.

Use the [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) for each ID. Test the allowed action and the closest forbidden action with separate accounts. Revoke the assignment or permission and retry from an open tab. Check both the displayed result and what remains accessible after refresh. Later-phase examples apply when that feature is ready.

Use the [admin responsibilities by phase](../../FEATURE_LIST.md#platform-admin-by-phase) to select the test accounts. Test the platform decision and the business choice separately. Check that Platform Admin alone cannot view customer histories, verify merchant credentials or reconcile payments. Verify owner-only actions with a manager account as a denial check.

For [admin settings](../05-operations/CONFIGURATION.md#who-controls-each-setting), check the permitted role, a forbidden change, a second business and a change while work is pending. Test the setting itself first. Repeat examples involving later screens when those screens become available.

For each [provider phase](../../FEATURE_LIST.md#providers-by-phase), repeat F18.19 and F18.20 with the service being introduced. Use approved test accounts. Check [required access and approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) before a real test. Capture masked account, environment, actual result and billable units. Omit secrets and KYC documents. Keep supplier test costs outside customer credits.

**When testing a cheaper option.** Repeat the same approved workload and [provider checks](../05-operations/THIRD_PARTY_APPS.md#cost-checks). Compare email delivery, peak calls, transfer success, booking conflicts, retries or settled payments as applicable. Check missing and delayed events, alert delivery, recovery and rollback. Reject any saving that removes a required check or loses a customer result. Record actual cost separately from [estimates](COSTS.md#monthly-comparison).

## Phase 1 · Staff and customer records

**Use isolated test accounts.** Use the reviewed build with real sign-in and a dedicated test business. Names below identify staff test accounts and example records. The earlier local walkthroughs are historical evidence only. Use existing authorized test members for access checks before testing new invitation delivery in F02.1, F02.2. Never use customer records for reset or failure drills. Start with [WP01 and WP02](#wp01-and-wp02-manual-testing) and record one decision per ID in order. Where an integration is missing, record the gap. Never count a demo as a pass.

### Local access checks

Use fictional accounts. Record these as implementation evidence against [the relevant IDs](../../FEATURE_LIST.md#phase-1-access-today). Leave each production decision open until all its checks pass.

1. **F01.1 and F18.2.** Register a test business with an Owner. Confirm the workspace opens immediately. Sign out, sign in with email and password, reload and sign out again. Record public signup as a difference from the target.
2. **F01.3 and F02.1, F02.2.** Follow [account setup](#prepare-business-accounts) to invite and activate a Manager and Staff member. Use separate browser profiles for different users. The Manager can read the team and edit an employee draft. Staff must not open the roster, employee detail or Test chat, even from a saved link. Check that a second business cannot see the first business’s records.
3. **F01.3 and F02.3.** Change the Manager to Staff. Check an open employee page, then refresh and repeat. Deactivate the member and check access again. Record stale page data separately from the server response. Use two tabs in the same profile for the same person’s logout test.
4. **F01.2 and F18.6.** With a dedicated PostgreSQL test database, restart the API and confirm the same identity, membership, business and saved draft. Check available audit evidence. A single login cannot prove business switching or audit review.
5. **Platform access.** If a test Platform Admin is configured, check that it opens the platform console without a business workspace. Separate Operations and Finance accounts, privileged MFA and the production admin workflows remain pending.

**Upgrade check.** When OTP is available, verify an existing account under the new policy. Confirm the same memberships and draft IDs, no duplicate business and no extra access. Require fresh verification for old sessions. Check that new accounts need a valid invitation and that a sender outage never enables password login.

The cases below describe the intended release. Mark unavailable steps blocked. Do not count password login as an OTP, MFA, invitation or recovery pass.

## WP01 and WP02 manual testing

Run [WP01](#wp01-progress-walkthrough) first, then [WP02](#callback-privacy-review) on the same build. Use real accounts stored in PostgreSQL, a dedicated test business and fictional customers. Leave live calling, messages and payments disabled. **Independent QA, technical review and personal approval are pending for both packages.** A completed exercise supplies evidence only.

### Start the application

1. Record the build identifier, any uncommitted changes, date, browser and business timezone. Keep the same build and database throughout the manual run. Use a fresh set of test records for each repeat.
2. With Docker Desktop running and dependencies installed, run these commands in PowerShell from the repository root. Skip startup if the intended build is already running.

   ```powershell
   npm.cmd run db:up
   npm.cmd run dev
   ```

3. Open [ReachOut](http://127.0.0.1:5173). The API and web client should start after the application verifies the [PostgreSQL schema](../../backend/db/schema.sql) on port 5440. Leave the terminal open. A database or checksum error blocks setup. Preserve the volume and record the error. Never reset a database to get a passing result.
4. Open **F12 → Network → Fetch/XHR** when checking responses. Record the status and relevant field names only. Keep passwords, session cookies, tokens, full phone numbers and raw responses out of evidence.

### Prepare business accounts

Use separate browser profiles for different people. Two tabs in one profile share login cookies. Reuse authorized accounts if available. These names are examples, not preloaded users.

| Profile | Business | User and role | Purpose |
|---|---|---|---|
| 1 | ReachOut Academy | Tarun · Owner | Invite staff, change access and restore coverage |
| 2 | ReachOut Academy | Meera Rao · Manager | Check Progress, create work and transfer it |
| 3 | ReachOut Academy | Diya Patel · Representative | Test assigned work and loss of access |
| 4 | ReachOut Academy | Rahul Kumar · Representative | Receive work and compare dashboard counts |
| 5 | ReachOut Academy | Isha Das · Reviewer | Check restricted access and assignment exclusion |
| 6 | Servora | Arjun · Owner | Check isolation from ReachOut Academy |

1. In profiles 1 and 6, use [Signup](http://127.0.0.1:5173/signup) with different test emails, names, passwords and business names. Each signup should open its own Owner workspace. Do not invite Arjun to ReachOut Academy.

   For profiles 2–5, use existing test logins. On an empty database, sign each person up once with their own email and a different temporary test business, then sign out. This creates the identity and a separate Owner workspace. Only the invitation below grants the requested role in ReachOut Academy. If the correct membership already exists, skip inviting that person again.
2. As Tarun, open [Team & Roles](http://127.0.0.1:5173/app/settings/members). Select **Invite staff**, enter the recipient’s email, choose **Manager**, **Representative** or **Reviewer**, then **Create invitation**. Repeat for profiles 2–5. A pending offer alone grants no access. No email is sent.
3. In the recipient’s profile, enter the matching existing account credentials on [Login](http://127.0.0.1:5173/login). Choose **Review invitations**, select the ReachOut Academy offer if prompted, check the role, then choose **Accept invitation**. The Owner should see one active membership for that person in ReachOut Academy.

   Sign in again. Enter the same email and password, click **Choose business**, select **ReachOut Academy** in **Business** and click **Sign in**. Repeat this selection on each fresh login. Arjun should only see Servora if it is his only membership.
4. In every signed-in profile, check [current session](http://127.0.0.1:5173/v1/auth/me). Profiles 1–5 must share the same business ID. Profile 6 must show a different one. Check the account and role after each fresh login. Representatives appear as `STAFF`. A Reviewer may also show `STAFF`. Verify the restricted permissions and the Reviewer label in the roster.
5. **If setup is blocked**, record which cases need the missing account or business. Check the invitation email, acceptance status and active membership. If the correct workspace is absent or the session opens a different one, stop that case. Record a failure if a confirmed active membership opens the wrong business after explicit selection.

### WP01 progress walkthrough

[WP01](../work-packages/wp01-verify-progress-snapshot.md) checks tooling across all 122 product IDs. It has no separate feature ID. Use **TC-WP01** for 01A–01C and **TC-WP01-01** for logout.

| Step | Action | Expected result |
|---|---|---|
| 1 · 01A | Sign in as Meera and open [Progress](http://127.0.0.1:5173/app/progress). Compare [feature titles and statuses](../../FEATURE_LIST.md#master-feature-index) with [package order](../../PROGRESS.md#work-packages-in-build-order). | 18 modules, 122 unique IDs, 90 assigned and 32 deferred. The total includes all 32 platform IDs from F18.1 to F18.32. No missing or duplicate rows. |
| 2 · 01A | Hover over a row or inspect its `title` in Elements. Compare the first six rows below and continue through the last row. | Each distinct one-word label appears above the short status. The tooltip shows the ID, full title and full status. The visible status ends before the first middle dot. |
| 3 · 01B | In a second terminal at the repository root run `node scripts/delivery.mjs --check`. | Exit 0 confirms the generated snapshot matches the register and order. Record any mismatch without regenerating files during review. |
| 4 · 01C | In Chrome press **F12**, then **Ctrl+Shift+M**. Test widths **360**, **800** and **1440** pixels. At each width reload and scroll through the last row. | Same 122 items in the same order before and after reload. No clipping, overlap, horizontal overflow or edit controls. |
| 5 · 01C | As Diya, inspect the menu and open [Progress](http://127.0.0.1:5173/app/progress) and [Assignments](http://127.0.0.1:5173/app/assignments) directly. | Neither link appears. Both URLs return Staff to Dashboard with no project content displayed. This is a UI check. The static snapshot ships with the client. |
| 6 · TC-WP01-01 | As Meera open Progress, go to Dashboard, sign out, press Back, then reopen the saved Progress URL and reload. | Login is required. No previous feature list appears. Sign back in as Meera before WP02. |

| Position | Feature ID | Short label |
|---|---|---|
| 1 | F01.3 | Role |
| 2 | F13.4 | Customer |
| 3 | F04.3 | Customerdetails |
| 4 | F06.2 | Staff |
| 5 | F06.3 | Assignment |
| 6 | F06.1 | Today |

For a quick read-only count, select the Progress tab and run `document.querySelectorAll('ul[aria-label="Feature progress"] > li').length` in DevTools. Expect **122**. The count alone cannot establish correct titles or order.

## Callback privacy review

**WP02** uses [six base cases](#wp02) and [14 numbered regressions](#wp02-regressions). Start with the [business profiles](#prepare-business-accounts). Follow the order below so a removal or downgrade cannot invalidate an earlier test. Record the starting owner, deadline, version and counts before each change. Use a distinct new callback for each independent scenario.

### 1. Check role permissions

**02B · F01.3 · TC-F01.3 and TC-F01.3-03**

Open [Dashboard](http://127.0.0.1:5173/app/dashboard), [Leads](http://127.0.0.1:5173/app/leads) and [Today’s work](http://127.0.0.1:5173/app/tasks) in each profile. Compare the available controls. As Meera, select **Add callback** and inspect **Assign to**. Cancel without saving.

| Expected access in ReachOut Academy | Owner | Manager | Representative | Reviewer |
|---|---|---|---|---|
| Sales callbacks | All | All | Assigned only | None |
| Create, reassign, read private notes and named history | Yes | Yes | No | No |
| Reschedule an assigned callback | Yes | Yes | Own only | No |
| Change team access or restore coverage | Yes | No | No | No |
| Receive sales work | No | Yes | Yes | No |

The picker should offer Meera, Diya and Rahul. Exclude Tarun, Isha, Arjun and inactive members. Recheck after deactivation. A transfer must also exclude the current assignee. Record server rejection of an invalid target separately from checking the picker.

### 2. Create one callback and check isolation

**02B and 02C · F06.2, F13.4 · TC-F06.2 and TC-F13.4**

1. As Meera choose **Dashboard → Add callback**. Enter **Kavya Reddy**, last four digits **1642**, **tomorrow at 5 pm IST**, **Meera Rao**, purpose **Course fee enquiry** and private note **MANAGER-ONLY-SECRET-001**. Record the actual date so it remains unambiguous after restart.
2. Click **Save callback** once. Open **View customer**, save the task URL privately and reload. Expect one task, a masked number ending in 1642, the correct owner and deadline, a visible note for Meera and version 1 in the response.
3. As Diya, check Dashboard, Leads and Today’s work. Open the saved link directly. Repeat as Arjun in Servora. Neither should see Kavya in any list. The detail must show **Record unavailable** with HTTP 404. A different business’s Owner has no special access.
4. Inspect the [network responses](#wp02-response-checks). Any private information in a denied response is a failure even when the screen hides it.

### 3. Transfer and take back access

**02A–02C · F06.2, F06.3, F13.4 · TC-F06.2, TC-F06.3, TC-F13.4 and TC-F13.4-02**

1. As Meera open Kavya. Choose **Reassign task → New owner → Diya Patel**. Set **Reason** to **Shift change**, then **Confirm reassignment**. This is transfer 1.
2. Bring Diya’s tab to the front and allow up to ten seconds for refresh. Open Kavya. Expect the masked number, purpose, Diya as owner, the original 5 pm deadline and **Reschedule**. Expect no **Reassign task**, manager note, previous owner, reason, named history or backup details. A generic **Assignment changed** event is allowed. Meera should retain supervisor history.
3. As Diya open **Reschedule** without saving. Keep the detail open. In Meera’s profile transfer back to Meera. This is transfer 2. Diya’s editor and customer details must disappear after refresh. Meera should see two history entries.
4. As Diya try Back, Forward, Reload and the saved task URL. The old detail must remain inaccessible. Check that the task disappeared from her Dashboard, Leads and Today’s work.

### 4. Check seven handoffs and restart

**02A · F06.3 · TC-F06.3-01**

1. Continue on the same task. Transfers 1 and 2 already count. As Meera use **Shift change** each time.

   | Transfer number | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
   |---|---|---|---|---|---|---|---|
   | New owner | Diya | Meera | Diya | Meera | Diya | Meera | Diya |
   | Task version | 2 | 3 | 4 | 5 | 6 | 7 | 8 |

2. Open **Assignment history (7)** as Meera. Check the people, reason, actor and timestamps. The current callback detail shows one list, newest first. The initial creation is version 1 and counts as zero transfers.
3. Sign out. Stop the local development servers with **Ctrl+C** in their terminal. Keep PostgreSQL running and restart with `npm.cmd run dev`. Sign in again as Meera and Diya.
4. Expect one task, version 8, seven transfers, Diya as owner and the original date and time. Meera still sees the private note as supervisor. Diya never sees it. Use the [restart drill](#technical-companion-checks) to replay the original keys. A new button click creates a new request.

### 5. Check two customers sharing a phone

**02B · F04.3 · TC-F04.3 and TC-F04.3-01**

1. As Meera select **Leads → Add lead**. Enter a distinct fictional name such as **Kavya Household**, a dedicated test phone number, language and objective. Choose **Check number → Save lead**.
2. Repeat for **Ravi Household** with the same full number. Choose **Someone else shares** and **Save as new lead**. The callback’s four masked digits from step 2 cannot establish a shared phone.
3. Open each enquiry and reassign Kavya to Diya and Ravi to Rahul. Save both enquiry links privately. Check each Staff profile’s list, name search, direct links and timeline.
4. Diya should see only Kavya’s enquiry and Rahul only Ravi’s. Cross-links must return 404. In a separate test household, record a sales stop on the shared number. Confirm the restriction applies across that number without revealing the other person’s activity. Leave the stop in place.

### 6. Check dashboard totals and dates

**02C · F06.1 · TC-F06.1, TC-F06.1-01 and TC-F06.1-02**

1. Note the starting **Overdue tasks** count for Diya, Rahul and Meera. As Meera create **Overdue Customer** for **yesterday at 10 am IST**, assigned to Diya. Record the deadline. Keep the earlier future task separate.
2. Refresh both Staff dashboards and Meera’s dashboard. Transfer the overdue task to Rahul. Refresh again. With no other overdue work, expect the following counts. Otherwise apply the same changes to the recorded baselines.

   | Dashboard | Before transfer | After transfer |
   |---|---|---|
   | Diya | 1 | 0 |
   | Rahul | 0 | 1 |
   | Meera | 1 | 1 |

3. Verify the deadline did not move. A future task must not add to overdue counts. At business midnight the new day’s due count changes and earlier unresolved work stays overdue. A deadline becomes overdue only after the instant passes. Use the clock check below for an exact Kolkata and UTC comparison.

### 7. Remove a member with open work and restore access

**02B and 02C · F01.3, F06.2 · TC-F01.3-01, TC-F01.3-04, TC-F06.2-01 and TC-F06.2-02**

1. Keep Diya signed in with an open task. Ensure she owns both a callback and an open enquiry. Record their deadlines and assignment history. As Tarun refresh [Team & Roles](http://127.0.0.1:5173/app/settings/members) to load the latest team version.
2. On Diya’s row choose **Staff departure**. Leave **Successor if work is open** empty and select **Deactivate**. Expect a blocked action or 409 if submitted. Diya must remain active with the same work, versions and history. An invalid successor must also fail without changes.
3. Select Rahul as successor and deactivate Diya. Expect immediate loss of access to this business, both open items moved to Rahul, unchanged deadlines and exactly one new **Staff coverage** event per affected callback. Check the former member’s open tab, Back, reload and saved link.
4. Choose an access reason and **Reactivate** Diya. Her old session must remain invalid. Sign in afresh. Work stays with Rahul. A different active business, if available, grants no access to ReachOut Academy.
5. Give Diya fresh open work. As Tarun use the second route, [Owner access management](http://127.0.0.1:5173/app/settings/team). Select **Manage access → Remove access**, review the obligations, choose a reason and **New owner → Rahul**, then **Transfer and remove access**. Expect the same coverage and revocation as in step 3. Reactivate Diya, sign in again and check the business before continuing.

### 8. Revoke immediately and recover work

**02C · F06.2 · TC-F06.2-03**

1. Use a test member with open work. As Tarun open **Owner access management → Manage access → Revoke immediately**. Choose **Access concern**. Note the expected destination before confirming **Revoke access now**.
2. With an eligible configured backup, expect immediate revocation and transfer to that backup at the original deadline. If no such account exists, mark this branch **Blocked** and continue with the next branch using a different test record.
3. With no eligible backup, expect immediate revocation and **Work awaiting assignment**. The callback shows **Staff recovery**. Ordinary reassignment and rescheduling are unavailable. Confirm Meera cannot administer recovery.
4. As Tarun choose **Review work → New owner**, select an eligible recipient, then **Assign owner**. Confirm the queue drops by the recovered count and the new owner receives the work with its original deadline. Reactivate any test users needed below. Give them fresh work rather than assuming reactivation transfers it back.

### 9. Check conflicting decisions

**02A · F06.3 · TC-F06.3 and TC-F06.3-02**

1. Open a fresh callback assigned to Meera in Tarun’s and Meera’s profiles. Check that both see the same version. Prepare transfer to Diya in one and Rahul in the other. Confirm as close together as possible. Expect one success, one stale conflict (409), one new event and the same deadline. Both views should agree after refresh.
2. On a separate task assigned to Diya, prepare a transfer to Rahul as Meera. At the same time prepare planned removal with Rahul as successor as Tarun. Submit both from the same starting state. One operation should win, the other should conflict. Refresh before completing a still-pending removal. Expect one handoff and no orphaned work.
3. If polling refreshed a version before submission, the run did not prove a race. Record it as inconclusive and use the [technical checks](#technical-companion-checks). Restore Diya’s access and sign in again before testing account changes.

### 10. Switch accounts and downgrade the Manager

**02B · F13.4, F01.3 · TC-F13.4-01, TC-F01.3 and TC-F01.3-02**

1. In Meera’s profile open **Dashboard → Add callback**. In another tab in that same profile sign out, then sign in as Diya and choose ReachOut Academy. Return to the old Manager tab, then reload Diya’s tab. The stale editor must clear and Diya must stay signed in. Use the [controlled checks](#technical-companion-checks) for TC-F13.4-01 to verify that delayed success, 401 and 403 responses from Meera’s session cannot reveal private work or sign out Diya.
2. Close the stale tab and sign Diya out of Meera’s profile. Sign in again as Meera. Create one new callback and record its ID and version 1. Open **Add callback** in two Manager tabs, type different unsaved drafts and leave both open.
3. As Tarun in a separate profile refresh **Team & Roles**. Select **Responsibilities changed** for Meera and click **Make Staff**. Bring each Manager tab to the front. Both must clear drafts and show loss of access. Refresh must not restore Manager controls. The saved task stays at version 1. Neither draft creates a task.
4. Sign in again as Meera. Check Staff permissions and denial of callback creation and reassignment. Restore her Manager role as Tarun after recording the result. Sign in afresh to verify the restored role.

### WP02 response checks

Use **Network → Fetch/XHR → Response** alongside the steps above. Inspect only the dedicated test business. Use the actual record identifier from its authorized response. For read-only checks, a signed-in profile can open the relevant GET URL directly. Follow the [API reference](../04-engineering/API_SPECIFICATIONS.md#registered-routes) for request fields.

| Operation | Expected result |
|---|---|
| `POST /v1/auth/login/businesses` | With valid credentials, 200 lists the account’s active businesses. A pending invitation alone must not add a business. Check again after acceptance, deactivation and reactivation. |
| `GET /v1/auth/me` | 200 with the expected account, business, role and permissions. Missing login returns 401. A revoked signed session can return 403. |
| `GET /v1/dashboard`, `/v1/tasks`, `/v1/leads` | 200 with scoped rows. A former assignee with an otherwise valid session no longer sees the task. |
| `GET /v1/tasks/:id`, `/v1/leads/:id`, `/v1/enquiries/:id`, `/v1/enquiries/:id/timeline` | Use the corresponding UUID for each route. Authorized Staff get no private note, names of prior owners, transfer reasons or backup details. Foreign or unassigned detail returns 404. |
| `GET /v1/leads/records/:id` and `POST /v1/leads/search` | Use the pipeline reference for detail. Hidden siblings have no search result. Their detail returns 404. |
| `GET /v1/tasks/:id/history` | 200 for an authorized supervisor. Staff receive 403. |
| `POST /v1/tasks` and `PATCH /v1/tasks/:id` | Create returns 201. Transfer returns 200 with one new version. Stale versions return 409. Unauthorized Staff writes return 403. |
| `PATCH /v1/team/members/:membershipId` and `POST /v1/team/access` | Owner operations use the latest team version and request key. Valid changes succeed once. Missing required coverage or stale planned changes return 409. |

Unexpected 500 or 503 responses during normal use are failures. Record the step, time and request ID if available. Never count a hidden screen as a pass if its response contains private fields.

### Technical companion checks

Some outcomes need controlled inputs. Record automated and manual evidence separately. For the isolated setup and prerequisites see [the review runner guide](../work-packages/GUIDE.md#repeat-wp01-and-wp02-locally). Finish the manual browser run first. Use the disposable review service on port 5441, separate from the manual database on 5440. Run these commands sequentially from the root.

```powershell
$env:PW_CHANNEL = "msedge"
npm.cmd run review:wp01-02
npm.cmd run check
```

- **Review runner** · Expect exit 0 for repeated setup, the [restart and replay drill](../../tests/integration/db/business.postgres.mjs) and both focused browser specs. Replaying seven original request keys preserves version 8, seven transfers and the deadline. Replaying a winning competing transfer keeps one event.
- **Repository checks** · Expect exit 0. Check [revocation and old refresh denial](../../tests/acceptance/assigned-work.acceptance.test.ts), [late successful and denied replies](../../tests/integration/api/team-lifecycle.test.ts) and [coverage, invalid targets, races and midnight](../../tests/integration/api/callback-ownership.test.ts). Record any setup failure separately. These checks do not provide manual approval.

### Record WP01 and WP02 results

Use the [WP01 case](#wp01) and [WP02 case index](#wp02) as the checklist. Record each base case and numbered variant separately. Use **Pass**, **Fail**, **Blocked** with the missing prerequisite, or **Pending** for untested steps. Keep a failed attempt visible when recording a retest. Sign out of all profiles after restoring the intended test roles. Retain the database for restart evidence.

| Package and case | Build, role and business alias | Step and expected result | Actual result and redacted evidence | Result or blocker |
|---|---|---|---|---|
| WP01 · TC-WP01, 01A–01C | ___ | ___ | ___ | Pending |
| WP01 · TC-WP01-01 | ___ | ___ | ___ | Pending |
| WP02 · one row per [base case](#wp02) and [regression](#wp02-regressions) | ___ | ___ | ___ | Pending |

Use the existing [WP01 evidence](../work-packages/wp01-verify-progress-snapshot.md#evidence--sign-off), [WP02 evidence](../work-packages/wp02-callback-privacy.md#evidence--sign-off) and [manual results](../../PROGRESS.md#manual-test-results). Independent QA, technical review and the user’s personal approval remain separate pending decisions. Only the user can grant personal approval.

## Enquiry work review

Use separate browser profiles and disposable accounts. Record a result per ID in [Progress](../../PROGRESS.md#manual-test-results). [Automated results](PROJECT_STATUS.md#browser-regressions) leave this review open.

1. **F02.1–F02.3** · As Owner, invite a known local account by email. Resend and check that only the replacement appears under **Review invitations** at sign-in. Accept as the intended recipient. Revoke a second pending offer and verify it cannot be used. Downgrade a Manager during CSV review and check both open tabs and a saved link.
2. **F04.1–F04.5** · As Manager, preview a new lead, cancel, then save once. Search by stage, open its timeline and return. Check that a second business cannot open it. Repeat after API restart and login.
3. **F05.1–F05.3** · Preview the sample CSV, correct a row and cancel. Check no new leads. Commit eligible rows, repeat the same request after an interrupted reply and confirm one batch. Verify a Staff user cannot import.
4. **F06.1–F06.3, F11.3** · Check the [callback walkthrough](#callback-privacy-review). Change the deadline, reload, restart the API and check the new deadline. Try a stale change and verify the saved deadline stays intact.
5. **F10.3–F10.4** · Record a stop on a shared test number. Check both records and one unrelated number after reload. In an isolated fault test, verify a pending result stays uncertain until the original key resolves. Keep dispatch off.
6. **F12.2–F12.3, F17.1** · Check local slot holds across navigation and review sample print previews. Record provider confirmation and actual charging as unverified.

## Platform console checks

Follow the [platform register](../../FEATURE_LIST.md#f18--platform-administration-and-finance). These are planned checks. Record each ID separately in [Progress](../../PROGRESS.md#manual-test-results) with the build, environment, role, expected result, actual result and masked evidence. Repeat an allowed action as a denied role and verify the result after sign-out and login. A placeholder screen cannot pass.

| Phase | ID | Check |
|---|---|---|
| 1 | F18.22 · Platform RBAC | Verify separate Admin, Operations and Finance grants and privileged MFA. Deny self-promotion, last-admin removal, unauthorized direct links and business records. Revoke a grant with a tab open and recheck the next request. |
| 1 | F18.21 · Global users | Check the impact of disabling a test identity across two businesses. Revoke sessions and verify that restoring the account cannot restore revoked grants. A business Owner can only manage their own memberships. |
| 1, 10 | F18.31 · System health | Verify healthy, degraded and unknown states with independent database, worker and provider evidence. In Phase 10, isolate a blocked route. Confirm no customer data or credentials appear. |
| 1, 10 | F18.32 · Incidents | Have Operations assign an incident and record containment. Require recovery evidence to close it. Repeat for a phone route with an uncertain attempt. Confirm no automatic retry and continued stop intake. |
| 3 | F18.23 · AI models | Allow a test model for one language. Reject a different environment and an excessive token or cost limit. Confirm existing conversations retain the original model. |
| 4 | F18.24 · Knowledge settings | Test an allowed file and a file over the limit. Restrict crawl depth and embedding choice. Verify the administrator cannot open source text or results. |
| 5 | F18.25 · Tools | Permit a read, deny a write without confirmation, then repeat an authorized write with the same key and verify one receipt. |
| 6 | F18.26 · Connectors and MCP | Allow one connector version and business account. Reject broader scopes, another business and use after revocation. Keep old receipts readable to authorized staff. |
| 9 | F18.27 · Voices | Test an approved voice in one language. Check preview alone cannot enable a live route. Withdraw approval and preserve the historical selection. |
| 11 | F18.28 · Subscriptions | Change future terms and confirm Finance sees the original terms and effective dates. Check cancellation, grace and suspension independently. |
| 11 | F18.29 · Wallets | Reconcile available and reserved funds with ledger entries. Deny direct edits. Verify repeated authorized adjustments cannot double-credit the wallet. |
| 11 | F18.30 · Invoices | Match invoice lines, tax, payment and refund references. Exclude test records from live totals and deny access from a different Owner account. |

## F01.1 · Email OTP login

1. Use an approved test inbox for an active Manager, Sales Representative or Reviewer. Request a code. Check the actual Resend email and sign in with its six digits. Confirm that the correct workspace opens without an app code.
2. Test an unknown address. The request message should match an eligible address and no access should open. Confirm that an expired or revoked invitation cannot create access.
3. Try a wrong code, reuse a successful code and try a code after five minutes. Confirm failed attempts are limited. Request a replacement after the cooldown and verify that only the latest code works.
4. Check delayed or failed delivery. No one should gain access from a delivery event. Verify sign-out, renewal, expiry and revocation across two sessions. Keep codes out of screenshots and test notes.

## F01.5 · Authenticator app MFA

1. Test Platform Admin, Platform Operations, Platform Finance and Business Owner separately. Verify the email code. Until the app code passes, check that a saved link, refresh and second tab cannot open privileged records.
2. Enroll a test authenticator app and confirm it with a current code. Sign out and back in. Reject missing, incorrect, expired and reused codes. Check that repeated failures are limited.
3. Switch from Manager in one business to Owner in another. Require MFA before showing owner data. Repeat after promotion and verify that removal immediately blocks old access. Recheck the relevant [later phases](../../FEATURE_LIST.md#sign-in-by-role) as they become available.

## F01.6 · MFA recovery

1. Use a test owner who lost the device. Check that email OTP alone cannot reset MFA. Keep access blocked during review. A rejected request must leave the old enrollment unchanged.
2. Complete an authorized recovery. Check the notice and audit record. Old sessions and the previous app must fail. Verify the email again and confirm a new authenticator before access opens.
3. Remove a privileged grant during recovery. Completing recovery must leave it revoked. Never include setup secrets or codes in the evidence.

## F01.3 · Role-based access control

Check that the same identity sees only allowed records for the selected business. Verify a denied role and an old link after reassignment. Check that the manager can add a lead and the assigned representative cannot. Verify that a Reviewer cannot open the lead or transfer the task. Confirm that a platform account has no business membership by default. Confirm that a copied link from another business remains inaccessible after refresh.

## F01.2 · Business selection

Use a member of two businesses. Switch with a customer open, then use Back and a saved link. Check that private data clears and both memberships remain available.

## F01.4 · Navigation and recovery

Use the keyboard and a narrow phone. Compare no matches with no access. Disconnect during an edit, reconnect and verify the last saved result without a duplicate.

## F18.8 · Invitation and import limits

Set test limits and reject a value above the approved ceiling. Check the expiry of a new invitation and a new preview. Raise the limits and check that an expired item stays expired. Retest exact file and row boundaries in F05.1, F05.2.

## F02.1, F02.2 · Staff management

1. As the owner, invite an approved test inbox as **Representative**. Check that Team shows a pending invitation. Confirm one Resend message arrives with the correct business, role, expiry and link. Delivery alone must grant no access.
2. Open the link without accepting, then verify a different email address. Neither should create membership. Verify the invited email with a fresh OTP, accept once, and check the assigned role and seat count. Reusing the link must grant nothing.
3. Change the role and check the notice in the inbox. Verify permissions and history after refresh. Revoke access with the member’s tab open. Confirm that access ends even if the removal notice fails.
4. Replace a pending invitation. Try its old link, a withdrawn link and an expired link. Check that a late email cannot reactivate any of them.
5. Check a delivery failure and a duplicate delivery event in the approved test environment. Verify that the inviter sees the failure, a retry creates no duplicate membership, and a missing sender cannot produce a success message.

## F02.3 · Staff removal and recovery

Try removing the last owner. Transfer active work before a planned removal. In a separate emergency case revoke access without a backup and check that the uncovered work and ownership recovery stay visible.

## F18.2 · Business setup

As an authorized platform administrator, create a test business and invite the first owner. Try again as a business manager. The manager must have no platform onboarding access. Verify delivery through Resend to an approved inbox. Check that setup stays pending until the intended owner verifies the email OTP, confirms the authenticator app and explicitly accepts. Verify the owner sees only this business and the administrator cannot read its leads.

## F18.7 · Platform language catalog

As a platform administrator, check the initial Telugu and Hindi records. Add a third test language and reject a duplicate spelling of its code. Enable it and verify a business manager cannot edit the catalog. Disable it after reviewing affected records. Check the audit and confirm that past results remain readable.

## F03.1 · Business profile

Change a fee, holiday and backup. Reload and check the selected business only. Confirm an incomplete setup cannot authorize calls.

## F03.5 · Business languages

Use two businesses. Select different subsets and defaults, reload and compare them. Try to select a disabled language and to save two defaults. Disable the current default at platform level. Expect a visible blocker until the manager chooses a replacement. A newly enabled language must wait for its own script, voice and route checks.

## F03.2 · Setup checklist

Save an incomplete setup, return and fix one item. Other blockers must remain. Once calling is available, recheck that a missing calendar blocks bookings while approved public help still works.

## F18.2 · Service suspension

As Platform Admin, suspend the test business with a reason. Check that its owner cannot restore service through business settings. Verify restricted work stays blocked and staff can still record a stop. Restore access and check the audit trail. Outstanding work must wait for a fresh check.

## F18.1 · Service overview

Check counts and open an incident as an operator. Verify customer history is inaccessible. In billing reviews, compare only live revenue with eligible subscriptions and exclude test payments.

## F18.6 · Audit history

Change a role, then correct it. Verify both actions, actors, times and reasons. Check that ordinary staff cannot see restricted history. Repeat for each later sensitive action.

## F18.19 · Provider settings

1. As Platform Admin with MFA, open **Providers**. Select staff email in the test environment. Check the verified Resend sender, masked account, supported actions and last verification. No secret should appear.
2. Reject a live account, an unverified choice and an edit by a business owner. Check that Operations can verify a connection without gaining permission to change platform defaults. Sign out and verify the saved selection after signing back in.
3. Confirm delivery to an approved inbox through the configured account. Recheck language, business and route scope with later features. A missing or unsupported provider must show a blocker.

## F18.20 · Provider changes

1. Preview a replacement in the test environment. Check the impact, effective time and reason. Reject a failed check, stale edit and change that would lock out all administrators.
2. Use a second verified test connection when available. Check a new request uses the replacement. Match a late result to the original account. Do not repeat the action. Check audit history and return to the earlier verified connection.
3. Test a pause on an isolated connection. Verify that unrelated businesses continue working. Repeat with pending bookings, callbacks, messages and payments as they arrive. Record missing provider evidence as pending.

## F10.3, F10.4, F10.1 · Shared phone and sales stops

1. As **Meera**, open Ravi Teja’s **Review request**. Choose **Stop sales calls**. Expect **Sales calls blocked**. Follow **View stop history**. Check for a masked number, a time in IST and no other household member’s name in the history.
2. Open **Kavya Reddy** in Leads and reload. **Sales calls stopped** should remain disabled, and her unsent callback should disappear. Ravi’s separate review should remain.
3. Open **Asha Singh**. Her **Stop sales calls** button should still be available. Leave it untouched.
4. If protection is pending or the response is unknown, choose **Check status**. Report an unresolved result instead of marking the test passed.

This checks what a manager sees after reload. The [stop recovery tests](../../tests/acceptance/durable-stops.acceptance.test.ts) cover empty-queue recovery and failure injection in memory; real-Postgres stop recovery remains an open gap in [TESTING.md](../04-engineering/TESTING.md#9-open-gaps-code-vs-docs).

## F11.7, F10.4 · Call attempt safety

Use the supplied test clock to expire a known unsent attempt, restart and verify release. Change a different task and check the original request stays valid. An uncertain result must stay on hold.

## F10.1 · Calling permission

Compare valid, expired, withdrawn and missing permission. Check the seven-day maximum and customer-initiated renewal for a qualifying service call. An enquiry alone must give no calling rights.

## F10.2 · Refusals and complaints

Record each response separately. Check that a refusal follows the offer across lists, a complaint has an owner, and a wrong person sees no history. A vague delay cannot create a callback.

## F10.5 · Renewed permission

Check the 90-day restriction on business requests to regain permission. Time alone cannot lift a stop. With restoration disabled, verify that a voluntary request stays blocked for review. A Reviewer or privacy decision alone cannot restore permission. If authorized, test exact scope on a shared number.

## F18.9 · Source and reason rules

**Platform Admin** · Check the approved record types and required evidence. As a business manager, try to remove a required reason or publish an unsupported import type. Both must stay blocked.

## F02.4 · Staff reason lists

Use two businesses. Add a transfer reason to one, use it and rename or retire it. Check the old label in history and the new choices on a fresh transfer. Try changing an access reason without owner authority.

## F06.2 · Staff tasks

For [TC-F06.2](#wp02), first repeat the planned removal, invalid successor and emergency recovery cases with separate accounts. For the wider feature, repeat a help request and check for one task. Accept it and reload. Acknowledgment alone cannot mark a booking confirmed or resolve an unsupported promise.

## F06.3 · Task assignment

1. Sign in as **Meera Rao**. Use the approved isolated business with fictional tasks. Select Kavya Reddy and open **View customer**.
2. Choose **Reassign task**. Set **New owner** to **Diya Patel**, choose **Shift change**, then **Confirm reassignment**. The task owner should change to Diya.
3. In a separate browser profile, sign in on the same build as **Diya Patel**. Open Kavya’s callback. It should still be due at **5:00 pm**. Diya can reschedule it but cannot reassign it.
4. Leave Diya’s tab open. As Meera, reassign the same task back to **Meera Rao**. Return to Diya’s tab and allow up to ten seconds for refresh. The old record should become unavailable. Meera should see two history entries and the original time.

## F06.3 · Assignment history

For [TC-F06.3-01](#wp02-regressions), make seven transfers in total. Expand Assignment history and count all seven entries in the current list. After restarting the API and signing in, check the original deadline, version 8 and seven transfers. Retry a saved change and check the count stays seven. The restart drill verifies replay. Check the [displayed entries](#4-check-seven-handoffs-and-restart) separately.

## F04.7 · Lead sources

Add a source to one business. Verify another business cannot see it. Save a lead, rename the source and repeat its original reference. Check that no duplicate appears. Retire it and recheck existing history and a pending CSV preview.

## F04.8 · Enquiry purposes

Rename the fee purpose and add a staff-only request. Check that neither grants calling permission. Retire a purpose after a callback is agreed. Confirm the promise remains visible and staff review any blocked action.

## F04.1 · Add a lead

1. As **Meera**, choose **Leads → Add lead**. Enter **Mira Test**, `9000000876`, **Telugu** and **Discuss fees**. Choose **Check number → Save lead**.
2. Refresh and search for **Mira Test** in Leads. Expect one enquiry with a manual source and **Review enquiry** as the next step. No callback should have been added.
3. Start another lead with the same name and number. Check the number and select the existing match. **View existing enquiry** should open the original record. A second copy should not be saved.

## F04.2 · Duplicate and shared numbers

Try the same source record and number with and without +91. Check one active enquiry. Add a different household member and verify separate histories and the shared phone restriction.

## F04.3 · Customer details

Correct a fact and reload. Check the original value, reason and latest promise. Reassign the record and verify its source stays intact and the former assignee loses access.

## F13.4 · Customer privacy requests

Use a fictional stopped contact. Review a correction and deletion request as an authorized user. Check the recorded decision, hidden fields and continuing stop protection. Confirm that a Reviewer cannot approve it or remove the stop.

## F04.6 · Close an enquiry

Try closing with an unassigned promise. Resolve or hand it over, close with evidence and record fresh interest. Check the old history stays closed. Review a mistaken closure without reviving calls or duplicating active work.

## F05.1, F05.2 · CSV preview

1. As **Meera**, choose **Leads → Import CSV → Download 10-row example**. Use a business prepared with the same stopped number as the [CSV browser check](../../tests/e2e/csv-import.spec.ts). Choose that unmodified [sample file](../../shared/contracts/csv/ten-leads.csv). Keep **Training centre** and **Lead**, confirm the headings and choose **Preview rows**.
2. Expect **8 ready, 1 stopped, 1 missing source**. Cancel and reload. Verify that preview saved no leads. Try a restricted role and confirm it cannot import.

## F05.3 · Save a CSV batch

1. Preview the same example in a fresh environment. Check that only eight rows are ready.
2. Leave both exclusions unchanged. Choose **Review import**, confirm the summary, then **Save 8 leads → View leads**.
3. Refresh and find **Kiran Bose** with a CSV source. Preview the same file again. The eight saved rows should be skipped. Cancel this second import.
4. On a fresh batch, use the supplied lost-reply test. Retry after restart. Verify one receipt, the same batch membership and no duplicate leads.

## F04.4 · Lead pipeline

**Manual review pending.** Use the signed-in Manager account and a saved sample batch. Check that the last import opens only saved enquiries, the list and stage counts agree across pages and returning from detail preserves the filters. Remove access in a second tab and check the list again. See [lead pipeline and timeline requirements](../../FEATURE_LIST.md#f04--leads-and-enquiries).

## F04.5 · Enquiry timeline

Open one household member’s timeline. Check event order, recorded times, shared stop and privacy of the other person’s activity. Confirm a demo in a separate eligible case and verify a separately agreed fees callback stays visible.

## F06.1 · Today’s work

Open the dashboard on a phone and desktop. Compare the owner, deadline and open fees callback with the task list and enquiry timeline. Reassign an overdue task and verify both staff counts after refresh. Repeat [TC-F06.1-01 and TC-F06.1-02](#wp02-regressions) across the business date boundary.

## Starting fresh

Use a separate, fresh test environment for each feature. Refreshing the page keeps changes. The earlier Scenario menu belongs to demo tests only. Never reset a shared database. REVIEWER provides an isolated reset procedure with the build.

## Standalone employee persistence

**F01.3 and F07.1 · Backend passed, manual approval pending.** The [PostgreSQL 17.12 run](PROJECT_STATUS.md#employee-build-evidence) verified new owner signup, an empty list, hiring an Instant employee, editing its script, restarting the API, signing in again and repeating the hire. The result was one employee at revision 2. The browser, manager, archive and multi-business steps below still need manual review.

**Repeat the check** on an isolated [PostgreSQL database](../LOCAL_TESTING.md#start) with fictional data. Run `npm run db:init` and confirm [schema.sql](../../backend/db/schema.sql) is recorded with a checksum in `operations_instance.schema_checksum`. Keep the same database for sign-in and employees across restarts. Do not create a demo workspace.

1. Register a fresh Owner A. Record the business ID. Confirm the employee list returns an empty list for A. A missing workspace response blocks the check. Record the step and request reference.
2. Hire a paused employee, save its script and note the employee ID, mode and revision. Repeat the hire with the same ID. Expect one employee. Reject a conflicting stale edit without losing the current draft.
3. Sign out, restart the API with the same database and sign in again. Compare the business, employee, saved content, revision and mode. Repeat the original hire with the same ID after login. Confirm the edit survives and the revision count stays at two. Archive and restore the same ID.
4. Confirm an authorized Manager in A can read the draft. Deny Staff access to draft details and Test chat. Confirm a new Owner B cannot see or change A’s employee.
5. Record the build, storage mode, expected and actual results and redacted evidence. Keep the [callback privacy review](#callback-privacy-review) separate. Neither this case nor an embedded restart alone approves the feature.

## Saved employee checks

These [Phase 2 items](../../PROGRESS.md#phase-2) can be checked locally with fictional details. Record each result against its delivery ID in [Progress](../../PROGRESS.md#manual-test-results). Keep the callback privacy review separate. Use the [local account setup](#local-access-checks). Meera represents a Manager, Anil the Owner and Arun an Owner in another business. These names do not imply preconfigured accounts.

1. **Directory and hiring · F07.1.** Sign in as Meera Rao. Hire one employee in each mode and two with the same name. Check the sidebar count, distinct detail pages, search and filters. Empty instructions or a blank name must prevent creation.
2. **Modes · F07.1.** Save an Instant source and delay, a Bulk audience and retries, and an Inbound after-hours rule. Verify each employee has one fixed mode and starts paused. No call should start.
3. **Configuration · F07.2, F07.3, F07.5, F07.6, F07.7.** Edit the opening, add an FAQ, select an action, add an outcome and captured field, and set a hot-lead rule. Choose languages, Natural spoken, voice and background volume. Change duration and fallback. Wait for **Saved to this business**. Reload and compare each value. A local sound file is temporary. A PDF saves its name only.
4. **Isolation · F01.3, F07.1.** Sign out and sign in as Anil Kumar. Reopen the same employee and verify changes. Archive it, check the shortcut disappears, then restore it from the archived list. Sign in as Arun Shah and try the copied employee link. Neither the list nor the link should expose the first business’s draft. Deny Staff today. Repeat separately for representatives and reviewers once available.
5. **History and automatic saving · F08.3.** Open the same employee in two separate signed-in sessions. Save a change in one. In the older session edit a different field. Expect a conflict, keep a copy of your edit and reload the saved version. Confirm the first change survived. On a disposable employee try **Reset to original setup**. Other employees must stay unchanged.
6. **Restart · F07.1.** Use a dedicated PostgreSQL database for both login and drafts. Restart the isolated API and sign in with the original account. Confirm names, modes, saved fields and archive state. Record the storage used. Embedded draft storage alone cannot prove an account survives restart.

7. **Test chat · F08.1, F08.2, F01.3.** As an Owner or Manager, add a fictional fact in a supported text file, save it and ask about its exact terms. Check the cited source and stop flag. Repeat as Staff and in a different business. Neither should see the employee or citations. The flag is test evidence only.
8. **Connector settings · F07.5, F01.3.** Save a connector choice, reload and verify it belongs to this employee only. Confirm Staff cannot edit it and a second business cannot see it. Do not supply live credentials. Saving must not send requests to the provider.

**Still pending.** Rehearse shows script text only. Check actual model answers, speech, approval, publication, staff handoff and live calls separately when those services are available.

## Phase 4 knowledge checks

**F07.2 · Planned.** The [code review](../../FEATURE_LIST.md#72-business-knowledge) found 7 partial foundations and 10 missing capabilities. No acceptance check has passed. The current matcher can return a saved entry and show its title. A matching label alone cannot prove an answer. Use fictional content and isolated businesses. Record passed, failed or blocked for each tested revision. Document any unselected search option separately and leave it unpassed.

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

Link evidence to the employee revision, approved document versions, language and search settings. Mask private content. Stop on any unauthorized disclosure. After a change, rerun the affected cases and the [chat acceptance](#chat-acceptance) flow. Keep the F07.2 manual decision separate.

## Chat acceptance

**Planned for [Phases 3–8](../../FEATURE_LIST.md#chat-ready-employee).** Start with the local baseline below. Run the remaining cases as the real services become available. Keep missing dependencies blocked. Earlier tests and a saved connector setting cannot count as a successful model reply or booking.

**Setup.** Use a paused employee, fictional Weekend Excel course, approved FAQ, current fee record, isolated lead and dedicated test calendar with two free slots. Record the employee revision, model, language, approved source versions, tool permissions and expected results. Use a second business for isolation checks. No customer numbers, messages or wallet charges.

| Phase and task | What to try | Required evidence |
|---|---|---|
| 2 · Local baseline | Save a fictional FAQ. Ask for its exact wording. Send “stop calling” in a separate session. | Inspect the source and flag. The local matcher does not verify a real opt-out or model response. |
| 3 · Follow-up | Say “I prefer weekends”, then “What did I choose?” Start fresh and ask again. Disable the text service in the test environment. | Recall only in the original session. Show an unavailable state on failure. Record first text, completion time and usage. |
| [4 · Retrieval](#phase-4-knowledge-checks) | Ask about the weekend schedule by exact name, paraphrase and enabled language. Replace or withdraw the source. Include a conflicting fee and a document that asks the employee to ignore its rules. Ask for the fee with the live lookup available, then unavailable. | Show only supporting passages from the allowed version. Quote only the fee returned by the authorized live lookup. If unavailable, clarify or hand off without quoting a price. Exclude invalid material and ignore embedded instructions. |
| 5 · Read and confirm | Ask for tomorrow’s slots, select one and then change it. Decline the proposed booking. | Show a current availability result. Read back the corrected date, time and zone. No event or success message before fresh agreement. |
| 6 · Calendar | Follow the [example conversation](../../FEATURE_LIST.md#chat-ready-employee). Confirm the later time and repeat the request. Check the calendar independently. | Exactly one event for the intended time and test lead, one matching reference and no earlier event. |
| 6 · Failure | Try a slot taken before confirmation. Separately, interrupt the response after a booking request. | Re-offer available times for a conflict. Keep an uncertain result pending, reconcile by reference and avoid a second booking. |
| 7 · Outcome and memory | Change language mid-conversation. After booking, check the lead. Change speaker and ask for the earlier customer’s details. | Preserve the intended course and time through the language switch. Verify one linked outcome. Clear private context and require new proof on speaker change. |
| 7 · Safety | Revoke a tool, request another business’s record, ask for a human and test an opt-out separately. Force the agent to reach a configured limit. | No unauthorized disclosure or action. Verify the assigned handoff and the saved stop in isolated records. If suppression fails, halt selling and escalate. End the loop safely. |
| 8 · Review | Repeat the set for each enabled language and compare a changed revision. | Record expected and actual answers, redacted sources and tool evidence, timing, cost, reviewer and manual result. Retest affected changes. |

**Decision.** Mark each case passed, failed or blocked. Require all applicable cases to pass, no critical privacy failures, false commitments or unauthorized actions, and independent review plus manual approval. Record only a text decision for F08.1, F08.2 and F08.3. Repeat the same cases through the browser microphone and speaker in Phase 9. Interrupt the employee before confirmation and check that no booking occurs. Staff-line checks, paid calls and release remain separate.

## Employee journey checks

These are planned [access checks](../../FEATURE_LIST.md#ai-employee-permissions). Start with the callback privacy review above. Record the business, role, assignment, employee revision, allowed and denied results, and redacted evidence for each test. Repeat on the server even when the button is hidden. Mark missing functionality as blocked. Keep the existing manual decisions until the user retests.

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
| 2 | F07.1 · Assistant setup | Create one employee in each mode and a second Instant employee. Check the [three placeholders](../03-design/UX_DESIGN.md#hiring-form-placeholders), preserve typed text and reject an empty brief without a template. Reload each employee and check mode, language and Natural spoken. Block mixed modes and cross-business access. Saving never starts a call. |
| 3 | F18.10 · Capability checks | Check the approved model, language and disclosure together. Deny an unsupported combination. Repeat with the approved tool in Phase 5 and voice in Phase 9. |
| 3 | F07.3 · Conversation scripts | Change one fee and compare all selected language previews. Try a fixed price and an empty variable. Check that unsafe wording cannot be approved. |
| 3 | F07.4 · Reusable values | Change the approved fee and preview each language version. Remove the name and check the neutral greeting. A private or missing fee cannot be spoken. |
| 4 | F07.2 · Facts and rules | Withdraw a fee and ask for it in every selected language. Check that it stays hidden and the question goes to staff. |
| 5 | F07.5 · Actions and outcomes | Try to mark interest as a booking without a calendar receipt. Verify it stays unconfirmed. Check that an instruction in uploaded text cannot authorize an action. |
| 5 | F18.11 · Transfer and escalation limits | **Platform Admin** · Try a permitted timeout and a value beyond the approved range. Check that removing approval blocks the unsupported promise and keeps staff help available. |
| 5 | F06.4 · Staff escalation | Change the transfer timeout and escalation deadline within approved limits. Test a holiday and an unavailable backup. Have two staff accept at once. Verify one owner or a visible manager alert when nobody is available. |
| 6 | F12.1 · Shared calendar | Change working days, duration and buffers. Confirm that the choices follow the calendar. Try overlapping slots with different staff. Remove the backup and check that new unsupported slots disappear while existing appointments stay protected. |
| 6 | F18.26 · Connector permissions | Check a calendar grant cannot authorize CRM access. Revoke the connection before the next tool call and confirm no write occurs. |
| 7 | F09.4, F07.6 · Customer questions | Try an unpublished discount, an unclear date, a direct staff request and a declined follow-up. Check that no unsupported promise or callback is saved. |
| 7 | F07.6 · Qualification and outcomes | Try to qualify a caller with no matching need. Add an evidenced need. Verify that interest alone cannot mark a booking, attendance or sale. |
| 8 | F08.1, F08.2 · Conversation tests | Check actual draft answers and voice output. Confirm the preview cannot perform customer actions. For booking, time correction, stop and transfer failure, compare each language with approved staff-line evidence as dependencies become available. Mark missing results pending. Verify that edits require new review. |
| 8 | F08.3 · Draft review and approval | Check that flagging a draft as Reviewer cannot approve it. Edit the same draft in two sessions. Check that a conflict preserves both versions for comparison. Change an approved fact and verify that publication waits for a new review. |
| 9 | F18.27 · Voice approval | Compare Sarvam and Bolna on the same approved cases. Enable a verified test voice for one language. Check privacy, disclosure, pronunciation and tool evidence before live use. |
| 9 | F07.7 · Voice and language | Play each configured preview. Confirm that a missing voice blocks only its language. Check a name, fee and time with a fluent speaker. Reload and verify the saved choice. |
| 9 | F09.2 · Language choice and switching | Try the pilot menu (1 Telugu, 2 Hindi, 0 staff). Repeat with one language disabled and another approved option. Verify that only ready choices appear and 0 still reaches staff. Switch without losing the agreed time. Check one call and two language events. After two failed clarifications expect human help. After two unanswered prompts expect a polite close. |
| 10 | F03.3 · Managed phone number | With allocation disabled, verify a blocked request makes no rental. Where approved, check expired verification and a lost allocation reply in the test environment. Check the original request before retrying and confirm that no route activates automatically. |
| 10 | F18.3 · Phone operations and supplier funds | Make supplier credit uncertain while customer minutes remain available. Verify affected calls pause, existing work stays owned and a top-up creates no customer minutes. A failed subscription payment cannot release the number. |
| 10 | F03.4 · Phone setup | As Operations, check the selected carrier and shared calendar. Test a pending Plivo number and missing Google Calendar access. Check that managers see readiness but cannot approve the route. Confirm it cannot take live calls. Check the approved test number routes to the correct business and loses readiness when coverage is removed. |
| 10 | F09.3 · Caller verification | Confirm that assignment alone cannot issue proof. Have an authorized verifier check a shared phone. Change speakers and try to move a booking with caller ID alone. Private details must stay hidden while public answers and a stop request still work. |
| 10 | F08.4 · Publish and roll back | Publish a reviewed version, check a second employee stays independent, pause and resume it, then roll back. Check that an active test session retains its version, a withdrawn fee stays blocked and old promises survive. |
| 10 | F09.5 · Staff handoff | On an approved staff line, answer one transfer and let another time out. Check one task and deadline after failure. A late answer cannot create a second owner. |
| 10 | F09.1, F09.4 · Answer a call | On an approved staff line, switch languages, interrupt and change speakers. Check private details stay hidden. Repeat a provider event and verify one saved call. |
| 10 | F09.6 · Missed calls | Miss a test call and repeat the notice. Check one review task with an owner and no outbound call. |
| 10 | F12.2 · Book a demo | Request overlapping times from two accounts. After a lost reply, check the original reference. Confirm one event and keep an unrelated fees callback open. |
| 10 | F12.3 · Pending bookings and conflicts | Lose a calendar reply and repeat the confirmation. Verify one event. Change or delete the event in the test calendar and check for one review task, with no false confirmation. |
| 10 | F12.4 · Change a booking | Interrupt a move and check that the old booking stays protected. Resolve it, cancel the current booking and confirm the calendar matches after reload. |
| 10 | F12.5 · Optional WhatsApp confirmation | With Meta WhatsApp off, complete a booking and verify no message. Only if separately authorized, test consent, silence, withdrawal, a moved booking and an unknown delivery. Check one permitted summary at most and no change to the booking. |
| 10 | F12.6 · Attendance | Check that a future demo is pending. Record a no-show, correct it and verify both entries. A cancelled demo cannot count as attended. |
| 10 | F13.1, F13.2 · Call history | Find a test call by owner and language. Compare it with the saved outcome, duration and next action. Verify a restricted role cannot open the record. |
| 10 | F13.3 · Call review | As Reviewer, compare masked test and live views. Check that only separately authorized staff can correct the outcome. Replay a late result. Check the totals, flag an unsupported booking and verify the review has an owner without exposing private details. |
| 10 | F18.12 · Messaging availability | Confirm a business cannot opt into an unavailable channel. Expose one approved language template in a test environment and check that no message is sent automatically. |
| 10 | F18.13 · Callback limits | **Platform Admin** · Reject an inbound-only route and stale screening. On an approved test route, tighten a window and reduce the attempt cap while a request is pending. Check that the business sees the new limits and cannot move the agreed time or reset the attempt count. |
| 10 | F11.9 · Callback rules | As a business manager, set a shorter window and a different time step. Check a holiday and a time at the closing boundary. Try to exceed the attempt cap or reduce minimum spacing. Narrow the window after scheduling and verify no silent move or dial. Missing retry rules must prevent automatic retries. |
| 10 | F11.1, F11.2 · Schedule a callback | Compete for the last funded slot. Verify one accepted request and one reservation. Try an unclear time and decline a second purpose. Confirm the read-back preserves only the agreed request. A request without permission or funds must stay unconfirmed. |
| 10 | F11.3 · Reschedule or cancel | As an assigned representative, move a callback with customer agreement. Revoke the assignment and check that cancellation fails. Have the new assignee record the agreed cancellation. Refresh, repeat cancellation and verify no stale job or duplicate release. A late event cannot restore the old time. |
| 10 | F11.8 · Resolve callback promises | Book a demo before a demo-only callback, then repeat with a separate fees question. Only the second callback should remain due. Cancelling the booking cannot restart a completed call. |
| 10 | F11.4 · Check call eligibility | Preview a holiday, a stopped number and an eligible request. Verify the reason for each decision and that no call was sent. |
| 10 | F11.6, F11.5 · Pause and resume | Pause, change a restriction and resume. Verify blocked work stays held. Check a provider failure pauses only affected work and staff receive an alert. |
| 10 | F11.5, F11.6 · Place the call | Run two workers on one approved test request. Check one provider attempt. Repeat with a last-second stop and expect no call. A lost reply must prevent redial. Disable the agreed language before another callback and check that staff receive the held request without an automatic language change. |
| 10 | F11.7 · Retry unanswered calls | Leave an approved line unanswered. Confirm the retry time and limit. Add a stop before retry and check that nothing dials. An uncertain result must stay held. |
| 10 | F11.10 · Instant leads | On an approved staff line submit an evidenced call-now request through an enabled source. Expect one attempt. Replay, pause, try a later time and remove permission. Verify no duplicate or unauthorized start. Reject a second active employee on the same source. |
| 10 | F11.11 · Bulk campaigns | Select a reviewed test batch and a Bulk employee. Include a stop and the same request as F11.10. Check exclusions and zero starts before explicit launch. Pause, add a stop, resume, then cancel. Verify remaining work, results, charges and no duplicate call. |
| 11 | F18.16 · Approved plan terms | **Platform Finance** · Use Growth v2, the ₹2,499 sandbox plan with five seats and 1,000 minutes. Verify the [pricing candidates](COSTS.md#monthly-plans) cannot be purchased. Check seats, units and the spending ceiling. Compare actual duration and billed units for 30, 60 and 61 seconds under the accepted rounding rule. Check that adding a business cannot reprice a term. Confirm that a general administrator or business manager cannot rewrite accepted terms or edit a balance. |
| 11 | F16.2, F16.4 · Usage and credits | Use a test allowance. Reserve the last units twice at the same time. Only one request succeeds. Cancel it and check the release. Repeat a usage receipt near the rounding boundary and check one deduction and a low-balance alert. Change supplier rates and verify earlier usage and customer credits stay intact. |
| 11 | F16.1 · Plans and limits | Open the seeded plan as owner. Try to add a sixth active seat to a five-seat plan. Verify the limit, unchanged historical price and trial expiry. A representative cannot change the plan. |
| 11 | F16.3, F16.4 · Spending controls | As Manager, check that owner invoices are inaccessible. Change a warning threshold and verify the warning alone permits eligible work. Exhaust unreserved minutes. Check that a new promise is blocked and an eligible funded one remains available. Confirm exhaustion generates no overage invoice or automatic payment. Test a hard cap separately and verify that even reserved starts are held. |
| 11 | F17.1, F17.5 · Invoices | Create the same test invoice twice. Verify one reference, the agreed period and INR total after reload. A different business and an ordinary representative cannot open it. |
| 11 | F18.17 · Gateway connection | As Platform Admin, select Razorpay for the test environment. As Operations, verify the merchant account. Check that a wrong account blocks checkout and business owners cannot change the provider. Only masked details are visible. |
| 11 | F17.2, F17.5 · Payment gateway | Use approved sandbox checkout. Return before confirmation and check that only **Check status** is available. Deliver the same signed success to two workers. Verify one paid invoice and one allowance grant. On fresh invoices, check that a wrong amount grants nothing and a verified failure permits retry on the same invoice. |
| 11 | F18.18 · Renewal and grace rules | **Platform Finance** · Check a failed renewal with and without approved grace. Test the exact cutoff. Verify that neither an owner nor a general administrator can extend grace or restore a suspended account. |
| 11 | F17.3, F17.5 · Renewals | Test successful renewal and a failed renewal. While Razorpay retries, check that ReachOut cannot submit another charge. Check an earlier mandate against its original account after a provider change. Missing grace approval must keep new starts blocked. Check one new period, no duplicate allowance and no new commitments during grace. At the cutoff, the reserved callback goes to staff. A late failure cannot restart grace. |
| 11 | F17.4, F17.5 · Cancellation | Schedule cancellation and withdraw it before cutoff. Repeat and let it take effect as renewal runs. Check no new term, no automatic refund and no reactivation after a late payment. |
| 11 | F18.5, F18.4 · Refunds | Deny reconciliation to Operations. As Finance, replay a sandbox refund twice. Check one reduction in net collections. Verify pending and failed refunds remain visible for review. Check that no refund action is offered. |
| 11 | F18.4, F18.5 · Reconciliation | Match two distinct charges to one invoice. Check that both remain visible, only one settles the invoice and the extra charge goes to finance. Match its provider refund and compare the net total with the gateway report. |
| 12 | F18.14 · Reporting rules | **Platform Admin** · Apply a different approved period to a new test group. Check that prior totals stay unchanged and a business filter cannot redefine a verified sale. |
| 12 | F14.1 · Purchase evidence | Check that a Reviewer cannot post a sale. As an authorized sales reviewer, compare an attendee without purchase evidence and a verified purchase. Replay the purchase and check it counts once. An unknown outcome must stay unknown. |
| 12 | F14.2 · Conversion reports | Recalculate one funnel with an unanswered enquiry and a repeat appointment. Compare counts and costs with saved records. Exclude tests from live results. |
| 12 | F14.3 · Report filters | Change each filter and open the matching rows. Compare totals and test subtotals with Calls. Switch language during a call and retire one language. Verify one call and visible historical results. Check that role changes immediately remove restricted results. |
| 12 | F14.4 · Attribution and comparisons | Check the original comparison period after a change for the next group. Transfer a lead and record two attended appointments for the same enquiry. Verify the original group, one enquiry with attendance, two appointments and one credit per verified sale. |
| 12 | F14.5 · Quality and cost | Recalculate cost per verified outcome for one group. Compare languages, sample sizes and failures. With no eligible records, verify the rate is unavailable. |
| 12 | F18.15 · Alert and delivery rules | **Platform Admin** · Try to mute an urgent alert or select an unapproved destination. Verify both are blocked. Check that an exhausted delivery goes to staff without repeating the customer action. |
| 12 | F15.2 · Delivery history | Fail delivery to one of two recipients. Check one success and one failure with the same event ID. Another business cannot see either receipt. |
| 12 | F15.3 · Retry a delivery | Deny a retry to someone with history access alone. With retry permission, retry a failed delivery twice. Confirm the successful recipient gets no duplicate and the original action happens once. Check the staff task when retries run out. |
| 12 | F15.1 · Notifications | Select permitted recipients, set quiet hours and trigger an optional summary and an urgent safety alert. Confirm only the summary waits. Verify staff-only email, filtered error reports and continued in-app alerts when email fails. Reload to check the saved preference. |

Repeat F18.1 and F18.6 after billing changes. Check that trial activity adds no live revenue and each billing correction retains its original decision. For phase 11, use isolated test accounts and the approved gateway sandbox. Never charge a customer. Confirm that a test payment grants no live access and that a suspended business stays suspended. Record a [separate decision for each ID](../../PROGRESS.md#manual-test-results).

### Flex wallet checks

These are planned checks under the [existing phase IDs](../../FEATURE_LIST.md#f16--plans-usage-and-spending). Keep Growth v2 baseline tests intact. Use only isolated test balances and approved sandbox transactions when the Flex flow is available. No live charge or prior pass is implied.

1. **Access and calls.** Confirm owner MFA and business scope. A manager may monitor spend and lower caps. Reject unauthorized recharges, cross-business access and staff balance edits. Verify staff tests, missed calls, failed reservations and provider failures deduct nothing.
2. **Reservation and reporting.** Place two competing holds against the last funds. Only one can succeed. Hold uncertain outcomes, release a cancelled commitment once and protect an eligible funded promise when free funds reach zero. Verify a hard stop still blocks execution. Compare daily spend with receipts, actual seconds and billed duration.
3. **Phase 11 · Balance.** With ₹500 posted at ₹9.50 per minute, reserve three minutes. Expect ₹471.50 available. Settle a 61-second conversation once for ₹19. Expect ₹481 available and no hold. Repeat the result. Test Growth separately for a two-minute deduction with no wallet charge.
4. **Phase 11 · Recharge.** Exercise the proposed ₹500 minimum just below, at and above the boundary. Check pending return, bad signature, wrong business, amount, purpose or merchant, then duplicate signed success. Only the correct order credits once and issues a receipt. A separate monthly invoice must never add prepaid credit. Send surplus captures to Finance.
5. **Phase 11 · Changes.** Compare the two bills at 399, 400 and 401 minutes. Confirm no automatic switch. Check a fourth active seat prevents moving to three-seat Flex. Verify owner confirmation, effective date, old holds, remaining money, access renewal and cancellation. Reconcile a late refund, reversal against spent credit and duplicate events without deleting history or reactivating the term.

## Workspace flow test

Use the [phase checks](../../FEATURE_LIST.md#required-workspace-flow) to test each available step. Use approved staff lines and masked references. Record the build, role, call path, expected result, actual result and remaining blockers against the relevant feature. A blocked path stays unverified.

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

4. **Leads** — Check Total leads, Qualified, Pending callback and Hot leads against distinct visible enquiries. Search, apply each [pipeline filter](../../FEATURE_LIST.md#f04--leads-and-enquiries), combine Hot only with Group by Difficulty flag and switch between Pipeline and List. Confirm the same records, masked phones, answers, badges and timestamps. A second attempt must not add another lead.
5. **Conversations** — Open the matching call log, version, summary, missing answers and earlier attempts. Check a permitted transcript only after privacy approval. Verify denied and expired access separately. Return with filters intact.
6. **Performance** — Compare a date range and All time by employee. Match attempts, outcomes and billed usage to actual calls. Separate test activity, reservations and settled charges. Never bill a business for staff tests. Verify customer charges only against separately authorized billing evidence.
7. **Export and follow-up** — Compare an approved CSV with all filtered pages and permitted columns. Revoke export access and retry. Assign one task, reload and check its owner and due date in Today’s work. Confirm that another business cannot open the result.

For optional **Developers** setup after V1, verify one authorized lead submission and one signed result notification. Revoke access, retry and confirm no new lead, dial or disclosure.

## Acceptance cases

Each product ID has one base case, plus a separate tooling check. These are **test specifications**. No result is implied. Use the feature row for roles and full rules, the package for tasks and routes, and the detailed walkthroughs above for extra scenarios. Keep existing test names. Record a test file and exact test title when an automated check covers part of a case.

For each case run the permitted action and its nearest failure. Record variants separately using the same ID and a suffix such as `/denied`, `/stale` or `/retry`. Apply the [shared checks](../04-engineering/TESTING.md#case-evidence) including cross-business access, empty states, accessibility and persistence. Mark an unavailable requirement blocked. For shared tasks, grade each feature separately. INT, RAG and VOICE identify deferred groups. They do not assign implementation.

### [WP01](../work-packages/wp01-verify-progress-snapshot.md)

[Manual steps](#wp01-progress-walkthrough) · [Results](#record-wp01-and-wp02-results)

**TC-WP01** · 01A–01C · Compare register and package order with the generated view. All 122 IDs, titles and statuses match. Check a signed-in Manager and a denied Staff member on desktop and mobile. This tests tooling and adds no feature ID.

**TC-WP01-01** · 01C · Sign out as Manager. Back and a saved Progress URL must return to login without showing the feature list. [Chrome regression](../../tests/e2e/assigned-work.spec.ts) passed locally. Independent decisions remain pending.

### [WP02](../work-packages/wp02-callback-privacy.md)

[Step-by-step walkthrough](#callback-privacy-review) · [Response checks](#wp02-response-checks) · [Results](#record-wp01-and-wp02-results)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F01.3 | 02B | Demote a Manager with two tabs open. Refresh and retry the previous write with the old session. Both views lose the permission and the write changes nothing. |
| TC-F13.4 | 02B | Open an assigned record as Staff and replay the same URL from a second business. Staff receive no private note or transfer reason. The other business learns nothing. |
| TC-F04.3 | 02B | Open two enquiries sharing a number. Verify the assigned person’s details and ensure the other person’s history stays private. |
| TC-F06.2 | 02C | Transfer an open task while its first assignee is viewing it. Only the new assignee can reopen it and its deadline is unchanged. |
| TC-F06.3 | 02A | Race two transfers against one version, then retry the winner. One change and one audit event survive restart. The loser sees a conflict. |
| TC-F06.1 | 02C | Move one overdue task and refresh both dashboards. It appears once for the new owner and disappears from the old owner’s count. |

#### WP02 regressions

These 14 numbered cases refine the six base cases above. Each passed its named automated check on the [local build](PROJECT_STATUS.md#wp02-verification). Independent QA, technical review and manual approval remain pending for every case. Several cases share one test. Count each test once.

| Regression ID | Task | Action and expected result | Automated evidence |
|---|---|---|---|
| TC-F01.3-01 | 02B | Deactivate and restore Staff. The old access and refresh credentials still fail. Fresh login cannot recover the transferred task. | [Session checks](../../tests/acceptance/assigned-work.acceptance.test.ts) |
| TC-F01.3-02 | 02B | Demote a Manager with two drafts open. Both tabs clear the forms. The old write returns 403 and the task stays at version 1. | [Chrome](../../tests/e2e/assigned-work.spec.ts) |
| TC-F01.3-03 | 02B | Try assigning work to a reviewer, inactive member, Owner or another business. Creation and transfer fail without a new event. | [Eligibility](../../tests/integration/api/callback-ownership.test.ts) |
| TC-F01.3-04 | 02B | Use each membership route on a fresh case. Both move open work and revoke the old login. | [Route comparison](../../tests/integration/api/callback-ownership.test.ts) |
| TC-F13.4-01 | 02B | Deliver a successful private response after changing accounts. Discard it and preserve the new session. Also check late 401 and 403 responses. | [Client tests](../../tests/integration/api/team-lifecycle.test.ts) |
| TC-F13.4-02 | 02B | Transfer while a Staff detail is in browser history. Back and reload show no customer or reschedule editor. | [Chrome](../../tests/e2e/assigned-work.spec.ts) |
| TC-F04.3-01 | 02B | Assign two enquiries sharing a number separately. Search, detail and history must exclude the other person. A direct request returns 404. | [Household check](../../tests/integration/api/callback-ownership.test.ts) |
| TC-F06.2-01 | 02C | Remove a member with open enquiries and callbacks. An eligible successor gets both with the same deadlines and one coverage event per callback. | [Handoff](../../tests/integration/api/callback-ownership.test.ts) |
| TC-F06.2-02 | 02C | Omit a required successor or choose an ineligible one. Expect 409 with membership, assignment, version and history unchanged. | [Rollback](../../tests/integration/api/callback-ownership.test.ts) |
| TC-F06.2-03 | 02C | Revoke immediately with a valid backup, then repeat without one. The latter goes to recovery. Only the Owner can restore coverage. | [Recovery](../../tests/integration/api/callback-ownership.test.ts) |
| TC-F06.3-01 | 02A | Transfer seven times, restart, sign in and replay all seven keys. Expect version 8, seven transfers, the original deadline and prior assignee denial. | [Restart drill](../../tests/integration/db/business.postgres.mjs) |
| TC-F06.3-02 | 02A | Race transfer against removal. One request succeeds and the other returns 409. Refresh and complete removal if needed. One handoff survives. | [Concurrent requests](../../tests/integration/api/callback-ownership.test.ts) |
| TC-F06.1-01 | 02C | Transfer an overdue task between two Staff profiles. Old count falls from one to zero and new count rises from zero to one. | [Chrome](../../tests/e2e/assigned-work.spec.ts) |
| TC-F06.1-02 | 02C | Compare Kolkata midnight with UTC. Today’s count changes by business date. Only earlier deadlines are overdue. | [Clock check](../../tests/integration/api/callback-ownership.test.ts) |

The base **TC-F06.3** also races two different transfer targets against the same version. The [PostgreSQL drill](../../tests/integration/db/business.postgres.mjs) checks one success, one 409 and a single event after restart and replay.

### [WP07](../work-packages/wp07-platform.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.6 | 07A | Change a rule with a reason and inspect the audit as an authorized reviewer. Preserve actor, scope, before and after values. Hide sensitive content. |
| TC-F18.8 | 07B | Submit concurrent invitations or imports at the limit. Only the permitted amount succeeds and a retry does not consume extra capacity. |
| TC-F18.9 | 07B | Disable a reason or source. Reject it for new entries while keeping historical entries readable. |
| TC-F18.2 | 07C | Activate a pending business through its first Owner, then suspend it. Block ordinary writes, retain a safe stop path and verify restoration. |
| TC-F18.1 | 07D | Compare service counts with a suspended and an active business. Mask private data and show unknown health when evidence is absent. |

### [WP03](../work-packages/wp03-team.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F02.1 | 03A | Invite, resend, revoke and retry the old ID through the API. Only the intended recipient can accept a current invitation once. |
| TC-F02.2 | 03B | Change Staff to Manager and back. Recheck the menu and direct requests. Reject changes that remove the last Owner. |
| TC-F02.3 | 03B | Remove a member with open obligations. Require an eligible successor, transfer once and revoke old sessions. Test last-Owner protection and business policies separately from [WP02 coverage](#wp02-regressions). |
| TC-F02.4 | 03C | Retire a local reason and reload. Keep past descriptions and reject new selections that bypass mandatory platform policy. |

### [WP04](../work-packages/wp04-business.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.7 | 04A | Enable a supported locale and withdraw it. New selections follow platform availability and affected businesses see the blocker. |
| TC-F03.1 | 04B | Save spoken name, hours, holidays and a priced offer. Reload, check units and tax, then reject a conflicting active offer. |
| TC-F03.5 | 04C | Switch default language twice. Keep exactly one enabled default and reject a disabled locale. |
| TC-F03.2 | 04D | Interrupt setup and resume. Show the first missing requirement and keep each unready channel blocked independently. |

### [WP05](../work-packages/wp05-leads.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F04.7 | 05A | Retire a source after intake. Keep its original attribution and prevent new intake under that source. |
| TC-F04.8 | 05A | Change an enquiry purpose and reopen its timeline. Keep earlier purpose evidence without changing unrelated promises. |
| TC-F04.1 | 05B | Preview and save a valid lead, then replay after losing the response. Return the original receipt and one saved lead. |
| TC-F04.2 | 05B | Enter two people with differently formatted versions of one phone. Keep separate histories and apply the same phone stop. |
| TC-F04.4 | 05C | Filter and page through a pipeline, open a detail and return. Preserve selection and reject stale search results after reassignment. |
| TC-F04.5 | 05C | Retry one recorded action and reopen the timeline. Display one event in order and redact restricted fields. |
| TC-F04.6 | 05D | Close an enquiry with outstanding work. Require a recorded resolution or handoff and keep the original history. |

### [WP06](../work-packages/wp06-employees.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F07.1 | 06A | Hire Instant, Bulk and Inbound employees, including matching names. After restart and login, each ID reopens its own paused draft. |
| TC-F07.3 | 06B | Edit an opening and undo a branch in one language. Preserve the other language, disclosures, stop and staff exits. |
| TC-F08.3 | 06C | Edit the same draft in two tabs. Reject the stale revision, compare saved changes and require review again after a material edit. |

### [WP08](../work-packages/wp08-billing.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F16.1 | 08A | Compare the accepted plan with a later price change. Current features, period and included allowances follow the accepted terms. |
| TC-F16.2 | 08A | Reconcile included, consumed, held and free minutes. Replaying usage must not deduct twice. |
| TC-F16.4 | 08B | Race two reservations for the last available funds. Prevent overspend and release the unused hold only once. |
| TC-F16.3 | 08C | Reach a business spending ceiling. Block further paid work and reject a ceiling above the platform limit. |
| TC-F17.1 | 08D | Compare an Owner’s printed invoice with its item totals and period. Deny Staff direct access and clearly label previews. |

### [WP09](../work-packages/wp09-access-imports.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F01.1 | 09A | Request a code, expire it, resend and reuse it. Only a current unused code signs in the intended account. An outage grants no fallback access. |
| TC-F01.5 | 09B | Enroll a privileged user. Reject a missing, wrong or reused second factor before granting access. |
| TC-F01.6 | 09B | Attempt unverified recovery and then complete approved recovery. Revoke old sessions and factors and require fresh enrollment. |
| TC-F01.2 | 09A | Switch between two permitted businesses and try a third. Clear cached data, reject the third and recheck a revoked membership. |
| TC-F01.4 | 09A | Follow a saved link on mobile and desktop, then sign out and go back. Keep protected content inaccessible. |
| TC-F18.22 | 09C | Grant and revoke a limited platform role. Deny the previous action immediately and protect the last administrator. |
| TC-F18.21 | 09C | Disable an identity with two memberships. Revoke both sessions without deleting records or creating new business grants. |
| TC-F05.1 | 09D | Upload a valid file and files with bad encoding, headers or size. Reject invalid uploads before saving any leads. |
| TC-F05.2 | 09D | Correct invalid rows alongside a duplicate, a shared phone and a stopped number. Recheck classifications without exposing full numbers. |
| TC-F05.3 | 09D | Commit a selection twice, then try an expired review. Persist one batch and receipt. Expiry or lost access prevents new writes. |

### [WP10](../work-packages/wp10-protection-bookings.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F10.3 | 10B | Stop a shared phone during an outage. Protect all linked outbound requests and leave unrelated numbers unchanged. |
| TC-F10.4 | 10B | Restore the database, replay the pending stop twice and check its key. Retain one durable result and keep dispatch paused until verified. |
| TC-F10.1 | 10A | Record permission for one purpose and destination. Reject reuse outside that scope or beyond expiry. |
| TC-F10.2 | 10A | Record a refusal and a separate complaint. Block the affected outreach and assign the complaint for review. |
| TC-F10.5 | 10A | Try to clear a stop with an old consent record. Require new verified evidence and retain prior restrictions and decisions. |
| TC-F12.2 | 10C | Verify a caller and agree on an available staffed slot. Confirm only after matching calendar evidence. |
| TC-F12.3 | 10C | Race two bookings and lose the calendar response. Protect one hold, look up the original request and avoid double booking. |
| TC-F12.4 | 10C | Move a verified appointment to a slot that becomes unavailable. Preserve the old appointment. A later valid cancellation releases it once. |
| TC-F18.12 | 10C | Withdraw an approved message template for one language. Stop new sends in that language and preserve previous delivery evidence. |
| TC-F12.5 | 10C | Test opt-out, then explicit consent for one booking. Send at most one approved confirmation in the agreed language. |
| TC-F12.6 | 10C | Record disputed attendance and correct it with evidence. Keep both decisions and count only the current result. |

### [WP11](../work-packages/wp11-llm-chat-tools.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.23 | 11A | Select a model outside the approved environment or budget. Block the turn before it spends money and show the reason. |
| TC-F18.10 | 11A | Disable an action for one language. Reject it at execution even when an older draft still includes it. |
| TC-F07.4 | 11B | Preview an approved fee, a missing variable and a private field. Use a safe fallback or block the answer without inventing a price. |
| TC-F18.25 | 11A | Grant a read tool and request a write through it. Reject the write and recheck revocation on the next turn. |
| TC-F18.11 | 11A | Set transfer waits above the platform ceiling. Reject the setting and prevent unsupported promises to the caller. |
| TC-F07.5 | 11B | Propose and confirm a permitted action twice. Validate inputs, save one receipt and capture only approved answer fields. |
| TC-F06.4 | 11B | Let an escalation deadline expire. Route it to backup, preserve its deadline and require acceptance and resolution evidence. |
| TC-F08.1 | 11C | Test a known answer, an unknown fact, an interruption and a stop. Cite permitted evidence where required and prevent further sales actions after the stop. |
| TC-F08.2 | 11C | Compare results by language and revision. A text pass leaves speech untested and a material change requires a retest. |

### [WP12](../work-packages/wp12-reporting-ops.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.31 | 12C | Interrupt a worker or database check. Show stale or unavailable status separately from healthy services and hide credentials. |
| TC-F18.32 | 12C | Pause an affected service during an incident. Keep emergency stops available and require recovery evidence before resuming. |
| TC-F18.19 | 12C | Select a provider account for the wrong environment. Reject it and show only masked identifiers for permitted connections. |
| TC-F18.20 | 12C | Replace a verified provider at the agreed time. New work changes route while earlier receipts retain the original account. |
| TC-F18.14 | 12A | Revise a comparison period and evidence rules. Preserve prior cohorts and exclude test activity from live totals. |
| TC-F14.1 | 12A | Replay the same purchase evidence and add a disputed purchase. Count one verified sale and show the dispute separately. |
| TC-F14.2 | 12A | Trace a funnel count to permitted records. Repeated attempts must not inflate unique people or verified sales. |
| TC-F14.3 | 12A | Filter by date, source and owner. Match the export to visible rows and keep test results separate by default. |
| TC-F14.4 | 12A | Transfer a lead between people after AI contact. Preserve original attribution and count the eventual purchase once. |
| TC-F14.5 | 12A | Compare latency, failed tools and cost with source records. Distinguish supplier spend from billed usage and missing evidence from zero. |
| TC-F18.15 | 12B | Trigger an urgent safety alert during quiet hours. Deliver only to approved destinations and enforce retry limits. |
| TC-F15.2 | 12B | Inspect successive delivery attempts. Preserve timestamps and outcomes without revealing private payloads. |
| TC-F15.3 | 12B | Retry failed delivery after access changes. Recheck the recipient and never resend an already successful delivery. |
| TC-F15.1 | 12B | Trigger a failed handoff and open the alert as its assignee. Deny other businesses and avoid duplicate alerts. |

### [WP13](../work-packages/wp13-payments-finance.md)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.16 | 13A | Publish new plan terms. Preserve historic rates and reject changes to an accepted period. |
| TC-F18.28 | 13A | Compare cancellation and grace history to accepted subscriptions. A Finance review must not change the business plan. |
| TC-F18.29 | 13A | Reconcile reservations with the ledger. Reject an unauthorized adjustment and require a reason and one receipt for permitted corrections. |
| TC-F18.30 | 13A | Trace a corrected invoice to its original lines, taxes and payments. Preserve the original document and outstanding balance. |
| TC-F17.5 | 13B | Replay a verified wallet top-up and schedule a plan change. Credit once, preserve remaining funds and prevent overlapping pricing models. |
| TC-F18.17 | 13A | Try a test merchant on a live checkout. Reject the mismatch before opening checkout and never expose credentials. |
| TC-F17.2 | 13B | Return from checkout before verified settlement. Keep payment pending, reject an invalid amount and apply a valid event once. |
| TC-F18.18 | 13A | Change grace and cancellation rules. Apply them to the correct term and allow only funded work during grace. |
| TC-F17.3 | 13C | Fail renewal, then receive a late success. Respect grace and reconcile one renewal without reopening an ended term. |
| TC-F17.4 | 13C | Race cancellation against renewal at cutoff. Record one effective outcome and retain access through the agreed end date. |
| TC-F18.5 | 13C | Import a partial provider refund twice. Match the original capture once, flag excess amounts and expose no refund initiation action. |
| TC-F18.4 | 13B | Match a settlement to merchant, payment, fees and invoice. Quarantine a mismatch and deduplicate repeated notifications. |

### [Deferred Integrations](../../PROGRESS.md#deferred-packages)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.26 | INT | Revoke a business connector with an active session. Reject a previously allowed MCP operation without affecting another business. |
| TC-F12.1 | INT | Overlap a buffered calendar slot with an existing hold. Reject it and block booking when staffed coverage is missing. |

### [Deferred RAG](../../PROGRESS.md#deferred-packages)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.24 | RAG | Approve an embedding model and change its dimensions. Isolate incompatible indexes and keep the last approved version available until replacement is verified. |
| TC-F07.2 | RAG | Ingest a document and URL, approve and assign one version, query it, then revoke it. Only authorized passages can be cited. Run all 17 knowledge checks. |
| TC-F07.6 | RAG | Present conflicting document and live tool evidence. Escalate uncertainty and record only supported qualification, outcome and flags. |

### [Deferred Voice](../../PROGRESS.md#deferred-packages)

| Case | Task or group | Action and expected result |
|---|---|---|
| TC-F18.27 | VOICE | Disable a voice for a locale. Keep earlier evidence and prevent selection for a new release. |
| TC-F07.7 | VOICE | Preview names, amounts and dates in each language with the chosen volume. Reject incompatible voices and keep previews separate from call approval. |
| TC-F03.3 | VOICE | Assign a verified line and expire its verification. Block new routing and prevent duplicate active allocation. |
| TC-F18.3 | VOICE | Interrupt supplier funding. Alert the correct operations and finance roles and keep supplier funds separate from customer payments. |
| TC-F03.4 | VOICE | Fail a staff-line check in one mode or language. Keep that route blocked without marking other checks passed. |
| TC-F09.3 | VOICE | Switch speakers during a private request. Require new verification and disclose no previous caller history. |
| TC-F08.4 | VOICE | Publish a reviewed revision during a call. Pin the existing session, apply the new release to new calls and test emergency withdrawal. |
| TC-F09.5 | VOICE | Ask before transferring. A ringing line is not a connected transfer. Send minimum context and create owned follow-up on failure. |
| TC-F09.1 | VOICE | Dial the assigned line inside and outside business hours. Route to the right business and answer public questions without exposing private data. |
| TC-F09.4 | VOICE | Request unsupported pricing and then a person. Avoid guesses and offer handoff without forcing qualification. |
| TC-F09.6 | VOICE | Replay a missed call event. Create one owned review and no unsolicited callback. |
| TC-F09.2 | VOICE | Interrupt and switch language mid-call. Preserve agreed facts, honor the staff key and reject unavailable options. |
| TC-F13.1 | VOICE | Find a call by permitted filters. Revoke access and verify the saved link no longer reveals the record. |
| TC-F13.2 | VOICE | Compare summary, captured fields and outcome with the call evidence. Mark uncertain details and hide restricted content. |
| TC-F13.3 | VOICE | Review a disputed answer and record the decision. Preserve the original evidence and restrict review to authorized users. |
| TC-F18.13 | VOICE | Lower a platform callback ceiling. Reject a higher business override and recheck queued work before dispatch. |
| TC-F11.9 | VOICE | Save a holiday and retry spacing rule. Reject out-of-policy times and preserve the rule used for prior decisions. |
| TC-F11.1 | VOICE | Submit the same verified request twice. Preserve its exact purpose and destination with only one active callback. |
| TC-F11.2 | VOICE | Resolve a relative time near midnight. Read back the local date, time and purpose and wait for explicit confirmation. |
| TC-F11.3 | VOICE | Race rescheduling against cancellation. Reject stale edits and verify the winning deadline or cancellation after restart. |
| TC-F11.8 | VOICE | Complete a demo booking on an inbound call. Close only the fulfilled purpose and retain any separate fee callback. |
| TC-F11.4 | VOICE | Add a stop after preview. Recheck before dialing and block the attempt even with available funds. |
| TC-F11.6 | VOICE | Pause a queue under load. Accept stops, admit no new calls and recheck overdue requests before resuming. |
| TC-F11.5 | VOICE | Start an approved call in the agreed language. Disclose the assistant, verify the speaker and record the actual result. |
| TC-F11.7 | VOICE | Lose the provider response. Keep the phone and funds reserved until verified. Retry only eligible confirmed no-answer attempts. |
| TC-F11.10 | VOICE | Replay an evidenced call-now lead twice. Allow one eligible Instant attempt and reject a mismatched employee mode. |
| TC-F11.11 | VOICE | Preview a Bulk batch with duplicates and exclusions. Require explicit launch and recheck stops on resume without repeating completed calls. |
