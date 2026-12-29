# Browser-testable work packages

[WP01–02 review, remaining gaps and next implementation steps](WP01-WP02-REVIEW.md) · [Manual walkthrough](../06-planning/MANUAL_TESTING.md#wp01-and-wp02-manual-testing) · [Isolated review setup](GUIDE.md#test-setup)

Follow [build order](../../PROGRESS.md#work-packages-in-build-order) and its prerequisite checks. The first brief verifies tooling. Twelve product briefs own 90 features. The [deferred groups](../../PROGRESS.md#deferred-packages) own the other 32. Ready means the independent work can start once authorized. It grants no approval for dependent operations. Use the [case index](../06-planning/MANUAL_TESTING.md#acceptance-cases) for test IDs. Update briefs in place.

| WP | Title | Owner | Status | Depends on |
|---|---|---|---|---|
| [WP01](wp01-verify-progress-snapshot.md) | Verify the 122-feature progress snapshot | Frontend and tooling | In Progress | None. A named build and independent review are still needed for approval. |
| [WP02](wp02-callback-privacy.md) | Callback privacy, transfers and access loss | Assigned work | In Progress | Local implementation and [automated checks](../06-planning/PROJECT_STATUS.md#wp02-verification) passed. Independent QA, technical review and manual approval are pending. |
| [WP07](wp07-platform.md) | Platform console, policy and redacted audit | Platform administration | Blocked | WP09 platform grants and MFA, WP10 stop recovery before suspension, WP03 invitation acceptance for onboarding and WP12 health for the overview. |
| [WP03](wp03-team.md) | Invitations, staff removal and reason lists | Identity and access | In Progress | [Phase 4 complete locally](wp03-team.md#phase-4-invitation-lifecycle). Phase 5 has not started. WP02 ownership, WP07 limits and mandatory reasons, WP09 recipient proof and delivery. |
| [WP04](wp04-business.md) | Business profile, languages and setup checklist | Business settings | Ready | WP03 staff and WP07 grants and audit. |
| [WP05](wp05-leads.md) | Leads, household numbers, sources, purposes and closure | Leads and enquiries | Ready | WP02 privacy, WP04 offers and WP07 source policy. |
| [WP06](wp06-employees.md) | AI employee readiness, section edits and revision comparison | Employee editor | Ready | WP04 languages and offers. |
| [WP08](wp08-billing.md) | Plans, wallet ledger and printable invoices | Billing and ledger | Blocked | Approved test plans, rates, business roles and reconciled test ledger entries. |
| [WP09](wp09-access-imports.md) | Access, recovery and CSV imports | Identity and platform access | Ready | WP02 access controls. Verify grants with existing accounts, invitations with WP03 and imports with WP05. |
| [WP10](wp10-protection-bookings.md) | Calling permission, stops and bookings | Protection and scheduling | Ready | WP02 privacy and existing leads for stop checks. WP05 intake for full coverage. Calendar and messaging evidence for external confirmation. |
| [WP11](wp11-llm-chat-tools.md) | LLM text chat and tool calling | AI runtime and chat | Ready | WP04 approved facts and WP06 revisions. WP12 provider verification before external model use. |
| [WP12](wp12-reporting-ops.md) | Reporting, notifications and operations | Analytics and operations | Ready | WP02 privacy and existing platform authority for isolated checks. WP07 console for full review. |
| [WP13](wp13-payments-finance.md) | Live payments and platform finance | Billing and finance | Blocked | [WP08](wp08-billing.md) local ledger/invoices, approved gateway test plan, and Finance security sign-off |
