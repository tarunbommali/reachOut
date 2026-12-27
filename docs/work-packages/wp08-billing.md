# WP08 · Plans, wallet ledger and printable invoices

| Field | Value |
|---|---|
| ID | WP08 |
| Status | Blocked |
| Owner | Billing and ledger |
| Depends on | Approved test plans, rates, business roles and reconciled test ledger entries. |
| Feature IDs | F16.1 → F16.2 → F16.4 → F16.3 → F17.1 |
| Touches | [Subscriptions and wallets](../../packages/db/schema.sql), [credit transactions](../../packages/db/schema.sql), `invoices`, Plans & Billing and print preview |
| Scope | Read local plan and wallet records, lower a spending cap and print a sample invoice. |
| Out of scope | Live payments, recharge, tax filing, renewal, gateway operations and external alerts. |

[All packages](README.md) · [Completion checks](GUIDE.md) · [Template](TEMPLATE.md)

**Outcome** An Owner can reconcile a local test balance to its ledger and print a database-backed sample invoice. A Manager can lower a spending cap within the permitted scope.

## Baseline & risks

- **Known baseline** `schema.sql` defines subscription and wallet records. Credit transactions reference the signed-in business. A sample print preview alone cannot verify persisted invoice lines.
- **Open risk / blocker** Reconcile the legacy workspace with the active business and wallet before reusing transactions. Replayed adjustments must never double-count money.

## Architecture & LLD alignment

- **LLD sources:** [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (idempotent integer-paise ledger & immutable invoices) and [06-limits.txt](../04-engineering/lld-sources/06-limits.txt) (hard spending caps overriding reservations).

## Review before implementation

Use disposable accounts, agreed test terms and actual stored ledger rows. A printed example cannot prove settlement. Match every hold, release and debit before WP13.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp08) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **08A · Plan and balances · F16.1–F16.2** Read the active plan, trial and billing dates, seat usage and applicable rates via proposed `GET /v1/billing/summary`.\
  **Command / check** Compare Growth and Flex fixtures after reload. Reconcile included, reserved, consumed, released and remaining minutes separately from INR.\
  **Done when** Each business shows one active plan and its own dates, rates, seats and minute totals.

- [ ] **08B · Flex ledger · F16.4** Verify the business-to-wallet mapping and serve posted, reserved and available INR with paged entries via proposed `GET /v1/wallet`.\
  **Command / check** Use integer paise. Replay synthetic reserve, release and settlement events, page through the ledger and test uncertain usage.\
  **Done when** Each adjustment posts once, posted less reserved equals available, and uncertain usage remains held for review.

- [ ] **08C · Spending controls · F16.3** Support lower caps and local low-balance settings through proposed `GET/PATCH /v1/billing/limits`.\
  **Command / check** As Manager lower a cap with existing reservations, then request an increase and recharge. Reload and inspect server state.\
  **Done when** The lower cap persists, existing reservations survive, both disallowed writes fail and no alert leaves the fixture.

- [ ] **08D · Printable invoice · F17.1** Store immutable business-scoped invoice lines and connect proposed `GET /v1/billing/invoices` and detail to Owner print preview.\
  **Command / check** Compare dates, units, amounts and totals with PostgreSQL. Change current rates and reopen the same invoice.\
  **Done when** Original totals and lines remain unchanged. Only the authorized Owner can print and the page says **Sample · no payment due**.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/billing/summary`, `/v1/wallet`, `/v1/billing/limits` | `planned` | Read active plan, minute/INR balances, ledger, and spending caps |
| GET | `/v1/billing/invoices`, `/v1/billing/invoices/:id` | `planned` | List and read immutable business-scoped sample invoices |
| PATCH | `/v1/billing/limits` | `planned` | Lower business spending caps within permitted limits |

## Browser acceptance

- [ ] **Owner** Open Plans & Billing with ₹1,000 posted and ₹200 reserved → Available balance is ₹800 and ledger entries match the fixture.
- [ ] **Ledger · reload** Use the fixture to release ₹50 and settle ₹150. Replay both and refresh → Posted ₹850, reserved ₹0 and available ₹850. No duplicate entry appears.
- [ ] **Owner · print** Open the sample invoice and inspect print preview → Line items and totals match stored values and **Sample · no payment due** is visible.
- [ ] **Manager** In a separate session lower the test cap from ₹700 to ₹500. Reload and try an increase → ₹500 persists. The increase is denied.
- [ ] **Access denial** Follow the invoice URL as Staff and as an Owner of another business → Neither account sees invoice data.
- [ ] **Cleanup** Close print preview, sign out and use a fresh test ledger → No payment or external alert is generated.

## Manual QA steps

1. Log in as **Owner** and open **Plans & Billing** on a seeded business (`₹1,000` posted, `₹200` reserved → `₹800` available).
2. Trigger a synthetic `₹50` release and `₹150` settlement, replay both, and reload—confirm `₹850` posted, `₹0` reserved, `₹850` available, and no duplicate ledger entries.
3. Open a sample invoice and check Print Preview—confirm totals match Postgres and **Sample · no payment due** is visible.
4. Log in as **Manager**, lower the spending cap from `₹700` to `₹500`, reload, and try increasing it back (must be denied).
5. Log in as **Staff** and another business's **Owner** and open the invoice URL—confirm both are denied.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Posted / reserved / available ___ · replay duplicates ___ · saved cap ___ · invoice total ___ · denied reads ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Reconciliation difference or print issue ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
