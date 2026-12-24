# F05 · Shared numbers, sales stops and recovery

[Assignment D1–D7](TEAM_ASSIGNMENTS.md#f05-acceptance-criteria) · [Roadmap](../../PROGRESS.md#assignments-by-feature) · [Stop transactions](../04-engineering/DATABASE_DESIGN.md#72-dispatch-and-recovery) · [Recovery runbook](../05-operations/RUNBOOK_RECOVERY.md)

**Stage A · Local simulation.** Meera records a stop from Ravi’s record. Kavya’s unsent sales callback on the same business phone leaves the agenda. Ravi’s 4:30 pm IST quote review stays assigned. Each keeps a separate record. Keep **Simulation only** visible. A restored snapshot must never turn missing evidence into permission. Live dispatch stays off throughout.

## Record a stop · D1–D3

Reuse [StopSalesButton](../../apps/web/src/shared/ui/StopSalesButton.tsx), Panel, Stack, Badge and Notice. Keep one status and action model for all three entry points. Resolve scope from the authorized record and the full business phone binding on the server. Never join records by name, displayed suffix or client-side contact list.

| Entry point | Placement and behavior |
|---|---|
| [Leads → customer](../../apps/web/src/features/leads/CustomerPage.tsx) | Keep **Number preferences** and add **Stop history** below the control. Show the current restriction alongside the masked phone near the heading, even on manual and imported enquiries. |
| [Dashboard → Callback details](../../apps/web/src/features/dashboard/CallbackDetailPanel.tsx) | Put scope beside the action. Keep a result notice above the agenda tied to the original masked number, with **View stop history** for managers and the operational owner. Representatives see **View customer** only while assigned. It survives removal of the selected callback, including the last row. |
| [Inbound simulation](../../apps/web/src/features/calls/BookingPage.tsx) | Keep the stop control available before **Use verified fixture**, during a calendar hold and after booking. Show only scope and outcome before verification. Keep previous personal details hidden. |

Display **{business} · +91 ••••• ••482** and “This stops sales calls to this number for everyone who uses it at {business}, now and in future. Bookings stay unchanged.” Show this for every number. Do not expose whether another person exists, household size, names, other appointments or who requested the stop.

**Stop sales calls** submits immediately for a clear request. No modal, reason, identity challenge or second confirmation. Keep it reachable during unrelated work. Guard against repeated activation for the same request. **Cancel callback** affects only that callback. Never offer undo, unblock or permission renewal here.

## Read the result · D2–D5

Render a persistent inline status using the [stop outcome rules](F05-COMPLIANCE.md). Resolve the current status on refresh. The existing `isStopped` boolean alone cannot distinguish these outcomes. A disabled control, optimistic update or empty queue cannot establish success.

| Evidence | Exact staff copy | Action |
|---|---|---|
| Request in progress | “Recording stop… Do not call this number.” | Disable repeat submission and hold conflicting sales actions. |
| 202 · Independent emergency capture verified, containment active, primary unresolved | **Protection pending** · “Sales calls are on hold. We’re still saving the stop.” | Offer only **Check status**. Refresh evidence without writing. Keep the hold visible across refresh and navigation. |
| 200 · Primary commit, enforcement and independent evidence verified for the same operation and scope | **Sales calls stopped** · “Unsent sales callbacks to this number are cancelled. Bookings stay unchanged.” | Keep the existing disabled **Sales calls stopped** button. Show the effective time and history. |
| Lost response | **Result unknown** · “Do not call. Check the original request before trying again.” | **Check status** looks up the original operation under current authority. Reconcile before replay. Never issue a fresh stop on timeout. |
| 503 · Missing or inconsistent evidence, even after a primary commit | **Stop unconfirmed** · “We couldn’t verify the stop. Do not call. Escalate to operations.” | Retain restrictions and route to local operations review. No claim of a verified pause. Offer **Check status**. |
| Confirmed failure without durable capture | **Stop not saved** · “Do not call. Retry the stop and alert a manager now.” | **Retry stop** reuses the original request key and unchanged target only after a definitive failure with trusted binding and current authority. Show the unresolved incident to the manager. Never claim the number is protected without evidence. |

If the primary rolls back but an independent capture and enforced hold survive, show pending. If binding or evidence conflicts, block sales actions and show “We can’t verify this number. Manager review required.” Never guess a replacement target. For an earlier uncertain mock attempt add “An earlier attempt needs review. Do not retry the call.” Keep this separate from the stop result. Retry only the stop. Never imply the earlier attempt was recalled.

## History and related views · D1–D4, D7

- **Stop history** expands in place. Use a newest-first list of status, masked number, business scope and original date/time in IST. Group pending, confirmed and recovered states under one event. Show recovery time separately when available. Replaying or double-clicking must never create another entry. For a legacy stop without a known timestamp say “Original time unavailable.”
- Show “No stop recorded for this number” only after a successful authoritative read. During failure show “Stop history unavailable. Check again.” with **Check status**. Keep any known restriction visible. No positive permission badge. Hide household details, customer notes, actor identities, raw numbers and internal keys from the list, accessible text, URLs and shared evidence.
- Only managers and the operational demo owner see masked history in their business. Representatives can record a stop from assigned records and see the effective restriction there. Keep wider history and recovery diagnostics restricted. No new QA or platform access. On access loss clear cached data, late replies and protected links per F04. Never discard the server-side stop.
- Update [shared callback and status rules](../../apps/web/src/shared/lib/contact.ts), Leads rows, Dashboard totals and Tasks together. Hold pending work outside actionable callbacks. Only confirmed stops describe unsent work as cancelled. Keep bookings, calendar holds, review deadlines, attribution and assignments visible separately. F02 later associations inherit the restriction. F03 excludes stopped rows and rechecks at commit. A pending or unknown stop cannot become a ready sales action.

## Restore and reconcile · D5–D6

Keep recovery status separate from the number’s history. In the affected manager workspace show a persistent warning above work while recovery is unresolved. Continue accepting stops. Provide **Check status**, last verified time and the responsible staff role. Never expose an enable switch or infrastructure controls.

| Recovery evidence | Manager notice |
|---|---|
| Startup, older snapshot or verification running | “Checking stop records. Do not start sales calls.” Preserve known restrictions even when the restored list is empty. |
| Missing, stale or inconsistent evidence | “Stop records need review. Do not start sales calls.” Keep unresolved work visible for follow-up. Empty queues alone change nothing. |
| Replay complete and fresh checks passed | “Stop records verified. Live calls remain off.” Refresh affected records. Keep original stop times, existing bookings and unrelated records intact. |

## Interaction and acceptance evidence

Desktop keeps the scope, action and result together in the current detail panel. At 780 px and below stack them in reading order above bottom navigation. Use 44 px targets, visible keyboard focus, text plus icons and wrapping at 200% zoom. Use a native button with scope linked by `aria-describedby`. Enter or Space submits once. Announce progress and success politely, urgent failures as alerts. Avoid duplicate announcements on polling. If the triggering control disappears, focus the original result heading, never the next callback’s button. Keep focus stable on background refresh. History uses `aria-expanded` and `aria-controls`.

| SWE and QA | Expected evidence |
|---|---|
| D1–D2 | Compare populated upgrade, restart, scenario reset and replay. Stop Ravi’s shared phone, inspect Kavya separately and test a later association and reimport. Different full numbers ending in 482 and the other business stay unchanged. Preserve F01–F04 history and revoked access. |
| D3–D4 | Race stop against mock authorization, reschedule and association. Drop the reply and inject outbox failure. Verify no false confirmation, no repeat of an uncertain attempt and one committed effect after retry. |
| D5–D6 | Saturate the primary and test independent capture success and failure. Restore a pre-stop snapshot with empty queues. Verify journal replay once, stale worker rejection, missing evidence, dead letters, independent switch and a new fault during observation. Require a fresh window before mock readiness. |
| D7 | Check all three entry points, keyboard-only desktop and 360, 390 and 430 px mobile. Include last callback removal, stale tabs, masked screenshots, long Telugu/Hindi names and denied access. Rerun F01–F04 in isolation with memory and disposable PostgreSQL 17 where applicable. |
