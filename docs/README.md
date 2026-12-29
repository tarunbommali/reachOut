# reachOut

## Where to make a change

| Question | Update here |
|---|---|
| What should work and what exists? | [Feature register](../FEATURE_LIST.md). Keep one row per product ID. |
| What comes next and who approved it? | [Build order and decisions](../PROGRESS.md) and the [existing brief](work-packages/README.md). Phase references group related work. |
| How will we know it works? | [Case index](06-planning/MANUAL_TESTING.md#acceptance-cases), [test standards](04-engineering/TESTING.md#case-evidence) and [observed results](06-planning/PROJECT_STATUS.md). |
| Is a route available? | [Registered operations](04-engineering/API_SPECIFICATIONS.md#registered-routes) and [planned contracts](04-engineering/API_SPECIFICATIONS.md#package-contracts). |
| What is stored? | [Installed relationships](04-engineering/DATABASE_DESIGN.md#installed-schema) and [schema.sql](../backend/db/schema.sql). Review proposed changes [per package](04-engineering/DATABASE_DESIGN.md#storage-decisions-by-package). |

Update files in place. Preserve historical evidence and generated views. Raise a mismatch against the owning row before changing scope or recording approval.

**Backend** · [Registered operations](04-engineering/API_SPECIFICATIONS.md) · [Database](04-engineering/DATABASE_DESIGN.md) · [Folder hierarchy](04-engineering/REACHOUT_LLD.md#backend-folder-hierarchy) · [Chat](../FEATURE_LIST.md#chat-ready-employee)

A business answers enquiries in its enabled languages, starting with Telugu and Hindi, books appointments and returns calls customers requested. Staff take over when the assistant cannot safely finish. V1 includes [multiple AI employees](../FEATURE_LIST.md#create-and-assign-an-ai-employee) with Instant, Bulk and Inbound modes. See the [hiring form](03-design/UX_DESIGN.md#hiring-form-placeholders) and [employee schema](04-engineering/DATABASE_DESIGN.md#saved-employee-configurations).

**Start with the [18 modules and 122 sub-features](../FEATURE_LIST.md#master-feature-index).** Use [Progress](../PROGRESS.md) for package order and acceptance. See [32 platform features](../FEATURE_LIST.md#f18--platform-administration-and-finance), [console checks](06-planning/MANUAL_TESTING.md#platform-console-checks), [PostgreSQL schema](../backend/db/schema.sql) and [authenticated browser results](06-planning/PROJECT_STATUS.md#browser-regressions). [Enquiry work](06-planning/MANUAL_TESTING.md#enquiry-work-review), [manual callback review](06-planning/MANUAL_TESTING.md#callback-privacy-review) and [employee checks](06-planning/MANUAL_TESTING.md#saved-employee-checks) remain open.

**Phase 1 access.** [What works and what is missing](../FEATURE_LIST.md#phase-1-access-today) · [Current roles](../FEATURE_LIST.md#current-access-and-planned-roles) · [Local password checks](06-planning/MANUAL_TESTING.md#local-access-checks) · [Production sign-in](../FEATURE_LIST.md#sign-in-by-role).

**[Work packages in build order](../PROGRESS.md#work-packages-in-build-order) · [Phase reference](../PROGRESS.md#phases)** · [Employee journey](../FEATURE_LIST.md#chat-ready-employee) · [Chat tasks](../FEATURE_LIST.md#chat-ready-employee) · [Transcript guide](04-engineering/SYSTEM_DESIGN.md#transcript-guide) · [Chat acceptance](06-planning/MANUAL_TESTING.md#chat-acceptance) · [Chat and voice checks](06-planning/MANUAL_TESTING.md#employee-journey-checks). Start with one text agent, add knowledge and tools, verify it in chat, then reuse it for voice.

**Phase 4** · [7 stages and 17 subtask statuses](../FEATURE_LIST.md#72-business-knowledge) · [Library features](../FEATURE_LIST.md#72-business-knowledge) · [Relationships](02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#business-knowledge-relationships) · [Database](04-engineering/DATABASE_DESIGN.md#phase-4-knowledge-storage) · [Evaluation](06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks)

| Question | Where to look |
|---|---|
| Where are page layouts and interaction rules maintained? | [Central UI/UX specification](03-design/UX_DESIGN.md) |
| What does each feature do? | [Feature list by module](../FEATURE_LIST.md) · Match the ID to a [test case](06-planning/MANUAL_TESTING.md#acceptance-cases). |
| Where do I find sign-in, permissions or lead management? | [Phase 1 features](../PROGRESS.md#phase-1) · [Feature folders](04-engineering/FRONTEND_ARCHITECTURE.md#feature-folders) |
| How do staff sign in? | [Email OTP and MFA by role](../FEATURE_LIST.md#sign-in-by-role) · [Resend delivery](04-engineering/INTEGRATIONS.md#staff-email-through-resend) · [Sign-in and membership](01-product/PRD.md#911-sign-in-and-team-membership) · [Manual checks](06-planning/MANUAL_TESTING.md#f011--email-otp-login) |
| Which accounts, credentials and approvals do we need? | [Setup by phase](05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) · [Budget by phase](06-planning/COSTS.md#provider-budget) · [Savings and limits](06-planning/COSTS.md#cost-options) · [Evidence](05-operations/THIRD_PARTY_APPS.md#provider-evaluation) · [Providers by phase](../FEATURE_LIST.md#providers-by-phase) · [Platform settings](05-operations/CONFIGURATION.md#provider-settings) |
| How do pay as you go and subscriptions compare? | [Flex and Growth](06-planning/COSTS.md#flex-and-growth) · [Wallet rules](06-planning/COSTS.md#wallet-and-billing-rules) · [Margins](06-planning/COSTS.md#pay-as-you-go-margins) · [Competitors](06-planning/OUTPERO_COMPARISON.md#pay-as-you-go-and-subscriptions) |
| Where are billing and payments? | [Usage and plans](../PROGRESS.md#phase-11) · [Invoices and payment gateway](../PROGRESS.md#phase-11) · [Renewals, cancellations and refunds](../PROGRESS.md#phase-11) |
| Where are assistant setup, calls and reports? | [Assistant and handoff](../PROGRESS.md#phase-2) · [Inbound and bookings](../PROGRESS.md#phase-10) · [Callbacks](../PROGRESS.md#phase-10) · [Reports and alerts](../PROGRESS.md#phase-12) |
| Who can see or change a record? | [User roles](../FEATURE_LIST.md#user-roles) · [Permissions by phase](../FEATURE_LIST.md#separate-permissions-by-phase) · [Restricted actions](../FEATURE_LIST.md#separate-permissions-by-phase) |
| Which settings belong to each admin? | [Platform Admin](../FEATURE_LIST.md#platform-admin-by-phase) · [Business Admin](../FEATURE_LIST.md#business-admin-by-phase) · [Handoffs by phase](../FEATURE_LIST.md#platform-admin-by-phase) |
| Who can change a fixed value? | [Platform and business settings by phase](05-operations/CONFIGURATION.md#who-controls-each-setting) · [Examples from the current build](05-operations/CONFIGURATION.md#fixed-values-found-in-the-local-build) |
| How do languages become available? | [Platform controls](01-product/PRD.md#calling-language-settings) · [Business choices](../FEATURE_LIST.md#f03--business-and-phone-setup) · [Language relationships](04-engineering/DATABASE_DESIGN.md#101-core-er-diagram) |
| How are the records related? | [Entity catalog](02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#5-conceptual-entity-catalogue) · [Core schema](04-engineering/DATABASE_DESIGN.md#saved-employee-configurations) · [Relationship diagrams](04-engineering/DATABASE_DESIGN.md#101-core-er-diagram) |
| How does a call work? | [System design and sources](04-engineering/SYSTEM_DESIGN.md#how-a-call-works) |
| Which part owns each decision? | [Low-level design and conflict handling](04-engineering/REACHOUT_LLD.md#target-design-by-phase) |
| What should the customer or staff member see? | [Frontend architecture](04-engineering/FRONTEND_ARCHITECTURE.md) |

**Choose work** from the [13 packages](work-packages/README.md). [WP02 local checks](06-planning/PROJECT_STATUS.md#wp02-verification) passed. [Review WP01 and WP02](06-planning/MANUAL_TESTING.md#wp01-and-wp02-manual-testing) on one build. Independent QA, technical review and manual approval remain pending. Use [dependencies](../PROGRESS.md#work-packages-in-build-order) before moving on.

**Check permissions.** Compare [current roles](../FEATURE_LIST.md#current-access-and-planned-roles) with [target permissions](../FEATURE_LIST.md#ai-employee-permissions) and run the [allowed and denied cases](06-planning/MANUAL_TESTING.md#employee-journey-checks) for each phase.

**How to use the plan.** Finish one complete feature at a time, from the interface through the stored result. After independent QA and technical review, record the user’s test result before moving on. [Manual checks](06-planning/MANUAL_TESTING.md) follow the same order. Release stages A, B and C control test, pilot and paid access separately.

For a specific decision, see [release scope](01-product/V1_SCOPE.md#stage-matrix), [business rules](02-domain/BUSINESS_RULES.md), [assistant setup](01-product/AI_VOICE_PLATFORM.md), [API](04-engineering/API_SPECIFICATIONS.md), [database](04-engineering/DATABASE_DESIGN.md) or [recovery](05-operations/RUNBOOK_RECOVERY.md).

[Team handoffs](06-planning/TEAM_ASSIGNMENTS.md) and [release evidence](06-planning/PROJECT_STATUS.md) record earlier checks. The generated [team snapshot](06-planning/DELIVERY.md) and internal dashboard predate the pause. Their labels and queue order are historical. Use Progress for current work. Archived plans and screen references do not authorize a release.
