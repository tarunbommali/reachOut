# reachOut

A business answers enquiries in its enabled languages, starting with Telugu and Hindi, books appointments and returns calls customers requested. Staff take over when the assistant cannot safely finish. V1 includes [multiple AI employees](../FEATURE_LIST.md#create-and-assign-an-ai-employee) with Instant, Bulk and Inbound modes. See the [hiring form](03-design/UX_DESIGN.md#hiring-form-placeholders) and [employee schema](04-engineering/DATABASE_DESIGN.md#49-ai-employee-hiring).

**Start with [Roadmap and progress](../PROGRESS.md).** The [36 tracked items](../FEATURE_LIST.md#built-features-by-phase) span staff and leads in Phase 1 and employee setup in Phase 2. F04 privacy remains blocked on the signed-in Leads and Tasks workflows. [Saved employee checks](06-planning/MANUAL_TESTING.md#saved-employee-checks) are available separately. No manual pass or release approval has been recorded.

**Phase 1 access.** [What works and what is missing](../PROGRESS.md#authentication-and-rbac) · [Current roles](../FEATURE_LIST.md#current-access-and-planned-roles) · [Local password checks](06-planning/MANUAL_TESTING.md#local-access-checks) · [Production sign-in](../FEATURE_LIST.md#sign-in-by-role).

**[Twelve-phase build order](../PROGRESS.md#phases)** · [Employee journey](../FEATURE_LIST.md#employee-journey-by-phase) · [Chat tasks](../PROGRESS.md#chat-readiness) · [Transcript guide](04-engineering/SYSTEM_DESIGN.md#transcript-guide) · [Chat acceptance](06-planning/MANUAL_TESTING.md#chat-acceptance) · [Chat and voice checks](06-planning/MANUAL_TESTING.md#employee-journey-checks). Start with one text agent, add knowledge and tools, verify it in chat, then reuse it for voice.

**Phase 4** · [7 stages and 17 subtask statuses](../PROGRESS.md#phase-4-rag-subtasks) · [Library features](../FEATURE_LIST.md#72-business-knowledge) · [Relationships](02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#business-knowledge-relationships) · [Database](04-engineering/DATABASE_DESIGN.md#phase-4-knowledge-storage) · [Evaluation](06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks)

| Question | Where to look |
|---|---|
| What does each feature do? | [Feature list by module](../FEATURE_LIST.md) · Follow the Scope links in Progress for the matching requirements. |
| Where do I find sign-in, permissions or lead management? | [Phase 1 features](../PROGRESS.md#phase-1) · [Feature folders](04-engineering/FRONTEND_ARCHITECTURE.md#feature-folders) |
| How do staff sign in? | [Email OTP and MFA by role](../FEATURE_LIST.md#sign-in-by-role) · [Resend delivery](04-engineering/INTEGRATIONS.md#staff-email-through-resend) · [Sign-in and membership](01-product/PRD.md#911-sign-in-and-team-membership) · [Manual checks](06-planning/MANUAL_TESTING.md#f04a--email-otp-login) |
| Which accounts, credentials and approvals do we need? | [Setup by phase](05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) · [Budget by phase](06-planning/COSTS.md#provider-budget) · [Savings and limits](06-planning/COSTS.md#cost-options) · [Evidence](05-operations/THIRD_PARTY_APPS.md#provider-evaluation) · [Providers by phase](../PROGRESS.md#providers-by-phase) · [Platform settings](05-operations/CONFIGURATION.md#provider-settings) |
| How do pay as you go and subscriptions compare? | [Flex and Growth](06-planning/COSTS.md#flex-and-growth) · [Wallet rules](06-planning/COSTS.md#wallet-and-billing-rules) · [Margins](06-planning/COSTS.md#pay-as-you-go-margins) · [Competitors](06-planning/OUTPERO_COMPARISON.md#pay-as-you-go-and-subscriptions) |
| Where are billing and payments? | [Usage and plans](../PROGRESS.md#phase-11) · [Invoices and payment gateway](../PROGRESS.md#phase-11) · [Renewals, cancellations and refunds](../PROGRESS.md#phase-11) |
| Where are assistant setup, calls and reports? | [Assistant and handoff](../PROGRESS.md#phase-2) · [Inbound and bookings](../PROGRESS.md#phase-10) · [Callbacks](../PROGRESS.md#phase-10) · [Reports and alerts](../PROGRESS.md#phase-12) |
| Who can see or change a record? | [User roles](../FEATURE_LIST.md#user-roles) · [Permissions by phase](../PROGRESS.md#role-permissions-by-phase) · [Restricted actions](../FEATURE_LIST.md#separate-permissions-by-phase) |
| Which settings belong to each admin? | [Platform Admin](../FEATURE_LIST.md#platform-admin-by-phase) · [Business Admin](../FEATURE_LIST.md#business-admin-by-phase) · [Handoffs by phase](../PROGRESS.md#admin-responsibilities-by-phase) |
| Who can change a fixed value? | [Platform and business settings by phase](05-operations/CONFIGURATION.md#who-controls-each-setting) · [Examples from the current build](05-operations/CONFIGURATION.md#fixed-values-found-in-the-local-build) |
| How do languages become available? | [Platform controls](01-product/PRD.md#calling-language-settings) · [Business choices](../FEATURE_LIST.md#35-business-languages) · [Language relationships](04-engineering/DATABASE_DESIGN.md#46-language-schema) |
| How are the records related? | [Entity catalog](02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md#5-conceptual-entity-catalogue) · [Core schema](04-engineering/DATABASE_DESIGN.md#31-core-schema-by-workflow) · [Relationship diagrams](04-engineering/DATABASE_DESIGN.md#4-relationships) |
| How does a call work? | [System design and sources](04-engineering/SYSTEM_DESIGN.md#how-a-call-works) |
| Which part owns each decision? | [Low-level design and conflict handling](04-engineering/REACHOUT_LLD.md#target-design-by-phase) |
| What should the customer or staff member see? | [Frontend architecture](04-engineering/FRONTEND_ARCHITECTURE.md) |

**Check permissions.** Compare [current roles](../FEATURE_LIST.md#current-access-and-planned-roles) with [target permissions](../FEATURE_LIST.md#ai-employee-permissions) and run the [allowed and denied cases](06-planning/MANUAL_TESTING.md#employee-journey-checks) for each phase.

**How to use the plan.** Finish one complete feature at a time, from the interface through the stored result. After independent QA and technical review, record the user’s test result before moving on. [Manual checks](06-planning/MANUAL_TESTING.md) follow the same order. Release stages A, B and C control test, pilot and paid access separately.

For a specific decision, see [release scope](01-product/V1_SCOPE.md#stage-matrix), [business rules](02-domain/BUSINESS_RULES.md), [assistant setup](01-product/AI_VOICE_PLATFORM.md), [API](04-engineering/API_DESIGN.md), [database](04-engineering/DATABASE_DESIGN.md) or [recovery](05-operations/RUNBOOK_RECOVERY.md).

[Team handoffs](06-planning/TEAM_ASSIGNMENTS.md) and [release evidence](06-planning/PROJECT_STATUS.md) record earlier checks. The generated [team snapshot](06-planning/DELIVERY.md) and internal dashboard predate the pause. Their labels and queue order are historical. Use Progress for current work. Archived plans and screen references do not authorize a release.
