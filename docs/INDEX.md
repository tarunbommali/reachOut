# Documentation Index

A quick, simple guide to every file in the `docs/` folder, covering product, domain, design, engineering, operations, planning, work packages, and archived references.

Start with the [feature register](../FEATURE_LIST.md), [package order](../PROGRESS.md#work-packages-in-build-order), [test cases](06-planning/MANUAL_TESTING.md#acceptance-cases), [API contracts](04-engineering/API_SPECIFICATIONS.md#package-contracts) and [installed ER diagrams](04-engineering/DATABASE_DESIGN.md#installed-schema). Archived records and generated snapshots do not set current delivery order.

### Root (`docs/`)
- [LOCAL_TESTING.md](./LOCAL_TESTING.md) — Explains how to set up a local database and run walkthroughs and tests.
- [README.md](./README.md) — Introduces the platform and links to key backend, database, and design guides.

### Product (`docs/01-product/`)
- [AI_VOICE_PLATFORM.md](./01-product/AI_VOICE_PLATFORM.md) — Describes how AI voice employees handle text chats, tools, and future phone calls.
- [PRD.md](./01-product/PRD.md) — Lists the product requirements, feature owners, and expected outcomes for reachOut.
- [reachOut — Product Guide.md](./01-product/reachOut%20%E2%80%94%20Product%20Guide.md) — Explains the pilot product journey in Telugu and Hindi from setup to calls.
- [V1_SCOPE.md](./01-product/V1_SCOPE.md) — Defines what is included in V1 and what stays out of scope.

### Domain (`docs/02-domain/`)
- [BUSINESS_RULES.md](./02-domain/BUSINESS_RULES.md) — Sets the core business, permission, and customer-stop rules across the app.
- [CONCEPTUAL_ENTITY_ARCHITECTURE.md](./02-domain/CONCEPTUAL_ENTITY_ARCHITECTURE.md) — Shows how businesses, employees, chats, leads, and wallets relate to each other.

### Design (`docs/03-design/`)
- [CALL_SCRIPTS.md](./03-design/CALL_SCRIPTS.md) — Provides example Telugu and Hindi call scripts for pilot conversations.
- [typography.css](./03-design/typography.css) — Defines the shared fonts for English, Hindi, and Telugu web screens.
- [UX_DESIGN.md](./03-design/UX_DESIGN.md) — Details the UI screens, states, and placeholders across the web app.

### Engineering (`docs/04-engineering/`)
- [ADR_001_MODULAR_MONOLITH.md](./04-engineering/ADR_001_MODULAR_MONOLITH.md) — Records the decision to build a modular monolith with a background worker.
- [API_SPECIFICATIONS.md](./04-engineering/API_SPECIFICATIONS.md) — Lists all registered HTTP API routes, request rules, and planned phase contracts.
- [DATABASE_DESIGN.md](./04-engineering/DATABASE_DESIGN.md) — Documents the PostgreSQL tables, relationships, and schema design.
- [FRONTEND_ARCHITECTURE.md](./04-engineering/FRONTEND_ARCHITECTURE.md) — Explains how the React web app routes, queries, and access checks work.
- [INTEGRATIONS.md](./04-engineering/INTEGRATIONS.md) — Defines safe boundaries for external CRMs, calendars, connectors, and MCP tools.
- [REACHOUT_LLD.md](./04-engineering/REACHOUT_LLD.md) — Describes the low-level backend folder structure, permissions, and delivery sequence.
- [REVIEWER.md](./04-engineering/REVIEWER.md) — Provides a checklist for engineers and reviewers to verify new features.
- [SYSTEM_DESIGN.md](./04-engineering/SYSTEM_DESIGN.md) — Explains the overall system architecture and how calls and safety gates work.
- [TESTING.md](./04-engineering/TESTING.md) — Sets the repository standard for test types, folders, edge cases, and CI.

### Engineering · LLD Sources (`docs/04-engineering/lld-sources/`)
- [01-orchestration.txt](./04-engineering/lld-sources/01-orchestration.txt) — Reference lesson notes on orchestration service design.
- [02-calendar.txt](./04-engineering/lld-sources/02-calendar.txt) — Reference lesson notes on calendar event scheduling.
- [03-queue.txt](./04-engineering/lld-sources/03-queue.txt) — Reference lesson notes on pub/sub message queue design.
- [04-event-bus.txt](./04-engineering/lld-sources/04-event-bus.txt) — Reference lesson notes on how an event bus works.
- [05-rule-engine.txt](./04-engineering/lld-sources/05-rule-engine.txt) — Reference lesson notes on building a rule engine.
- [06-limits.txt](./04-engineering/lld-sources/06-limits.txt) — Reference lesson notes on API limits and breakdowns.
- [07-consistency.txt](./04-engineering/lld-sources/07-consistency.txt) — Reference lesson notes on read-your-writes consistency.
- [08-interfaces.txt](./04-engineering/lld-sources/08-interfaces.txt) — Reference lesson notes on the Interface Segregation Principle.
- [09-events.txt](./04-engineering/lld-sources/09-events.txt) — Reference transcript comparing inheritance and composition for events.
- [10-strategy.txt](./04-engineering/lld-sources/10-strategy.txt) — Reference lesson notes on the Strategy design pattern.
- [EventBusLLDdiagram-210512-150637.png](./04-engineering/lld-sources/EventBusLLDdiagram-210512-150637.png) — Diagram illustrating the reference event bus low-level design.
- [reachOut-reference-extract.zip](./04-engineering/lld-sources/reachOut-reference-extract.zip) — Zip archive containing extracted reference design materials.
- [SOURCES.txt](./04-engineering/lld-sources/SOURCES.txt) — Lists the origin and SHA-256 checksum of the reference LLD source files.

### Operations (`docs/05-operations/`)
- [CONFIGURATION.md](./05-operations/CONFIGURATION.md) — Explains environment variables, database pool limits, and local setup settings.
- [PRODUCTION_REVIEW.md](./05-operations/PRODUCTION_REVIEW.md) — Outlines infrastructure, reliability, and security checks required before production use.
- [RUNBOOK_RECOVERY.md](./05-operations/RUNBOOK_RECOVERY.md) — Step-by-step incident response and database/stop recovery procedures.
- [SERVICE_QUALITY.md](./05-operations/SERVICE_QUALITY.md) — Defines latency, quality, and support targets alongside competitor benchmarks.
- [THIRD_PARTY_APPS.md](./05-operations/THIRD_PARTY_APPS.md) — Evaluates external voice, messaging, and calendar providers and required approvals.

### Planning (`docs/06-planning/`)
- [BUILD_READINESS.md](./06-planning/BUILD_READINESS.md) — Tracks architecture decisions, setup steps, and release readiness checks.
- [COSTS.md](./06-planning/COSTS.md) — Estimates platform, model, and telephony costs and separates billing concepts.
- [DELIVERY.md](./06-planning/DELIVERY.md) — Preserves an archived snapshot of earlier team handoffs and QA notes.
- [FEATURE_ROADMAP.md](./06-planning/FEATURE_ROADMAP.md) — Points to the master feature register and phase sign-off documents.
- [LLD_CHANGES.md](./06-planning/LLD_CHANGES.md) — Lists backend design fixes and exit tests grouped by feature.
- [MANUAL_TESTING.md](./06-planning/MANUAL_TESTING.md) — Maps 122 product cases to work packages and deferred groups. Start with [WP01 and WP02 account setup](./06-planning/MANUAL_TESTING.md#prepare-business-accounts).
- [OUTPERO_COMPARISON.md](./06-planning/OUTPERO_COMPARISON.md) — Compares reachOut workflows and capabilities against Outpero.
- [PROJECT_STATUS.md](./06-planning/PROJECT_STATUS.md) — Logs test runs, browser regression results, and open release risks.
- [TEAM_ASSIGNMENTS.md](./06-planning/TEAM_ASSIGNMENTS.md) — Records team responsibilities, review logs, and historical feature sign-offs.

### Work Packages (`docs/work-packages/`)
- [GUIDE.md](./work-packages/GUIDE.md) — Explains work-package statuses, task assignment, test setup, and completion rules.
- [README.md](./work-packages/README.md) — Lists all 13 work packages with owners, statuses, and dependencies.
- [TEMPLATE.md](./work-packages/TEMPLATE.md) — Checklist for updating a work package in place.
- [WP01–WP02 review](work-packages/WP01-WP02-REVIEW.md) — Records review findings and verification for the first two work packages.
- [wp01-verify-progress-snapshot.md](./work-packages/wp01-verify-progress-snapshot.md) — Work package to verify the 122-feature progress register and page.
- [wp02-callback-privacy.md](./work-packages/wp02-callback-privacy.md) — Callback ownership, transfers, recovery, privacy and dashboard counts. [Automated checks passed](06-planning/PROJECT_STATUS.md#wp02-verification). Approvals pending.
- [wp07-platform.md](./work-packages/wp07-platform.md) — Work package for the platform admin console, policy limits, and redacted audit.
- [wp03-team.md](./work-packages/wp03-team.md) — Work package for staff invitations, role changes, task handoff, and reason lists.
- [wp04-business.md](./work-packages/wp04-business.md) — Work package for business profile, active offers, languages, and setup checklist.
- [wp05-leads.md](./work-packages/wp05-leads.md) — Work package for lead entry, shared phone numbers, sources, purposes, and closure.
- [wp06-employees.md](./work-packages/wp06-employees.md) — Work package for AI employee readiness, section editing, and revision comparison.
- [wp08-billing.md](./work-packages/wp08-billing.md) — Work package for local plans, wallet ledger entries, spending caps, and sample invoices.
- [wp09-access-imports.md](./work-packages/wp09-access-imports.md) — Work package for OTP login, MFA, business switching, platform grants, and CSV imports.
- [wp10-protection-bookings.md](./work-packages/wp10-protection-bookings.md) — Work package for calling consent, durable stop recovery, and demo bookings.
- [wp11-llm-chat-tools.md](./work-packages/wp11-llm-chat-tools.md) — Work package for LLM text chat, bounded tool calling, escalations, and text evaluation results.
- [wp12-reporting-ops.md](./work-packages/wp12-reporting-ops.md) — Work package for sales reports, notification delivery, provider settings, and incident ops.
- [wp13-payments-finance.md](./work-packages/wp13-payments-finance.md) — Work package for live payment checkout, renewals, provider refund reconciliation and platform finance.

### Archive (`docs/99-archive/`)
- [AI sales calls in Telugu and Hindi — India pilot research.md](./99-archive/AI%20sales%20calls%20in%20Telugu%20and%20Hindi%20%E2%80%94%20India%20pilot%20research.md) — Historical research on running Telugu and Hindi AI sales calls in India.
- [Hero.md](./99-archive/Hero.md) — Early overview summarizing the five source resources behind reachOut.
- [Implementation plan — Telugu and Hindi AI sales calls.md](./99-archive/Implementation%20plan%20%E2%80%94%20Telugu%20and%20Hindi%20AI%20sales%20calls.md) — Superseded initial implementation plan for the single-business calling pilot.
- [PRD_ reachOut MVP (Telugu and Hindi).md](./99-archive/PRD_%20reachOut%20MVP%20%28Telugu%20and%20Hindi%29.md) — Superseded original MVP requirements for the Telugu and Hindi pilot.
- [PROGRESS_0-15.md](./99-archive/PROGRESS_0-15.md) — Historical crosswalk mapping old 0–15 labels to current feature IDs.
- [REVIEWER_0-15.md](./99-archive/REVIEWER_0-15.md) — Historical reviewer prompt from the earlier 0–15 build proposal.
