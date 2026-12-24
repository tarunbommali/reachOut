# F04 · Staff access and invitations

> Original F04 brief. The [final QA report](F04-QA.md) records the delivered behavior. Code links follow the current frontend layout.

[S1–S6](TEAM_ASSIGNMENTS.md#f04-acceptance-criteria) · [Roadmap](../../PROGRESS.md#assignments-by-feature) · [Tenant and access rules](../02-domain/BUSINESS_RULES.md#4-tenant-access-and-route-rules) · [Independent cases](F04-QA.md)

**Stage A · Local simulation.** Anil invites a fictional representative. The recipient accepts separately. Meera assigns work. Anil can then remove access without losing a commitment. No real account, delivery, external service or spend.

## Settings → Team · S1, S6

Add **Team** beside **Billing and usage** in [Settings](../../apps/web/src/features/pages/PreviewPage.tsx). On mobile use **More → Settings → Team**. Show Team only to the current business’s active owner. The shared manager/owner Settings check is too broad for this action. Deny direct reads and writes too. No delegation, self-editing, owner removal or owner/platform grants.

Use the business name above **Team**, then **Invite staff**, any **Work awaiting assignment** alert, **Active (n)** and **Pending invitations (n)**. Count only this business. Keep Anil’s row labelled **Owner · You** with no edit menu.

| State | Content and action |
|---|---|
| Loading or unavailable | “Loading team…” or “We couldn’t load your team. Try again.” Offer **Retry**. Never show an empty roster during a failed read. |
| No colleagues or invites | “You’re the only active team member.” Keep **Invite staff** available. “No pending invitations.” |
| Active staff | Display name, role, open item count, **Manage access**. Show a teammate’s eligible work total without exposing customer details. |
| Pending | Intended fictional person, role, issuer and expiry with date, time and IST. **Withdraw invitation** → “Withdraw this invitation? It can no longer be accepted.” Confirm or cancel. Pending staff cannot receive work. |
| Access denied | “Only the business owner can manage this team.” **Back to workspace** for an otherwise active member. Never show a foreign business or confirm who belongs to it. |

### Two separate actors · S2

1. **Anil · Invite staff.** Focus **Demo identity**. Choose an eligible synthetic recipient, then **Role**. No preselected role. For missing fields use “Choose a demo identity.” and “Choose a role.” Offer **Manager** (business operations, manual leads and CSV import), **Representative** (assigned work only) and **QA reviewer** (masked review). No billing or Team access. Show business, issuer and expiry from the service. “This invitation works only in the local demo. No email or text will be sent.” **Create invitation** or **Cancel**. For an existing member or pending invite, show “Check Active and Pending invitations before inviting this person again.”
2. **Anil · Pending.** Focus the new row and announce “Invitation created. Access starts only after acceptance.” No accept button on Team. Use the existing [Switch demo account](../../apps/web/src/app/router.tsx) action to leave Anil’s session.
3. **Recipient · Review invitation.** In the local account chooser select the intended demo identity. Show a restricted invitation view before workspace access. “You’re invited to join {business} as {role}.” Show recipient, invited by and expiry. **Accept invitation** or **Back to accounts**. Going back leaves it pending. Bind acceptance to the recipient’s own context and the original invitation. Never trust a typed identity or role.
4. **Accepted.** Announce “Invitation accepted. Sign in to see your assigned work.” Require fresh authorized access. For a new representative show “No work assigned yet.” Anil’s refreshed roster moves the person from Pending to Active exactly once. Meera can now use [Task owner → Reassign task](../../apps/web/src/features/tasks/TaskAssignmentPanel.tsx). Only assigned records become visible to the representative.

At acceptance recheck issuer authority, intended identity, business, role and pending status before the server expiry time. On expired, withdrawn, reused or mismatched invitations show “This invitation isn’t available for this account.” Remove **Accept invitation** and offer **Back to accounts**. The owner can inspect the status in Team history. A replay cannot create another membership or restore revoked access.

## Manage access and protect open work · S4

Open a panel headed **Manage access · {person}**. Show current role, available new role, **Reason** (controlled choices) and a live **Open work (n)** summary. Count each actionable item once. Include callbacks, staff reviews, calendar holds and manual or CSV enquiries. Show the earliest deadline in IST, flag overdue work and expand to see each item’s original deadline. List backup responsibilities separately. Never invent deadlines for unscheduled enquiries.

| Intent | Preview, decision and receipt |
|---|---|
| Change role | Show “{old role} → {new role}” and what the member will lose or gain. Require handoff for work the new role cannot retain. Use **Save role change** when no transfer is needed. After success show “Role updated. The member must sign in again.” |
| Planned removal | **Remove access** opens a review with **New owner**. When work needs transfer, require a different eligible active manager or representative in this business. “Choose who will take over {n} open items.” With no successor show “No eligible teammate is available. Assign coverage before removing access.” Block the planned change. With zero work, skip the selector. |
| Confirm planned change | “{successor} will take over {n} open items. Deadlines and bookings stay the same.” **Transfer and remove access** or **Transfer and change role**. For zero items use **Confirm removal** or **Save role change**. Cancel leaves both work and access unchanged. Commit transfer and access change together. |
| Emergency | Keep **Revoke immediately** separate and reachable even without coverage. “End access now? Open work goes to the eligible backup or to staff recovery.” Show the expected destination. Confirm with **Revoke access now** and a reason. Never wait for successor selection. Show the actual outcome, e.g. “Access revoked. 3 items moved to staff recovery.” |
| Recovery | **Work awaiting assignment · {n}** → **Review work**. Show the accountable queue operator, item type, masked reference, original deadline or “No deadline”, and **Assign owner**. Label queued items **Awaiting assignment** until a teammate takes ownership. Select an eligible teammate, review the count and confirm. With no candidate keep the queue visible and offer **Invite staff**. Refresh counts after assignment and show the receiving owner. |

Recheck eligibility and work at commit. Preserve original source, evidence, attribution, transfer history, deadlines, booking and callback details, calendar holds and shared-number stops. Never schedule contact. Recovery changes ownership only. Reinstatement requires fresh authorization and sign-in. Old sessions stay invalid.

## Stale sessions, failures and history · S3, S5

- **Access lost.** Check membership and role on every operation, including cached receipts, lead previews and import commits. Revalidate on tab return. On revocation or session invalidation, immediately remove protected views, token, cached queries, forms, candidate lists and CSV drafts. Ignore late replies and prevent Back from restoring data. Focus “Your access changed. Sign in again to continue.” Offer **Choose account**. An isolated permission denial must not sign out an otherwise authorized session.
- **Conflict.** “The team or open work changed. Review the latest details before confirming.” Reload, clear stale selections and require fresh confirmation. Keep the original deadline. Never automatically retry a changed decision.
- **Unknown outcome.** Lock repeated submission. “We couldn’t confirm the change. Check its status before trying again.” **Retry** reuses the same request key and intent under current authority. Reject conflicting reuse. Only after confirmed rollback say “No changes were saved.” Show success only after a confirmed result.
- **Access history.** Keep this owner-only list separate from the operational activity feed. Show masked actor, subject and business references, action, previous and new role or state, reason, outcome and date/time in IST. Scenario reset must never restore revoked access or reopen invitations. Keep secrets, tokens, raw phone numbers and customer information out of history, notices and test evidence.

## Layout, focus and verification · S6

Use existing panels, notices and assignment controls. Desktop uses labelled rows and an inline editor. At 780 px and below stack labelled cards and open one full-width editor. Keep actions clear of bottom navigation and the on-screen keyboard. Use 16 px inputs, 44 px targets, visible focus and wrapping labels. Pair status words with color.

Tab follows reading order. Name row actions with the person’s name. Focus the first field on edit and first invalid field on error. Connect errors to their controls. Focus **Cancel** first in destructive confirmations. Escape cancels before submission. Restore focus to the trigger or surviving section heading when the row moves. Announce progress and count changes with a status region and failures with an alert.

| QA handoff | Evidence to capture |
|---|---|
| S1–S2 | Owner-only UI and direct requests, empty and pending rosters, two businesses, separate actors, expiry boundary, withdrawal, mismatch and concurrent acceptance. One membership and one accepted event. |
| S3–S4 | Two tabs, revoked receipt replay, pending lead and import drafts, Back and reinstatement. Compare counts and original commitments before and after downgrade, planned removal, emergency backup and queue recovery. |
| S5 | Duplicate and conflicting keys, stale edits and forced rollback in isolated memory and disposable PostgreSQL 17. Reopen storage and load an F03 snapshot. Verify one masked history entry per committed change. |
| S6 | Desktop keyboard and 360, 390 and 430 px mobile at up to 200% zoom. Check denied, empty, error and recovery paths. Verify manager-only lead entry/import, assigned-only representatives, masked QA, separate owner billing and platform scope. Rerun F01–F03 on isolated loopback ports. |
