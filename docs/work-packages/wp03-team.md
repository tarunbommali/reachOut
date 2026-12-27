# WP03 · Invitations, staff removal and reason lists

| Field | Value |
|---|---|
| ID | WP03 |
| Status | Ready |
| Owner | Identity and access |
| Depends on | WP02 ownership and WP07 limits and mandatory reasons. Verify delivery with WP09. |
| Feature IDs | F02.1 → F02.2 → F02.3 → F02.4 |
| Touches | [PostgreSQL schema](../../packages/db/schema.sql), [team routes](../../apps/api/src/routes/enquiries.ts), `invitations`, `staff_reasons`, Team & Roles and Tasks |
| Scope | Local invitation lifecycle, roles, handoff before removal and business reason lists. |
| Out of scope | Live email, OTP delivery, external notices and changes to global policy. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** An Owner can invite and remove staff without abandoning work. A delegated Manager can maintain transfer reasons without changing access policy.

## Baseline & risks

- **Known baseline** WP02 already moves open enquiries and callbacks on both membership routes. Reuse the [handoff rules](wp02-callback-privacy.md#seven-implementation-stages) and the existing invitation receipts.
- **Open risk / blocker** Keep changes to invitations, reason choices and last-Owner safeguards consistent with the current session and coverage checks. Verify policy limits with WP07.

## Architecture & LLD alignment

- **LLD sources:** [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (atomic task handoff + deactivation, stale-version checks) and [05-rule-engine.txt](../04-engineering/lld-sources/05-rule-engine.txt) (role-scoped access & transfer reason rules).

## Review before implementation

Keep local account creation distinct from delivery and acceptance of an invitation. Confirm email delivery and revocation with WP09 before closing the invitation case.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp03) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **03A · Invitation lifecycle · F02.1** Move invitation state to one business-scoped authority and replace direct password creation with invitations and status badges.\
  **Command / check** Exercise proposed list, create, resend and revoke under `/v1/team/invitations`. Reuse `/review` and `/accept`. Test expiry, replacement, wrong recipient, acceptance replay and restart. Once [WP07](wp07-platform.md) `07B` limits are available, verify that raising invitation expiry limits keeps already-expired invites expired.\
  **Done when** Only the intended recipient can accept a valid invitation once. Prior receipts survive and revoked, expired and replaced invitations grant no access.

- [ ] **03B · Roles and removal · F02.2–F02.3** Reuse the existing obligation preview and handoff. Verify permissions, last-Owner protection and business reason policies.\
  **Command / check** Exercise `PATCH /v1/team/members/:membershipId` and `POST /v1/team/access` with valid and invalid successors. Repeat emergency recovery and last-Owner denial.\
  **Done when** Transfer and deactivation commit together. Deadlines and history survive. Invalid requests change nothing, an Owner remains and the recovery path still works.

- [ ] **03C · Reason lists · F02.4** Store business access and transfer reasons separately. Preserve mandatory safety reasons.\
  **Command / check** As Owner edit access reasons. As delegated Manager create and retire a transfer reason, then attempt an access-policy edit.\
  **Done when** Roles can change only their permitted categories. Retired wording remains in authorized history and disappears from new choices. Staff privacy still passes WP02.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/team/members`, `/v1/team/access` | `exists` | List memberships, roster, invitations, and unassigned work |
| GET | `/v1/team/invitations`, `/v1/team/reasons` | `planned` | List business-scoped invitations and access/transfer reasons |
| POST | `/v1/team/members`, `/v1/team/access` | `exists` | Create members and apply owner access changes |
| POST | `/v1/team/invitations/review`, `/v1/team/invitations/accept` | `exists` | Recipient credential review and invitation acceptance |
| POST | `/v1/team/invitations`, `/v1/team/invitations/:id/resend` | `planned` | Create and locally resend business-scoped invitations |
| POST | `/v1/team/reasons` | `planned` | Add business reason choices |
| PATCH | `/v1/team/members/:membershipId` | `exists` | Update access and supply a successor for planned removal with open work |
| PATCH | `/v1/team/reasons/:id` | `planned` | Edit or retire business access and transfer reasons |
| DELETE | `/v1/team/invitations/:id` | `planned` | Revoke a pending invitation |

## Browser acceptance

- [ ] **Owner** Invite a fictional Staff recipient in **Team & Roles** and reload → The invitation shows Pending.
- [ ] **Recipient** Resend locally, open the replaced invitation, then accept its replacement twice → The old link fails. Exactly one membership appears and the badge shows Accepted.
- [ ] **Owner and recipient** Revoke a second invitation and try to accept it → Revoked persists after reload and access is denied.
- [ ] **Delegated Manager** Create **Shift cover**, use it for a transfer and retire it → Existing history retains the wording. New transfers cannot select it.
- [ ] **Owner** Preview one open task, choose an eligible successor and deactivate the original assignee → Tasks shows the successor and original deadline after reload.
- [ ] **Access denial** Attempt last-Owner removal, a handoff to inactive Staff and a Manager edit of access reasons → All three are blocked without writes.
- [ ] **Cleanup** Sign out and switch to fresh fixture identities → No old invite or membership carries into the next run.

## Manual QA steps

1. Log in as **Owner**, open **Team & Roles**, invite a fictional Staff email, and reload—confirm the invitation shows `Pending`.
2. Resend the invitation locally; log in as the recipient, verify the old invite link fails, then accept the new link twice and confirm only one membership is created.
3. Send a second invitation, revoke it as Owner, and try accepting it as the recipient—confirm access is denied.
4. As delegated **Manager**, create transfer reason `Shift cover`, use it on a callback transfer, then retire it—confirm old history keeps it while new transfers cannot select it.
5. As **Owner**, preview open tasks on a Staff member, choose an eligible successor, and deactivate the original Staff member—confirm tasks and deadlines stay on the successor after reload, and verify last-Owner removal is blocked.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Accepted memberships ___ · revoked acceptance ___ · transferred tasks ___ · original and saved deadlines ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Invite or recovery gap ___ · policy owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
