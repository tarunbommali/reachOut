# WP03 · Invitations, staff removal and reason lists

| Field | Value |
|---|---|
| ID | WP03 |
| Status | In Progress |
| Owner | Identity and access |
| Depends on | WP02 ownership and WP07 limits and mandatory reasons. Verify delivery with WP09. |
| Feature IDs | F02.1 → F02.2 → F02.3 → F02.4 |
| Touches | [PostgreSQL schema](../../backend/db/schema.sql), [team routes](../../backend/api/src/routes/enquiries.ts), `invitations`, `staff_reasons`, Team & Roles and Tasks |
| Scope | Local invitation lifecycle, roles, handoff before removal and business reason lists. |
| Out of scope | Live email, OTP delivery, external notices and changes to global policy. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** An Owner can invite and remove staff without abandoning work. A delegated Manager can maintain transfer reasons without changing access policy.

**Phases 0–4 complete locally. Stop before Phase 5.** [Invitation lifecycle](#phase-4-invitation-lifecycle) is implemented. Reason maintenance, full WP03 acceptance and independent approvals remain open.

## Baseline & risks

- **Known baseline** WP02 already moves open enquiries and callbacks on both membership routes. Reuse the [handoff rules](wp02-callback-privacy.md#seven-implementation-stages) and the existing invitation receipts.
- **Open risk / blocker** Keep changes to invitations, reason choices and last-Owner safeguards consistent with the current session and coverage checks. Verify policy limits with WP07.

## Dependencies and integration gates

| Dependency | What WP03 can use or prepare locally | Evidence still required |
|---|---|---|
| [WP01](wp01-verify-progress-snapshot.md) | Reuse the progress generator and register checks. | Keep the 122-item snapshot aligned when feature status changes. |
| [WP02](wp02-callback-privacy.md) | Reuse membership generation checks, scoped reads, handoff, recovery and session invalidation. Local automation passed on the [reviewed build](WP01-WP02-REVIEW.md). | Repeat privacy, rollback, stale-tab and concurrency tests on the WP03 candidate. Prior independent decisions remain separate. |
| [WP07 07A](wp07-platform.md) | Record business-scoped audit events with minimal actor, subject, reason and outcome data. | Verify the platform viewer exposes only authorized, redacted evidence. |
| [WP07 07B](wp07-platform.md) | Use an injected policy source with synthetic expiry limits, revisions and protected reason codes. | Verify managed limits, mandatory reasons and expiry changes against platform policy. |
| [WP07 07C](wp07-platform.md) | Provide invitation acceptance and replay evidence for onboarding. | Verify first-Owner onboarding separately with WP07 and WP09. Ordinary staff invitations must never confer Owner or platform authority. |
| [WP09 09A](wp09-access-imports.md) | Use controlled recipient identities and local delivery simulation. Support explicit business and invitation selection. | Verify real email delivery, recipient email match, OTP, workspace switching, revocation and access-change notices. |
| [WP09 09B–09C](wp09-access-imports.md) | Model current identity status, required proof and business grants separately. | Verify applicable MFA, recovery and global account restrictions. A platform grant alone cannot establish business membership. |

WP03 consumes policy from 07B while 07C needs WP03 acceptance. Develop the local invitation and reason workflows against explicit policy inputs, then connect 07B and verify 07C independently. Coordinate recipient proof with 09A. Record unavailable integrations as pending even when local fixtures pass.

## Gaps found in the current code

| ID | Current behavior and risk | Planned resolution |
|---|---|---|
| G01 · Resolved locally | Direct membership creation bypassed acceptance. | The password form and POST handler are retired. Setup uses isolated fixtures. |
| G02 · Resolved locally | Issuance required an inactive member. | Owners can invite by email or inactive membership. WP09 owns verified identity enrollment. |
| G03 · Storage resolved | [Invitation storage](../../backend/db/src/invitations.ts) uses relational rows. | Keep legacy JSON read-only. Rehearse on each retained installation before cutover. |
| G04 · Resolved locally | Legacy statuses and validity omitted replacement and policy changes. | Persist revision and expiry. WP07 supplies managed limits. |
| G05 · Resolved locally | Review assumed the first pending offer after login failed. | Recipients can review offers from sign-in and select one explicitly. WP09 owns switching. |
| G06 · High | [Team permissions](../../shared/contracts/src/auth.ts) lack a scoped transfer-reason delegation. | Separate reason maintenance from ordinary transfer permission and recheck delegation at execution. |
| G07 · High | Access and transfer choices are fixed in [contracts](../../shared/contracts/src/index.ts), [UI](../../frontend/src/features/tasks/TaskAssignmentPanel.tsx) and existing commands. PostgreSQL now resolves transfer labels to scoped IDs. | Support business choices end to end, retain protected recovery rules and preserve historical labels. |
| G08 · Resolved locally | PATCH and team access share a transaction, version checks, reason validation and receipts. | Keep cross-route replay and rollback in regression coverage. |
| G09 · High | Both staff paths reject Owner targets. This protects ordinary edits but leaves emergency loss of the final Owner outside the staff workflow. | Test self-edit and last-Owner denial. Coordinate compromised-Owner revocation, business restriction and verified recovery separately under [BR-TEN-003](../02-domain/BUSINESS_RULES.md). |
| G10 · Medium | [StaffTeamPage](../../frontend/src/features/team/StaffTeamPage.tsx) and [TeamPage](../../frontend/src/features/team/TeamPage.tsx) expose different actions and access levels. | Consolidate navigation, preserve deep links and enforce action-specific visibility without widening roster or history access. |

## Phase 0 decision record

These decisions define the local WP03 target. Phase 0 left the API and installed schema unchanged. At the Phase 0 review the application workspace had no workflow exports.

### Phase 0 baseline evidence

Working tree based on `a79b290`, including uncommitted workspace changes. The commit alone does not identify a release build. Node v26.13.1, headless Edge, Docker test service on loopback port 5441. The normalized schema SHA-256 was `b0fb7c4c482e1cf06b64c17ba36596ea9176241d9100890fe6730ad8d8fb0723`. No upgrade was attempted on the application database.

| Existing check | Observed result |
|---|---|
| [WP01–02 review runner](../../scripts/review-wp01-02.mjs) with `PW_CHANNEL=msedge` | Exit 0. Schema initialization twice, restart, seven transfers, lost-reply replay, former assignee denial, concurrent transfers with one winner and one conflict, recovery and cleanup passed. All 11 Progress and assigned-work browser cases passed. |
| Focused Vitest run with `--maxWorkers=1` against `reachout_test` | Exit 0. 43 tests in nine files passed. Unit membership-change, acceptance assigned-work, staff-access and staff-privacy, API callback-ownership, team-lifecycle, auth-rbac and route-inventory, and database schema. |
| Team browser baseline | Exit 0. All seven existing [Staff access](../../tests/e2e/staff-access.spec.ts) and [team lifecycle](../../tests/e2e/team-lifecycle.spec.ts) cases passed serially on `reachout_review`, including mobile recovery, denied Manager links, stale tabs and retry after a lost invitation reply. |

This run establishes regression expectations for current behavior. It supplies no evidence of new-recipient onboarding, managed limits, delegation, dynamic reasons, a retained-data migration or independent sign-off.

### Caller and compatibility inventory

| Current path | Consumers and baseline | Cutover decision |
|---|---|---|
| Direct provisioning | [StaffTeamPage](../../frontend/src/features/team/StaffTeamPage.tsx) issues invitations by email. | POST members returns 404. No grant or user is created. |
| Fixture provisioning | [Test fixtures](../../tests/helpers/fixture-member.mjs) seed controlled identities and memberships. | No production fixture endpoint. [RBAC tests](../../tests/integration/api/auth-rbac.test.ts) check the retired path. |
| Legacy invitations | [TeamPage](../../frontend/src/features/team/TeamPage.tsx) uses dedicated invitation routes. | Team access rejects invite and withdraw. [LoginPage](../../frontend/src/features/auth/LoginPage.tsx) requires a specific offer for acceptance. |
| Member edits | Both entry points use [transitionMember](../../backend/domain/src/identity/team.ts). At baseline PATCH lacked a key and version and could append audit for an unchanged edit. Phase 3 closed this gap. | Keep both paths and their respective response shapes. Use the same decision, business lock and receipt for equivalent commands. Coordinate required client changes with the server change before the Phase 6 UI consolidation. |
| Reasons and navigation | [Access choices](../../shared/contracts/src/team.ts), [task choices](../../shared/contracts/src/index.ts), [task UI](../../frontend/src/features/tasks/TaskAssignmentPanel.tsx) and SQL use fixed labels. | Submit stable reason IDs and retain old event wording. Keep both deep links. Delegated Managers reach transfer settings via the members roster. Owner recovery and restricted history remain separate. |

### API and transaction decisions

1. **Authority.** Resolve administrative scope from the session and enforce CSRF for session mutations. Recheck the current business, actor generation, target, grants and policy under lock. Never infer delegation from `team:read`, task write access or platform status.
2. **Version and retry.** Use the existing Owner preview's business version for both member paths and a per-record version for invitation and reason changes. Require an 8–100 character `idempotency-key` on mutations. Scope the receipt by business, actor and key. Fingerprint the normalized operation, subject, expected version and input. After reauthorization check the receipt before rejecting a stale version. Replay an identical authorized request once without repeating writes or audit. Return 409 for changed input or a stale new decision. Reconcile a timeout with the same key.
3. **Atomic handoff.** Reload open work and eligible successors under the existing business lock. Preserve the emergency exception for newly arrived work, but reject an edit against a replacement grant. Reuse the planner and transition. Persist assignments, original deadlines, events, membership generation, session and import invalidation, audit and receipt together. A failure rolls the entire change back.
4. **Failure behavior.** Follow the [API error conventions](../04-engineering/API_SPECIFICATIONS.md#contract-review). Hide foreign records and give unproven recipients a generic unavailable response. Never log credentials, link secrets or private work details. If required proof or policy is unavailable, deny the grant. Keep staff recovery distinct from compromised-Owner recovery. Ordinary staff operations cannot change any Owner, including the caller.

## Phase-wise implementation plan

Phases 0–4 are complete locally. Phases 5–7 have not started. Estimates assume one engineer with QA and review support. **17–28 engineering days** covers local work only. Provider delivery, production MFA, external dependencies and independent approval time are excluded.

| Phase | Days | Planned work | Exit evidence |
|---|---:|---|---|
| 0 · Baseline and decisions | 1–2 | Complete for local planning. See the [decision record](#phase-0-decision-record). | [Baseline evidence](#phase-0-baseline-evidence), caller inventory, authorization, migration and rollback decisions recorded. |
| 1 · Application foundation (complete) | 2–3 | Added the identity use case and transaction interfaces. Reused the member planner and transition rules. | [Fake adapter tests](#phase-1-application-foundation) passed. WP02 routes remain active. |
| 2 · Database foundation (complete) | 2–3 | Installed invitation, reason and delegation storage and a retained upgrade. | [Phase 2 evidence](#phase-2-database-foundation) covers fresh and repeat setup, retained data, isolation and rollback. |
| 3 · 03B roles and removal (complete locally) | 2–3 | Connected both routes to the same workflow with locked validation and durable receipts. | [Phase 3 evidence](#phase-3-roles-and-removal) covers handoff, revocation, rollback and replay. |
| [4 · 03A invitations](#phase-4-invitation-lifecycle) · Complete locally | 3–5 | Add list, issue, resend and revoke. Extend explicit review and acceptance. Migrate fixtures and close direct provisioning and legacy invite bypasses. | Test all recipient types, restart, expiry, replacement, revocation and concurrent acceptance. One membership survives replay. |
| 5 · 03C reason lists | 2–3 | Implement delegated maintenance, category checks, retirement and protected codes. Connect membership, enquiry and callback transfers. | Verify “Shift cover” from creation through retirement. Preserve wording and reject stale or unauthorized selections. |
| 6 · Team & Roles UI | 3–5 | Combine Members, Invitations, Recovery, Reasons and Activity. Show obligations, deadlines and eligible successors before confirmation. Handle conflicts, retries and expired links. | Check role-specific views, direct URLs, refresh, Back and separate sessions at 360, 800 and 1440 px. |
| 7 · Verification and documentation | 2–4 | Run regression and new acceptance suites. Reconcile registered routes, schema, manual cases, feature register and generated snapshot with actual behavior. | Record candidate, checksum, results, remaining WP07/WP09 gates and independent decisions below. |

### Authorization decisions

| Action | Owner | Delegated Manager | Manager | Staff or Reviewer |
|---|---|---|---|---|
| View permitted roster | Yes | Yes | Yes | No |
| Issue, resend or revoke staff invitations | Yes | No | No | No |
| Change roles, remove, restore or recover staff | Yes | No | No | No |
| Manage access reasons or view restricted access audit | Yes | No | No | No |
| Maintain transfer reasons | Yes | With current delegation | No | No |
| Transfer eligible work | Yes | Yes | Yes | No |

Use `team:invitations:manage`, `team:access:manage` and `team:reasons:access:manage` for Owner decisions. Grant `team:reasons:transfer:manage` to Owners and explicitly delegated Managers only. Represent the single delegation as a default-off membership flag. Record grant and revocation by the Owner in the access audit. Use the versioned membership workflow. Clear it on demotion or deactivation and never restore it implicitly. Recheck at execution even for open forms. No new global role or generic grants table.

### Storage and policy decisions for phases 2–5

- **Invitation authority.** Use one `invitations` table. Bind each record to its business, normalized email, issuer membership, proposed role, policy revision, issued time, expiry and version. Resolve user and membership IDs when available. Maintain one pending invitation per business and recipient, expire stale rows under lock before reissue and enforce uniqueness in PostgreSQL. Reject an already active membership. Do not change a global password or grant access on issue.
- **Proof and fallback.** For local checks use a synthetic recipient account without a membership in the inviting business. Test a genuinely new address by issuing first and provisioning the matching synthetic identity separately before acceptance. Keep the invite pending until the identity exists and is proven. Review a specific invitation with recipient credentials and require explicit acceptance. Store only a digest of any bearer link secret. An ID or link alone is insufficient. No Owner-assigned password or production proof bypass. WP09 owns verified email, OTP, workspace selection and required MFA.
- **Expiry and replacement.** Start with the current 24-hour local fixture policy and an explicit local revision. Recheck issuer authority, business status, recipient match, role, seat eligibility and deadline at acceptance. Use the earlier of the stored deadline and any stricter applicable cap. Persist effective shortening so later increases cannot revive access. Resend closes the old invite as replaced and creates a fresh pending record atomically. Revoked, expired, replaced and accepted records cannot issue another grant. WP07 owns managed limits and mandatory reasons.
- **Receipts.** Keep `business_receipts` and its membership foreign key. Owner actions use the issuer membership. For acceptance lock the invitation, verify the recipient, then insert or reactivate the unique business/user membership and write the acceptance and receipt under that membership in the same transaction. No pre-acceptance placeholder grant. Bind acceptance to the resulting generation. An authorized identical retry may recover the original receipt only while that grant remains current. A different key cannot accept again. Rejoining never revives an old receipt or session.
- **Roles.** Keep the current mapping of Manager to `MANAGER`, representative to `STAFF`, and reviewer to `STAFF` with `review_only`. Never derive a reviewer’s eligibility from the storage role alone. Separate role changes from reactivation and require fresh login. Use the same current-identity checks for new invitations and inactive candidates.
- **Reasons.** Use `staff_reasons` with business-scoped stable IDs, access or transfer category, label, optional protected system code, author, version, creation/update and retirement times. Seed the existing choices. Validate current category and authority on write. Save the reason ID and label snapshot in new events. Retired choices remain readable only in authorized history. Only a system coverage command may move work into or out of recovery. Preserve that invariant using a protected code, never a user-entered label.

### Migration, fallback and rollback

1. Rehearse on a disposable copy. Record the old checksum, membership identities and generations, open callback owners and deadlines, invitation states, receipt keys, reason text and event counts. Preserve a restorable pre-change snapshot. The [initializer](../../backend/db/src/setup.ts) rejects drift and cannot perform the retained upgrade.
2. Prepare a versioned upgrade and matching fresh schema. Quiesce writers for cutover. Preserve invitation IDs, issuer, recipient, timestamps, role, original expiry and accepted receipt associations. Map withdrawn to revoked. Preserve legacy event text verbatim. Leave unrecognized historical labels read-only. Stop on duplicate live offers, unresolved identity or broken receipt linkage rather than guessing.
3. Verify counts and per-record invariants, constraints, repeated execution, replay and restart. Change the checksum only after successful verification. Switch readers and writers together to the new authority. Keep legacy JSON read-only for reconciliation until the rollback window closes. No dual writes or fallback to direct provisioning.
4. Roll back an uncommitted failure as a transaction. Before reopening writes, restore the matched snapshot and prior build if validation fails. After new writes, pause, reconcile new grants and revocations and use a forward repair or rehearsed data-preserving reversal. Never restore stale access or reset the developer volume to clear a checksum error.

### Handoff and external decisions

Phase 5 has not started. Continue using fixed reason choices until reason maintenance is implemented.

The local decisions above stand for development. WP07 must supply approved policy values, protected codes and platform audit visibility. WP09 must supply verified recipient proof, delivery, switching and privileged recovery. Verify first-Owner onboarding jointly. The business authorization matrix still needs independent review before release. See [integration gates](#dependencies-and-integration-gates).

## Phase 1 application foundation

The [application entry point](../../backend/application/src/index.ts) exports [changeMembership](../../backend/application/src/identity/membership.ts) and its [transaction interfaces](../../backend/application/src/identity/ports.ts). Phase 1 tested it in isolation. The API began using it in Phase 3.

1. Supply an authenticated actor, request key, expected version and membership edit. The transaction runner must verify the live session, lock the business and scope receipts to the business and actor.
2. Require a team and callback inventory. Check current Owner authority before looking up a receipt. A matching retry returns the original result even after the version advances. A reused key with different input or a stale new edit returns 409.
3. Match the roster to the business directory and run the existing domain planner. For a change, apply the domain transition to a copy and stage the updated state and receipt together. An unchanged edit saves only the receipt. It leaves the version and audit history untouched.

The [13 workflow tests](../../tests/unit/application-membership.test.ts) use a fake transaction runner. They cover access changes, invalid handoffs, restoration, no-ops, conflicts, rollback and retry after a lost reply. All 29 unit tests passed with `npm.cmd run test:unit`. All 40 focused acceptance and integration tests passed across eight files covering staff access, privacy, assigned work, ownership, team lifecycle, authorization, registered routes and schema. Lint, dependency boundaries and the WP01–02 review passed, including 11 browser tests.

The PostgreSQL drill and browser tests exercise the existing application. At that point the workflow still needed a persistent adapter to verify locking, atomic writes, session invalidation and import cleanup against PostgreSQL. Phase 1 changed no schema, route or UI.

## Phase 2 database foundation

- The [schema](../../backend/db/schema.sql) includes the WP03.2 upgrade after the unchanged Phase 0 SQL. The [upgrade runner](../../backend/db/src/setup.ts) checks source and target checksums, locks affected tables and commits the new checksum with the verified data. Normal startup still refuses mismatches. See the [one-time procedure](../../CONTRIBUTING.md#database-changes-during-development).
- [Invitation reads and writes](../../backend/db/src/invitations.ts) now use one relational store. Legacy withdrawals become revoked. Expired offers remain available for expiry history. Migration matches accepted receipts by member, request digest and invitation fingerprint. When the old grant is no longer current, its original generation cannot be reconstructed reliably. The receipt stays linked with a null generation and cannot authorize replay.
- Reasons are seeded for existing and new businesses. Task history retains its labels. The database resolves current transfer IDs, protects coverage and clears delegation on demotion or deactivation. Access and enquiry history remain in their existing formats. Delegation management, new invitation flows and dynamic reason selection are pending.
- [Nine storage tests](../../tests/integration/db/team-storage.test.ts) passed on disposable Docker PostgreSQL schemas on port 5441. They cover fresh and repeat installation, retained synthetic data, reconnect, drift, rollback, tenant isolation, delegation and reason history. The 138 existing Vitest cases, PostgreSQL drill, 11 WP01–02 browser cases and seven staff and lifecycle browser cases passed. No developer database was upgraded.

The normalized target SHA-256 is `4513e016c6ce4c633b0aa63dba628a6e883e3a11d47293e83a2464d368d43d49`. No new endpoint, membership workflow wiring or UI change belongs to this phase.

## Phase 3 roles and removal

The [member editor](../../frontend/src/features/team/StaffTeamPage.tsx) reads the Owner preview and requires a reason. [PATCH and team access](../04-engineering/API_SPECIFICATIONS.md#enquiry-and-access-rules) use the same [API adapter](../../backend/api/src/routes/membership.ts), [application workflow](../../backend/application/src/identity/membership.ts) and [PostgreSQL transaction](../../backend/db/src/operations.ts). PATCH callers must now send the preview version, access reason and request key. No schema change is required after Phase 2.

1. Lock the business and recheck its active status, live session family and Owner membership. Reauthorize before receipt lookup. Reject a reused key with different input. The same role or removal decision can be retried through either route. Preserve the original role and status projection while reading identity details from the current scoped directory.
2. Check the preview against the locked version and resolve the submitted access label to a current business reason. Ordinary edits cannot target Owners. Emergency revocation can cover new work but cannot revoke a replacement grant. Recovery uses a system reason and requires the current version.
3. Transfer open work once, preserving deadlines. Advance the affected grant generation, invalidate its sessions and import reviews and save assignment events, team history, access audit and receipt together. An unchanged edit writes only a receipt. Reactivation requires fresh login and leaves transferred work with its successor.
4. [API regression tests](../../tests/integration/api/callback-ownership.test.ts) inject receipt failure after the handoff on both routes, verify complete rollback and retry through both response formats. [Staff acceptance](../../tests/acceptance/staff-access.acceptance.test.ts) verifies rollback of six staged transfers. [Browser coverage](../../tests/e2e/staff-access.spec.ts) checks reason selection and a lost PATCH reply.

**Local verification.** All 151 unit, integration and acceptance tests across 27 files passed against the isolated test environment. The PostgreSQL drill and 19 Edge browser cases covering assigned work, Progress, staff access and team lifecycle passed. Both removal routes were raced against assignment. An intermittent logout warning was corrected by clearing the access-change screen after intentional logout when no CSRF cookie remains. The final browser run verified logout, Back and protection of a replacement session. Build, lint, dependency boundaries, strict checks of the touched TypeScript tests and delivery checks passed.

Phase 3 used the existing local access labels. Managed rules and delegated reason maintenance remain open.

## Phase 4 invitation lifecycle

The [application workflow](../../backend/application/src/identity/invitations.ts) coordinates [HTTP routes](../../backend/api/src/routes/invitations.ts) and the [PostgreSQL store](../../backend/db/src/invitations.ts). Phase 4 uses the Phase 2 schema unchanged.

- An active Owner invites by normalized email or inactive membership, with one pending offer per business and address. Issuing an invitation creates no account or access. The members page shows status and supports local resend and revoke.
- Owner writes require session authorization, CSRF, a request key and the current team version for issue or invitation version for resend and revoke. Resend atomically replaces the old ID. Revoked, expired and replaced IDs cannot grant access.
- From sign-in, choose **Review invitations** with matching local credentials. Select a business when several offers exist and explicitly accept the chosen ID. This also works for accounts active elsewhere. Acceptance does not switch workspaces or sign the recipient in.
- Under the business lock, recheck the recipient, issuer, business, expiry and seat policy before granting or reactivating membership. Record history and the receipt in the same transaction. A retry cannot restore a removed grant.
- The local default is 24 hours with no managed seat cap. Shorter deadlines persist. A new email waits for a matching identity. Delivery is simulated. WP07 owns managed limits and WP09 owns verified proof, delivery and account switching.

[API regression cases](../../tests/integration/api/invitations.test.ts) cover replay, concurrent acceptance, rollback, expiry, seat limits, restart and recipient isolation. [Browser cases](../../tests/e2e/staff-access.spec.ts) cover Owner actions and selection between businesses.

**Local verification** All 160 unit, acceptance and integration tests passed across 29 files. All 10 Edge staff access and team lifecycle cases passed. The three invitation cases passed again after sign-in changes. The WP01–02 review also passed its PostgreSQL drill and 11 browser cases. Build, lint and architecture checks passed. Vite warned about the 571 KB main bundle. These checks used isolated Docker test data. Independent acceptance remains open.

## Architecture & LLD alignment

Follow the [use-case decision rules](../04-engineering/ADR_001_MODULAR_MONOLITH.md#choosing-a-use-case) for subsequent workflows. Invitation delivery, reasons and grants remain in their respective tasks.

| Location | Current and planned responsibilities |
|---|---|
| `backend/api/src/routes/team/` | Validate HTTP input, authentication, business scope, CSRF where applicable and request keys. Map results to responses. Simple scoped lists may use narrow repository reads. |
| `backend/application/src/identity/` | Coordinate membership changes, removal, recovery, invite, resend, revoke, accept and reason maintenance. Define transaction, policy and audit interfaces as needed. Export through the public application entry point. |
| `backend/domain/src/identity/` | Keep eligibility, coverage, invitation validity and reason policy decisions independent of HTTP and SQL. |
| `backend/db/src/` | Supply scoped queries, constraints, locks, transactions and durable receipts. Keep adapter wiring outside the application package. |
| `shared/contracts/src/` | Define request, response and error schemas. Keep authorization and operational decisions on the server. |
| `frontend/src/features/team/` | Preserve `/app/settings/members` and `/app/settings/team` while consolidating views. Support explicit recipient review and refresh scoped data after access changes. |

- **LLD sources:** [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (atomic task handoff + deactivation, stale-version checks) and [05-rule-engine.txt](../04-engineering/lld-sources/05-rule-engine.txt) (role-scoped access & transfer reason rules).

## Review before implementation

Start with [the WP01–02 review and handoff](WP01-WP02-REVIEW.md). The member editor translates changes with [planMembershipChange](../../backend/domain/src/identity/membership-change.ts). Both edit paths must continue through [transitionMember](../../backend/domain/src/identity/team.ts) under the business lock. Keep callback handoff, assignment history and session invalidation atomic. The editor uses seeded access reasons until 03C and WP07 policy are available.

Keep local account creation distinct from delivery and acceptance of an invitation. Confirm email delivery and revocation with WP09 before closing the invitation case.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp03) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [x] **03A · Invitation lifecycle · F02.1** Completed locally with business-scoped invitations and status badges.\
  **Command / check** Exercise list, create, resend and revoke under `/v1/team/invitations`. Reuse `/review` and `/accept`. Test expiry, replacement, wrong recipient, acceptance replay and restart. Once [WP07](wp07-platform.md) `07B` limits are available, verify that raising invitation expiry limits keeps already-expired invites expired.\
  **Done when** Only the intended recipient can accept a valid invitation once. Prior receipts survive and revoked, expired and replaced invitations grant no access.

- [x] **03B · Roles and removal · F02.2–F02.3** Local workflow complete. Managed policy and independent approval remain open.\
  **Command / check** Exercise `PATCH /v1/team/members/:membershipId` and `POST /v1/team/access` with valid and invalid successors. Repeat emergency recovery and last-Owner denial.\
  **Done when** Transfer and deactivation commit together. Deadlines and history survive. Invalid requests change nothing, an Owner remains and the recovery path still works.

- [ ] **03C · Reason lists · F02.4** Store business access and transfer reasons separately. Preserve mandatory safety reasons.\
  **Command / check** As Owner edit access reasons. As delegated Manager create and retire a transfer reason, then attempt an access-policy edit.\
  **Done when** Roles can change only their permitted categories. Retired wording remains in authorized history and disappears from new choices. Staff privacy still passes WP02.

## Routes

Three reason routes remain planned. Direct POST to `/v1/team/members` is retired.

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/team/members`, `/v1/team/access` | `exists` | List memberships, roster, invitations, and unassigned work |
| GET | `/v1/team/invitations` | `exists` | List business invitations |
| GET | `/v1/team/reasons` | `planned` | List access and transfer reasons |
| POST | `/v1/team/access` | `exists` | Apply Owner access changes |
| POST | `/v1/team/invitations/review`, `/v1/team/invitations/accept` | `exists` | Recipient credential review and invitation acceptance |
| POST | `/v1/team/invitations`, `/v1/team/invitations/:id/resend` | `exists` | Create and locally resend business-scoped invitations |
| POST | `/v1/team/reasons` | `planned` | Add business reason choices |
| PATCH | `/v1/team/members/:membershipId` | `exists` | Send version, reason and request key. Supply a successor for planned removal with open work |
| PATCH | `/v1/team/reasons/:id` | `planned` | Edit or retire business access and transfer reasons |
| DELETE | `/v1/team/invitations/:id` | `exists` | Revoke a pending invitation |

## Proposed regression cases

These local case IDs extend [TC-F02.1–TC-F02.4](../06-planning/MANUAL_TESTING.md#wp03). Each scenario is pending. For denied writes compare state, membership, receipts and assignment events before and after. Record any required denial audit separately.

| Cases | Scenario and expected result |
|---|---|
| A01–A03 · TC-F02.1 | Invite a new email and an existing global user, then repeat a pending invite. Neither recipient gains early access. Only one current invitation exists per business and recipient. |
| A04–A06 · TC-F02.1 | Deny a wrong recipient, expired offer and replaced ID. Also verify revocation after reload and selection between pending invitations in different businesses. |
| A07–A10 · TC-F02.1 | Race two acceptances, retry a lost reply, raise expiry limits after expiry and revoke issuer authority. Expect one activation, authorized replay only, no revival and no unauthorized acceptance. |
| B01–B03 · TC-F02.2–F02.3 | Promote Staff, downgrade a Manager with open tabs and CSV reviews, then attempt removal without required coverage. Refresh permissions, clear restricted state and deny uncovered removal. |
| B04–B06 · TC-F02.3 | Hand off to a valid successor, exercise emergency backup and recovery, then try self-removal and last-Owner removal. Preserve deadlines and reject prohibited changes. |
| B07–B09 · TC-F02.2–F02.3 | Race transfer with removal, inject a failure mid-handoff and submit a stale edit. Verify one consistent assignment, full rollback and a conflict without partial writes on both mutation paths. |
| C01–C03 · TC-F02.4 | Owner adds an access reason. Delegated Manager adds a transfer reason but cannot edit access policy. An ordinary Manager cannot maintain either list. |
| C04–C08 · TC-F02.4 | Retire and rename reasons, attempt to retire a mandatory code, submit a foreign reason and revoke delegation while editing. Preserve old labels and reject invalid new selections. |

Use [isolated test setup](GUIDE.md#test-setup) and retain the [WP01–02 checks](WP01-WP02-REVIEW.md#verification-record). Extend [Staff access acceptance](../../tests/acceptance/staff-access.acceptance.test.ts), [membership decisions](../../tests/unit/membership-change.test.ts), [team lifecycle](../../tests/integration/api/team-lifecycle.test.ts), [callback ownership](../../tests/integration/api/callback-ownership.test.ts) and the [PostgreSQL drill](../../tests/integration/db/business.postgres.mjs). Run [team](../../tests/e2e/team-lifecycle.spec.ts), [Staff access](../../tests/e2e/staff-access.spec.ts) and [assigned work](../../tests/e2e/assigned-work.spec.ts) browser regressions separately where the focused runner does not include them. Keep the new WP03 results distinct from prior WP02 evidence.

## Browser acceptance

- [ ] **Owner** Invite a fictional Staff recipient in **Team & Roles** and reload → The invitation shows Pending.
- [ ] **Owner and recipient** The Owner resends locally. The recipient retries the old ID, then accepts its replacement twice → The old ID fails. Exactly one membership appears and the badge shows Accepted.
- [ ] **Owner and recipient** Revoke a second invitation and try to accept it → Revoked persists after reload and access is denied.
- [ ] **Delegated Manager** Create **Shift cover**, use it for a transfer and retire it → Existing history retains the wording. New transfers cannot select it.
- [ ] **Owner** Preview one open task, choose an eligible successor and deactivate the original assignee → Tasks shows the successor and original deadline after reload.
- [ ] **Access denial** Attempt last-Owner removal, a handoff to inactive Staff and a Manager edit of access reasons → All three are blocked without writes.
- [ ] **Cleanup** Sign out and switch to fresh fixture identities → No old invite or membership carries into the next run.

## Manual QA steps

1. Log in as **Owner**, open **Team & Roles**, invite a fictional Staff email, and reload—confirm the invitation shows `Pending`.
2. Resend locally. Check that the old ID fails through the API. Review the replacement from sign-in and retry acceptance with the same request key. Verify a single membership.
3. Send a second invitation, revoke it as Owner, and try accepting it as the recipient—confirm access is denied.
4. As delegated **Manager**, create transfer reason `Shift cover`, use it on a callback transfer, then retire it—confirm old history keeps it while new transfers cannot select it.
5. As **Owner**, preview open tasks on a Staff member, choose an eligible successor, and deactivate the original Staff member—confirm tasks and deadlines stay on the successor after reload, and verify last-Owner removal is blocked.

## Evidence & sign-off

**Local completion** requires all three task outcomes, the regression cases, migration and restart evidence, and updated documentation. **Final approval** also requires recording applicable WP07 and WP09 integration results on the review build and collecting the three decisions below. A local delivery simulation cannot establish email, OTP or MFA readiness.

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
