# ReachOut · Third-party apps and provider evidence

Use the [provider boundaries](../04-engineering/REACHOUT_LLD.md#tools-storage-and-providers) and [platform routes](../04-engineering/API_SPECIFICATIONS.md#package-contracts) when assessing account readiness. Folder examples represent adapter options. Only verified accounts with the required approvals may serve a business. Compare [outbound adapters](../04-engineering/API_SPECIFICATIONS.md#package-contracts) with [incoming hooks](../04-engineering/API_SPECIFICATIONS.md#contract-review). A platform catalog entry does not establish account authorization. The [current provider package](../../packages/providers/src/index.ts) supplies a calendar fixture and keeps dispatch disabled. Begin real integration with a text model, then verify calendar authorization and revocation before CRM or MCP.

[Accounts, credentials and approvals by phase](#accounts-by-phase) · [Cost checks](#cost-checks) · [Budget options](../06-planning/COSTS.md#cost-options) · [Provider evaluation](#provider-evaluation) · [Account tests](#2-reproducible-account-tests)

**Phase 1 access.** The [current password flow](../../FEATURE_LIST.md#phase-1-access-today) needs no email or authenticator provider. For the production upgrade, verify Resend delivery for login, invitations and notices. ReachOut verifies the codes and enforces roles. Keep test accounts separate from provider approval evidence.

**Local storage.** [Employee drafts](../04-engineering/DATABASE_DESIGN.md#saved-employee-configurations), accounts and callbacks share the configured PostgreSQL server. No hosted database or paid provider account is required for the local walkthrough.

## Provider choices by phase

[Feature list](../../FEATURE_LIST.md#providers-by-phase) · [Delivery IDs and status](../../FEATURE_LIST.md#providers-by-phase) · [Settings and roles](CONFIGURATION.md#provider-settings) · [Manual checks](../06-planning/MANUAL_TESTING.md#f1819--provider-settings)

**How to read this guide.** Resend is the selected starting email service. The remaining choices are design recommendations or internal components. Alternatives require their own implementation, security checks and approvals before they appear as usable choices. No production connection is approved by this list.

| Phase and purpose | First choice | Alternatives and conditions |
|---|---|---|
| [1 · Staff access](#phase-1) | [Resend](https://resend.com/pricing) for OTP, invitations and access notices. ReachOut verifies codes. [otplib](https://otplib.yeojz.dev/) supports authenticator app TOTP. | Amazon SES is an email alternative. A change of sender cannot weaken the [four privileged roles’ MFA](../../FEATURE_LIST.md#sign-in-by-role) or reset enrollment. |
| [1 · Hosting and recovery](#phase-1) | [AWS Lightsail](https://aws.amazon.com/lightsail/pricing/) Mumbai, encrypted managed PostgreSQL, Secrets Manager, CloudWatch, GitHub Actions and encrypted Amazon SQS with a dead-letter queue. Use Docker Compose and Caddy. | Consider EC2 and RDS when capacity or availability justifies moving. Keep independent stop evidence. [SQS delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html) may repeat. |
| [2 · AI employee management](#phase-2) | ReachOut and PostgreSQL | Save business drafts without a phone line, AI key or paid plan. |
| [3 · LLM and text chat](#phase-3) | Approved text LLM via a provider adapter | Test streaming, language support, privacy, timeouts, tokens and cost before adding speech. |
| [4 · Knowledge base and RAG](#phase-4) | Private S3-compatible storage and PostgreSQL search | Measure search quality first. Evaluate embeddings and pgvector when needed. Require citations, expiry and tenant filters. |
| [5 · Tool calling and actions](#phase-5) | ReachOut backend tools | Allow named operations only. Check permissions, confirmation, retries and receipts. |
| [6 · Connectors, plugins and MCP](#phase-6) | Google Calendar, one pilot CRM and reviewed MCP tools | Use isolated credentials, limited grants, field mappings, revocation and failure checks. No public marketplace. |
| [7 · Agentic RAG and memory](#phase-7) | Existing model, approved retrieval and live tools | Bound context, calls, time and cost. Clear personal data on speaker change. |
| [8 · Chat testing and approval](#phase-8) | Real model and isolated test accounts | Review the same scenarios by version and language. Exclude internal test spend from customer bills. |
| [9 · Speech](#phase-9) | [Sarvam Voice Agents](https://docs.sarvam.ai/voice-agents/overview) for speech recognition, conversation model and voice. Keep approved facts in PostgreSQL. | Compare Bolna on the same languages. If needed, evaluate Deepgram, Azure OpenAI or ElevenLabs individually. Consider pgvector only if ordinary retrieval is insufficient. |
| [10 · Phone and transfer](#phase-10) | [Plivo India](https://docs.plivo.com/docs/numbers/rent-india-numbers) with a verified number per business and [staff transfer](https://docs.sarvam.ai/voice-agents/build/tools/call-transfer). | Exotel is an alternative. Consider Sarvam with Vobiz for a single-business trial. Verify partner rights, number continuity and the original business on every call. |
| [10 · Live booking](#phase-10) | [Google Calendar](https://developers.google.com/workspace/calendar/api/guides/create-events) with one shared business calendar. ReachOut controls holds and double-booking checks. | Microsoft Graph is a later option. A calendar connection is independent of staff login. |
| [10 · Optional confirmation](#phase-10) | [Meta WhatsApp Cloud API](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview) for one requested booking summary. Off by default. | Consider AiSensy for managed onboarding. Require channel approval, manager opt-in, verified destination, approved language template and customer consent. No automatic resend. |
| [10 · Outbound calls](#phase-10) | Approve the carrier separately for outbound use. Check applicable distributed ledger technology (DLT) registration and screening. Schedule in ReachOut with PostgreSQL and the Node.js worker. | Consider EventBridge only for a proven scheduling need. Missing screening evidence blocks dialing. An unknown attempt stays on hold. |
| [11 · Plans and usage](#phase-11) | ReachOut owns plans, credit reservations and the usage ledger in PostgreSQL. | No external credit provider. Reconcile each supplier bill separately from customer allowances. |
| [11 · Checkout](#phase-11) | [Razorpay](https://razorpay.com/docs/webhooks/validate-test/) hosted checkout for INR. One active merchant account per environment for new payments. | Cashfree is an alternative pending evaluation. Verify signed events, amount and account before crediting one paid period. |
| [11 · Renewals and reconciliation](#phase-11) | [Razorpay Subscriptions](https://razorpay.com/docs/payments/subscriptions/), [refunds](https://razorpay.com/docs/payments/refunds/) and [settlement reconciliation](https://razorpay.com/docs/api/settlements/fetch-recon/). | Verify methods and mandates on the actual merchant. Respect [provider retries](https://razorpay.com/docs/payments/subscriptions/states/). No parallel renewal charge, automatic migration of mandates or in-app refund initiation. |
| [12 · Reports and alerts](#phase-12) | ReachOut reports, CloudWatch operational alerts, Sentry for filtered application errors and Resend for permitted staff emails. | Consider Metabase internally or Grafana for operations if needed. Exclude phone numbers, conversations, OTPs and credentials from monitoring and alerts. |

## Accounts by phase

**When to start.** The [callback privacy review](../../PROGRESS.md) needs no purchase. These are preparation steps and budget estimates. No account activation, contract, successful test or spend is established here.

**Account order.** Reuse company accounts where possible. Start with domain access, a company inbox, GitHub and Resend Free. Prepare AWS before hosted tests. Ask Plivo about partner eligibility early, before promising numbers to businesses. Defer other registrations and paid upgrades until their feature needs them. An authorized operator configures service credentials. A business connection requires its own restricted grant. Owners and managers select approved capabilities within their scope. Never expose keys in prompts, chat, logs or employee settings.

**How to handle credentials.** The company owner controls account recovery and billing. Operations keeps staging and production credentials separate in AWS Secrets Manager, with limited access and rotation. Use the [provider settings](CONFIGURATION.md#provider-settings) to show a masked account and readiness. Keep keys, tokens, recovery codes and KYC documents out of this guide, the ReachOut console, logs and QA reports. For each approval record the masked account, environment, business, permitted use, reviewer, date, expiry and a restricted evidence reference. Finance verifies pricing, funding and invoices. Legal checks privacy and carrier terms. QA verifies the actual results.

**Reading the prices.** Estimates use ₹90 per US dollar before taxes unless stated. Verify current rates, limits and included features against the selected account. A free tier can still require verification. A quoted minimum may change the entire budget.

### Cost checks

Use the lowest-cost plan that passes the existing [account tests](#2-reproducible-account-tests) at expected peak load. Keep the current approved service if the alternative fails. If neither qualifies, keep that feature blocked. A lower price never activates a connection.

Before switching, compare actual bills for the same workload, including minimums, transfer legs, setup and support. Operations verifies capacity, isolation and recovery. QA compares successful logins, completed calls, confirmed bookings or settled payments as appropriate. Finance reviews cost per successful result. Use [the existing change procedure](#who-can-change-a-provider) for approval and rollback. See [costs by phase](../06-planning/COSTS.md#provider-budget) for the estimates.

### Phase 1

**Staff sign-in and hosting.** Prepare the sender before the first OTP login. Allow **₹6,000/month** for one hosted environment with free email, or **₹7,800/month** with Resend Pro, plus domain costs.

| Account to create or reuse | Access and credentials | Required checks | Estimated cost |
|---|---|---|---|
| Company domain, DNS and inbox | Registrar owner, DNS editor, trusted app address, sender address and sending subdomain | Prove ownership, configure HTTPS and verify the email DNS records. Keep recovery under company control. | Check annual registration and renewal. Reuse existing services where possible. |
| [Resend](https://resend.com/signup) for codes, invites and notices | Server-only sending key and separate webhook signing secret per environment | [Verify SPF and DKIM](https://resend.com/docs/dashboard/domains/introduction). Test a real staff inbox, five-minute code expiry, replacement, bounces and signed events. | [Free](https://resend.com/pricing) up to 100/day and 3,000/month with one webhook endpoint. Pro $20 (₹1,800)/month for 50,000 and five endpoints. |
| Authenticator app for privileged staff | Each user enrolls an authenticator for time-based codes. Protect the OTP verification key, authenticator encryption key and session secrets. | Platform Admin, Platform Operations, Platform Finance and Business Owner enroll. Test independent recovery review. Email alone cannot reset MFA. | ₹0 provider fee. No Google Workspace login account needed. |
| [AWS](https://aws.amazon.com/) for hosting in Mumbai | Billing owner, root MFA, restricted deployment, application and worker roles, server access, private database credentials, queue URLs and secret references | Verify billing, region, encryption, backups, restore, emergency stops and spending alerts. Separate environments. | [Lightsail](https://aws.amazon.com/lightsail/pricing/) 4 GB with IPv4 ₹2,160 + encrypted PostgreSQL 2 GB ₹2,700 + ₹1,140 allowance for monitoring, snapshots, DNS, SQS and secrets. High availability for the database adds ₹2,700/month. |
| [GitHub](https://github.com/pricing) organization and repository | Repository administrator, Actions permissions and a short-lived AWS deployment role through OIDC | Restrict deployment to approved repositories and environments. Check runner use. | Free includes 2,000 Actions minutes/month for private repositories, subject to runner rules. |

**Email.** Keep Resend first. Free fits a controlled test only when one endpoint is sufficient and peak sends, including resends, invitations and alerts, fit the [quota](https://resend.com/docs/knowledge-base/resend-sending-limits). Exhausted quota can block login. Keep separate signing secrets for each environment. Use a sufficient plan before enabling multiple endpoints or higher volumes.

Before paying for more email, evaluate [Amazon SES](https://aws.amazon.com/ses/pricing/) in the existing AWS account. Verify the sending domain, request [production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html) in the selected region and use restricted sending roles and separate authenticated event delivery per environment. Check the actual pricing plan. Test delivery within the OTP lifetime, delayed messages, bounces, complaints, duplicate events and recovery. Keep codes, MFA and access decisions in ReachOut. SES remains an alternative pending implementation and approval.

**Hosting.** Keep 4 GB as the reference. Evaluate 2 GB for a low-volume pilot by comparing peak calls, API latency, worker backlog, memory during deployment and emergency stop recovery. Keep 4 GB if any required check fails. Keep the encrypted 2 GB database, private access, backups and restore tests. The cheaper 1 GB database lacks encryption. Use temporary staging, GitHub's included minutes, Docker Compose, Caddy and [SQS's included requests](https://aws.amazon.com/sqs/pricing/) where eligible. Keep staging isolated.

### Phase 2

**Employee management.** Store local drafts without opening a provider account. A sample voice or action selection confers no service access.

### Phase 3

**Text model.** Platform Admin selects an approved provider and model. Operations verifies a restricted project key or managed identity, region, retention terms, rate and spend limits. Test multilingual streaming, structured tools, error handling and data isolation. Compare input and output token charges using the same cases. No model contract or unit price is assumed. Start with one model for the [first text conversation](../../FEATURE_LIST.md#chat-ready-employee). A customer number, speech provider and funded customer wallet are unnecessary for this test.

### Phase 4

**Knowledge.** Use private local files for development and a private S3-compatible store for originals and snapshots in production. Give the worker only the required storage rights. Store extracted text, indexes and source permissions in PostgreSQL. Check authenticated access and retention before any external processing.

**Optional processing.** The Stage 3 text baseline requires no embedding provider. Use approved OCR for scans in Stage 4. In Stage 5, compare one managed multilingual embedding model against the [text baseline](../04-engineering/SYSTEM_DESIGN.md#phase-4-retrieval-experiment). Operations verifies a restricted service credential, supported region, retention and billing. Platform Admin approves the model revision. Verify pgvector support with the database host before enabling vectors. Keep Qdrant optional. Track storage, pages, input volume and retrieval costs under [F07.2](../../FEATURE_LIST.md#72-business-knowledge).

### Phase 5

**Tools.** Use the existing backend. Grant named read and write operations separately. Track internal requests, latency and retries. A tool call never receives general database credentials.

### Phase 6

**Connections.** First verify one isolated Google Calendar booking. Then test one pilot CRM sandbox and a reviewed read-only MCP endpoint separately. Use scoped authorization, a secure token store, mapped fields, sandbox records and a revocation test. Verify vendor edition, seat, request and hosting costs. Platform approval of a tool does not grant employee access. A business delegate must explicitly grant that scope.

### Phase 7

**Agent and memory.** Reuse the approved model and tools. Apply time, token, retrieval, retention and action limits per business. Budget for each extra turn. No separate agent subscription is assumed.

### Phase 8

**Chat tests.** Use the actual model with isolated records. Review redacted evidence per language and revision. Track test costs separately from customer usage. Approval requires an authorized reviewer with the relevant decision permission.

### Phase 9

**AI voice assistant.** Use owned staff destinations and authorized test routes. The [trial allowance](../06-planning/COSTS.md#1-build-costs) is ₹3,000 across providers. Count this once as test spend. Run the [same language tests](#2-reproducible-account-tests) for each candidate.

| Account | Credentials and approvals | Estimated cost |
|---|---|---|
| [Sarvam Voice Agents](https://docs.sarvam.ai/voice-agents/pricing) first | Create an organization and workspace. Prepare a workspace API key, agent and deployment IDs, version, tool credentials and supported webhook authentication. Confirm live availability checks, booking actions and transfer on the actual plan. Custom tool authoring is listed under Enterprise. Obtain terms before committing. | ₹3.50 per started minute on pay-as-you-go, including speech and model. 1,000 billed minutes cost ₹3,500 before telephony. Enterprise requires a quote. |
| [Bolna](https://www.bolna.ai/pricing) for comparison | Prepare a test workspace, API key, agent ID, model, voice and phone connection. Check the itemized bill and obtain enterprise terms if India residency is required. | From ₹3.68/minute depending on model and plan. Check included carrier costs. Budget one production voice service. |

Require native review for the initial Hindi and Telugu scripts and each later language. Before customer use, verify recording is disabled as required, inspect transcripts and obtain written retention, deletion and processing terms. [Voice privacy constraints](#decisions-before-live-use) can block a provider even if staff tests pass. No separate speech, language model or voice account is needed for the integrated option.

**Voice costs.** Compare [plan minimums and capacity](../06-planning/COSTS.md#voice-plan-selection) across all businesses. Include inbound calls and callbacks together. Reject tiers that could drop peak calls or lack required tools. Use Bolna for comparison until a provider is approved. Start with approved facts in PostgreSQL and one integrated voice provider.

Use short greetings, avoid repeating verified details for the same speaker and check availability promptly. Transfer on request and verify when AI billing ends. Never rush a caller to a billing boundary. Preserve consent, identity checks, language quality, accurate readback, opt-outs and confirmation. Check repeat calls and failed bookings alongside billed minutes.

### Phase 10

**Incoming calls, appointments and optional confirmations.** Each business needs a verified line and a calendar it authorizes. WhatsApp stays off by default.

| Account | Access and credentials | Required approvals | Estimated cost |
|---|---|---|---|
| [Plivo India](https://docs.plivo.com/docs/numbers/rent-india-numbers) Platform Partner and customer subaccounts | Scoped Auth ID and Auth Token, voice application ID, subaccount, assigned number and verified webhook configuration | Obtain India onboarding and written rights to manage numbers for independent businesses. Complete company and customer KYC with applicable GSTIN, Udyam number or CIN and authorized signatory verification, including DigiLocker where required. Verify the business, inbound route and staffed fallback. [BD19 remains open](#4-managed-telephony-evidence). | [Ordinary domestic number](https://www.plivo.com/voice/pricing/in/) ₹200/month. Domestic calls ₹0.38/minute in 30-second units. Verify transfers and capacity separately. |
| [Google Cloud](https://console.cloud.google.com/) project and one business-authorized shared Google Calendar | Enable Calendar API. Prepare OAuth client ID and secret, approved redirect address, refresh token and calendar ID. | Obtain calendar owner consent. Limit access to required availability and event actions. Complete [Google verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification) if required. Test revoked access and conflicting bookings. | [Standard API usage](https://developers.google.com/workspace/calendar/api/guides/quota) within limits ₹0. Budget any paid account or higher tier separately. |
| Optional [Meta Business](https://business.facebook.com/) portfolio, developer app and WhatsApp Business Account | Business account ID, phone number ID, system user access token, app secret and webhook verification token | Verify the business, number, display name, payment method and utility template for each language. Require manager opt-in, verified destination and customer consent for one requested booking summary. No automatic resend. | [India INR utility list rate](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/) effective 1 October 2026 is ₹0.115 per delivered billable message. 1,000 cost ₹115. ₹0 while disabled. |

**Funding.** [Plivo INR payments](https://docs.plivo.com/docs/faq/billing-and-invoices/payments) allow card recharges from ₹2,000 with a 2% fee. Where supported, netbanking from ₹10,000 avoids that fee. Use it when funding is due and the bank is available. Never delay a rental or tie up extra cash just to avoid a fee. Finance checks posted parent funds and upcoming renewals across subaccounts. The principal is prepaid credit. Count rental and usage once.

**Phone and booking costs.** Request partner rates for verified business lines. Compare [Sarvam with Vobiz](../06-planning/COSTS.md#6-managed-number-economics) only for an approved single-business trial. Keep a dedicated verified number per business. Retest routing, transfers and continuity before any change. Reuse each authorized shared calendar within standard limits. Use Meta directly for one requested, consented summary. Add an intermediary only if its support justifies the cost.

#### Outbound route approval

**Requested callbacks.** Reuse the voice account and seek separate carrier authorization for outbound use. Ask the carrier to classify each purpose and script in writing. Confirm the sender and telemarketer arrangement, automation declaration, applicable DLT registration and screening access. Keep applicable registered entity, telemarketer, approved number or route IDs and consent references with the evidence.

**Instant and Bulk in V1.** Confirm the permitted source, purpose, script and traffic limits for each mode before enabling its employee assignment. Check combined capacity across all employees. An approved inbound line alone cannot authorize outbound calls. No separate supplier account per employee is assumed.

Before each dial verify permission, time window, stops and current screening. Missing proof blocks dialing. Cold calls remain excluded. **Get a written quote** for registration, screening, route rental, capacity and usage. If a [promotional 140-series route](https://docs.plivo.com/docs/voice/concepts/140-series-provisioning) applies, confirm the minimum of 30 concurrent channels per number. Ordinary domestic estimates do not cover that route.

**Avoid wasted attempts.** Reuse the existing worker, PostgreSQL and SQS. Recheck cancellations and consent at dispatch. Skip completed or duplicate work, hold unknown outcomes for reconciliation and retry only under the approved policy. Preserve promised callback windows and capacity for incoming calls.

### Phase 11
#### Plans and usage

**Plans and usage.** No new account, credentials or credit provider fee. Finance uses restricted supplier statements and invoice references to check usage, rounding, reserves, allowances, caps and margin. Approve customer terms separately. A supplier recharge, rate change or test call cannot change customer credits.

**Reconcile cost per business.** Use the internal ledger for plans, caps, reservations and credits. Allocate shared minimums once across the billing pool. Compare supplier invoices and successful outcomes before changing plans. Keep tests outside customer usage.

**Customer pricing.** Use [Flex and Growth](../06-planning/COSTS.md#flex-and-growth) for customer billing. Keep the service wallet in ReachOut. No separate wallet vendor is selected. Compare [India rates](../06-planning/OUTPERO_COMPARISON.md#published-rates) with phone charges, minimums, starts, peak capacity and support included. The provider’s Growth tier and ReachOut’s proposed Growth subscription have separate terms. A Plivo recharge funds the supplier only. A verified owner recharge through Razorpay adds Flex service credit only. Keep prepaid customer packs outside V1.

#### Checkout

**Flex checkout.** Confirm merchant acceptance of prepaid service credit, tax documents, fees and refund treatment. Bind each signed result to the correct purpose, order, merchant, amount, currency and business. Credit the wallet once. Never renew access with a deposit. Keep automated top-ups off.

**INR checkout.** Prepare a [Razorpay merchant account](https://razorpay.com/) for ReachOut subscriptions. Use one active merchant per environment. Record the merchant ID and keep test and live Key IDs, Key Secrets and webhook signing secrets separate.

- Prepare business PAN, registration and applicable GST details, signatory KYC, bank proof, website, product prices, contact details, privacy policy, terms, cancellation and refund policy.
- Obtain merchant, bank, website and live payment approval. Stay in test mode until signed events, account, currency, amount, delayed payments and duplicate handling pass [V08](#2-reproducible-account-tests).
- [Standard domestic fee](https://razorpay.com/pricing/) is estimated at 2% plus GST on the fee. A ₹1,000 payment costs ₹20 + ₹3.60 at 18% GST, or **₹23.60**. Confirm actual method and merchant terms.

**Compare quotes.** Ask Razorpay for volume pricing, especially above ₹5 lakh in monthly collections. Compare [Cashfree](https://www.cashfree.com/payment-gateway-charges/) on the same payment mix, including fixed fees, payment success, refunds, support and settlement timing. Recheck the complete payment flow before approving another gateway. Use the [payment allowance](../06-planning/COSTS.md#contribution-model) for estimates only. Replace it with verified fees when reconciling a payment.

#### Renewals and reconciliation

**Renewals and settlements.** Enable [Razorpay Subscriptions](https://razorpay.com/docs/payments/subscriptions/) on the existing merchant. Verify enabled card mandates, UPI AutoPay and eMandate individually. Obtain the payer’s mandate. Retain plan, subscription, customer and mandate references, signed events and restricted Finance access to settlements and refunds.

Check renewals, provider retries, cancellations, refunds and settlement reports against the original account. Never start a parallel renewal charge. Confirm [recurring card fees](https://razorpay.com/pricing/) of 0.9% in addition to platform fees. At 2% + 0.9%, the total fee on ₹1,000 is **₹34.22** including 18% GST on fees. This replaces the one-time example for that payment. Request UPI AutoPay and other mandate prices.

**Compare renewal methods.** Use the existing merchant and compare fees per successful renewal, including failures, retries and support. Keep approved customer choices available. A cheaper method requires payer authorization. Existing mandates stay with their original account. Compare [realized margins](../06-planning/COSTS.md#margins-at-different-usage-levels) after fees and refunds before considering annual discounts.

For Flex reconcile the monthly access fee, outstanding wallet balances, usage and refunds separately. Confirm number rental continuity and check open holds before an owner-approved change. A renewal mandate cannot authorize a wallet recharge.

### Phase 12

**Reports and alerts.** Reuse PostgreSQL, CloudWatch and the approved staff email sender, initially Resend. For [Sentry](https://sentry.io/pricing/) create an organization and project, configure the project DSN and alert recipients, and issue a scoped deployment token only if required. Obtain privacy approval and test filtering before forwarding errors. Exclude caller details, scripts, conversations, OTPs and secrets. Developer is free for solo use within limits. Team is $29 (₹2,610)/month. Check monitoring and email overages.

**Reduce duplicate logs.** Limit repetitive diagnostics after testing the alerts. Retain required security, audit, payment and emergency evidence. Keep individual logins for everyone needing access. Use existing reports before buying a dashboard or monitoring add-on.

### Monthly budget

The reference is **₹8,000/month** for one 4 GB host, encrypted database, supporting services, Resend Pro and one ordinary Plivo number. Under the Phase 1 conditions, Resend Free gives **₹6,200** on that host or **₹5,120** on a tested 2 GB pilot host. The 4 GB example with 10,000 SES emails at à-la-carte rates is **₹6,290**. These are alternative scenarios before calls and other extras.

At pay-as-you-go rates, aligned whole minutes of Sarvam and one ordinary Plivo leg add **₹3.88/minute**. A 61-second call costs ₹7.57 because the services round separately. Check [monthly comparisons and exclusions](../06-planning/COSTS.md#monthly-comparison) before quoting customers.


## Who can change a provider

1. **Operations** configures credentials outside the console and verifies the masked account in the correct environment. **Finance** checks supplier costs, funding and merchant evidence. Privacy and carrier approvals apply independently.
2. **Platform Admin** opens **Providers**, chooses a service and verified connection, checks the impact, and records the reason and effective time. Only supported, approved combinations may be enabled. Keep the prior revision for audit and recovery.
3. **Business Admin** sees readiness and chooses permitted business settings. No supplier credentials or provider switches are available there.
4. Use a new choice only for new work. Preserve the original account on submitted actions, bookings, payments and mandates. Recheck pending promises before execution. A timeout never authorizes a repeat through another provider.

Infrastructure, libraries and ReachOut rules remain outside the provider selector. Use the [Phase 6 connector checks](../04-engineering/INTEGRATIONS.md#phase-6-adapter-checks) for the pilot CRM and reviewed tools. Additional CRM sync, public MCP servers, Sheets, open webhooks and automation platforms need separate approval.

## Decisions before live use

- **Voice privacy.** Sarvam documents [recording enabled by default](https://docs.sarvam.ai/voice-agents/monitor/call-recordings) and [indefinite retention until configured](https://docs.sarvam.ai/api/platform/data-retention). Managed Voice Agents do not offer zero-day retention. Check actual recording, transcript and deletion behavior before using customer data. Confirm the plan supports the required live tools. [Bolna](https://www.bolna.ai/docs/concepts/security) also documents stored transcripts and recordings. Its [India residency](https://www.bolna.ai/docs/enterprise/data-residency) requires enterprise terms. Reject any deployment that cannot meet the approved policy.
- **Telephony.** Check [shared parent funds](https://docs.plivo.com/docs/account/concepts/subaccounts) and separate customer verification. Verify the exact route, minimum channels and costs before approving callbacks. Never treat a campaign suppression list as ReachOut’s per-business consent record.
- **Commercial checks.** Confirm [Resend quotas](https://resend.com/docs/knowledge-base/resend-sending-limits), [voice billing increments](https://docs.sarvam.ai/voice-agents/pricing), [carrier charges](https://www.plivo.com/voice/pricing/in/) and [gateway fees](https://razorpay.com/pricing/) against actual accounts. Use [Costs](../06-planning/COSTS.md) for assumptions. No price or live subscription is approved here.

## Provider evaluation

**23 December 2026 · public-document review only.** No production or sandbox account, negotiated rate, route approval, signed retention terms, carrier test, booking or charge was demonstrated. The entries below are test plans. [D04–D07 and D09](../06-planning/BUILD_READINESS.md) remain open. Account capabilities vary by plan, deployment and environment.

Record [speech capability](../04-engineering/DATABASE_DESIGN.md#101-core-er-diagram) for each deployment, locale, recognizer and voice. Include the environment, verification date, validity and test outcome. Catalog visibility alone cannot establish support.

Under the [admin role split](../../FEATURE_LIST.md#platform-admin-by-phase), F18.19 and F18.20 govern provider selection and changes. F18.23–F18.27 govern models, knowledge settings, tools, connectors and voices. F18.10 checks allowed combinations and F18.12 controls messaging. Operations monitors health and incidents through F18.31–F18.32. F03.4 and F18.17 require operations evidence. F18.3 supplier finance evidence does not authorize business billing changes. Use provider evidence in [package order](../../PROGRESS.md#work-packages-in-build-order). Collect separate evidence for managed allocation (F03.3), supplier funds and rental continuity (F18.3), route readiness (F03.4) and any authorized WhatsApp send (F12.5). A staff-line test proves only the tested capability. Inbound approval, permission to return requested calls and approval to charge customers are separate decisions.

## 1. What the public sources actually establish

| Candidate | Published signal | Unproven dependency and fallback |
|---|---|---|
| Resend · selected for email OTP and staff notices | [Sending domains](https://resend.com/docs/dashboard/domains/introduction) and [delivery events](https://resend.com/docs/webhooks/introduction) support the [Phase 1 email design](../04-engineering/INTEGRATIONS.md#staff-email-through-resend). | Verify sender, delivery within the five-minute OTP lifetime, replacement, signed events, bounces and duplicate protection. Validate app MFA separately. No delivery has been demonstrated. |
| Sarvam voice | [Agent and telephony prices](https://docs.sarvam.ai/voice-agents/pricing) use different pulses. [Instant callbacks](https://docs.sarvam.ai/voice-agents/api/instant-outbound/webhook-payload) distinguish attempt and interaction. [Recording controls](https://docs.sarvam.ai/voice-agents/monitor/call-recordings) distinguish media generation and sharing. | Test actual tool entitlement, authentication, disabled recording and manual transfer. A missing initial response may lose the attempt reference. Quarantine if unique correlation fails. |
| Bolna voice | [Pricing](https://www.bolna.ai/pricing) depends on model selection and plan. Its [legacy agent creation page](https://www.bolna.ai/docs/api-reference/agent/create) is deprecated. | Obtain current supported contract and itemized bill. Run the identical telephone suite with the chosen models, carrier, failure handling and privacy settings. No substitution based on headline price. |
| Indian telephone route | [TRAI consolidated text, §2](https://www.trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf#page=8) covers mixed promotional content. [Carrier prerequisites](CONFIGURATION.md) describe proposed checks. | Obtain dated approval for this business, calling purpose, source, exact scripts, number, consent and screening method. If unavailable keep callbacks off. Evaluate inbound separately. |
| Google Calendar | [Client event identifiers](https://developers.google.com/workspace/calendar/api/guides/create-events) support retry correlation. | Verify restricted access, one shared calendar, external edits and actual availability. Stable IDs alone do not prevent two different bookings. Use staff review on uncertainty. |
| Hosted INR payments, example candidate Razorpay | [Webhook validation and testing](https://razorpay.com/docs/webhooks/validate-test/) covers authenticity, duplicate events and ordering. No gateway selected. | Confirm recurring mandate eligibility, supported methods, settlement, refunds, tax documents, fees, event lookup and recovery. Keep billing in sandbox until verified. |
| Optional WhatsApp | [Service quality](SERVICE_QUALITY.md) lists research leads only. | No enabled provider. Require an approved template for the selected language, permission proof and final delivery evidence. Phone service must work without it. |

For every proposed callback route record the reviewed classification and carrier decision under [BR-ELG-007](../02-domain/BUSINESS_RULES.md). Rehearse AT-11 and AT-39 with fictional identities, including revoked or expired consent, a customer-initiated renewal, sender reacquisition inside the restricted interval and a still-blocked number after it ends. Do not contact opted-out customers to run these tests.

## 2. Reproducible account tests

Use two fictional businesses, isolated credentials and owned staff destinations. Record exact account alias, tier, version, deployment, carrier, locale, fixture IDs, clock and configuration. Never upload live lists. Repeat relevant tests on material changes.

| Test and finding | Procedure and pass condition | Owner and missing-proof consequence |
|---|---|---|
| V01 · C01–02 | Bind real call start and live tool to the correct tenant. Try stale, cross-business, replayed and wrong-line inputs. Switch speaker after staff verification. No unauthorized reads or changes. | Identity and voice. No sensitive actions on failure. |
| V02 · H14, M04–05 | Use identical 50-case samples per language per voice vendor from Status §2. Keep 15 isolated safety cases, including refusing an unsolicited call. These are internal tests only. Use approved staff test routes for 15 requested callbacks and 20 inbound calls. Report isolated policy checks and actual telephone results separately. Score dates, interruptions, noise, mixed English and keypad as applicable. Measure audible latency only on the real test line. Evaluate proposed targets of 48/50 each language, ≥93% within each workflow pending BD15, median ≤1.5 s and p95 ≤3 s, no critical misses. Publish denominators and failures per workflow. | Two native reviewers adjudicate errors. Reject failing workflow. |
| V03 · C03–05 | Interrupt during tool execution. Drop response after remote acceptance, then drop webhook. Recover by authenticated stable reference or show a persistent unknown with an assigned owner and no second attempt. Race shared phones and test independent outbound pause during host loss. | Engineering and carrier. Unproved stop control blocks dispatch. Unproven automatic recovery requires supervised review before any resubmission. |
| V04 · C06 | Inspect recording settings before and after call, transcript, diagnostic traces, subprocessor copies, links, exports, deletion, backup retention and transfer legs. Match approved schedule and access policy. | Privacy. Use fictional data only until signed. |
| V05 · C07 | Verify sender, automation declaration and exact route approval. Test eligible, denied, withdrawn, stale and unavailable screening and mixed sales content. All except current approved cases block. No live cold tests. | Carrier and compliance. Disable unsupported purpose or route. |
| V06 · H06, H16 | Exercise a real pickup, voicemail, rejection, an observed timeout under the test policy, disconnect, closed hours, total AI loss and staffed fallback. Only actual bridges count. Verify urgent task and original deadline. | Operations. No claim of staffed service without coverage evidence. |
| V07 · H04 | Race two hosts for the same shared interval. Lose the insert reply, revoke access, edit and delete manually. Reconcile event ID and current revision. One valid reservation or a visible conflict with no false confirmation. | Calendar owner. No automatic booking until demonstrated. |
| V08 · H11–13 | Run [BIL01–08](../06-planning/PROJECT_STATUS.md) in one merchant sandbox. Include wrong account and amount, delayed capture after cancellation, excess capture, partial refund and payment during suspension. Reconcile provider statement to receipts and access. | Finance. No live collection or automated entitlement changes. |
| V09 · H17–18 | Compare raw billable durations for 45, 60, 61 and 120 seconds, unanswered, transfers and failed calls to invoice lines. Verify rental, taxes, concurrency, model add-ons, support and merchant fees. | Finance. No approved price or forecast without itemized evidence. |
| V10 · M02 | If enabled, decline, withdraw, reschedule and duplicate one approved confirmation. Prove no automatic resend. | Product. Keep off on failure. |

## 3. Evaluation and evidence record

Classify each test as **untested**, **observed pass**, **observed failure**, **inconclusive** or **expired**. Public documentation is context only. Enter one row per test and candidate in [the evidence log](../06-planning/BUILD_READINESS.md#5-evidence-log), linked to a redacted report containing sample size, observed results, matched IDs, time, cost, owner, expiry and next test. Account owners must authorize staff phone trials before use.

Reject failing safety gates before comparing providers. Among qualifying routes compare correct actions by language and workflow, tail latency, transfer success, unknown-outcome rate, cost per completed action and support response. Keep fixed scenario weights and show raw counts. A lower quote cannot compensate for unauthorized disclosure or a missed stop. If neither qualifies, preserve staffed inbound help and continue controlled validation.

### V1.3 decision evidence

V03 must distinguish terminal no-answer from voicemail, busy, missing interaction ID, timeout and unknown acceptance using actual account records. Replay the same no-answer event with two workers. With an approved two-attempt test policy, permit at most one additional funded attempt. No retry until classification is trustworthy. V07 must reconcile conflicting host actions and partial changes against the shared resource. V08 must retain two real captures for one invoice while granting one entitlement, show any refund against the correct capture and prove that delayed events cannot extend grace. V09 must itemize unanswered attempts and chargeable retries separately. See [AT-E01–18](../02-domain/BUSINESS_RULES.md#20-minimum-acceptance-scenarios).

## 4. Managed telephony evidence

**BD19 · Open.** Public documentation identifies candidates. It cannot establish reachOut's contract rights, actual account limits, invoices or hosted deployment behavior. Keep voice quality selection (including Bolna) separate from the carrier and account decision.

| Option | Public documentation | Next decision |
|---|---|---|
| Sarvam voice with integrated phone service | [Rentals](https://docs.sarvam.ai/voice-agents/deploy/telephony/rent-from-sarvam) renew on a 30-day cycle. Insufficient credits at renewal can release a number and cancel attached deployments without grace. [Billing](https://docs.sarvam.ai/api/platform/billing) pools credit by organization across workspaces. | Candidate for an approved single-business trial. Check partner rights, dedicated line continuity, actual recording controls and isolation. Keep test spend away from production funds. |
| Sarvam voice with Plivo India | [Partner KYC](https://docs.plivo.com/docs/numbers/rent-india-numbers) ties a customer's verification to its subaccount. [Subaccounts](https://docs.plivo.com/docs/account/concepts/subaccounts) separate operational resources but share parent funds. [Sarvam's Plivo setup](https://docs.sarvam.ai/voice-agents/deploy/telephony/plivo) documents the connection. | Candidate for assisted multi-business provisioning. Require India-region onboarding and written platform rights. Prove tenant-scoped credentials, app binding, call correlation and usage attribution before relying on automation. |
| Sarvam voice with Exotel | [Supported connection](https://docs.sarvam.ai/voice-agents/deploy/telephony) and [business packages](https://exotel.com/pricing/business-phone-system/) are separate evidence. [Onboarding](https://docs.exotel.com/business-phone-system/onboarding) excludes cold calling. | Seek a [partner quote](https://exotel.com/become-our-partner/) covering streaming, calling, validity, customer KYC, numbers, transfers and multi-tenant billing. Leave total cost unknown. |
| Business-owned account or forwarded line | A connection may be possible using [supported telephony](https://docs.sarvam.ai/voice-agents/deploy/telephony/bring-your-own). | Separate future approval. The business funds its account or existing line. Verify forwarding cost, original called-line identity, loop prevention and fallback. Forwarding never grants outbound caller ID. |

### Funding and route constraints

- [Plivo INR payments](https://docs.plivo.com/docs/faq/billing-and-invoices/payments) document manual recharge and a ₹2,000 minimum. Plan for a finance operator and backup. Verify credit currency, units, validity and posting delay on the actual account. Do not infer an automated recharge API.
- [Plivo's rented number reference](https://docs.plivo.com/docs/numbers/account-phone-numbers) supports checking the rental date. Check actual account status and renewal evidence as well. Treat release as irreversible. Never assume the number can be recovered or moved between customers.
- [Plivo's 140-series guide](https://docs.plivo.com/docs/voice/concepts/140-series-provisioning) describes separate registration, verification and at least 30 concurrent channels per number. Verify the actual purpose and current requirements with the carrier. Do not price that route from ordinary domestic rates. It gives no exception to the V1 cold-calling exclusion.
- [Razorpay Subscriptions](https://razorpay.com/docs/payments/subscriptions) is a recurring billing candidate. Test enabled payment methods, mandates, failure and cancellation on the selected merchant. Customer checkout never replenishes a carrier or AI account automatically.

### Evidence checklist

Record a dated artifact, responsible reviewer, exact account, environment, scope, outcome, expiry and retest trigger for each item. All ten await evidence.

- [ ] Written permission to manage numbers and bundle service for unrelated businesses.
- [ ] Business-specific verification, account owner, number rights and cross-tenant denial test.
- [ ] Separate approved inbound and requested-callback scenarios with current screening.
- [ ] Actual tariff, minimums, concurrency, increments, validity and controlled invoice match.
- [ ] Attributable tenant usage and competing commitments against shared funds.
- [ ] Replenishment owner, backup, rental reserve, suspension and recovery drill.
- [ ] Number retention, exit, release, reassignment, migration and delayed-event handling.
- [ ] KYC data handling, recording, transcripts, deletion, residency and access evidence.
- [ ] Controlled calls in every proposed language, staff fallback and denied-route tests.
- [ ] Full and adverse [margin tests](../06-planning/COSTS.md#6-managed-number-economics), buyer validation, liquidity and signed commercial decision.

Use V01–09 for the relevant account proofs and AT-E13–18 for the managed service. V10 remains conditional on messaging. A test on one route cannot qualify another.
