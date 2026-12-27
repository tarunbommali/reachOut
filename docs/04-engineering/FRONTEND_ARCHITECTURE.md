# Frontend architecture

[Roadmap and progress](../../PROGRESS.md#work-packages-in-build-order) · [Call design](SYSTEM_DESIGN.md#how-a-call-works)

The [active router](../../apps/web/src/app/router.tsx) uses email and password, public signup and one active business. Dashboard, Leads and Tasks use the same signed-in callback data. The pipeline loads enquiry references. Managers can add leads and review CSV files. Staff see assigned work. Access loss clears restricted details and reviews. Team, AI Employees, local bookings and stop checks also use the session. See [access rules](../../FEATURE_LIST.md#phase-1-access-today).

Use Vite, React Router and TanStack Query. Load screens as needed. Validate form values with shared Zod contracts and repeat every permission and business check on the API. Show a submitted action as pending until the server returns evidence.

**Employee access.** Follow [current permissions](../../FEATURE_LIST.md#current-access-and-planned-roles). Test chat uses employee read access. Training uploads and connector edits need write access. Show saved, authorized and running as different states. For the planned roles, hide unauthorized actions and enforce each request on the server. Clear cached employee data, citations and pending confirmations when business or access changes.

**Phase 2 routes.** [Employee screens](../../apps/web/src/features/employees) use `/app/employees`, `/app/employees/new` and `/app/employees/:employeeId/:section`. Owners and managers load the directory from the [employee API](API_SPECIFICATIONS.md#registered-routes). Creation waits for a saved record before opening Overview. Edits save automatically. On conflict the editor offers retry or reload. Sign-out attempts to save pending edits first.

## Platform console

The current router shows placeholders for Overview, Businesses and Plans. Payments is a sample print preview. [Target screens](../03-design/UX_DESIGN.md#31-business-billing-and-platform-routes) use platform permissions independently of the business menu. F18.21 manages identities and F18.22 controls grants. Operations owns Health and Incidents (F18.31–F18.32). Finance reviews Subscriptions, Wallets and Invoices (F18.28–F18.30). Clear restricted data when access changes.

## What belongs where

**API migration.** Keep the list, hire, full-draft save and local chat contracts while moving one tab at a time to the [phase contracts](API_SPECIFICATIONS.md#package-contracts). Preserve the expected revision across full and partial edits. Read local employee and team lists as arrays. Use `items` and `nextCursor` for proposed paginated lists. Send the current CSRF token on authenticated writes. Handle the local message and the [planned error envelope](API_SPECIFICATIONS.md#contract-review). Reload on a revision conflict. For a 202, follow the returned job or operation reference before showing success. For the [first real chat](API_SPECIFICATIONS.md#first-chat-workflow), keep the server session ID, display streamed text, recover history after disconnect and open citations only after a fresh access check. Distinguish an empty employee list from a failed workspace lookup. Show an explicit failure and preserve unsaved edits. Use the original operation key to verify an uncertain stop. Source labels alone cannot establish a verified passage.

| Area | Responsibility |
|---|---|
| [App shell](../../apps/web/src/app/router.tsx) | Session, navigation, routes and account changes. Hide unavailable actions. The API checks access again. |
| [Features](../../apps/web/src/features) | Keep each screen, its state and its user actions together. Reuse existing dashboard, team, leads, tasks and calls features. Split out a new feature only when it has its own workflow. |
| [Shared API](../../apps/web/src/shared/api/client.ts) | Use typed requests and responses from [contracts](../../packages/contracts/src). Handle errors, timeouts and safe retries consistently. |
| [Shared UI](../../apps/web/src/shared/ui) and [styles](../../apps/web/src/styles) | Reuse buttons, fields, notices and layout. Use shared colors, spacing, typography and focus styles in light and dark modes. |
| Server and worker | Own permissions, prices, availability, stops, saved outcomes and provider credentials. The browser sends the user’s request and shows the verified result. |

## Feature folders

The [current features directory](../../apps/web/src/features) has eight folders. Folder names tell us where the current UI lives. The [roadmap](../../PROGRESS.md#work-packages-in-build-order) also names smaller pieces of work such as `auth` and `rbac`. Those names describe responsibilities. They do not require moving files or creating a directory for every row.

```text
features/
├── calls/        Booking and time selection
├── dashboard/    Today’s work, callbacks and help requests
├── leads/        Add leads, import CSV, pipeline and timeline
├── pages/        Existing admin and preview screens
├── project/      Internal project snapshot
├── stops/        Do-not-call controls
├── tasks/        Assign and track work
└── team/         Staff access and invitations
```

## Screens by phase

Keep [Platform Admin](../../FEATURE_LIST.md#platform-admin-by-phase) and [Business Admin](../../FEATURE_LIST.md#business-admin-by-phase) in separate navigation contexts. Show global or route limits in the platform console. Business settings show the approved range and the current value for the selected business. Hide other businesses’ choices. Restrict gateway and finance actions to the applicable grants. Recheck server authority on every save.

Use the [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) to choose navigation and actions. Show representatives assigned records without private transfer details. A Reviewer can open masked results and flag a dispute. Keep approval and correction actions separate. Callers use the phone without a workspace account. Never carry a previous role’s records or controls into a new session or assignment.

**First chat workflow.** Keep Test chat inside the employee detail route. The current screen sends ten recent messages at most. The planned agent must use authorized session history and clear it on a fresh chat, employee change or lost access. Show the verified calendar result separately from lead synchronization. Keep partial text from implying that a booking succeeded. Follow the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance).

**Knowledge in Phase 4.** The existing view shows title and type. [Stage 3](../../FEATURE_LIST.md#72-business-knowledge) adds the supporting passage, version and location. In Stage 4 show background imports, failed steps and retries. Reuse one business library from Training. Key source details and preview state by business, employee revision, document version and audience. Track processing independently from approval. Invalidate search results and citation previews on revocation or replacement. The current local note upload cannot represent the planned [business knowledge library](../../FEATURE_LIST.md#72-business-knowledge).

A group may serve several [features](../../FEATURE_LIST.md). Use the linked phase for each ID and its [manual check](../06-planning/MANUAL_TESTING.md). Reuse existing screens where the user can complete the task there.

Follow the [workspace navigation map](../03-design/UX_DESIGN.md#workspace-journey). Keep AI employees separate from Team accounts. Reuse Leads for Pipeline and List, Calls for Conversations and Reports for Performance. Carry the selected business, enquiry, call and assistant version through authorized views. Restore filters on return and clear them on a business change. Check the V1 calling modes separately from later Developers controls by the [release checks](../../FEATURE_LIST.md#required-workspace-flow).

| Phase | Feature groups | Where to look and what to verify |
|---|---|---|
| [1](../../PROGRESS.md#phase-1) | `auth`, `rbac`, `workspace`, `team` | Sign-in and sessions currently live in [app](../../apps/web/src/app). Role-based access control (RBAC) determines visible actions. The server checks every request. Team shows [Resend delivery](INTEGRATIONS.md#staff-email-through-resend) separately from invitation acceptance. Verify the invited email by OTP and require explicit acceptance. Show pending, expired, replaced and failed states. Enforce access changes even if email fails. Clear private data when access changes. Check switching, lost access, removal and recovery. |
| [1](../../PROGRESS.md#phase-1) | `business`, `admin`, `audit`, `privacy`, `permissions` | In Providers, Platform Admin manages F18.19 provider settings and F18.20 changes. Preview affected records, show [masked readiness](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) and restrict verification to Operations. Keep unapproved options disabled even when cheaper. Let platform administrators manage F18.8 limits, F18.9 source and reason rules and the [language catalog](../01-product/PRD.md#calling-language-settings). Managers select business languages and a default. Show profile, setup blockers, ownership, suspension and service health. Keep audit and privacy decisions restricted. Separate permission, refusal, complaint and restoration states. |
| [1](../../PROGRESS.md#phase-1) | `stops`, `tasks`, `leads`, `dashboard` | Keep stop controls reachable. Show shared-phone matches, corrections and closure without exposing another person. Show the same owner, deadlines, booked demo and remaining work across views. Separate CSV preview from the saved receipt. Verify transfer history, list and stage counts, timeline and daily tasks after reload. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | `employees` · directory, hire, overview, mode and settings | Keep employee identity, original hire and revision separate. Save the current configuration and history together. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | Instructions, Model and Test chat | F18.23 and F18.10 govern available models. Use one text model adapter. Bind each session to a business, employee, revision and language. Measure first response, total time, tokens and cost. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | Knowledge and sources | F18.24 bounds source and indexing choices. Use metadata filters and approved search results. Track source and chunk versions. Test keyword retrieval before vectors and hybrid search. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | Tools, Actions and staff escalation | F18.25 controls the tool catalog. Use typed tools with server-side permissions, confirmation, idempotency and durable receipts. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | Workspace connections and employee grants | F18.26 sets available connectors and scopes. Keep credentials server-side. Pin allowed tool names and schemas. Check revocation at execution. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Memory and Outcomes | Bound retrieval, tool calls, retries and spend. Keep business, conversation, customer and action records separate. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | Versions and test results | Store versioned cases, expected results and redacted evidence. Invalidate affected approvals on change. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | Voice and browser speech tests | F18.27 defines available voices. Stream recognition and synthesis around the text workflow. Cancel interrupted playback and unconfirmed actions. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Phone | `routes`, `admin`, `calls`, `voice` | Separate managed number status, supplier funding, route approval and F18.12 template availability. Show ready language choices, verification limits and missed calls. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Bookings | `bookings`, `messages`, `attendance`, `history` | Booking currently lives in calls. Show shared availability and optional message status separately. Separate booking changes, attendance, masked history and call review. Keep an uncertain calendar hold visible. Separate tests from live outcomes. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | `admin`, `callbacks`, `eligibility`, `dispatch`, `retries` | [Instant leads and Bulk campaigns](../../PROGRESS.md#phase-10) use the selected employee and permit only matching modes. D19 shows campaign review and control. F18.13 sets route limits. F11.9 previews narrower business choices. Extend the agenda with purpose, time, permission, exclusions, pause, reschedule and cancel. Show “Checking call status” and prevent redial for uncertain results. Show open and resolved purposes, the pause reason and next eligible retry time. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Usage | `admin`, `billing`, `plans` | Finance applies approved F18.16 terms. Owners view the accepted terms. Managers set lower spending limits. Show available, reserved, used and released minutes, low balance, plan dates and seat limits. Distinguish low allowance from a hard spending limit. Show actual duration and billed units under the accepted term. When Flex is approved show posted, held and available INR, daily spend and warnings. Keep the owner’s recharge separate from monthly checkout. Show the effective date and seat impact before a model change. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Checkout | `admin`, `invoices`, `payments` | Platform Admin selects the checkout provider. Only Operations verifies the F18.17 connection. The owner sees checkout and status. Offer printable invoices and receipts. Show the owner the invoice and hosted checkout. On return, show the saved payment status. Offer **Check status** while pending. Enable retry only after verified failure. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Renewals | `admin`, `subscriptions`, `refunds`, `reconciliation` | Finance verifies F18.18 grace rules and payment evidence. Owners see the actual cutoff. Show renewal, grace and cancellation dates. Allow cancellation withdrawal before cutoff. Show provider refunds read-only. Restrict unmatched payment review to finance. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) | `admin`, `outcomes`, `reports`, `events`, `alerts` | F18.14 and F18.15 protect measurement rules, delivery limits and urgent alerts. F15.1 handles optional summaries. Replace previews with authorized data. Show unknown purchases separately. Match filtered totals to details. Compare original assignments, sample sizes, quality and cost. Separate delivery history, retry and notification settings. |

Recheck F18.1 service totals and F18.6 audit views when billing becomes available. Platform access never grants customer history.

The [internal progress snapshot](../../apps/web/src/features/project/progress.ts) has 122 entries in [work-package order](../../PROGRESS.md#work-packages-in-build-order), including 32 deferred features. Use the [register](../../FEATURE_LIST.md) for titles and statuses. Run `node scripts/delivery.mjs --check` and [TC-WP01](../06-planning/MANUAL_TESTING.md#wp01) after register changes. Keep the generated file read-only. Owners and Managers can open `/app/progress`. Only Owners can open `/app/assignments`. See [release evidence](../06-planning/PROJECT_STATUS.md#browser-regressions) for the snapshot check after edits. Team & Roles allows Owner changes and Manager viewing. Keep a denied link distinct from a missing route or an empty page.

**Local to production.** Keep the sign-in shell and use the server’s current user, business and permissions for navigation. Replace the password step with email verification when ready. Clear cached records, drafts and stale menus on account change, business switch, logout or lost permission. Prove this across tabs. Use separate browser profiles to test different people.

**Sign-in (D11).** Use one flow for [email OTP, app MFA and recovery](../../FEATURE_LIST.md#sign-in-by-role). Follow the server’s next step. Keep codes and pairing data out of persistent browser storage, analytics and URLs. Clear them when leaving a step. On promotion or workspace switch, wait for required MFA before loading privileged fields. Losing a role or resetting MFA clears affected sessions and cached data.

**Production screens.** Exclude the demo account picker, simulated calls, sample records and test controls from the product build. Show actual data or a clear empty, pending, failed or unavailable state. For F08.1, F08.2, show real draft answers and approved staff results separately. Never show an action as completed from preview text.

**Settings and forms.** Follow the [admin controls](../05-operations/CONFIGURATION.md#who-controls-each-setting). F18.8 supplies invitation and import limits. F02.4 separates access and transfer reasons. F04.7 and F04.8 supply sources and purposes across forms. F12.1 and F11.9 supply different time choices for demos and callbacks. Display the current business time, affected records and exact expiry. Refresh after a policy change and explain stale choices. Keep historic labels readable.

Use one language source for setup, lead entry, CSV review, scripts and calls. After a business switch, reload its selection. Recheck changes in open tabs. Historic filters include retired choices. The current local [contract](../../packages/contracts/src/index.ts) still limits entries to Telugu and Hindi.

## Example · Booking a demo

1. Load available slots from the API. Display the date, time and time zone. Validate required fields and make errors readable beside the field.
2. Submit the selected slot and record version with a unique request ID. Reuse that ID if the same request needs to be checked again. Disable duplicate submission while it runs.
3. Show **Confirming** while the calendar is pending. On timeout, look up the saved booking. If the slot was taken, refresh the choices. Show **Confirmed** only after the server verifies the calendar reference.
4. Refresh the enquiry, calendar and work list. Keep an unrelated fees callback visible. A reload must show the same outcome.

## When a record changes during an action

Follow the [server decisions](REACHOUT_LLD.md#when-two-actions-compete). If another person already claimed a task, refresh the owner and deadline. If access was lost, clear the record. When the result is unknown, check the original request before offering another action. A delivery retry must identify the failed recipient and leave the original business action alone.

### WP02 callback views

- Show only eligible active teammates as assignees. The Owner can select a successor in the member editor. Team access shows the work preview, emergency option and recovery queue.
- Use visible enquiry and callback rows to calculate the dashboard. Compare absolute callback deadlines with the current instant. Calculate today in the business timezone. Overdue work stays overdue after midnight. Refresh active callback views every five seconds and on return.
- Clear restricted editors and cached details when access changes. Reject late replies belonging to another session. Back, reload and saved links must recheck access. A stale tab must leave a replacement login intact. See [browser evidence](../06-planning/MANUAL_TESTING.md#wp02-regressions).

## Shared behavior

- Keep draft input in the form and saved data in the query cache. Scope that cache by business, session, role and record. Clear it on logout or access change. Ignore old responses after switching accounts.
- Start with ordinary HTTP requests. Refresh active work on return to the tab and after changes. Clear the query cache on session expiry and return to sign-in. Use a live event stream only where delay matters. After reconnecting, fetch the latest record before showing success.
- Show distinct loading, empty, failed, offline, stale and access-denied states. Never keep restricted information on screen during a failed permission check. Show a pending stop until the server confirms it.
- Keep provider keys, private transcripts and raw model output out of browser storage, URLs and analytics. Render customer text as text. Never execute a model suggestion in the browser.
- Check keyboard use, screen-reader labels, focus after errors, Telugu and Hindi text, mobile widths from 360 px and desktop. Test denied roles, refresh, duplicate clicks, failed requests and reconnection against the same API and database build.
