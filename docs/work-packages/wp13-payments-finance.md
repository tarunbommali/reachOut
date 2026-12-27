# WP13 · Live payments and platform finance

| Field | Value |
|---|---|
| ID | WP13 |
| Status | Blocked |
| Owner | Billing and finance |
| Depends on | [WP08](wp08-billing.md) local ledger/invoices, approved gateway test plan, and Finance security sign-off |
| Feature IDs | F18.16 → F18.28 → F18.29 → F18.30 → F17.5 → F18.17 → F17.2 → F18.18 → F17.3 → F17.4 → F18.5 → F18.4 |
| Touches | [PostgreSQL schema](../../packages/db/schema.sql), `subscriptions`, `wallet_ledger`, `invoices`, `payments`, Billing & Platform Finance |
| Scope | Commercial terms, payment gateway checkout, renewals, cancellations, refunds, and Finance reconciliation. |
| Out of scope | Production live charges until Finance and security approvals are recorded. |

[All packages](README.md) · [Completion checks](GUIDE.md)

**Outcome** Payment checkout, renewals, refunds, and commercial terms reconcile 1:1 with immutable invoices and ledger entries with zero double-settlement.

## Baseline & risks

- **Known baseline** `schema.sql` defines `subscriptions`, `wallets`, and `credit_transactions`; no payment or finance routes are registered yet.
- **Open risk / blocker** Blocked on [WP08](wp08-billing.md) ledger reconciliation and an approved payment-gateway sandbox/security test plan.

## Architecture & LLD alignment

- **LLD sources:** [03-queue.txt](../04-engineering/lld-sources/03-queue.txt) & [04-event-bus.txt](../04-engineering/lld-sources/04-event-bus.txt) (idempotent webhook settlement) and [07-consistency.txt](../04-engineering/lld-sources/07-consistency.txt) (atomic renewal/cancellation at cutoff and reconciled refunds).

## Review before implementation

Agree pricing, gateway and renewal policies before settlement. Separate checkout return, verified payment, settlement and provider-managed refund evidence. Finance cannot initiate refunds here.

[Case IDs and expected results](../06-planning/MANUAL_TESTING.md#wp13) · [API decisions](../04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Storage decisions](../04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package)

## Tasks

- [ ] **13A · Commercial terms and finance controls · F18.16–F18.18, F18.28–F18.30** Manage platform plans, accepted commercial terms, and Finance-scoped ledger/invoice inspection.\
  **Command / check** Verify Finance vs. non-Finance RBAC and pin active subscriptions to accepted terms.\
  **Done when** Rate edits affect new terms only and non-Finance admins cannot alter commercial balances.

- [ ] **13B · Checkout and webhook settlement · F17.5, F17.2, F18.4** Integrate sandboxed payment checkout and verified webhook settlement with idempotent invoice settlement.\
  **Command / check** Replay duplicate payment webhooks, test redirect without webhook, and verify failed/pending attempts.\
  **Done when** One accepted settlement credits/activates once and a redirect alone grants no access.

- [ ] **13C · Renewals and refunds · F17.3, F17.4, F18.5** Implement subscription renewal/cancellation at cutoff and refund reconciliation against captured payments.\
  **Command / check** Race renewal vs. cancellation at cutoff and replay verified provider refund events.\
  **Done when** Cutoff decisions are atomic, late payments cannot reopen ended terms, and refunds never exceed captured amounts.

## Routes

| Method | Path | Status | Purpose |
|---|---|---|---|
| GET | `/v1/billing/payments`, `/v1/admin/finance/ledger`, `/v1/admin/finance/terms` | `planned` | Read payment attempts, Finance ledger, and commercial terms |
| POST | `/v1/billing/checkout`, `/v1/webhooks/payments`, `/v1/billing/subscriptions/cancel` | `planned` | Start checkout, process signed payment webhooks, and cancel at cutoff |
| POST | `/v1/admin/finance/terms` | `planned` | Publish commercial terms |
| PATCH | `/v1/admin/finance/terms/:id` | `planned` | Update or retire platform commercial term offerings |

## Browser acceptance

- [ ] **Owner · checkout** Complete a sandboxed checkout and reload → Invoice marks paid once and balance updates.
- [ ] **Finance · refund** Reconcile an observed provider refund against its original capture → Ledger and invoice reflect it once. No console action issues funds.
- [ ] **Access denial** Open `/admin/finance` as non-Finance admin or Staff → Denied with no financial data exposed.
- [ ] **Cleanup** Sign out and reset sandboxed payment/ledger fixtures → Next run starts clean.

## Manual QA steps

1. Log in as **Owner**, open **Plans & Billing**, complete a sandboxed INR checkout/recharge, and reload—confirm the invoice marks paid once and wallet balance updates once.
2. Replay the same payment webhook or reopen the redirect URL—confirm no duplicate credit is added.
3. Log in as **Platform Finance**, inspect the ledger/terms, and issue a partial refund—confirm the invoice and ledger match.
4. Log in as **Manager**, **Staff**, and a non-Finance admin—confirm checkout and `/admin/finance` are blocked for all three.

## Evidence & sign-off

| Record | Fill on completion |
|---|---|
| Cases | Record each case ID and task, role, expected and actual result, test title or evidence and remaining blocker. |
| Storage decision | Reuse, extend or no change ___ · reason and retention ___ · isolation and recovery proof ___ |
| Candidate | Revision ___ · schema checksum ___ · date ___ · local origin ___ |
| Test context | Task and feature IDs ___ · roles ___ · viewport widths ___ |
| Commands and exit codes | Command ___ → exit ___ · passed / failed ___ |
| Counts observed and results | Settlements ___ · duplicate webhooks ignored ___ · refunds reconciled ___ |
| Evidence | Redacted walkthrough ___ · test report ___ |
| Follow-ups logged | Gateway or reconciliation gap ___ · owner ___ |
| Independent QA | Pending · name, date and result ___ |
| Technical review | Pending · name, date and result ___ |
| Personal sign-off | Pending · user decision and date ___ |
