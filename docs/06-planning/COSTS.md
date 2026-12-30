# reachOut

Use the [wallet and billing contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts) to separate held funds, posted usage, verified payments and supplier spend. Test chat and indexing costs stay separate from billable calls.

## Cost Estimate

**Estimates in INR · Original pilot figures from 22 December 2026**

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [Project status](PROJECT_STATUS.md) · [Proposed subscriptions](#subscription-proposal) · [Margins](#margins-at-different-usage-levels) · [Extra usage](#extra-usage-and-later-options)

---

**Current spend evidence.** The [local employee editor](../../PROGRESS.md#phase-2) stores sample voice selections. It does not buy a number, debit credits, consume minutes or verify provider rates. The Phase 11 prices below remain proposals. The PostgreSQL signup path initializes a zero balance and trial subscription only. Resolve [ledger ownership](../04-engineering/DATABASE_DESIGN.md#saved-employee-configurations), record model costs from Phase 3 and keep internal test spend outside customer charges.

## Scope of this estimate

[Delivery phases](../../PROGRESS.md#phases) set the order. Measure the real text workflow in Phases 3–8. Add speech costs in Phase 9, then number rental, screening and call or transfer charges in Phase 10. Verify customer limits, wallet, payments and settlement in Phase 11. Compare profit per business and cost per verified outcome in Phase 12. Reconcile bundled model or speech fees once. Separate proposed prices from verified provider charges.

For [V1](../01-product/V1_SCOPE.md), track staff checks, transactional email, optional WhatsApp confirmation and hosted billing costs separately. Obtain provider quotes before enabling them. Cold-call cost examples are historical only. Exclude them from product forecasts.

The historical build estimates cover the original calling pilot. The [subscription proposal](#subscription-proposal) models a shared service using the optimized budget. Estimate implementation, full staffing and commercial terms separately. Keep subscription revenue separate from customer course sales and supplier costs.

**Billing checks.** Test the approved billing interval immediately below, at and above a rounding boundary. Reconcile each balance change against its reason and call or payment. Trigger the low-balance alert and check protected reservations. Keep supplier charges separate. Test calls stay outside customer usage. Archived tariffs are examples only.

## At a glance

**Current provider estimate.** Use the [account checklist](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) for credentials, approvals and rate sources. Allow ₹8,000/month for one environment, Resend Pro and one ordinary domestic number before usage. See [savings by phase](#provider-budget), [hosting and email options](#cost-options) and [monthly comparisons](#monthly-comparison). The lower estimates assume the same required workflows pass their tests. The older pilot below uses calls and a different carrier arrangement.

**Historical calling-only illustration** · ₹6.87–11.48 lakh for the build and test environments. At 1,000 connected calls per month, allow **₹15,615** for a pilot with 600 inbound calls and 400 follow-ups. That includes an illustrative outbound carrier allowance. GST, human sales time, support and unquoted onboarding or enterprise fees are extra. The examples below show how to replace the allowances with quotes.

## Subscription proposal

For [Phase 11](../../PROGRESS.md#phase-11), Finance maintains approved plan versions (F18.16) and grace rules (F18.18). Use F18.28 for accepted subscriptions, F18.29 for wallet reservations and ledger entries, and F18.30 for itemized invoices. Payment and refund reconciliation remain F18.4–F18.5. Keep test activity out of live revenue. This feature split changes no price or margin assumption.

**Growth target for buyer testing — ₹4,999 per business per month plus applicable GST.** Keep 500 AI minutes, five seats including the owner and one dedicated verified line. At 25 paying businesses and ₹4.25 per billed minute, estimated monthly contribution is ₹2,543 (50.9%) at 70% use and ₹1,905 (38.1%) at full use. These estimates exclude unbudgeted expenses and company overhead. Net profit is unknown.

**Scope and status.** Plan [Flex pay as you go and Growth subscription](#flex-and-growth) as two choices, one active model per business. Preserve the [Growth v2 sandbox example](../01-product/PRD.md) at ₹2,499 for 1,000 minutes. Keep ₹6,499 for 500 minutes as the ten-business reference. The [paid release](../01-product/V1_SCOPE.md#stage-matrix) requires separate verification for each model. No live pricing, wallet, automatic recharge, plan switch or payment is approved.

[Flex and Growth](#flex-and-growth) · [Wallet](#wallet-and-billing-rules) · [PAYG margins](#pay-as-you-go-margins) · [Plans](#monthly-plans) · [Indian competitors](OUTPERO_COMPARISON.md#monthly-price-comparison) · [Metering](#minute-rules) · [Margins](#margins-at-different-usage-levels) · [Extra minutes](#extra-usage-and-later-options) · [Growth scenarios](#growth-break-even)

### Pricing by phase

Use the [competitor checks](OUTPERO_COMPARISON.md#comparison-by-phase) and existing delivery order. Keep features and controls intact when testing a cheaper offer.

**Initial chat budget.** For the [chat tasks](../../FEATURE_LIST.md#chat-ready-employee), measure one model, existing PostgreSQL search and one isolated calendar. Count input and output tokens, any indexing or embedding usage, tool requests and retries. Record cost per tested conversation and per verified booking. Add other connectors only as tested. No customer wallet deduction or phone minute applies.

**Phase 4 cost check.** Track spend from Stage 1 across the [seven stages](../../FEATURE_LIST.md#72-business-knowledge). Compare the Stage 3 text baseline with Stages 5 and 6 at final review. Include private storage and requests, crawl and extraction work, OCR pages, database and index capacity, optional embedding input and query volume. Record source version, provider rates and retries. Count shared content once within a business. Budget separately for a model change that requires a rebuild. Compare cost per supported answer across the same test questions before adding infrastructure. Keep test spend outside customer charges.

| Phase | Decision and evidence |
|---|---|
| [1 · Business foundation](../../PROGRESS.md#phase-1) | Verify hosting, email, support hours and recovery under load at 10 and 25 businesses. Count each active business member once, including owners. Exclude platform staff. Check owner MFA and deny recharges to managers, staff and platform operators. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | Saving a draft triggers no paid call or model request. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | Measure input and output tokens, streaming time and cost per completed text conversation. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | Measure file processing, indexing, storage, optional embedding and search costs. Re-index only changed content. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | Measure tool calls, failed requests and duplicate prevention. Set time and spend limits. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | Check calendar and CRM terms, scoped MCP hosting and support costs. Count each shared account once. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Measure extra retrieval and reasoning steps. Stop at the approved per-session and business limits. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | Track regression and staff review costs per language and revision. Never deduct test spend from customer balances. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | Check actual billed minutes, peak starts, simultaneous calls and required tools. Compare quotes for 10,000, 25,000, 50,000, 1 lakh and 5 lakh monthly minutes. Measure actual AI time separately from billed units and staff handoff. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Inbound | Verify partner rights, dedicated lines, rental, transfers, calendar and optional message costs. Compare short calls and itemize the monthly line charge separately from usage. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | Obtain purpose-specific route and capacity quotes. Recalculate margins with failed attempts, retries, transfers and reserved promises. Reserve Flex funds or Growth minutes before promises. Fund pilot calls separately. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Usage | Validate one active model, Flex rupee balances or Growth minutes, effective rates, holds, releases, alerts and hard caps. Preserve the existing sandbox example. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Checkout | Check the monthly invoice separately from each Razorpay recharge order. Verify GST, signed results, receipts, duplicate protection and one credit per settled order. Keep live collection off. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Renewals | Reconcile number access, renewals, refunds, reversals, reserved funds and unused credit. Test owner-approved changes at the term boundary. Recheck margins at 10 and 25 businesses. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) | Measure support time, repeat calls, booking accuracy and attendance. Test whether owners would pay the premium for the workflow. Report daily spend, balance changes and both prices for the same eligible usage. Include idle and adverse cases. |

### Flex and Growth

**Plan both models.** Growth is the first fixed subscription candidate. Add Flex alongside it after wallet, legal, carrier and payment checks pass. The owner chooses one model per business for each period. Both retain one dedicated verified line, approved languages, lead management, booking, handoff, authorized callbacks, reporting and the same security controls. Prices below are before applicable GST.

| Term | Flex · pay as you go | Growth · subscription |
|---|---|---|
| Monthly charge | ₹1,199 for access and the number | ₹4,999 including access and the number |
| Calling | No included minutes. Deduct ₹9.50 per billed AI minute from prepaid funds. | 500 shared AI minutes per month. No automatic excess charge. |
| Seats | 3 including the owner | 5 including the owner |
| Funding | Suggested minimum recharge ₹500. The monthly fee is separate. | Monthly invoice. Any future minute pack requires a separate purchase. |
| Example | At 100 minutes the bill is ₹2,149. Contribution is ₹872 (40.6%). | At 350 minutes the bill is ₹4,999. Contribution is ₹2,543 (50.9%). |

Flex is cheaper through 399 billed minutes when three seats suffice. At **400 minutes both cost ₹4,999**. From 401 through 500 minutes Growth costs less. At 500 the saving is ₹950. Compare only eligible plans and the same workload. Do not imply that Growth covers calls beyond its allowance. A monthly fee remains due on Flex even at zero minutes while the line is active.

### Wallet and billing rules

1. **Set the terms.** Platform Admin controls availability of approved billing options. Platform Finance owns the approved fee, rate, minimum recharge, tax treatment, limits and effective dates. Show the Business Owner the full price, renewal, unused-credit and cancellation rules before acceptance. No direct balance editing.
2. **Fund the wallet.** Only the Business Owner can initiate an INR recharge through hosted checkout. Show pending, failed and confirmed payments with references and receipts. Verify the signed result, environment, merchant, business, recharge order, amount, currency and transaction. Credit once. A late, duplicate or mismatched payment cannot buy a second credit or renew service.
3. **Reserve and charge.** Keep posted funds, active holds and available funds distinct. Check caps and current funds before starting or promising work. Reserve the approved maximum including authorized retries. Rate actual connected AI time once under the original terms. Release the unused hold. Keep unknown results on hold for reconciliation. No charge for unanswered attempts, failed reservations, staff tests or provider failures.
4. **Protect the customer.** Managers can monitor authorized spend and lower caps or set alerts. Only the owner funds or changes the model. Show daily spend, actual seconds, billed units, rate, charge, releases and balance history. Decline new unfunded work, finish active calls safely and honor eligible funded promises. Hard stops always apply. Define who absorbs excess before launch. No automatic overage or recharge.
5. **Renew and change.** Collect the monthly access or subscription fee separately. Compare the alternative using real usage. With owner approval, schedule a change for a future term after checking seat limits, line continuity, existing holds and unused funds. Preserve the original terms on pending work. Never convert money to minutes, erase funds or replay calls automatically.
6. **Reconcile.** Restrict credit to the business’s ReachOut services. Prefer no expiry for purchased credit, subject to published terms and legal review. Decide inactivity, cancellation, refunds, reversals and tax documents before accepting funds. Match each adjustment to its source and reviewer. Keep wallet liabilities, earned fees, supplier balances and subscription minutes separate.

**Example before tax.** A confirmed ₹500 recharge adds ₹500. A three-minute hold reserves ₹28.50, leaving ₹471.50 available. A 61-second AI call uses two billed minutes. Deduct ₹19, release ₹9.50 and show ₹481 remaining with no hold. Only ₹19 of usage was earned. The ₹1,199 access fee is billed separately. Replaying the payment or call event leaves the same result.

### Pay as you go margins

Use the [25-business assumptions](#contribution-model) for the same workload across all three models. Monthly contribution equals earned fees × 0.959 less ₹763.60 fixed costs and ₹4.25 per billed AI minute. Apply the 4.1% payment allowance once. Actual gateway costs occur on collections. Reconcile unused credit and fees separately. Amounts are rounded after calculation. Margins are estimates before unbudgeted costs and company overhead.

| AI minutes | Pure usage at ₹9.50, no base fee · contribution | Flex charge | Flex contribution | Flex margin | Growth charge | Growth contribution | Growth margin |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | −₹764 | ₹1,199 | ₹386 | 32.2% | ₹4,999 | ₹4,030 | 80.6% |
| 50 | −₹521 | ₹1,674 | ₹629 | 37.6% | ₹4,999 | ₹3,818 | 76.4% |
| 100 | −₹278 | ₹2,149 | ₹872 | 40.6% | ₹4,999 | ₹3,605 | 72.1% |
| 150 | −₹35 | ₹2,624 | ₹1,115 | 42.5% | ₹4,999 | ₹3,393 | 67.9% |
| 200 | ₹209 | ₹3,099 | ₹1,358 | 43.8% | ₹4,999 | ₹3,180 | 63.6% |
| 250 | ₹452 | ₹3,574 | ₹1,601 | 44.8% | ₹4,999 | ₹2,968 | 59.4% |
| 350 | ₹938 | ₹4,524 | ₹2,087 | 46.1% | ₹4,999 | ₹2,543 | 50.9% |
| 400 | ₹1,181 | ₹4,999 | ₹2,330 | 46.6% | ₹4,999 | ₹2,330 | 46.6% |
| 500 | ₹1,667 | ₹5,949 | ₹2,816 | 47.3% | ₹4,999 | ₹1,905 | 38.1% |
| 1,000 | ₹4,097 | ₹10,699 | ₹5,247 | 49.0% | Outside cap | — | — |
| 2,000 | ₹8,957 | ₹20,199 | ₹10,107 | 50.0% | Outside cap | — | — |

**Why retain the access fee?** Pure usage first covers allocated costs at 158 whole minutes. At 100 minutes it loses ₹278. Flex earns ₹872 there, below the desired 45% typical margin. At 350 minutes an existing Growth customer moving to Flex would reduce monthly contribution by about ₹456. Validate acquisition and retention alongside migration losses.

**Low demand risk.** These rows assume the organization covers the AI minimum. With only ten businesses, ₹1,609 of fixed costs and ₹4.50 per minute, idle Flex loses ₹459 and 100 minutes earns about ₹2. If all 25 businesses are idle on Sarvam Pro, allocate the ₹9,999 minimum once across them. Each Flex account would lose about ₹14 instead of earning ₹386. Check actual usage, minimums, supplier capacity and callback charges before releasing Flex.

**Mixed portfolio.** Ten Flex businesses at 100 minutes and 15 Growth businesses at 350 minutes give 6,250 billed minutes. The model assumes no extra route fee and unchanged support costs.

| Group | Monthly earned revenue | Monthly contribution | Margin |
|---|---:|---:|---:|
| 10 Flex | ₹21,490 | ₹8,723 | 40.6% |
| 15 Growth | ₹74,985 | ₹38,144 | 50.9% |
| **Combined** | **₹96,475** | **₹46,867** | **48.6%** |

Twelve identical months would yield ₹11,57,700 revenue and ₹5,62,404 contribution. Usage varies, so this is a scenario. Unspent wallet deposits are excluded. Confirm accounting and applicable Indian prepaid-credit, tax and consumer terms before sale.

**Later Flex price tests.** At 50 businesses test ₹999/month plus ₹8.50/minute only if the variable cost is ₹4.15 or less. At 100 test ₹799 plus ₹7.50 against ₹4.00 or less. The ₹649 plus ₹6.50 enterprise scenario needs a negotiated quote. Recheck shared expenses, idle losses, buyer value and margins at each point. No customer-count milestone changes an accepted rate.

### Monthly plans

Growth is the primary fixed option alongside Flex. Starter, Business and Scale are later subscription candidates. Prices are before GST. The reference column preserves the earlier ten-business proposal. The target assumes the [revised cost model](#contribution-model). Approximate call counts assume exactly two billed AI minutes per call.

| Plan | Reference | Target | Reduction | AI minutes | Approx. calls | Seats | Later rate per extra minute |
|---|---:|---:|---:|---:|---:|---:|---:|
| Starter | ₹4,499 | ₹3,199 | 28.9% | 250 | 125 | 3 | ₹11.50 |
| **Growth** | **₹6,499** | **₹4,999** | **23.1%** | **500** | **250** | **5** | **₹10.50** |
| Business | ₹9,499 | ₹7,999 | 15.8% | 1,000 | 500 | 10 | ₹9.50 |
| Scale | ₹16,999 | ₹14,999 | 11.8% | 2,000 | 1,000 | 20 | ₹8.50 |

Both billing models and all later tiers include one verified business line, multiple AI employees in approved languages, leads, booking, calendar, staff handoff, reports and role-based access. Requested callbacks, Instant leads and Bulk campaigns may share the allowance only after separate carrier, consent, capacity and cost approval. Keep unsupported routes disabled. No plan promises unlimited calls or additional concurrent lines.

Count customer usage once per business across all employees. AI employees do not add human seats or multiply included minutes. Recheck provider concurrency and campaign costs before enabling paid traffic. The existing price estimates remain unchanged.

### Minute rules

- **Proposed measurement.** Count each chargeable connected AI conversation once. Round its AI portion up to a whole minute. A 15-, 45- or 60-second conversation uses one minute, 61 or 120 seconds uses two, and 150 seconds uses three. Stop the AI meter at confirmed staff handoff. Track the human leg separately. Disclose the approved rule before purchase.
- **No customer deduction** for an unanswered attempt, failed reservation, internal test or provider failure. Keep uncertain attempts reserved until reconciled. Measure any supplier costs separately. Releasing a reservation restores unused allowance.
- **Suggested warnings.** At 70% used show usage, at 85% notify the owner, and at 95% show the remaining allowance and renewal date. These are proposed thresholds within approved controls. Show reserved and available minutes separately. On Growth the examples are 350, 425 and 475 used minutes. For Flex, warn against the approved spending cap and available money after holds.
- **Exhaustion.** Block new unfunded work when available minutes reach zero, including when reservations use the remaining balance. Finish active calls safely and preserve eligible funded callbacks. Hard spending limits, stops and safety holds still block starts. Use approved grace only for eligible existing promises. Never charge an excess fee automatically or treat a later payment as authority to replay an attempt.
- **Short calls.** Show actual and billed time. Compare [30-second and per-second alternatives](OUTPERO_COMPARISON.md#short-calls) against real supplier invoices before changing the unit. Preserve current terms until approved.

### Contribution model

Assume full collection. Share ₹14,090 monthly across paying businesses, comprising ₹6,000 AWS, ₹90 for 10,000 SES sends and ₹8,000 for maintenance and support. Add ₹200 per dedicated ordinary Plivo number. Count the line in the [₹6,290 provider example](#cost-options) only once. Increase the shared budget if hosting, email or staffing grows. Using Resend Pro instead adds ₹1,710 across the platform under these assumptions.

| Input | Reference | Revised target |
|---|---:|---:|
| Paying businesses | 10 | 25 |
| Shared cost per business | ₹1,409 | ₹563.60 |
| Fixed allocation including one line | ₹1,609 | ₹763.60 |
| AI per started minute | ₹3.50 | ₹3.25 |
| One aligned ordinary telephone leg | ₹0.38 | ₹0.38 |
| Buffer for transfers and failed attempts | ₹0.62 | ₹0.62 |
| **Variable budget per minute** | **₹4.50** | **₹4.25** |
| Payment allowance on pre-GST price | 4.1% | 4.1% |

**Check the minimum.** [Sarvam Pro](#voice-plan-selection) costs at least ₹9,999 monthly across the organization. At 25 Growth accounts, 70% use means 8,750 billed minutes and full use means 12,500. Both cover this minimum. Verify the ten-call concurrency limit, starts, language support, live tools and privacy. Allocate any shortfall once across the pool, and obtain a quote if a higher tier is required. Sarvam's Growth tier and ReachOut Growth have different terms.

**Calculation.** Monthly contribution equals the fee before GST × 0.959 less the fixed allocation and billed minutes × variable budget. Divide by the pre-GST fee for the margin. Replace the payment allowance with actual processing costs, including applicable taxes on fees. Avoid counting [gateway fees](#payment-costs) twice. Reconcile each call leg and replace the buffer with measured costs. Include extra staffing, onboarding, refunds, route charges and other attributable expenses when known. Full payroll, sales, acquisition and development expenses remain outside this model.

### Margins at different usage levels

Aim for 45–55% contribution at 70% use and at least 30% at full use. Seventy percent is a scenario. Compare each plan against its own reference margin as well. Round only after calculating totals.

| Plan | Reference at 70% | Target at 70% | Contribution at 70% | Reference at full use | Target at full use | Contribution at full use |
|---|---:|---:|---:|---:|---:|---:|
| Starter | 42.6% | 48.8% | ₹1,560 | 35.1% | 38.8% | ₹1,242 |
| Growth | 46.9% | 50.9% | ₹2,543 | 36.5% | 38.1% | ₹1,905 |
| Business | 45.8% | 49.2% | ₹3,932 | 31.6% | 33.2% | ₹2,657 |
| Scale | 49.4% | 51.1% | ₹7,670 | 33.5% | 34.1% | ₹5,120 |

**Growth example.** At 350 minutes, ₹4,999 less ₹204.96 for payment processing, ₹763.60 allocated costs and ₹1,487.50 usage leaves ₹2,542.94. The original reference left ₹3,048.54. All four modeled percentages improve at 70% and full use, but contribution in rupees per business falls. If both must hold, test **₹5,599** at the revised costs. It leaves ₹3,118 at 70% and ₹2,481 at full use, above the former ₹3,049 and ₹2,374.

**Sensitivity.** Change one assumption at a time. The 25% column assumes the pooled AI rate remains available. Check actual minimums at low volume. The other columns assume full use. The route cost is a stress case awaiting a quote.

| Plan | 25% use | ₹4.50 per minute | Extra ₹1,500 route per business | 10% annual discount |
|---|---:|---:|---:|---:|
| Starter | 63.7% | 36.9% | −8.1% | 32.5% |
| Growth | 70.0% | 35.6% | 8.1% | 31.7% |
| Business | 73.1% | 30.1% | 14.5% | 26.3% |
| Scale | 76.6% | 30.8% | 24.1% | 27.3% |

Growth can absorb about ₹406 of additional monthly expense before falling below 30% at full use, or only about ₹80 to retain the original 36.5% margin. Adding ₹1,500 per business would require at least ₹6,660 for a 30% margin. If actual terms fail the margin or capability checks, revise the quote or keep the offer disabled.

### Extra usage and later options

**Future subscription packs.** Flex recharges buy service credit separately from these minute packs. The owner would explicitly approve a purchase. The examples require separate terms for expiry, invoicing, refunds and remaining balances. No automatic top-up, excess invoice or immediate switch is planned.

| Plan | Previous rate | Proposed per minute | 100 minutes | 500 minutes | Contribution per extra minute | Incremental margin |
|---|---:|---:|---:|---:|---:|---:|
| Starter | ₹12 | ₹11.50 | ₹1,150 | ₹5,750 | ₹6.78 | 58.9% |
| Growth | ₹11 | ₹10.50 | ₹1,050 | ₹5,250 | ₹5.82 | 55.4% |
| Business | ₹10 | ₹9.50 | ₹950 | ₹4,750 | ₹4.86 | 51.2% |
| Scale | ₹9 | ₹8.50 | ₹850 | ₹4,250 | ₹3.90 | 45.9% |

Assume the base fee covers fixed costs. Deduct 4.1% and ₹4.25 per extra minute. Recheck capacity and minimums. Compare the proposed Starter and Growth pack rates with a ₹9.50 ceiling to avoid charging subscribers more per extra minute than Flex. At ₹9.50 the incremental margin is 51.2%. Keep the pack prices undecided. Defer annual discounts. A 10% discount puts Business and Scale below the 30% full-use target and reduces every plan below its original margin.

**Other ideas for later review.** An additional approved number at ₹499/month, an extra seat at ₹299/month, 1,000 permitted WhatsApp confirmations at ₹299, assisted setup at ₹1,999 or custom assistant setup from ₹4,999 require separate scope and cost approval. Exclude these from launch revenue. Verify the right to provision each line, message consent and onboarding effort before quoting.

### Growth break-even

At the original ₹6,499 and ₹4.50/minute, four Growth accounts cover the modeled shared budget at either 350 or 500 minutes each. Ten accounts generate ₹64,990 monthly revenue and an estimated ₹30,485 contribution at 70% use or ₹23,735 at full use. At ₹4,999 and the original costs, ten businesses would return only 18.7% at full use. The four-account result cannot justify the lower price. Company break-even needs actual overhead and supplier commitments.

| Paying businesses | Monthly price to test | Variable budget | Margin at 70% | Margin at full use |
|---|---:|---:|---:|---:|
| 10 · Reference | ₹6,499 | ₹4.50 | 46.9% | 36.5% |
| 10 · If Pro qualifies | ₹6,349 | ₹4.25 | 47.1% | 37.1% |
| 25 · Target | ₹4,999 | ₹4.25 | 50.9% | 38.1% |
| 25 · Protect rupees per account | ₹5,599 | ₹4.25 | 55.7% | 44.3% |
| 50 · Higher volume | ₹4,499 | ₹4.15 | 52.9% | 39.1% |

At 25 Growth accounts at ₹4,999, monthly revenue would be ₹1,24,975. Contribution would be ₹63,574 at 70% or ₹47,636 at full use. The 50-business scenario assumes the higher volume rate, sufficient capacity and unchanged shared costs. These are internal review points. Before any sale, compare [competitor prices and service](OUTPERO_COMPARISON.md#monthly-price-comparison), obtain written terms and complete [commercial approval](../02-domain/BUSINESS_RULES.md#143-managed-cloud-telephony-and-commercial-release-gate). Keep live billing disabled pending approval.

## 1. Build costs

These are planning rates for a staffed build. Replace the hourly rates with actual loaded staff costs. The 744 hours cover the earlier calling pilot, including its test automation, deployment and handover. They do not estimate the current staged release.

| Role | Hours | Assumed ₹ per hour | Estimated cost |
|---|---:|---:|---:|
| Full-stack lead | 320 | 800–1,400 | ₹2,56,000–4,48,000 |
| Voice and integration engineer | 240 | 1,000–1,600 | ₹2,40,000–3,84,000 |
| QA and automation | 96 | 450–800 | ₹43,200–76,800 |
| Product and UX | 48 | 600–1,000 | ₹28,800–48,000 |
| Native reviewers, initial Telugu and Hindi example | 40 | 400–700 | ₹16,000–28,000 |
| **Labour** | **744** | | **₹5,84,000–9,84,800** |
| Contingency at 15% of labour | | | ₹87,600–1,47,720 |
| Two months of test hosting and call trials | | | ₹15,000 |
| **Total before GST** | | | **₹6,86,600–11,47,520** |

The ₹15,000 allowance covers two months of test infrastructure at ₹6,000 and ₹3,000 for trial usage. In the historical budget sensitivity, at two billed minutes for each of 100 calls per provider, the phone test alone would be approximately ₹780 on Sarvam and ₹1,104 on Bolna Standard if the bundled rates apply. For the current proposed [test mix](PROJECT_STATUS.md), separate 30 isolated policy checks and 70 controlled line scenarios per provider across both languages. The latter would use 140 minutes at two minutes each before any additional legs or rounding. Confirm test number costs, actual model and voice costs, credits and real tariffs. [Sarvam rate card](https://www.sarvam.ai/products/voice-agents/pricing) · [Bolna pricing](https://www.bolna.ai/pricing)

**Staff verification costs.** Budget actual model, voice and carrier charges for approved checks. Measure them separately from customer minutes. No hosted simulation service is required.

### BD18 replacement estimate · inputs outstanding

| Increment | Dependencies and estimate owner | Measure separately |
|---|---|---|
| A · isolated build | Engineering and QA after policy and adapter walkthroughs | Per-slice effort for access, evidence, concurrency, recovery, test environments, native review and controlled vendor proofs |
| B · pilot increment | Operations and voice lead after test-line results, supplier quotes and rota | Shared infrastructure allocation, dedicated number and setup, answered and failed pulses, transfer legs, calendar, incident coverage and staff minutes. Include actual expenses while customer billing is disabled |
| C · paid increment | Finance and engineering after pilot demand, pricing and gateway terms | Checkout and renewal work, collection and refund charges, tax treatment, reconciliation labour, support and reserve exposure |

Before committing dates, name each contributor, obtain available hours and loaded rates, record vendor lead times and estimate low/high effort by increment. Sum shared costs once. Separate cash outlay from staff effort and monthly run rate. No staged total or binding tariff is supported yet.

## 2. Infrastructure

| Item | Monthly estimate | Basis |
|---|---:|---|
| Linux host, public IPv4, 4 GB | ₹2,160 | US$24 at an assumed ₹90 per US dollar. |
| Managed PostgreSQL, encrypted, 2 GB | ₹2,700 | US$30 standard plan. The high-availability equivalent is US$60. |
| Monitoring, snapshots, queue, secrets and DNS | ₹1,140 | Combined planning allowance. Check utilization after the first invoice. |
| **Infrastructure** | **₹6,000** | One production environment. Retire temporary staging resources after acceptance when safe. Include charges for retained resources and backups. |
| Sarvam integrated inbound number example | ₹59 | One rental per 30 days. Use the separate Plivo estimate below for the recommended pilot configuration. |

Cloud prices use the [Lightsail rate card](https://aws.amazon.com/lightsail/pricing/) and [Mumbai region](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-regions-and-availability-zones-in-amazon-lightsail.html). Budget the dedicated Google Calendar account separately from staff login. Assume Google Calendar Standard tier within its [published limits](https://developers.google.com/workspace/calendar/api/guides/quota). Moving only the database to high availability adds about ₹2,700 per month. A second host and load balancer would cost extra.

**Reference estimate.** At the same ₹90 per US dollar, add [Resend Pro](https://resend.com/pricing) at $20 (₹1,800) and one [Plivo domestic number](https://www.plivo.com/voice/pricing/in/) at ₹200 to the ₹6,000 infrastructure estimate. This gives **₹8,000 per month** before call usage, tax, additional services, support and any partner or plan minimums. Do not add the Sarvam rental again.

### Provider budget

The [local password flow](../../FEATURE_LIST.md#phase-1-access-today) sends no login emails. It incurs no email delivery fees. Keep the existing production allowance for OTP, invitations and access notices. Include resends and failed deliveries when checking the sender tier.

Use [the phase checklist](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) to confirm the account tier and approvals before committing funds. Figures below use the same ₹90 per US dollar and exclude taxes unless stated.

| Phase | What to budget |
|---|---|
| [1 · Business foundation](../../PROGRESS.md#phase-1) | Keep the ₹6,000 infrastructure estimate and add ₹1,800 for Resend Pro. Evaluate [smaller hosting and email options](#cost-options) separately. Use included GitHub Actions minutes and [SQS requests](https://aws.amazon.com/sqs/pricing/) where eligible. Check domain, runner and staging costs. |
| [2 · AI employee management](../../PROGRESS.md#phase-2) | Saving a draft triggers no paid call or model request. |
| [3 · LLM and text chat](../../PROGRESS.md#phase-3) | Measure input and output tokens, streaming time and cost per completed text conversation. |
| [4 · Knowledge base and RAG](../../PROGRESS.md#phase-4) | Measure file processing, indexing, storage, optional embedding and search costs. Re-index only changed content. |
| [5 · Tool calling and actions](../../PROGRESS.md#phase-5) | Measure tool calls, failed requests and duplicate prevention. Set time and spend limits. |
| [6 · Connectors, plugins and MCP](../../PROGRESS.md#phase-6) | Check calendar and CRM terms, scoped MCP hosting and support costs. Count each shared account once. |
| [7 · Agentic RAG and memory](../../PROGRESS.md#phase-7) | Measure extra retrieval and reasoning steps. Stop at the approved per-session and business limits. |
| [8 · Chat testing and approval](../../PROGRESS.md#phase-8) | Track regression and staff review costs per language and revision. Never deduct test spend from customer balances. |
| [9 · Voice integration](../../PROGRESS.md#phase-9) | Count the ₹3,000 test allowance once. Compare Bolna on the same tasks. Select one [voice plan](#voice-plan-selection) by billed minutes, peak load, tool access and privacy. Avoid duplicate speech or model fees. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Inbound | Add ₹200/month per ordinary Plivo number. [Compare rentals and recharge fees](#6-managed-number-economics). Reuse authorized calendars within the free API limits. Direct Meta utility delivery costs ₹115 for 1,000 billable summaries at ₹0.115 each. |
| [10 · Numbers and telephony](../../PROGRESS.md#phase-10) · Outbound | Reuse the worker and queue. Exclude cancelled and duplicate attempts. Obtain a separate quote for screening, registration, capacity, rental and actual outbound use before estimating savings. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Usage | Retain the internal ledger. Allocate shared minimums once and compare cost per verified outcome by business. Keep customer terms independent of supplier discounts. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Checkout | On ₹1,000 at 2% plus 18% GST on the fee, allow ₹23.60. Compare [negotiated rates](#payment-costs) on the same transaction mix. |
| [11 · Wallet and billing](../../PROGRESS.md#phase-11) · Renewals | On ₹1,000 at 2.9% including the extra 0.9% recurring card fee, allow ₹34.22 with the same GST assumption. Count that total once. Request UPI AutoPay and eMandate quotes. |
| [12 · Analytics and optimization](../../PROGRESS.md#phase-12) | Use existing reports and limit repetitive diagnostics. Preserve critical alerts and audit evidence. Sentry Developer covers one user within limits. Include ₹2,610/month if Team is needed. The reference already excludes Team. |

### Cost options

Each example includes one ordinary Plivo number (₹200), encrypted PostgreSQL (₹2,700) and the ₹1,140 supporting services allowance. The server and email columns show the other monthly costs. Choose one row. Annual figures assume 12 identical months before calls. The free rows assume low email volume. Compare the production example with Pro at the same 10,000 sends.

| Scenario | Server | Email | Monthly total | Annual total | Annual saving vs reference |
|---|---:|---:|---:|---:|---:|
| Reference · Resend Pro | ₹2,160 | ₹1,800 | ₹8,000 | ₹96,000 | ₹0 |
| Low volume · Resend Free | ₹2,160 | ₹0 | ₹6,200 | ₹74,400 | ₹21,600 |
| Pilot · 2 GB and Resend Free | ₹1,080 | ₹0 | ₹5,120 | ₹61,440 | ₹34,560 |
| Production example · 10,000 SES emails | ₹2,160 | ₹90 | ₹6,290 | ₹75,480 | ₹20,520 |

- **Hosting.** A [2 GB Lightsail host](https://aws.amazon.com/lightsail/pricing/) saves ₹1,080/month only after peak, deployment and recovery tests pass. Keep the encrypted database and backups. The 1 GB database lacks encryption.
- **Resend.** [Free](https://resend.com/pricing) allows 100 emails/day, 3,000/month and one webhook endpoint. Check bursts, alerts and separate signing secrets per environment. It cannot serve two independent endpoints on one free account. Keep Pro when needed.
- **Amazon SES.** [À-la-carte sending](https://aws.amazon.com/ses/pricing/) at $0.10 per 1,000 recipients costs ₹9, ₹27, ₹90, ₹225 or ₹450 for 1,000, 3,000, 10,000, 25,000 or 50,000 recipient sends respectively. With Essentials at $0.16 per 1,000, 10,000 sends cost ₹144 and the monthly total becomes ₹6,344. Verify the actual plan and include data, events, integration and operating costs. Require [production access and delivery tests](../05-operations/THIRD_PARTY_APPS.md#phase-1) before switching.

### Voice plan selection

Use [Sarvam's published pricing](https://docs.sarvam.ai/voice-agents/pricing). Round each call up to a whole AI minute before summing. The monthly voice charge is the higher of the minimum and the billed minutes multiplied by the plan rate. Add telephony separately.

| Plan | Rate per started minute | Monthly minimum | Simultaneous calls | Starts per minute | Suggested monthly minutes |
|---|---:|---:|---:|---:|---:|
| Pay as you go | ₹3.50 | ₹0 | 4 | 20 | Below 3,000 |
| Pro | ₹3.25 | ₹9,999 | 10 | 50 | 3,000 to below 16,000 |
| Growth | ₹3.15 | ₹49,999 | 30 | 150 | 16,000 to below 65,000 |
| Business | ₹3.00 | ₹1,99,999 | 200 | 800 | 65,000 to below 2,00,000 |
| Enterprise | Quote | Contract | Contract | Contract | 2,00,000 or above, or required capabilities |

The ranges are review points. At 3,000 billed minutes, Pro costs ₹9,999 after the minimum, versus ₹10,500 on pay as you go. Compare actual bills near each boundary. Limits apply across the organization, including incoming calls and callbacks. Allow for peaks and growth. Reject plans that would drop calls, weaken privacy or lose booking tools or staff transfer. Custom tool authoring may require Enterprise at any volume.

At pay-as-you-go rates, removing one unnecessary billed minute on 10,000 calls would save ₹35,000 in AI charges. Check actual durations, repeat calls and completed outcomes. Never cut off a conversation, skip verification or omit a confirmation to reach a time target.

### Monthly comparison

Assume one ordinary domestic leg, equal voice and phone durations and whole-minute calls. The reference uses ₹8,000 plus ₹3.88 per minute. It is a price comparison only, since pay-as-you-go capacity may be insufficient. The alternative uses ₹6,290 including 10,000 SES emails, plus the selected voice bill and ₹0.38 per phone minute. Each saving already includes the ₹1,710 email difference.

| Billed minutes | Reference total | Alternative plan | AI bill | Phone usage | Alternative total | Monthly saving |
|---:|---:|---|---:|---:|---:|---:|
| 0 | ₹8,000 | Pay as you go | ₹0 | ₹0 | ₹6,290 | ₹1,710 |
| 500 | ₹9,940 | Pay as you go | ₹1,750 | ₹190 | ₹8,230 | ₹1,710 |
| 1,000 | ₹11,880 | Pay as you go | ₹3,500 | ₹380 | ₹10,170 | ₹1,710 |
| 2,000 | ₹15,760 | Pay as you go | ₹7,000 | ₹760 | ₹14,050 | ₹1,710 |
| 5,000 | ₹27,400 | Pro | ₹16,250 | ₹1,900 | ₹24,440 | ₹2,960 |
| 10,000 | ₹46,800 | Pro | ₹32,500 | ₹3,800 | ₹42,590 | ₹4,210 |
| 20,000 | ₹85,600 | Growth | ₹63,000 | ₹7,600 | ₹76,890 | ₹8,710 |
| 50,000 | ₹2,02,000 | Growth | ₹1,57,500 | ₹19,000 | ₹1,82,790 | ₹19,210 |
| 1,00,000 | ₹3,96,000 | Business | ₹3,00,000 | ₹38,000 | ₹3,44,290 | ₹51,710 |

Apply [actual billing increments](#6-managed-number-economics) per call and leg. These examples exclude transfers, callbacks, domain, staging, paid monitoring, WhatsApp messages, payment fees, partner and enterprise minimums, support and tax. Recheck volume plans and capacity at higher usage. Keep customer pricing provisional until statements and service terms are verified.

### Payment costs

Ask [Razorpay](https://razorpay.com/pricing/) for a volume quote, especially above ₹5 lakh per month. At an illustrative 2% versus [Cashfree](https://www.cashfree.com/payment-gateway-charges/) at 1.95%, the difference is ₹50 per ₹1 lakh collected before tax and other charges. That is ₹250 on ₹5 lakh, ₹500 on ₹10 lakh or ₹2,500 on ₹50 lakh. Compare payment success, fixed fees, implementation, support, refunds and settlement delays before changing providers. Exclude temporary offers from recurring savings.

For renewals, compare the total fees and retry costs per successful collection for each approved method. Keep original mandates and existing refund handling. Assume no saving until the merchant has written terms and verified settlement results.

## 3. Monthly calls

Model each connected inbound conversation at 120 seconds, requested follow-up at 90 seconds and cold conversation at 45 seconds. Include two additional minutes of human forwarding for 10% of inbound calls. Assume a standard Sarvam inbound line and a separate approved carrier for all outbound minutes. Different call lengths and voicemail pickup change the result.

| Monthly mix · inbound / follow-up / cold | Agent minutes | Before outbound carrier | Carrier allowance | Monthly total |
|---|---:|---:|---:|---:|
| **600 / 400 / 0** | 2,000 | ₹13,635 | ₹1,980 | **₹15,615** |
| 400 / 350 / 250 | 1,750 | ₹12,568 | ₹2,070 | ₹14,638 |
| 2,000 / 1,750 / 1,250 | 8,750 | ₹36,416.50 | ₹4,350 | ₹40,766.50 |

**Why the second case costs less.** It replaces longer calls with 45-second conversations. Cold outreach is a historical sensitivity example only and excluded from V1 operations. A lower invoice does not imply better conversion.

**How to update the estimate**

1. Sum each call’s duration rounded up separately to whole agent minutes. Use ₹3.50 per minute on pay-as-you-go. For 8,750 minutes use Pro at ₹3.25, subject to a ₹9,999 monthly minimum. Do not add speech recognition, text-to-speech or language model fees again. [Voice pricing](https://docs.sarvam.ai/voice-agents/pricing)
2. Add ₹0.20 per started 30 seconds of inbound telephony and ₹0.40 per started 30 seconds forwarded to a normal telephone. Forwarded time incurs no agent fee under the modeled plan. Add ₹6,059 for infrastructure and the standard number.
3. Replace the illustrative outbound allowance of ₹1,500 per month plus ₹0.60 per started outbound minute with the written quote. For 400 follow-ups of 90 seconds, that is 800 billed minutes and ₹1,980. The allowance is a modeling input. It does not establish any carrier’s eligibility or price.

**First scenario reconciled.** ₹6,059 fixed + ₹7,000 agent + ₹480 inbound telephony + ₹96 forwarding + ₹1,980 outbound allowance = **₹15,615**. With zero outbound calls and no outbound rental, the PRD’s separate 200-call inbound test mix costs ₹1,332 including the number, or ₹7,332 with infrastructure. Its duration mix differs from this table.

**Other cash requirements.** Allow 8–16 engineering support hours per month at ₹1,000 per hour if purchased separately. That brings the 1,000-call pilot to **₹23,615–31,615 per month** with maintenance. Exclude GST, representative time, one-off registration, enterprise minimums, external CRM fees, outbound transfers and any carrier charges for unsuccessful attempts until quoted. Reprice after the first 100 connections using actual billed pulses.

## 4. Service and integration estimates to collect

Re-estimate before agreeing to pricing or support coverage. Collect one-time setup, recurring minimums, per-unit rates, overages, taxes and renewal dates. Use actual billable units and separate fixed from variable costs.

| Cost group | Inputs needed |
|---|---|
| Service operations | Onboarding hours, support hours by coverage period, language QA, incident response, restore drills and monitoring |
| Staff email | Resend plan, verified sending domain, monthly login OTPs, replacements, invitations, access notices, recovery support and overage costs. Verify current terms before budgeting. |
| Calling | Measured agent and carrier pulses, connected and failed attempts, transfers, numbers, reserved capacity and provider support tier |
| Optional confirmation | Approved template and provider fees, attempted and delivered volumes, failure handling |
| Subscription billing | Hosted checkout, collection and recurring fees, refund reconciliation, failed-payment support |
| Phase 6 pilot and later connectors | Provider edition, sandbox, requests and limits, mapping work, support for failed syncs, permission review and maintenance per vendor version |

Calculate monthly contribution per business as collected subscription revenue net of refunds and applicable pass-through taxes, less attributable vendor and service costs. Track shared overhead separately. Do not assume the sample growth-plan price covers these costs. Do not include deferred connector revenue in the pilot forecast.

## 5. Pay-as-you-use versus fixed subscription · D06 and H17

**Decision under study.** This earlier sensitivity uses a different calling mix, outbound allowance and fee. Use the [current proposal](#subscription-proposal) for the new scenarios. Compare both models using the same observed calls. A business pays either for its measured usage up to an agreed spending cap or a fixed subscription with a disclosed included allowance. Test both on paper. Keep Growth v2 as the single sandbox fixture. For the planned dual offering, accept one approved tariff per business and period. Avoid surprise overages, silent conversion between models or an unlimited offer.

### Worked sensitivity in INR per active business-month

The two proposed price points below are deliberately hypothetical probes, not customer quotes. Use §3's 600/400 mix with no cold calls, scaled by billed agent minutes. Customer units mirror the assumed supplier rounding solely for comparison. At 1,000 billed minutes the modeled mix is 300 inbound calls and 200 follow-ups. At 2,000 minutes the §3 scenario has 1,000 calls. Actual durations and separate telephony pulses must be measured.

- Voice ₹3.50 + inbound ₹0.24 + transfer ₹0.048 + outbound ₹0.24 = ₹4.028 per agent minute, using §3 and the [Sarvam rate card](https://docs.sarvam.ai/voice-agents/pricing). Assume ₹300 per hour of transfer staffing for 120 minutes per 2,000 agent minutes, another ₹0.30 per unit. Combined variable cost ₹4.328. Replace staff and carrier assumptions with observations.
- Illustrative shared case assumes ten businesses sharing ₹6,000 infrastructure and ₹8,000 monthly maintenance equally. Each has ₹59 inbound rental and an illustrative ₹1,500 outbound rental. Fixed cost per account = ₹2,959. Shared capacity, route suitability and this level of support are unverified.
- Assume a collection fee of 2% of billed revenue and full collection. Modeled result = 0.98 × customer charge − ₹2,959 − ₹4.328 × billed minutes. No GST in this exercise. Excludes acquisition, onboarding, other staff work, minimum commitments, failed attempt charges, refunds and optional channels. Consequently these are operating sensitivities before omitted costs, not actual profit.

| Billed minutes | Allowance used | Service cost before fee | Growth fixture ₹2,499 result | Metered ₹9/min charge | Metered result | Fixed ₹8,499 result |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0% | ₹2,959 | −₹509.98 | ₹0 | −₹2,959 | ₹5,370.02 |
| 250 | 25% | ₹4,041 | −₹1,591.98 | ₹2,250 | −₹1,836 | ₹4,288.02 |
| 500 | 50% | ₹5,123 | −₹2,673.98 | ₹4,500 | −₹713 | ₹3,206.02 |
| 750 | 75% | ₹6,205 | −₹3,755.98 | ₹6,750 | ₹410 | ₹2,124.02 |
| 1,000 | 100% | ₹7,287 | −₹4,837.98 | ₹9,000 | ₹1,533 | ₹1,042.02 |

Both fixed examples assume 1,000 included minutes. The metered comparison uses the same volume and an illustrative ₹9,000 ceiling. At full use, voice alone costs ₹3,500, exceeding Growth by ₹1,001 even before other costs. Under these assumptions pure metering breaks even at 659 whole minutes. Full-use fixed break-even is ₹7,287 / 0.98, approximately ₹7,436 before omitted costs. The illustrative ₹8,499 fixed option costs the buyer less than ₹9 per minute from 945 minutes. At ten accounts these are still hypotheses. With one pilot account bearing all shared costs subtract a further ₹12,600 from every result. At full usage the illustrative fixed result then becomes −₹11,557.98.

### Decision rule

Start with a fixed capped subscription as the simpler sandbox experience. Use [Flex](#flex-and-growth) for the planned metered option. Keep pure usage as a cost comparison only. A minimum fee improves coverage but weakens the appeal to occasional users. At zero free allowance decline unfunded new work, honor eligible existing reservations and finish active calls. Reserve approved usage before promising, including the funded retry allowance. After failed renewal honor eligible reservations only during approved limited grace. At expiry route unresolved obligations to staff. Disclose who absorbs excess. No charge for failed reservations or rehearsals.

Before selecting a model compare actual bills and staffing at low, typical and full use, supplier minimums, high transfer rates, short calls, staff costs, churn, acquisition cost per activated customer and payback from observed monthly contribution. If contribution is zero or negative, no finite payback is demonstrated. Finance sets a target contribution margin, tax presentation, rounding, dispute rules, collection timing and reserve policy. A metered release additionally needs approval for billing basis, invoicing, payment authorization and failed collection. Re-test BIL01–08 with the chosen terms. Reject both offers if the buyer's validated value is lower than sustainable cost.

### Reservation and grace sensitivity

Use [BR-BIL-001–004](../02-domain/BUSINESS_RULES.md) for both tariff experiments. The preceding cost table measures realized usage only. Do not bill or recognize consumption on reservation. Cost retries from actual pulses and any charge for unconnected attempts. Charge a unit to its funding term once, even when the provider reports it after renewal. Do not count a released unit as revenue. Verify provider fees separately from customer units.

For stress testing, a fictional 100 outstanding callbacks each with two reserved units leave 200 units exposed if renewal fails. At the illustrative ₹4.328 variable cost per unit, full consumption would incur ₹865.60 before additional fees, assuming the same mix as §5. Actual callback-only cost may differ. A further 50 retry units at the same illustrative rate add ₹216.40 if approved and actually used. Exclude already counted realized costs. No automatic grace size, tariff, retry budget or extra collection is approved.

## 6. Managed number economics

**BD19 is unresolved.** These supplier comparisons isolate phone and voice charges. Section 5 models a different mix of outbound, staffing and infrastructure costs. Neither calculation sets a customer price.

### Comparable published inputs

Use one dedicated line, one ordinary domestic leg per connected call and whole-minute conversations for this comparison. Assume identical AI and phone duration, one rental cycle, no promotional route and no other charges. Reconcile actual cycles over calendar dates. A 30-day rental can fall due twice in one calendar month.

| Input | Sarvam integrated | Sarvam with Plivo India |
|---|---:|---:|
| [Sarvam voice PAYG](https://docs.sarvam.ai/voice-agents/pricing) per started 60 seconds | ₹3.50 | ₹3.50 |
| Ordinary phone charge per started 30 seconds | ₹0.20 | ₹0.19 equivalent |
| One line | ₹59 per 30 days for listed series | ₹200 monthly domestic |
| 100 aligned minutes | ₹449 | ₹588 |
| 250 | ₹1,034 | ₹1,170 |
| 500 | ₹2,009 | ₹2,140 |
| 1,000 | ₹3,959 | ₹4,080 |
| 2,000 | ₹7,859 | ₹7,960 |
| 5,000 | ₹19,559 | ₹19,600 |

Sources include [Plivo India rates](https://www.plivo.com/voice/pricing/in/) and [billing increments](https://docs.plivo.com/docs/faq/billing-and-invoices/billing-concepts). Verify the actual route and invoice. Add applicable taxes, setup, minimums, transfers, number category, capacity and other fees. Obtain a complete Exotel quote before comparing totals.

**Phase 10 decisions.** The integrated option saves ₹121 at 1,000 aligned minutes for one approved trial line. At 10,000 minutes the ordinary Plivo line costs ₹59 less on the same rental assumptions. Keep dedicated verified lines and written partner rights for independent businesses. Never pool unrelated customers on one number to lower rent.

[Plivo funding](https://docs.plivo.com/docs/faq/billing-and-invoices/payments) is prepaid. A ₹2,000 card recharge at 2% adds ₹40. Supported netbanking starts at ₹10,000 with no gateway fee. On ₹1 lakh already due for replenishment, this could avoid ₹2,000 in fees. Check bank availability and posting time. Count the fee separately from rental and usage. The monthly comparison assumes no recharge saving.

### Rounding and sales assumptions

Round each billable call and leg separately. A connected 61-second call with equal AI and phone duration costs 2 × ₹3.50 + 3 × ₹0.20 = **₹7.60** integrated, or ₹7.57 with the illustrative Plivo leg. Verify unanswered, voicemail, transfer and retry treatment with V09. Never import another carrier's billing rules into a customer allowance.

At 1,000 aligned minutes a hypothetical ₹5,999 receipt leaves ₹2,040 after integrated provider cost alone. That amount still has to cover other costs. The separate Growth v2 sandbox fixture at ₹2,499 falls ₹1,460 short even before those costs. Keep it out of commercial quotes.

### Full-use sensitivity

These older test cases assume one Plivo domestic line, ₹500 allocated monthly operations and a hypothetical 2% fee on the illustrated revenue. Use these as discovery inputs only. They deliberately omit much of §5's overhead and give no entitlement to a second plan.

| Test revenue | Minutes | Supplier | Operations + fee | Contribution | Share |
|---:|---:|---:|---:|---:|---:|
| ₹2,999 | 250 | ₹1,170 | ₹559.98 | ₹1,269.02 | 42.3% |
| ₹4,499 | 500 | ₹2,140 | ₹589.98 | ₹1,769.02 | 39.3% |
| ₹7,499 | 1,000 | ₹4,080 | ₹649.98 | ₹2,769.02 | 36.9% |

**Adverse example.** If a proposed customer unit were 60 aggregate seconds, 1,000 conversations of 30 seconds would consume 500 customer units but incur 1,000 AI minutes. Plivo domestic calls cost ₹190, AI ₹3,500 and rent ₹200. At ₹4,499, subtracting ₹589.98 for operations and fees leaves **₹19.02** before omitted costs. This is a sensitivity test. Customer rounding is undecided.

Test low, typical, full and adverse usage using the same business cohort and actual bills. Use revenue net of applicable taxes and deductions. Count each refund and fee once. Include onboarding, support, infrastructure, transfer legs, retry exposure, cross-term grace, failed attempts, supplier minima and capacity. Apply shared minima once per actual billing pool and allocate transparently. Compare capped metering and a fixed plan with buyer evidence. Reject a plan that misses the approved margin or cash buffer.

### Supplier liquidity

For each funding account and currency start with verified usable credit or approved postpaid headroom. Subtract charges not reflected yet, protected rentals due before replenishment, remaining authorized call exposure across businesses and the finance buffer. Count each liability once. Avoid subtracting posted charges from an already reduced balance. A pending recharge adds no headroom.

For example, ₹5,000 confirmed less ₹500 unposted, ₹1,000 protected rentals, ₹2,500 reserved exposure and ₹500 buffer leaves ₹500. Two requests for ₹400 cannot both be accepted. Test that one loses the race, even across tenants. Separate phone and AI accounts must each pass. Where both draw on one pool, combine their costs before testing.

Treat a prepaid top-up as funding. Attribute actual expense to rental and usage records. Reconcile supplier, account, business, assignment, call leg, raw duration, pulse, tariff version, tax, currency, invoice reference and correction. Hold unmatched items for review. Customer minutes, cash settlement and supplier expense each have their own history.
