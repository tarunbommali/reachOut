# ReachOut API specifications

[Feature register](../../FEATURE_LIST.md) · [Build order](../../PROGRESS.md) · [PostgreSQL](DATABASE_DESIGN.md) · [Route registration](../../backend/api/src/server.ts)

## Registered routes

The application serves 47 versioned operations. Use the running schema for exact request fields, allowed values and response shapes. The count includes the schema endpoint itself. Its response describes the other 46 operations. The unversioned health check is separate. The route inventory test checks this list against Fastify. Product plans and pending approvals belong in the linked register and build order.

| Method | Path | Access and result |
|---|---|---|
| GET | `/v1/openapi.json` | Public OpenAPI 3.1 document |
| POST | `/v1/auth/signup` | Name, email, password and `businessName`. Creates a business, owner and session. Returns 201. |
| POST | `/v1/auth/login/businesses` | Verify credentials and list active business memberships for workspace selection. |
| POST | `/v1/auth/login` | Email and password. Returns user and CSRF token. |
| POST | `/v1/auth/refresh` | Refresh cookie and CSRF token. Rotates the session after checking current access. |
| POST | `/v1/auth/logout` | CSRF token. Revokes the presented refresh session and clears cookies. Returns 204. |
| GET | `/v1/auth/me` | Current signed-in identity, business, role and permissions |
| GET | `/v1/team/members` | `team:read`. Check active status, role and `reviewOnly` before offering a successor. |
| GET | `/v1/team/invitations` | Owner invitation history, current status, version and deadlines for this business |
| POST | `/v1/team/invitations` | Owner issues a local invitation with email or inactive member ID, role, team version and request key. Returns 201 and the invitation ID. |
| POST | `/v1/team/invitations/:id/resend` | Owner replaces a pending invitation. Requires invitation version and request key. |
| DELETE | `/v1/team/invitations/:id` | Owner revokes a pending invitation. Requires invitation version in the JSON body and request key. |
| PATCH | `/v1/team/members/:membershipId` | Owner with `team:write`. Send `version`, `reason`, an `idempotency-key` header and a change to `role` or `status`. Supply `successorId` for planned removal with open work. Restoring access requires a fresh login. |
| GET | `/v1/dashboard` | Scoped callback summaries with `dueAt` and business `timezone`. The screen computes visible due and overdue counts. |
| GET | `/v1/leads` | Visible callbacks with lead identifiers |
| GET | `/v1/leads/:id` | Scoped callback detail by lead UUID |
| GET | `/v1/enquiries/:id` | Scoped callback detail by enquiry UUID |
| GET | `/v1/enquiries/:id/timeline` | Visible enquiry timeline |
| GET | `/v1/tasks` | Visible callback summaries |
| GET | `/v1/tasks/:id` | Scoped callback detail by task UUID |
| GET | `/v1/tasks/:id/history` | Owner or Manager only. Returns assignment history. |
| POST | `/v1/tasks` | Owner or Manager. Creates a lead, enquiry and assigned callback atomically. Returns 201 and a task receipt. |
| PATCH | `/v1/tasks/:id` | Owner or Manager. Transfers a callback and records its new version. |
| GET | `/v1/employees` | `employees:read`. Lists stored business drafts. |
| POST | `/v1/employees` | `employees:write`. Submit a fresh UUID as `id` and a `hire` object with name, role, mode, language, natural and brief. Returns the saved draft. |
| PUT | `/v1/employees/:id` | `employees:write`. Send the full draft with matching ID and current revision. Returns the saved revision. |
| POST | `/v1/employees/:id/staff-test` | Employee write permission and CSRF. Verify the assigned Plivo number, then consume the confirmation to call the configured staff destination using the saved revision. |
| POST | `/v1/employees/:id/chat` | `employees:read` and CSRF. Submit a message to a saved employee. Responses use text matching. No external action or call is executed. |
| GET | `/v1/enquiries` | Business enquiries scoped to the current membership. Only owners receive the wallet balance and reserved amount in paise. |
| POST | `/v1/enquiries/actions` | Apply a scoped enquiry action with a request key |
| POST | `/v1/enquiries/stop-status` | Look up stop evidence with the original request key |
| POST | `/v1/leads/search` | Search the current user’s pipeline |
| GET | `/v1/leads/context` | Current lead permissions and import summary |
| GET | `/v1/leads/records/:id` | Authorised enquiry timeline by reference |
| POST | `/v1/leads/preview` | Manager only. Check for matches and contact restrictions |
| POST | `/v1/leads` | Manager only. Save a reviewed lead with a request key |
| GET | `/v1/leads/imports/files/:kind` | Download the import template or example |
| POST | `/v1/leads/imports` | Manager only. Review CSV rows before saving |
| GET | `/v1/leads/imports/:id` | Read the signed-in manager’s current review or saved summary |
| PUT | `/v1/leads/imports/:id` | Recheck edits against the current review revision |
| DELETE | `/v1/leads/imports/:id` | Discard an import review |
| POST | `/v1/leads/imports/:id/commit` | Commit selected rows once with a request key |
| POST | `/v1/tasks/:id/reschedule` | Change a visible callback using oldDue and newDue with a request key |
| GET | `/v1/team/access` | Owner roster, invitations, masked work and recovery inventory including callbacks |
| POST | `/v1/team/access` | Owner actions with `version` and request key, including `changeRole`, `remove`, `emergency` and `recover` |
| POST | `/v1/team/invitations/review` | Return an array of eligible offers for the proven local recipient. Optionally filter by `invitationId`. |
| POST | `/v1/team/invitations/accept` | Accept with recipient credentials, invitation ID and a request key |

The current platform role can authenticate. Platform management is planned. See [package contracts](#package-contracts) for the remaining workflows and [platform access](REACHOUT_LLD.md#platform-access) for authority checks.

## Session and write rules

Use JSON and send session cookies. After signup, login or refresh, retain the returned `csrfToken`. Send it as `x-csrf-token` for authenticated writes, refresh and logout. Respect the allowed browser origin. The server resolves the current user and business from the session. Requests cannot choose a tenant by supplying a business ID. A signed access token must belong to an active session family. Logout or revocation removes access, including after a staff member rejoins.

For callback creation and transfer, send an `idempotency-key` of 8–100 characters. Retry only the same operation with that key. A successful receipt contains the task ID and version. On a conflict, reload before a new decision.

- Create with `name`, `purpose`, `dueAt` as a UTC timestamp ending in `Z` and `assigneeId` from the business membership list. Optional fields are `phoneLast4` and `privateNote`.
- Transfer with `assigneeId`, `expected_version` and an allowed `reason`. Staff can read only current assignments. Manager notes and transfer details stay private. Refresh open views after reassignment or loss of access.

## Enquiry and access rules

- [The PostgreSQL schema](DATABASE_DESIGN.md#installed-schema) separates pipeline references for `/v1/leads/records/:id` from callback UUIDs. A former assignee or foreign business gets 404 on inaccessible detail. Staff cannot read supervisor history.
- **Eligibility.** Use an active Manager or sales Staff membership in this business. Exclude the departing member, Owner, review-only, disabled and foreign accounts. Both member routes require a valid successor for planned removal of a member with open work. Moving to review-only also requires coverage. Invalid coverage returns 409 without partial changes.
- **Invitations.** Owner routes require `team:invitations:manage` and current business scope. Send CSRF and an 8–100 character `idempotency-key` on writes. Creation uses the team preview version, exactly one of `email` and `memberId`, and a role of `manager`, `representative` or `reviewer`. Resend and revoke use the invitation row version. The returned mutation receipt contains `invitationId`, the new team `version` and a message. Use GET to refresh row versions. The former direct member POST is unregistered. Team access rejects invite and withdraw.
- **Recipient selection.** POST credentials to review, choose a specific offer, then send the same credentials, its `invitationId` and a fresh request key to accept. Acceptance returns a receipt and requires a fresh sign-in. Retry uncertain requests with unchanged data and the same key. Closed or mismatched offers cannot grant access. This local flow sends no email. WP09 owns verified delivery, identity proof and workspace switching.
- **Member edits.** Use the Owner preview from `GET /v1/team/access`. Send its business `version` and an 8–100 character `idempotency-key` header. PATCH and the `changeRole`, `remove` and `emergency` actions require a current business access reason. Choose one of the [supported labels](../../shared/contracts/src/team.ts). Recovery uses its system reason. PATCH accepts `MANAGER` or `STAFF`. Use `changeRole` for review-only. Restore access separately from role changes. No staff edit can target an Owner.
- **Retries.** PATCH returns a member view and POST returns a version and message. Equivalent changes share one receipt across routes. After checking the live Owner session, retry the exact input and key to obtain the saved decision. A different input under the same key, stale version or retired reason on a new request returns 409. Malformed requests return 422. Unchanged edits save a receipt without changing access, team version or audit.
- **Emergency.** The Owner can revoke immediately through `POST /v1/team/access`. An older preview can cover newly arrived work, but cannot revoke a grant changed since that preview. A valid configured backup takes over. Otherwise the work enters recovery. Supervisor callback detail then includes `inRecovery: true`. Normal transfer and reschedule are unavailable. Use the Owner’s `recover` action with an eligible `successorId` and the current version.
- **Access loss.** Role and status changes revoke existing sessions. A revoked signed session returns 403 for protected work. Missing authentication or an invalid refresh returns 401. Restoring membership cannot revive old credentials.
- A Manager handles manual entry and CSV review. Recheck the review revision before committing selected rows. The Owner manages team access. Invitation review and acceptance check the recipient’s own credentials separately. Retrying the same acceptance key returns the saved receipt only while the grant is still current. These local checks do not send email or verify a production OTP.
- Use the same `idempotency-key` and unchanged input for retries of enquiry actions, manual saves, import commits, `POST /v1/team/access`, invitation acceptance and rescheduling. Retry a member PATCH with its original key and version. Look up an uncertain stop using its original key and stop action.
- Send `oldDue` and `newDue` for rescheduling. The Owner, Manager or current eligible assignee can request a change. Re-read a conflicting deadline before deciding again. A booking intent can hold or confirm local state. No calendar provider is invoked.

## Contract sources

[Auth and team](../../backend/api/src/routes/auth.ts) · [Enquiries and access](../../backend/api/src/routes/enquiries.ts) · [Assigned work](../../backend/api/src/routes/assigned-work.ts) · [Employees](../../backend/api/src/routes/employees.ts) · [Shared schemas](../../shared/contracts/src) · [Route inventory test](../../tests/integration/api/route-inventory.test.ts)

## Package contracts

Use the [feature register](../../FEATURE_LIST.md) for permissions and scope and the [package order](../../PROGRESS.md#work-packages-in-build-order) for implementation. Follow the links below for the exact method and path proposals. Each package's Routes table is the working list of proposed operations. Only [registered routes](#registered-routes) are available now. Existing handlers may cover part of a case. Do not infer a working integration from a route name.

| Package and routes | Caller and input | Observable result and failure to check |
|---|---|---|
| [WP01](../work-packages/wp01-verify-progress-snapshot.md#routes) | Manager opens Progress, Staff tries a deep link | Read-only snapshot for authorized roles. No new endpoint. |
| [WP02](../work-packages/wp02-callback-privacy.md#routes) | Supervisor transfers by version and request key. Owner supplies coverage when removing access. | One change and event per callback. Stale writes return 409. Recheck access on replay. Keep deadlines and hide private fields from Staff. |
| [WP07](../work-packages/wp07-platform.md#routes) | Authorized platform role selects business, policy version, change and reason. | Masked audit and counts. Deny wrong environment, self-promotion and suspension without a safe stop path. |
| [WP03](../work-packages/wp03-team.md#routes) | Owner selects recipient, role, invitation or transfer target. Recipient proves identity. | One membership per business and user. Reject stale invitations, invalid backup and unassigned obligations. |
| [WP04](../work-packages/wp04-business.md#routes) | Platform Admin controls locale availability. Business role selects profile, language, offer and version. | Return setup blockers separately. Reject disabled locales, conflicting offers or another business ID. |
| [WP05](../work-packages/wp05-leads.md#routes) | Manager supplies source, person, phone, purpose and reviewed match. Staff reads allowed results. | One scoped intake receipt, separate household histories and preserved stops. Closure must account for open work. |
| [WP06](../work-packages/wp06-employees.md#routes) | Owner or Manager supplies employee ID, fixed mode and expected revision. | Return saved revision or conflict. Reading history requires current access. Draft changes cannot start calls. |
| [WP08](../work-packages/wp08-billing.md#routes) | Owner reads plan, balance and documents or sets a permitted limit. | Show posted, held and available amounts with period and unit. Reject excessive limits. No payment initiation here. |
| [WP09](../work-packages/wp09-access-imports.md#routes) | User submits sign-in proof and selected business. Privileged roles supply fresh MFA. Manager submits reviewed CSV selection. | Rotate scoped session or deny. Require separate recovery approval. Revalidate file limits, expiry, matches and permissions on commit. |
| [WP10](../work-packages/wp10-protection-bookings.md#routes) | Authorized staff supplies evidence, destination and purpose, or a verified appointment and slot. | Durable stop, booking hold or confirmed result with its own evidence. Resolve uncertain outcomes before another attempt. |
| [WP11](../work-packages/wp11-llm-chat-tools.md#routes) | Authorized tester submits a turn under a saved revision, permitted tools and scoped session. | Return answer, clarification, handoff or proposed action. Separate confirmation from execution. Store evaluation status per language and revision. |
| [WP12](../work-packages/wp12-reporting-ops.md#routes) | Permitted reporting role selects time range and filters. Operations selects environment, incident or service. | Masked totals trace to authorized facts. A retry targets one failed delivery. Unknown health stays visible. |
| [WP13](../work-packages/wp13-payments-finance.md#routes) | Owner chooses accepted terms, order and currency. Finance reconciles provider evidence. | One verified settlement per payment. Redirects settle nothing. Match provider-managed refunds without a refund initiation command. |

### Deferred contracts

- **Integrations** · F18.26 and F12.1 need a verified business connection, approved scopes, revocation, an external event identifier and an unknown-result lookup. Do not treat a saved connector setting as authorization.
- **RAG** · F18.24, F07.2 and F07.6 need source submission, ingestion progress, version approval, employee assignment, permission-filtered retrieval, citations, withdrawal and evidence-based outcomes. Follow the [knowledge stages](../../FEATURE_LIST.md#72-business-knowledge).
- **Voice** · The [voice group](../../PROGRESS.md#deferred-packages) requires separate inbound, Instant and Bulk checks. Pin the line, approved release, language and consent decision. Reconcile attempts, holds, handoffs and final results even when events arrive late or twice.

### Contract review

Before implementation, confirm whether a registered operation can meet the case. When an operation is missing, resolve its method, path and owner in the existing package. Identify any missing steps, including OTP verification and enrollment, proposal confirmation, calendar status lookup and refund matching. Avoid adding a parallel command that writes the same fact.

1. **Authority** · Define the caller, grant, session, tenant, CSRF or provider verification, accessible fields and denied role. Check platform authority before accepting a target business. Check customer verification independently of staff sign-in.
2. **Request** · Specify required and optional fields, IDs, validation, limits, units, time zone, pagination, revision and retry key. Include one valid and one rejected example for the specific task when implementing it.
3. **Result** · Document success, empty and pending states, redacted fields and durable receipt. For planned APIs distinguish unauthenticated (401), forbidden (403), hidden or absent (404), stale or conflicting (409), invalid (422), throttled (429) and temporarily unavailable (503). Use the actual handler and schema for existing responses. A timeout is not proof that a write failed.
4. **External effects** · Check event signature, time, environment and account before processing. Deduplicate stable event IDs. Persist the decision and receipt atomically. Verify final state with the provider. Limit retries, suppress secrets and private content in logs, and keep unresolved work visible.
5. **Promotion** · Implement request and response validation, authorization, persistence, UI and tests together. Once registered, move the operation to the live inventory, update every package reference and verify OpenAPI and the [case evidence](TESTING.md#case-evidence).

### First chat workflow

Today the employee chat handler matches saved text. For WP11, select a saved revision, check the permitted model and variables, submit a turn and follow up in the same business session. Revoke a grant mid-conversation and repeat. A proposed write needs explicit confirmation and a single result receipt. A stop ends sales activity. After the deferred knowledge and connector checks, repeat with an approved source, a withdrawn source and an unavailable tool before [chat acceptance](../06-planning/MANUAL_TESTING.md#chat-acceptance). Text evidence does not approve speech, publication or telephony.
