# F02 · Add a lead

> Original F02 brief. The [final QA report](F02-QA.md) records the delivered behavior. Code links follow the current frontend layout.

[Team assignment and A1–A6](TEAM_ASSIGNMENTS.md#f02-acceptance-criteria) · [Workspace UI](../../apps/web/src/features/leads/LeadsPage.tsx) · [Design system](../03-design/UX_DESIGN.md) · [Business rules](../02-domain/BUSINESS_RULES.md)

**Stage A · Loopback only.** Meera Rao records a fictional Weekend Excel enquiry for reachOut. The result is an owned enquiry for staff review. Dispatch stays closed.

## Leads → Add lead · A1, A2

In `Contacts` at `/app/leads`, place **Add lead** beside **Search customers**, including when the list is empty. Show it only for an active manager in this business. The workspace’s broader `manage` check also admits owners, so use the manager role specifically. Recheck authority and business on lookup and save. Clear drafts and results on account change or access loss.

Open one inline `panel` above the list with heading **Add lead**. Keep search and scroll position for return. Lead with “Use fictional details only. Saving an enquiry gives no permission to call or message anyone.” Show persistent labels in this order.

| Field | Interaction and inline copy |
|---|---|
| Name | Required. Trim outer spaces, preserve script and spelling. “Enter a name.” |
| Phone number | Required telephone input with mobile keypad and paste. “Use a 10-digit demo mobile number, with or without +91.” Accept supported spacing and hyphens. Reject invalid lengths, prefixes, letters and out-of-range fixtures with “Enter a valid number from the demo set.” |
| Language | Required, initially unselected. Telugu or Hindi. “Choose Telugu or Hindi.” |
| Objective | Required, initially unselected. Use the existing Demo and Fees values with labels “Book a demo” and “Discuss fees”. “Choose an objective.” |
| Offer, Owner, Source | Read-only summary from the active workspace and session. **Weekend Excel · Meera Rao (you) · Manual**. Server stamps creation time on save. Display date and time in IST on detail. If no current offer, block creation with “No current offer is available.” |

Keep the full phone only in the active editor, in-memory draft and request. Mask on blur and review using the existing format `+91 ••••• ••482`. **Change number** opens a blank replacement field. Never echo raw digits in summaries, accessible labels, alerts, URLs, audit or logs. Compare the full normalized value within the business. The displayed suffix is never a lookup key.

## Check and decide · A3, A4

**Check number** validates and performs a read-only check. Announce “Checking number…” then focus the review heading. Show the entered details with **Edit details**, **Cancel** and the applicable action below. Editing invalidates the previous decision. Ignore stale responses. Recheck matches, active enquiries and stops at commit.

| Result | What the manager sees and can do |
|---|---|
| No match | “No matching number found in reachOut.” **Save lead** creates a contact and enquiry. |
| Possible matches | “Who is this enquiry for? People can share a number.” Show a radio group with each permitted candidate’s name, masked phone and current offer status, plus **Someone else shares this number**. No preselection or history preview. With no selection, prompt “Choose a person or cancel to check their details.” If unsure, cancel. |
| Known person | Show the selected record’s name. Preserve the existing profile and history. If eligible, **Save enquiry** links only the new enquiry. If already active, show “This person already has an active Weekend Excel enquiry.” Offer **View existing enquiry** and **Back to matches**. No second save, even for a different objective. |
| Different household member | “Create a separate contact for [entered name]? Their history will stay separate.” **Save as new lead** creates a distinct contact and enquiry. Never copy another person’s permissions, history, tasks or appointments. |

**Stopped number applies to every branch.** Show “Sales calls stopped for this number at reachOut. You can save the enquiry. Calls stay blocked for everyone sharing this number.” Keep the stop visible beside the decision and on the saved row and detail, including when a stop arrives during save. No override. A match or stop in Nava Learning must have no effect here.

## Exit, failure and receipt · A1, A4, A5

- **Cancel** or Escape before submission discards the draft and check result, restores the list and returns focus to **Add lead**. No record or creation audit. **Edit details** instead retains the draft.
- During save show “Saving lead…” and prevent repeated submission, edits and cancellation. On a failed lookup show “We couldn’t check this number. Try again.” Keep the draft and require a successful check. On revoked access show “You no longer have access to add leads.” Remove protected content.
- For a lost save response show “We couldn’t confirm whether this lead was saved.” **Retry save** resends the identical payload and request key. Keep the draft locked. A replay returns the same saved enquiry and one creation audit. If the user leaves, direct them to check Leads before starting again.
- On conflicting key reuse show “This request was used for different details. Check Leads before adding again.” Offer **Back to leads**. For a concurrent match change, show “The records for this number changed. Review matches again.” Refresh choices and clear selection. Route a confirmed duplicate to **View existing enquiry**. Never silently resubmit with a new key.
- On confirmed success clear the draft, open `/app/leads/:id`, focus the name and announce “Enquiry saved. No contact scheduled.” Show masked number, language, offer, objective, owner, source, timestamp and **Next step · Review enquiry**. **Back to leads** reveals the saved row even if the old filter excluded it. Search by name and refresh must reopen the same record.

**Implementation check.** In `work.tsx`, `due()` currently assumes an open contact has a callback. Require an actual scheduled callback before formatting a time or showing callback actions. A manual enquiry must never appear in today’s callbacks or gain a fabricated last request. Preserve any existing commitments. Creation grants no permission and creates no callback, booking, dial, message, recording, provisioning or charge.

## Interaction and QA · A6

Reuse `.title`, `.panel`, `.stack`, `.actions`, `.primary`, `.notice.error` and `.personRow`. Focus **Name** on entry. Tab follows visual order. Use native labels, selects and radio controls with a fieldset and legend. Enter invokes only the current step’s action. Connect inline errors with `aria-describedby` and `aria-invalid`, focus the first invalid field and announce failures as alerts and progress as status. Keep visible focus and use words for every state.

At the existing 780 px breakpoint, give the form the full content width and hide the list while editing. Stack fields, candidate rows and actions above bottom navigation. Keep actions reachable with the keyboard open. Use 16 px or larger editable text, 44 px minimum targets and the existing Noto script fallbacks. Allow labels, names and warnings to wrap at 200% zoom.

| Coverage | Expected evidence |
|---|---|
| Desktop and 360, 390, 430 px · A1–A4, A6 | Run save and refresh, cancel, invalid input, duplicate conflict, shared household and stopped phone. Include long Telugu and Hindi names, keyboard-only navigation and visible focus. Check non-manager denial in UI and API. |
| Identity and isolation · A2–A4 | Equivalent formats find the same candidates. Different numbers ending in 482 stay distinct. A second household member has separate history and inherits the stop. Switch businesses and verify no disclosure. |
| Recovery and regression · A5, A6 | In memory and disposable PostgreSQL, drop a response, retry, change payload under the same key and race two submissions for one known contact and offer. Verify one active enquiry, one creation audit and no contact side effects. Rerun F01 reassignment, booking and callback tests. |
