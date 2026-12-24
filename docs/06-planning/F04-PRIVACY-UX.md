# F04 · Assignment history and staff privacy

**UI/UX Designer handoff · Stage A · For SWE, QA and REVIEWER**

**Decision.** An assigned representative needs the current owner, next action and deadline. A manager may inspect how the work changed hands. Apply this distinction before the response leaves the server, including on refresh. Preserve the underlying assignment evidence.

## Finding and scope

REVIEWER reproduced the exposure after Meera reassigned Kavya to Diya. The [workspace endpoint](../../apps/api/src/server.ts) returns the [domain projection](../../packages/domain/src/index.ts). It checks [record visibility](../../packages/domain/src/identity/index.ts) but copies the remaining contact fields, including `transfers`, into the response. Narrowing the nested enquiry leaves that array intact. Both the early return without candidates and the representative return with a backup need the same privacy check.

The [scoped detail projection](../../packages/domain/src/leads/pipeline.ts) already omits representative transfers and uses **Assignment changed**. The [assignment panel](../../apps/web/src/features/tasks/TaskAssignmentPanel.tsx) renders the names, reason and actor when history is supplied. A collapsed panel or a clean detail screen cannot prove that the workspace response is safe.

This handoff applies the [LLD read-consistency guidance](../04-engineering/REACHOUT_LLD.md) and [field visibility matrix](F05A-COMPLIANCE.md#role-and-field-visibility--p1-p4-p5) to F04 only. It leaves transfer storage, history length, pipeline behavior and stop policy unchanged.

## What each person sees

| Surface | Meera · active manager in this business | Diya · representative currently assigned to Kavya |
|---|---|---|
| Task summary | **Task owner · Diya Patel** and the recorded next step and deadline. Keep **Reassign task** when eligible. | **Task owner · Diya Patel** and **Callback · 5:00 pm IST** while due. Keep permitted task actions. No reassignment controls, picker or colleague roster. |
| Assignment history | Keep the existing **Assignment history** disclosure. An example entry reads **Meera Rao → Diya Patel** followed by **Shift change · Meera Rao · {recorded date and time in IST}**. Show only authorized entries for this enquiry. | Omit the staff history disclosure and its count. Where the existing enquiry timeline includes a change, show **Assignment changed** and its recorded time only. Never derive a time from the callback deadline. |
| Workspace response | Preserve authorized operational details. Do not extend Team administration rights or expose another business. | Omit `transfers` entirely, including `from`, `to`, `by`, `reason` and staff identifiers. No duplicate audit copy in nested fields, notices, receipts or errors. The current owner remains a separate permitted label. |

Use a role-specific list of permitted fields before returning any contact. Keep allowed operational coverage separate from historical staff identities. The current owner or designated backup can also appear in an old transfer, so test the field and purpose rather than banning a name throughout the response. An assignment does not grant access to another enquiry on the same phone. Keep the effective number restriction visible within existing access.

## Empty, denied and stale views

| Condition | Visible response and next action |
|---|---|
| Authorized read, no history | Manager sees the current owner and eligible actions. Omit the empty disclosure. A representative sees the same summary allowed above, without a history count, placeholder or indication that private details exist. |
| No visible tasks | For a manager show **No open work in this business.** For a representative show **No work assigned yet.** Use **No callbacks due.** only for the callback list. Never expose a hidden total. |
| Record missing, wrong business, unassigned or reassigned away | For either role replace the record with **Record unavailable** and **Back to dashboard**. Remove names, dates, notices, counts and controls from the old view. Keep a valid session active. A denied manager-only action on an otherwise visible task leaves only the permitted summary after rechecking access. |
| Stale tab or network failure | On tab return, Back or refresh recheck current access and assignment before restoring sensitive content. Show **Checking access…** while uncertain. On failure show **We couldn’t verify access.** and **Try again**. Do not show a false empty list or restore cached staff details. |
| Manager loses privileges, representative revoked or session expired | Follow [session handling](../../apps/web/src/app/router.tsx). Clear protected queries, pending forms, selection, history and old notices. Ignore late responses. Show **Your access changed. Sign in again.** or **Your session has expired. Sign in again.** A fresh representative session sees assigned records only. An old token stays invalid after reinstatement. |

Check current authority on every request, including repeated requests. The existing five-second refresh helps discover changes. It gives no grace period. On assignment loss remove the item from visible counts and clear its detail as soon as the change is known. Discard stale editor input without submitting it.

**Keyboard and mobile.** Keep the native history disclosure keyboard-operable for managers. Use visible focus, wrapped names and reasons, 44 px targets and an IST label at 360 px and 200% zoom. On background refresh keep focus if the control survives. If it disappears, focus **Record unavailable** or the sign-in message. Announce the change once without the former customer’s name. Exclude private details from hidden DOM, tooltips, accessible names and live regions.

## Verification handoff

1. Use isolated synthetic sessions for Meera and Diya. Extend the [two-tab regression](../../e2e/reassignment.spec.ts) with response assertions. Before assignment Diya cannot open Kavya. Reassign for **Shift change**. Check Meera’s history, Diya’s authorized callback and the unchanged 5 pm deadline.
2. Inspect Diya’s actual `GET /v1/workspace` JSON on first read, polling and reload, plus the authorized detail response. Assert no transfer array or equivalent audit fields. Check a task with and without eligible successors. Inspect the rendered and accessible text. Record only redacted field-presence results.
3. Return Kavya to Meera with Diya’s detail open. Check Back, refresh, stale replies and direct links. Diya loses the record and Meera retains her history. Repeat with an unknown ID and another business. Confirm identical unavailable views.
4. Downgrade a manager with history expanded and revoke a representative with a task open. Test delayed responses, denied replay, failed refresh, fresh sign-in and the empty states on desktop and narrow mobile.

**Evidence status.** Source comparison completed. REVIEWER supplied the reproduction. The workspace exposure remains an acceptance blocker until SWE corrects the response and QA verifies the payload and UI. No runtime test or personal approval is claimed here.
