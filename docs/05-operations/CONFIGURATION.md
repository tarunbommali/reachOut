# reachOut

Use the [Phase 1 catalog and policy routes](../04-engineering/API_SPECIFICATIONS.md#package-contracts) for platform defaults. Later phases add approved models, tools, voices, spending and reporting limits. Business settings stay within those limits. Only return masked provider readiness. The [current session contract](../04-engineering/API_SPECIFICATIONS.md#session-and-write-rules) uses `reachout_access`, `reachout_refresh` and `reachout_csrf`. Keep tokens out of logs.

## Local setup and configuration

**V1.0 · Proposed design · India**

Configure calling languages in [Platform admin](../01-product/PRD.md#calling-language-settings) and business settings. Keep provider credentials separate. Capability evidence for a test account cannot enable a production line. Telugu, Hindi and the 1/2/0 menu below are pilot examples.

Enable settings only for the [current feature](../../PROGRESS.md#phases) in its approved environment. Separate local, staff test, pilot and payment credentials. Block an affected integration when its configuration is missing. Check provider health, spend, worker backlog and stop recovery before raising traffic. Keep renewed permission (F10.5), managed number allocation (F03.3) and optional messaging (F12.5) disabled without their respective approvals.

**Startup checks.** Keep [.env.example](../../.env.example) aligned with validated settings. Never store real secrets in the example. Reject missing required values for an enabled integration. The local `/health` response reports process state. Verify database access, schema readiness, worker progress and recovery separately in [the readiness checks](PRODUCTION_REVIEW.md).

**Environment modes.** [Settings](../../backend/config/src/index.ts) branch on `APP_ENV` (`local` | `staging` | `production`). In `local` mode, live voice/outbound/payment flags stay `"false"` and `DATABASE_URL` accepts either loopback Docker Postgres or an AWS RDS/Lightsail endpoint with `?sslmode=require`. In `staging` and `production`, `DATABASE_URL` requires a non-local PostgreSQL URL with SSL (`sslmode=require|verify-ca|verify-full`), `production` requires a non-default `AUTH_TOKEN_SECRET`, and live provider flags may be enabled via environment variables. The API, worker, admin seeder and `db:init` use [dockerSettings](../../backend/db/src/docker.ts), which checks the project port and runs a vector distance query before setting the process database URL to the local Docker database. Run `npm run db:up` followed by `npm run dev` for that installation. The installer records the schema checksum and the API checks it at startup.

**Local access.** Use password sign-in with test accounts. [API startup](../../backend/api/src/main.ts) can provision a Platform Admin if the operator supplies the local admin email and password. Keep them outside source control. The four roles and 19 permissions are defined in [the current policy](../../shared/contracts/src/auth.ts). Local invitations check recipient credentials. The sender, OTP, MFA and email invitation settings below are production targets. See the [Phase 1 access review](../../FEATURE_LIST.md#phase-1-access-today).

The API stores independent stop evidence below `STOP_EVIDENCE_DIR` or `.local-stops`, in a directory named for the database instance UUID. For F10.3, F10.4, F10.1 PostgreSQL drills, give each disposable environment its own `STOP_EVIDENCE_DIR` and retain it across restoration of that environment’s primary. Never replace missing history with a fresh directory during recovery. See the [journal](../../backend/db/src/journal.ts) and [recovery runbook](RUNBOOK_RECOVERY.md). The [budget check](../../backend/db/src/pool.ts) uses `DB_APP_CONNECTION_BUDGET` and `DB_OPERATIONS_HEADROOM` (default 4). With the initial pool caps of 8 and 4 the budgets are 16 for one API and worker and 28 for two of each. These are connection counts for local checks. Record pool startup and checkout timing separately at the default 2000 ms acquisition limit.

The [local capacity drill](../../tests/drills/stop-capacity.mjs) measures queue time, new connections, reuse and permits left in use. Compare sequential cold and warm runs. A deliberately expired waiter may report more than the acquisition limit of elapsed time if the event loop is busy. Check that it never starts work after the deadline. The [application store](../../backend/db/src/index.ts) warms all API slots before accepting traffic. The [pool](../../backend/db/src/pool.ts) allows five seconds to establish a cold connection, enables SSL automatically for non-local endpoints, and keeps idle application connections open. Each admission window is capped at the smaller of `DB_POOL_ACQUIRE_TIMEOUT_MS` (default 2000 ms) and 5000 ms. Only an admission timeout before work starts can trigger up to three retries with backoff and jitter. An abort or explicit deadline prevents these retries. The pool never replays a query or transaction.

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [Project status](../06-planning/PROJECT_STATUS.md)

---

## Who controls each setting

This is the proposed product behavior. The local values below explain what the current build does. They are examples until approved for a specific use. See [Progress](../../PROGRESS.md#phases) for delivery status and the [policy register](#effective-policy-register--proposed) for units and missing values.

**Initial chat setup.** Platform Admin approves one model, language coverage and time, step and cost limits. An authorized business user connects one test calendar. The Manager selects allowed sources and actions for one paused employee. Use the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) to check that a changed model or expanded tool scope requires review.

### Phase 4 knowledge settings

**Planned settings by [stage](../../FEATURE_LIST.md#72-business-knowledge).** Start with access, private storage and spend limits in Stage 1. Configure text results in Stage 3, imports and refresh limits in Stage 4 and vector settings in Stage 5. Use the Stage 6 comparison and Stage 7 review to select the search method.

| Who | Configurable choices |
|---|---|
| Platform Admin | Approve private storage, supported file types, extraction and OCR providers, embedding provider, model revision and dimensions. Limit file size, storage, crawl scope, refresh frequency, search results and spend. Select the search strategy after evaluation. |
| Business Owner | Delegate source management, employee assignment, review and deletion separately. Inspect this business’s usage and limits. |
| Authorized Manager | Upload files, choose permitted pages, exclusions and refresh schedules, set languages, audience and validity, select employees and request review. Stay within platform limits. |
| Designated approver | Review the exact source version and audience. Reject or withdraw unsafe material. A successful indexing job cannot approve it. |
| Operations and Finance | Operations reviews service health and failed jobs. Finance reviews permitted cost totals. Neither role needs raw documents. |

Use the [retrieval experiment](../04-engineering/SYSTEM_DESIGN.md#phase-4-retrieval-experiment) for initial settings. Record each tested configuration. Recheck affected employee releases when models, audiences or source versions change.

**[Platform Admin](../../FEATURE_LIST.md#platform-admin-by-phase)** sets approved options and limits. **[Business Admin](../../FEATURE_LIST.md#business-admin-by-phase)** means an owner or authorized manager in one selected business. Check [admin responsibilities](../../FEATURE_LIST.md#platform-admin-by-phase) and [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) separately. Representatives work on assignments, Reviewers flag masked results and callers make their own choices. None can edit these settings.

| Phase | Platform Admin and restricted duties | Business Admin | Rule to verify |
|---|---|---|---|
| 1 · Platform access | F18.21, F18.22 · Manage identity status, sessions and platform grants separately. | Owners manage their own business memberships. | Protect the last administrator. Require MFA and an audit reason. Revoking a grant must affect open sessions. |
| 1, 10 · Operations | F18.31, F18.32 · Operations checks service health, assigns incidents and verifies recovery. Extend to phone routes in Phase 10. | Show affected readiness and permitted next steps only. | Preserve stop intake during suspension. Never resume uncertain work automatically. |
| 1 · Providers | F18.19, F18.20 · Platform Admin manages approved service choices. Operations verifies the accounts. | Show readiness and allowed options. No supplier selection or credentials. | Check changes on new and pending work using [provider settings](#provider-settings). |
| 1 · Staff sign-in | F01.1, F01.5, F01.6 · Enforce [email OTP, required MFA and recovery](../02-domain/BUSINESS_RULES.md#staff-authentication) as service security rules. | Staff pair their own app when required. Neither admin can waive MFA or view a code. | Invitation expiry and the five-minute email code lifetime are independent. |
| 1 · Access | F18.2, F18.1, F18.6 · Onboard businesses, invite the first owner, inspect readiness and record authorized suspensions or restorations. | F02.1, F02.2, F02.3 · Owner manages roles, invitations, delegation, removal and recovery. | Check the last owner and open work. Ordinary platform access grants no lead or conversation visibility. |
| 1 · Limits | F18.8 · Set approved invitation and preview lifetimes, CSV byte and row caps. | F02.1, F02.2, F05.1, F05.2, F05.3 · View limits and expiry. Owners or delegates invite staff. Managers review imports. | Check permission, seats and current limits again at use. Never extend existing expiry by increasing a default. |
| 1 · Profile | F18.7, F18.9 · Maintain available languages and apply the supported regional profile. | F03.1, F03.5, F03.2 · Managers set spoken name, service area, hours, holidays, languages, default, offer, fees, units, taxes, exclusions and coverage. | The India pilot uses Asia/Kolkata, +91 and INR. A language change cannot change the region or past commitments. |
| 1 · Reasons | F18.9 · Protect mandatory safety and recovery reasons. Keep access and transfer categories separate. | F02.4, F06.3 · Owner manages access reasons. Authorized managers edit task transfer reasons. | Keep the original reason and label on earlier decisions. Labels never grant rights. |
| 1 · Intake | F18.9 · Apply supported record types and required evidence. | F04.7, F04.8, F05.3 · Managers maintain sources and offer purposes. Map to approved actions or staff review. | Manual and CSV entry share choices. Retain original source identities. A source never enables dialing. |
| 1 · Protection | F10.1, F10.5, F13.4 · Apply approved protection rules. Privacy decisions and independent restoration each require their own permission. | Staff can capture stops and submit evidence. Managers cannot lift restrictions through settings. | Identity proof, expiry, screening, retention and customer requests follow approved rules. Preserve the stop even when evidence is incomplete. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | Set platform limits and available languages. | Use local draft access. Production editing needs an explicit grant. Hire, scope, archive and restore drafts. | Keep employee identity, original hire and revision separate. Save the current configuration and history together. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | F18.23, F18.10 · Approve text models, limits and disclosures. | Review permitted spend. No private chats by default. Set the job and test the selected model. | Use one text model adapter. Bind each session to a business, employee, revision and language. Measure first response, total time, tokens and cost. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | F18.24 · Set [knowledge limits](#phase-4-knowledge-settings) and approve models. | Delegate source management only within the business. Assign sources, set audiences and request approval. | Use metadata filters and approved search results. Track source and chunk versions. Test keyword retrieval before vectors and hybrid search. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | F18.25, F18.11, F18.10 · Approve tool types, timeouts, confirmation rules and escalation limits. | Authorize business access within delegated scope. Choose tools, confirmations and staffed fallback. | Use typed tools with server-side permissions, confirmation, idempotency and durable receipts. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | F18.26 · Approve connectors, MCP versions and maximum scopes. | Authorize or revoke business connections with a grant. Map permitted fields and assign approved tools. | Keep credentials server-side. Pin allowed tool names and schemas. Check revocation at execution. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Set retention and agent limits. | Manage permitted retention policy only. Select permitted context and qualification rules. | Bound retrieval, tool calls, retries and spend. Keep business, conversation, customer and action records separate. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | Enforce test requirements. | Approval needs a separate grant. Run cases and submit a version. | Store versioned cases, expected results and redacted evidence. Invalidate affected approvals on change. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | F18.27, F18.10 · Approve voice, speech service and language combinations. | No automatic voice approval. Choose a voice and repeat approved scenarios. | Stream recognition and synthesis around the text workflow. Cancel interrupted playback and unconfirmed actions. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Handoff | F18.11 · Apply approved bounds for transfer attempts, timeouts and escalation. | F06.4, F09.5 · Managers set hours, staffed destination, backup, incident lead, transfer timeout, after-hours instructions and deadlines. | A timeout never means acceptance. Reassignment preserves the deadline. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Phone | F03.3, F03.4 · Platform Admin selects the carrier. Operations verifies number, route, capacity, calendar connection and readiness. F18.3 · Finance checks supplier funds and replenishment limits. | Owner supplies verification details. Managers view readiness, set coverage and assign available menu choices in F09.2. | Keep 0 for staff. Separate inbound and callback approvals. Preserve restricted evidence and provider account boundaries. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Calendar readiness | F03.4 · Platform Admin assigns the approved calendar. Operations verifies the connection and approved capacity. | F12.1 · Managers set working days, hours, duration, buffers, coverage and backup. | One shared calendar and one concurrent demo. Protect holds, bookings and their original times. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Messaging | F18.12 · Select the verified messaging provider. Apply optional channel approval and available language templates. | F12.5 · Authorized manager opts in and chooses the template for the agreed language. | Off by default. Require the customer’s separate choice. A failed send cannot undo a booking. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | F18.13 · Select the approved carrier and screening service. Set approved route windows, concurrency, starts per minute, maximum attempts, minimum spacing and retry period. | F11.9, F11.6, F11.5 · Managers narrow hours, set steps, holidays, fewer attempts, longer spacing, shorter retry periods and late or missed alerts. Assign sources to Instant employees (F11.10) and reviewed campaigns to Bulk employees (F11.11). Pause or resume work. | F11.4, F11.5, F11.6, F11.7 recheck eligibility, time, funding and stops. A stricter rule can hold a promise but cannot move it. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Finance | F18.28–F18.30 · Review accepted subscription terms, wallet ledger entries and itemized invoices. | Owners manage their own subscriptions and see their own billing records. | No direct balance edits, retroactive repricing or duplicate entries. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Spending | F18.16 · Finance applies approved price, trial dates, included features, seats, minutes, metering, rounding, reserves and spending ceilings. | F16.2, F16.4, F16.1 · Owner views accepted terms and usage. F16.3, F16.4 · Managers set lower caps and low-balance warnings. | Keep supplier costs separate. A warning cannot stop a call. A hard limit blocks affected starts. Protect eligible reserved work at zero free units. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Payments | F18.17 · Platform Admin selects the gateway. Operations verifies one merchant account per environment. F18.1 shows masked health. | F17.1, F17.5, F17.2, F17.5 · Owner alone inspects the invoice, pays and obtains the receipt. | Prices and periods come from accepted terms. No editable paid flag, credential access or browser approval. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Renewal | F18.18 · Finance applies approved failure reasons, funded grace duration and cutoff. F18.5, F18.4, F18.4, F18.5 · Finance reconciles provider evidence. | F17.3, F17.5, F17.4, F17.5 · Owner alone manages renewal and cancellation within the cutoff. | No manual extension, refund initiation or automatic lifting of suspension. Preserve history. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) · Reports | F18.14 · Apply approved measures, periods, outcome evidence and quality rules. | F14.3, F14.4, F14.5 · Managers select filters and compare results. Export requires a separate grant. | Freeze the definition used for each enrolled group. Filters cannot change original attribution or historical counts. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) · Alerts | F18.15 · Select the sender for approved staff email. Preserve mandatory alerts, permitted internal destinations and retry bounds. | F15.1 · Managers choose recipients and quiet hours for optional summaries. | Authorized staff use F15.2 and F15.3 for delivery review. Never suppress urgent alerts or repeat customer actions. |

### Provider settings

Use **Platform Admin → Providers** for [product services by phase](THIRD_PARTY_APPS.md#provider-choices-by-phase). Keep business settings, deployment infrastructure and provider account verification separate.

Before enabling a service, check who owns the account, which business and environment it covers, and when its approval expires. Finance checks the [rate, funding and limits](../06-planning/COSTS.md#provider-budget). A prepaid balance cannot prove route approval. A verified checkout account cannot prove recurring payment support. For a cheaper tier, record peak usage, free limits, minimum charges, required features and rollback evidence. Do not share signing secrets between environments to fit an endpoint limit.

1. Operations follows the [account and credential checklist](THIRD_PARTY_APPS.md#accounts-by-phase), stores credentials in AWS Secrets Manager and verifies the service in its environment. Prepare an approved Resend sender before the first login. Never put secrets into a settings form.
2. With MFA, Platform Admin selects the service, environment, approved connection and applicable business scope. Show a masked account, supported capabilities, approval expiry, last check, current status and reason for any block.
3. Use platform defaults for staff email and checkout. Bind the line, calendar, WhatsApp sender and authorized calling routes to the correct business. Never use another business’s connection as a fallback. Limit voice choices by approved deployment, language and call direction.
4. Preview affected work. Require an effective time and a reason. Reject stale changes, failed checks and changes that would remove the last working staff login path. Record who selected and who verified the connection. An approval for testing cannot activate production.
5. Pause unsafe new starts. Keep stop capture, staff escalation and reconciliation available. A replacement applies to new work only. Recheck pending promises, and resolve existing receipts, calendar events and mandates against their original account. Revalidate the earlier choice before rollback.

### Fixed values found in the local build

The [employee editor](../../PROGRESS.md#phase-2) saves individual language, voice, timing, retry and action selections. Language options, sample voices, example prices and allowed actions still come from the local catalogue. Platform administration and provider checks remain open.

| Evidence | Current example | Design decision |
|---|---|---|
| [Staff invitations](../../backend/domain/src/identity/team.ts) and [access reasons](../../shared/contracts/src/team.ts) | 24 hours, fixed reason lists and an overdue comparison against 15:55 | Use F18.8 and F02.4. Compare the recorded deadline with the current time. |
| [Lead choices](../../shared/contracts/src/index.ts) and [CSV review](../../backend/api/src/routes/enquiries.ts) | Demo, Fees, Training centre and Events | Use F04.7 and F04.8. Keep Lead and Enquiry as supported record types. Keep manual and CSV as acquisition methods. |
| [CSV limits](../../shared/contracts/src/csv.ts) | 32 KiB, 100 rows, 15-minute preview | Apply F18.8 limits within tested capacity. Keep parser safety rules, required fields and approved column types enforced. |
| [Earlier Booking picker](../99-archive/PROGRESS_0-15.md#files-removed-from-the-web-app) and [earlier callback choices](../../frontend/src/shared/lib/validation.ts) | Two demo times and four callback choices between 17:00 and 18:30 | Generate separate choices from current availability and callback policy. A free demo slot never creates permission to call. |
| [Earlier Dashboard](../99-archive/PROGRESS_0-15.md#files-removed-from-the-web-app), [fixtures](../../tests/fixtures/businesses.ts) and [dates](../../frontend/src/shared/lib/format.ts) | December 2026, sample people, training courses and IST | Use real dates, memberships, business offer and saved records. Keep example identities in tests. Use the shared Indian mobile number validator. |
| [Wallet](../../backend/db/src/operations.ts) | Owners see saved balance and reserved funds in paise. | Use accepted terms, ledger entries and the approved reporting period. |

### Changing a setting safely

1. Show the current value, where it comes from, who may change it and what work it affects. Validate units, dates, supported actions and business access before saving.
2. Apply mandatory restrictions first. Use the intersection of approved hours and available hours. Use the lower maximum and the longer minimum spacing. If required approvals are absent or incompatible, hold only affected work for review.
3. Save a dated revision with actor, reason and prior value. Reject a stale edit. Recheck affected drafts, invitations, imports, callbacks and bookings without rewriting their original promises or evidence.
4. Preserve retired choices in history. To reverse a change, publish an authorized replacement and recheck pending work. Never revive an old job automatically.

**Per-employee access.** Review [who can change each setting](../../FEATURE_LIST.md#ai-employee-permissions). A platform approval sets the maximum scope. A business connection narrows it. Employee settings can only narrow it further. A change that expands a tool, data source or audience requires fresh approval. Revocation must take effect on pending jobs and future searches.

**Outside admin settings.** Keep credential values, connection pools, session protection, emergency recovery thresholds, test-number restrictions and live deployment switches under operations control. Derive pipeline stages, delivery status, usage, payments and overdue flags from evidence. Keep required consent, opt-outs, approved proof, tenant isolation and role boundaries enforced. No setting enables cold calls, bypasses staff verification or removes a safety hold.

## 1. Environment plan

This is a proposed configuration contract. The [local application](../../README.md) requires PostgreSQL with the current schema installed. Its .env.example lists local settings. The remaining deployment settings describe proposed controls. No live credentials are included. In the product deployment, disable unconfigured actions and never fall back to local providers or seeded examples. Keep live calls disabled until the checks below pass.

## 2. Environment variables

| Variable | Purpose | Safe development value |
|---|---|---|
| `APP_ENV` | Select environment | `local` |
| `DATABASE_URL` | Private PostgreSQL connection | Development database only |
| `BUSINESS_TIME_ZONE` | Interpret spoken dates | `Asia/Kolkata` |
| `VOICE_PROVIDER` | Select the approved voice connection | Local setup uses `disabled`. The worker processes expired import reviews and can recover local stop requests with shared evidence. It never calls customers. |
| `LIVE_OUTBOUND_ENABLED` | Global outbound control | `false` |
| `COLD_CALLING_ENABLED` | Must remain false in V1, reject a live setting | `false` |
| `TEST_NUMBERS` | Internal allowlist | Empty by default |
| `DAILY_CAP_PAISE` | Maximum spend | `0` blocks live dialling |
| `RECORDING_ENABLED` | Raw audio storage | `false` |
| `CALENDAR_ID` | Dedicated sales calendar | Test calendar only |

## 3. Provider credentials

**Resend for staff access.** For [Phase 1 email](../04-engineering/INTEGRATIONS.md#staff-email-through-resend), configure a verified sending domain, sender address, trusted app origin, server-only sending key and a separate webhook signing secret per environment. Restrict staging to approved inboxes. Keep sender credentials outside admin forms. F18.8 controls invitation expiry. A missing sender blocks delivery and leaves the invitation pending. Missing email never blocks revocation.

**Authentication controls.** Require a verified sender for OTP delivery. Keep email codes at six digits, single use and five minutes. Configure and test request limits, attempt limits and a resend cooldown. Reject stale or replaced codes. Set up protected storage for the OTP verification key, encrypted authenticator secrets and session credentials. Verify clock synchronization for TOTP and assign an independent recovery reviewer. Never put these values in admin forms or logs. If delivery or verification fails, keep the affected sign-in blocked.

Use separate secret entries per environment for the workspace API key, inbound signing secret, carrier account, calendar OAuth client, calendar token and session key. Keep server secrets out of browser variables, logs and exports. Register the callback endpoints in [API Design](../04-engineering/API_SPECIFICATIONS.md).

## 4. Local verification

Use an approved test deployment for external services. Local checks alone cannot pass provider verification.

1. In an isolated environment, use a real staff inbox to verify Resend OTP delivery, single use, privileged MFA, recovery and explicit invitation acceptance. Check that a forwarded invitation gives no access.
2. Verify a requested callback on an approved staff line and a booking on a dedicated calendar. Confirm the superseded job never dials. If these providers are unavailable, record the check as pending.
3. Replay the booking event twice. Confirm there is one appointment.
4. Disable the database and verify that outbound stops and fallback routing works.
5. Start the worker in recovery mode. Verify replay and the complete quiet window before dispatch readiness. Keep the live switch off in local tests.

## 5. Production readiness

Complete these checks before committing to a paid voice plan. Use only staff test numbers and fictional leads. A documented feature still needs to work with the actual account, plan and carrier.

| Decision | Evidence required | If it fails |
|---|---|---|
| Live actions | On a real call, pass a trusted call identifier to the API, save an opt-out mid-sentence and retrieve a booking result. Verify the selected tier allows authenticated HTTP tools and start hooks. | Test Bolna with the same contract. Obtain an enterprise quote if necessary and revise the budget before purchase. |
| Inbound control | Demonstrate Telugu, Hindi, mixed speech, keypad 1/2/0, an answered transfer, a 20-second timeout and fallback during an outage. | Put the keypad menu and failover at the carrier. Change the route if the transfer cannot be recovered. |
| Record matching | Correlate a live outbound action, accepted attempt, final callback and provider report to one internal call ID. Prove inbound caller metadata is trustworthy. | Keep automated writes and outbound calls disabled for any route that cannot establish this binding. |
| Commercial route | Obtain written provider approval for each lead source, purpose, number type and screening method. Collect itemized charges and registration dependencies. | Keep that route closed. Test incoming calls and separately approved callback sources independently. |
| Data handling | Establish recording defaults, transcript delivery, retention, storage location, deletion procedure and the verification method for existing customers. | Restrict tests to staff. Keep real history and account changes inaccessible until approved. |

Sarvam documents HTTP tools and start/end hooks, and lists custom tool authoring among enterprise capabilities. Confirm the exact boundary for the chosen account. A working developer demo alone cannot settle commercial access. [HTTP tools](https://docs.sarvam.ai/voice-agents/build/tools/https-tool) · [Plan entitlements](https://docs.sarvam.ai/voice-agents/pricing) · [Transfer behavior](https://docs.sarvam.ai/voice-agents/build/tools/call-transfer)

**Consent controls · BD04.** Follow [BR-ELG-002 and BR-ELG-007](../02-domain/BUSINESS_RULES.md) for the voluntary opt-in and sender reacquisition distinction and the limited service-call rule. Version the scenario classification, applicable validity period, sender reacquisition restriction, evidence source, effective dates and approved calculation of cutoffs. Resolve actual revocation and expiry from current evidence at dispatch. Missing evidence blocks the affected action. A provider or staff flag alone grants no authority. Keep sender reacquisition disabled in V1. Test AT-11 and AT-39 before any affected live use.

**Outbound compliance.** Confirm sender and telemarketer arrangements, applicable distributed ledger technology (DLT) registration, automated calling declaration and approved promotional 140-series route. Check purpose, category, mode, date, time, permission and suppression at dispatch. Exotel excludes cold calling. Plivo and Vobiz require explicit digital consent for their promotional routes. No first-contact route is assumed to be approved. [TRAI rules](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf) · [Exotel](https://docs.exotel.com/business-phone-system/onboarding) · [Plivo](https://www.plivo.com/docs/voice/concepts/140-series-provisioning) · [Vobiz](https://www.vobiz.ai/coverage/in/)

## 6. Subscription billing configuration

Use the provider test account for payment verification. Keep test doubles outside product deployments. Configure gateway accounts separately by environment. Operations supplies verified account references. Platform Admin chooses one approved gateway for new INR checkouts per environment. Only masked details are visible. Keep older mandates on their original account. Never store credentials in the browser or show them in the gateway dashboard.

**Customer terms.** Keep Growth v2 in the sandbox. The [billing models](../06-planning/COSTS.md#flex-and-growth) are planning inputs. Finance controls effective fees, rates, rounding, thresholds, minimum recharge and credit terms. Platform Admin may enable approved choices. Verify Flex separately and keep customer money isolated from supplier funding. Do not configure a price change based on business count or a competitor quote. Use only approved term values. No automatic overage, pack purchase or annual renewal is enabled by these examples.

| Proposed setting | Default | Purpose |
|---|---|---|
| BILLING_MODE | Disabled | Use the gateway sandbox for QA and the approved live account only for paid service. |
| BILLING_LIVE_ENABLED | false | Independent gate for real charges. Refunds are provider-managed only |
| BILLING_CURRENCY | INR | Match published prices, attempts and settlement |
| BILLING_RETURN_ORIGIN | local test origin | Allowed hosted checkout return destination |
| BILLING_SECRET_STORE | Disabled | Resolve environment-scoped gateway account and webhook references server-side |

Use two fictional businesses. Test Business Owner, Manager, Sales Representative and Reviewer separately. Use distinct Platform Admin, Platform Operations and Platform Finance accounts. Check restricted actions with and without the exact permission. Test with the single Growth v2 example in [PRD](../01-product/PRD.md). Include a disabled gateway, duplicate event, overdue renewal and billing suspension. Keep gateway events separate from telephony webhooks. Never mix sandbox evidence with live activation.

## 7. V1 feature defaults

- Keep cold calling disabled for the release. A provider approval does not enable this path.
- Check actual draft responses without action permissions. Use approved staff lines and a dedicated calendar for real action checks. Test each selected language.
- Set a default owner, one calendar, one active offer and one managed route per business. Resolve reassignment only within active business membership.
- Keep WHATSAPP_BOOKING_CONFIRMATION_ENABLED false by default. Require a separate business opt-in, provider account, authenticated event route and an approved template in the agreed language before offering the optional confirmation. Missing configuration disables only messaging. No SMS fallback.

## 8. Integration setup inventory

Use [Build readiness](../06-planning/BUILD_READINESS.md) for test evidence. Track provider, environment, business binding, account reference, allowed operations, least access requested, credential reference, renewal owner, last health check, incident contact and disconnect procedure. Keep the inventory free of secret values.

Phase 6 requires an approved business connection, scoped credentials, named owner, field mapping, failure checks and revocation tests. Use isolated accounts for the pilot CRM and reviewed read-only MCP tool. Keep unrelated production tokens, arbitrary webhooks and unapproved plugins disabled.

## 9. PostgreSQL connection budget

Use one centrally created node-postgres pool per process role, injected into Kysely. Set a positive integer `max` explicitly. Never create a pool per tenant, request, module or job. These are **initial test values** for one API and one worker, not a capacity claim about the proposed 2 GB instance.

| Setting | Test value | Enforcement |
|---|---:|---|
| DB_API_POOL_MAX | 8 | Hard maximum per API process |
| DB_API_VOICE_RESERVE | 3 | Limit ordinary API transactions to five concurrent checkouts. Live tools may use remaining free slots. |
| DB_WORKER_POOL_MAX | 4 | Hard maximum per worker process |
| DB_WORKER_RECOVERY_RESERVE | 1 | At most three ordinary worker checkouts. Reserve one for emergency replay and gate recovery. |
| DB_POOL_ACQUIRE_TIMEOUT_MS | 250 | Example bounded wait. Also respect the remaining request deadline. |
| DB_OPERATIONS_HEADROOM | 4 | Additional slots for schema setup, monitoring and operator recovery across the environment |
| DB_APP_CONNECTION_BUDGET | unset | Required for deployment. Verified usable connection ceiling before subtracting operations headroom. |

Enforce reserves with admission limits before pool checkout. Route ordinary work through the limiter on every path, release permits in finally blocks and cancel expired waiters. Do not borrow the reserve for reports. A timed-out opt-out must reach the independent emergency path. Shed low-priority work before live tools. Pool caps cannot guarantee latency during CPU or I/O saturation.

**Deployment check.** Inspect the target instance's actual `max_connections`, applicable PostgreSQL and managed-service reserves, role limits and other committed consumers. Record the effective budget after those deductions. Count each reserve once. Check role-specific limits separately. Require

```text
peak_api_processes × DB_API_POOL_MAX
+ peak_worker_processes × DB_WORKER_POOL_MAX
+ DB_OPERATIONS_HEADROOM
≤ DB_APP_CONNECTION_BUDGET
```

One API plus one worker requires 16 usable slots including headroom. Two of each during a rollout require 28. The voice and recovery reserves are already within each pool maximum. Verify peak process counts including replicas, rolling replacements and Node cluster processes. Reject invalid reserves, missing deployment budgets and over-budget rollouts. Reduce concurrency or stagger rollout before increasing caps. Monitor checked-out, idle and waiting clients, acquisition timeouts and p95 waits separately per process. Verify phone latency under load.

References · [PostgreSQL connections](https://www.postgresql.org/docs/current/runtime-config-connection.html) · [node-postgres pool sizing](https://node-postgres.com/guides/pool-sizing) · [pool configuration](https://node-postgres.com/apis/pool)

## 10. Emergency recovery settings

| Setting | Local setting or proposed start | Deployment rule |
|---|---|---|
| EMERGENCY_OPT_OUT_QUEUE_URL | Disabled | Dedicated encrypted queue for this environment |
| EMERGENCY_OPT_OUT_DLQ_URL | Disabled | Check both queues. Any unresolved dead letter blocks dispatch. |
| DISPATCH_GATE_PATH | Isolated test directory | Durable shared gate directory for the single V1 host. Validate common mount identity across API and worker processes. |
| OPT_OUT_QUIET_WINDOW_SECONDS | 180 | Minimum uninterrupted observation window after producer quiescence |
| OPT_OUT_SAMPLE_SECONDS | 30 | Check both queues at start and throughout the window including its end |
| DISPATCH_GATE_TTL_SECONDS | 60 | Expired health evidence closes dispatch. Renew only with current healthy evidence. |

On the single host, a fresh boot with no valid evidence delays dispatch for at least three minutes at these defaults. Keep the API and recovery handler available. Plan supervised restarts around callback demand. The quiet window, sample period and freshness limit are proposed operating defaults. Require positive durations, a sampling interval shorter than the freshness limit and the full quiet window before first opening. Separate mock and live queues. Missing bindings, inaccessible evidence or a missing gate leave live dispatch disabled. There is no force-open setting. See [System design](../04-engineering/SYSTEM_DESIGN.md) for recovery and escalation.

## 11. Release prerequisites by environment

Keep a signed environment inventory for the Resend sender, authentication controls, trusted voice deployment and line bindings, verification roles and proof expiry, calendar resource and authorized editors, operator roster, merchant account, independent stop mechanism and recoverable evidence source. No guessed defaults for route approval, proof lifetime, charge rates, retention, incident coverage or restoration objectives. Missing evidence disables the dependent path. Separate production settings and secret references from sandbox. Rotate and revoke old credentials in a controlled drill, including signed event replay and rollback.

| Data | Minimum purpose and permitted reader | Approval and disposal check before live use |
|---|---|---|
| Audio, transcripts, agent traces and transfer legs | Off by default. No dashboard or developer access by implication | Inspect vendor account and downstream copies. Test deletion or verify no collection. Reject the route if incompatible. |
| Contacts, enquiries, read-backs and verification | Assigned operational staff. Store only approved minimal fields and evidence references | Approve purpose, notice, location, expiry, export, correction and erasure. End session context on revocation. |
| Suppression and independent recovery | Restricted policy and recovery operators only | Specify minimum protected recontact prevention record, retention and replay horizon. Reapply deletions and stops to restored data before reopening. |
| Usage, invoices, audit and receipts | Scoped owner, finance or incident roles using masked views | Finance and privacy owners approve schedules, legal holds, audit of reads and export, deletion or anonymization after expiry. |
| Metrics and rehearsal | Masked QA or aggregated reporting, synthetic fixtures | Verify identifying free text, secrets and live billing data do not enter test systems. |

For each class D05 records controller, vendor and region, retention duration and trigger, backup disposal, authorized roles, approved exception process and tested deletion evidence. No dates have been approved. Review changes against the [provider matrix](THIRD_PARTY_APPS.md) and [runbook](RUNBOOK_RECOVERY.md).

## 12. Policy controls pending approval

- **BD06 and BD09.** Require a total attempt cap including the initial attempt, spacing, agreed retry window, shared-phone priority, lateness rule, coverage, transfer timeout and named escalation path. No automated retry when missing. A timer cannot classify a provider outcome.
- **BD08.** One concurrent pilot demo. Resolve the responsible staffed team and a named active backup for every confirmation or move. Reject higher capacity until staffing, overlapping duration, buffer and manual-edit cases pass.
- **BD10–12.** Require approved funding units, reservation size, liability treatment, term boundary, renewal-failure reason and grace duration. No new promise without adequate funding. No automated grace dispatch without an approved cutoff. Apply independent safety blocks even during grace.
- **BD15.** Label sample sizes and performance thresholds as proposed until reviewed. Never enable a workflow after a critical protection failure. Keep test configuration distinct from live approval evidence.

### Effective policy register · proposed

Maintain one versioned record per environment, business or platform scope, capability and policy key. Require typed value, unit, applicable route or term, effective start and exclusive end, source decision, owner, approval reference and revocation state. Reject overlapping effective editions. Apply mandatory restrictions before tenant choices. Record the edition used at acceptance and recheck the current one at action time. Missing, null, expired, contradictory or unapproved values disable the affected action. Keep public fallback and stop intake available.

| Group | Types and units | Absent or unapproved |
|---|---|---|
| Proof and screening | Approved method and actions, lifetime in seconds, route and purpose scope | Public help only, no private action or affected dial |
| Attempts and operations | Total attempts per promise, retry spacing and transfer timeout in seconds, local calling window, alert and missed thresholds in minutes | No automatic retry or promised response time. Screen E04’s 20 seconds and E08’s 5/10 minutes are fixtures only |
| Capacity and money | Concurrent lines, starts per minute, per-attempt ceiling, per-promise reserve in rated units, term allowance, currency spend cap, pulse length and rounding policy | No affected reservation or dispatch. A zero hard limit blocks starts. A zero free balance preserves funded eligible work |
| Calendar and grace | Capacity count, buffers in minutes, coverage roster revision, absolute grace end with timezone and failure reason | Hold for review if coverage is missing. Deny grace at and after cutoff |

Keep sandbox and live approvals independent. No test value becomes a production default.

## 13. Managed telephony configuration

BD19 remains open. Start with the provider’s approved verification process for test accounts. Keep live rental, assignment, release and managed sales disabled. No automatic recharge. Allow a separately authorized pilot route only within its approved scope.

| Scope | Required configuration before enabling dependent work |
|---|---|
| Provider account | Environment, approved region, funding owner, parent and tenant references, currency and units, billing mode, secret references, verified readback and event authentication |
| Business and line | Approved verification and expiry, masked line, assignment version, rental date and timezone, voice deployment, tested fallback and separate inbound and callback evidence |
| Finance policy | Authorized operator and backup, observation freshness, protected rental horizon, spending limits, recharge notice and approval limits, posting delay and emergency reserve |
| Privacy | Approved intake, restricted evidence storage, retention and deletion schedule, credential rotation and redaction tests |

Missing, stale or inconsistent values block the affected action. Never default unknown credit or costs to zero. Store credentials encrypted outside business settings. Test separate funding pools or prove isolation where an organization shares funds across environments. Refer to the [recovery runbook](RUNBOOK_RECOVERY.md#7-provider-funding-and-number-recovery).

### Staff test with Plivo India and Sarvam

Set the staff-test values listed in the root `.env.example` on the API server and restart it. Use a staff-owned E.164 destination in `STAFF_TEST_NUMBER`. In Plivo set each purchased voice number’s alias to `reachout:<business ID>`. Use the ID of the workspace that owns the number. The API checks this alias against the signed-in membership on verification and again before dispatch.

Connect that Plivo account and number to Sarvam using the [Plivo connection guide](https://docs.sarvam.ai/voice-agents/deploy/telephony/plivo). Publish a staff-test agent version with the desired speech recognition, language and synthesized voice. Configure four string input variables included in model context: `employee_name`, `employee_role`, `employee_script` and `business_knowledge`. Instruct the agent to follow the supplied employee script, answer from the supplied business knowledge, and ask for staff help when information is missing. Use a dedicated deployment with transfers, external actions and customer campaigns disabled. Configure recording and retention for the staff trial.

In the business workspace open Employees, select the saved employee, then **Test call → Verify cloud SIM → Call staff phone**. Verification expires after two minutes or a revision change. A Sarvam attempt ID means the provider accepted the request. Check the attempt in Sarvam to confirm connection, speech quality and hangup. If the response is lost, check the provider history before starting another test.
