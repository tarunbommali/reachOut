# F04 · Staff access and invitations

**Compliance handoff for SWE and QA · Stage A · 23 December 2026**

Anil administers Team. Meera can transfer work. An invited representative gains access only after personally accepting the local invitation and sees only assigned records. Revocation ends access while the business keeps responsibility for the work.

This brief applies the [S1–S6 assignment](TEAM_ASSIGNMENTS.md#f04-acceptance-criteria), [F04 roadmap](../../PROGRESS.md#assignments-by-feature) and [BR-TEN and BR-ACL](../02-domain/BUSINESS_RULES.md#4-tenant-access-and-route-rules). It specifies project controls for synthetic data on loopback. No real invitations, accounts, identity provider, messages, calls, recordings, provisioning or payments. It grants no live approval.

## Role by operation · S1, S3, S6

Apply the matrix to both UI and direct requests. “Business” means the current active membership’s business only. “Assigned” means the subject is still assigned to that representative when the operation executes. Deny unlisted privileges. A known identifier, cached screen or previous receipt grants no access.

| Operation | Owner · Anil | Manager · Meera | Representative · Diya | QA · reviewer | Platform · Neha |
|---|---|---|---|---|---|
| List Team, pending invitations and staff access history | Business | Deny | Deny | Deny | Deny |
| Issue or cancel invitation, change role, revoke access | Non-owner staff only | Deny | Deny | Deny | Deny |
| Preview affected work, select successor and assign recovery items | Business | Deny | Deny | Deny | Deny |
| Read customer history, review tasks, rehearse booking | Business¹ | Business | Assigned | Deny | Deny |
| Record a sales stop from an accessible record | Business¹ | Business | Assigned | Deny | Deny |
| F01 reassign eligible work with reason | Business¹ | Business | Deny | Deny | Deny |
| Receive new task ownership or act as successor | Deny | Eligible if active | Eligible if active | Deny | Deny |
| F02 match preview and manual lead creation | Deny | Business | Deny | Deny | Deny |
| F03 upload, inspect, correct, cancel, commit or replay | Deny | Own batch in business | Deny | Deny | Deny |
| Read operational audit and restart demo scenario | Business¹ | Business | Deny | Deny | Deny |
| View masked QA examples | No separate grant | No separate grant | No separate grant | Sample only | Deny |
| View business billing fixture | Read only | Deny | Deny | Deny | Deny |
| View platform business summaries | Deny | Deny | Deny | Deny | Read only |
| Grant owner, platform, finance or delegated admin rights, remove an owner, restore calling eligibility | Deny | Deny | Deny | Deny | Deny |

¹ Preserve the existing owner’s demo operational access for F01–F03 regression coverage. BR-ACL-004 reserves customer access for an explicit operational grant in a pilot. There is no separate finance identity or delegated team administrator in this demo. Operational assignee pickers expose only eligible people. Keep private Team events separate from the owner/manager operational audit. Restarting a scenario must never restore staff access, reassign work to revoked users or make an old invitation usable.

**Invitation acceptance is identity-bound.** Only the intended synthetic recipient may accept their pending invitation in a separate local action. No role in this matrix allows accepting on someone else’s behalf. Before acceptance the invitee may see their own offer of access only. Require a fresh authorized session to open the workspace after acceptance. A pending invitation confers no workspace, Team or assignment rights.

## Invitation checklist · S1–S2

BR-TEN-001–003 and BR-ACL-001/002 apply. See [PRD §9.11](../01-product/PRD.md#911-sign-in-and-team-membership) for the broader sign-in design.

- [ ] Derive the issuer and business from current owner authority. Allow only manager, representative or reviewer. Reject owner changes, self-escalation, missing or unknown roles, platform grants, delegation flags and foreign targets on the server.
- [ ] Bind an opaque invitation ID to the intended fixture identity, business, role, issuer, issue time, expiry and state. Use a stable identity ID. A display name is insufficient. Show “Local simulation. No invitation will be sent.”
- [ ] On acceptance, recheck issuer authority, recipient, target business, permitted role, pending state and server time strictly before expiry. Check any configured seat allowance. Never infer a seat limit from example billing figures.
- [ ] Atomically consume the invitation, create one current membership per identity and business, and record the outcome. An existing membership cannot be upgraded through a duplicate invite. Preserve unrelated memberships. Cancel only pending invitations. Removing accepted access requires revocation.
- [ ] Race two acceptances and race cancellation against acceptance. Require one winning transition and no duplicate grant. Expired, revoked, consumed, mismatched or cross-business attempts grant nothing. Return a generic denial without exposing recipient, membership or business details.

## Revocation and continuity checklist · S3–S4

BR-TEN-001–003 and BR-ACL-002–004 apply to role changes as well as removal.

- [ ] **Check current authority.** Resolve identity, active membership, business, role and subject scope for every read, write and receipt replay. Recheck inside the protected write before mutation or returning a cached result. Include F01 transfers, F02 match previews, F03 drafts and commits, owner selection and prior request keys.
- [ ] **Invalidate old access.** Revocation denies the next request from every affected session. Reinstatement requires a fresh session. Invalidate old sessions permanently, for example by binding them to a membership revision that changes on access loss. Retire affected CSV drafts and pending privileged actions. A later role upgrade must not revive stale confirmations.
- [ ] **Clear stale tabs.** On learning of access loss, stop retries and polling for the old context, discard cached records, open dialogs, drafts and selection state, and ignore late responses. Clear sensitive content before showing “Access changed. Select an available demo account.” A saved link must reveal no record details.
- [ ] **Inventory work.** Before planned removal or loss of operational scope, show counts and original deadlines for affected callbacks, outstanding reviews, manual and CSV enquiries, pending calendar work and backup responsibilities. Keep confirmed bookings intact. Recheck the inventory and successor under the same write boundary.
- [ ] **Planned change.** Require an active, eligible manager or representative in the same business for outstanding work. Exclude the departing member, invitees and revoked staff. With no eligible successor, block the planned change. A stale assignment or role conflict requires fresh review. Transfer and change access together or leave both unchanged.
- [ ] **Emergency change.** Revoke immediately without waiting for a successor. Commit the access change and work routing together. Route outstanding items to an eligible backup or an explicit staff recovery queue with an accountable operator and visible unresolved count. Never report a transfer as complete when recovery is pending. S1 excludes owner removal in F04. The broader last-owner emergency provision in BR-TEN-003 requires separate restricted recovery.
- [ ] **Compare before and after.** Each outstanding item has exactly one responsible assignee or recovery destination. Preserve original owner and acquisition source, assignment history, deadline, callback purpose and time, booking state, household separation and business-wide phone stops. Staff changes cannot release a stop, erase a promise or schedule contact.

## Minimum data and audit checklist · S1, S5–S6

Apply BR-PRV-002/003 and BR-AUD-001 from the [business rules](../02-domain/BUSINESS_RULES.md).

| Surface | Minimum useful information | Keep out |
|---|---|---|
| Team and pending list | Synthetic display label, scoped ID, role, state and relevant expiry | Personal email, mobile, address, identity documents, other businesses and customer details |
| Invitation acceptance | Intended fixture identity, business label, offered role, expiry and status | Other invitees, full roster, credentials and reusable links |
| Successor picker and recovery | Eligible label, role, affected count, work type, due time and opaque task reference as needed | Full customer histories, phone numbers, lead files, notes and billing details |
| Restricted access audit | Masked actor and subject references, scoped business ID, action, old/new role or status, controlled reason, time, outcome and correlation ID | Raw tokens, invitation secrets, request bodies, contact details, free-text incident narratives and CSV cells |
| Denial, logs and shared QA evidence | Safe reason code, masked event reference, counts and result | Session headers, raw receipts, names in logs, hidden customer data and unredacted screenshots |

- [ ] Record issue, cancellation, acceptance, role change, revocation and handoff or recovery outcomes. Use UTC timestamps. Keep a traceable actor distinct from the affected subject. Link corrections to prior events. An exact retry adds no duplicate success event. A denied or rolled-back action must never appear as a successful change.
- [ ] Limit read access to staff audit data separately from general activity. Clear temporary invitation and review state on completion, expiry or access loss. Preserve committed evidence through restart, scenario reset and fixture-compatible upgrades. Keep it independent of the capped activity feed. Production retention periods remain undecided.

## Baseline risks and evidence requested

The F03 baseline suggests two checks for F04.

1. [Identity helpers](../../packages/domain/src/identity/index.ts) group owner and manager for operations. Using that check for Team would grant Meera administration. [Workspace filtering](../../packages/domain/src/index.ts) also shares operational audit entries with managers. Verify Team details stay out of that response.
2. [Demo sessions](../../apps/api/src/server.ts) originally held a member ID and expiry against [fixture members](../../packages/fixtures/src/index.ts). Checking only the current active flag can revive a token after reinstatement. Test the original token again **after** reactivation, including on an old successful receipt. The local account chooser simulates identity and provides no real authentication assurance.

| Evidence for QA and REVIEWER | Pass condition |
|---|---|
| S1–S2 · Owner, wrong role, other business, intended and unintended recipient | Test the matrix through UI and direct requests. Show pending isolation, expiry boundary, cancellation, altered role, double acceptance and one membership. |
| S3 · Two stale tabs and a saved receipt | Revoke or downgrade between preview and commit. Prove denial on the next request, empty stale UI, no leaked replay and old-token denial after reinstatement. Recheck each unaffected membership independently. |
| S4 · Planned and emergency paths | Exercise ineligible, unavailable and concurrently changed successors. Show manual and imported work, appointments, deadlines, stops and original attribution before and after. Verify backup and no-backup outcomes. |
| S5 · Isolated memory and disposable PostgreSQL 17 | Test duplicate keys, changed input under one key, competing actions and forced rollback. Reopen PostgreSQL and load a copy of an F03 snapshot. Verify scoped memberships, invitation outcomes, revoked access, work ownership, masked audit and no duplicated grants. |
| S6 · Desktop, mobile and regressions | Test keyboard focus, announced errors, empty non-owner list, denied deep links, stale tabs and recovery. Rerun F01–F03 including representative visibility, manager-only creation/import, masked QA and billing/platform separation. |

## Pilot questions · outside F04

- **Business and security** — Who verifies staff identities and recovery requests? Which roles may delegate, access customer history or administer seats? Who independently authorizes emergency owner recovery?
- **Operations** — Who monitors recovery work, covers absences and escalates missed deadlines? How will all sessions and in-flight actions be invalidated across processes?
- **Privacy counsel** — What staff notices, processing grounds, access reviews, retention and deletion rules apply to invitation records, denied attempts and audit evidence at launch? How should evidence be restricted during disputes?

These are open decisions. This handoff makes no statutory determination. SWE implementation, independent QA evidence and REVIEWER acceptance remain pending.
