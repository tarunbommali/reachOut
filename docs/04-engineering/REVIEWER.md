# reachOut · Feature review

[Roadmap and progress](../../PROGRESS.md) owns feature order, expected results, current status and user decisions. The [assignment board](../06-planning/TEAM_ASSIGNMENTS.md) holds earlier evidence.

For [V1 AI employees](../../FEATURE_LIST.md#create-and-assign-an-ai-employee), verify independent publication and pause in Phase 10, exclusive Inbound routing first, then Instant and Bulk separately. Require evidence that a repeated request across modes leads to one initial attempt and one charge at most. Before approving speech integration, check [Phases 3–8](../06-planning/MANUAL_TESTING.md#employee-journey-checks) for source isolation, evidence, bounded tool calls and stale confirmations. Repeat with microphone and staff-line evidence in Phases 9–10.

**First text decision.** Review the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) against a single revision. Inspect the approved passage, live fee, corrected slot, actual calendar reference and lead outcome. Refuse a pass for a scripted reply, duplicate event or unsupported success message. Text approval alone cannot publish an employee.

**F05E evidence.** Review the [stage and original subtask number](../../PROGRESS.md#phase-4-rag-subtasks). A source label, latency display or employee access test counts as partial evidence only. Run the [knowledge checks](../06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks) for each selected search method. Inspect a supporting passage, an unsupported question and a withdrawn source in an existing session. Verify a second authorized employee still works after the first loses access. An uploaded filename alone proves no retrieval.

**Current evidence.** Review the [36 tracked items](../../PROGRESS.md#built-features-by-phase) under their existing IDs. F04 privacy is first. Use [employee evidence](../06-planning/PROJECT_STATUS.md#employee-build-evidence) for draft persistence. Review local keyword matching and saved connector preferences separately from production access. Keep provider testing and release approval separate.

Review the [password checks](../06-planning/MANUAL_TESTING.md#local-access-checks) separately from OTP and MFA. Require signed-in reassignment, privacy and access-loss evidence for F04. The earlier demo suite cannot close that review.

## Evidence required for a decision

For each ID use the [role permissions by phase](../../PROGRESS.md#role-permissions-by-phase). Record one permitted action and one denial on the same build. Check masked fields after reassignment or loss of permission. A product Reviewer may flag a result. Technical review of the build does not give that reviewer any additional product access.

Test each [admin handoff](../../PROGRESS.md#admin-responsibilities-by-phase) with distinct accounts. A business manager must fail to change a platform ceiling or an owner invoice. A platform-only user must fail to inspect customer records, verify a merchant account or act as finance. Record independent results for both sides of the setting.

Test [F11M and F11N](../06-planning/MANUAL_TESTING.md#f11m--provider-settings) with distinct Platform Admin and Operations accounts. Verify that an unsupported option stays blocked and a late receipt still reaches its original account. Compare masked readiness with [the required approvals](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase). Repeat this on each [provider phase](../../PROGRESS.md#providers-by-phase). For a proposed saving, compare equivalent workloads and reject missing peak, privacy or recovery evidence.

For billing, verify the saved sandbox version and original term. Compare the [commercial scenarios](../06-planning/COSTS.md#margins-at-different-usage-levels) separately. Check percentage margin and rupees per account for the same workload. Reject duplicate usage, charges for reservations or any automatic overage.

For the separate Flex review, verify owner-only checkout, two simultaneous reservations against the last funds, stale and duplicate recharge events, original-rate settlement after renewal and reversal of a spent deposit. Verify that recharging cannot renew a term or replay a blocked call.

For a [configurable value](../05-operations/CONFIGURATION.md#who-controls-each-setting), check the permitted role, an unauthorized change, two businesses, a stale edit, the effective boundary and the earlier history. Verify that tightening a policy can hold work without silently changing its terms.

Follow the current row’s Scope links to the [feature list](../../FEATURE_LIST.md). Check each applicable behavior against the reviewed build. When IDs share a section, identify which action was tested. A disabled optional control proves only the disabled state.

Use the [same checklist](../../PROGRESS.md#when-a-feature-is-complete) for every feature. Review the six roles together. A successful earlier test applies only to its recorded build. Protective infrastructure may be needed early, but a later feature remains closed until its own review.

1. Check the entire feature on one build. Follow one successful action and one rejection from the screen or call through the API, business rules, database and any external service. Compare the saved records with the customer’s actual outcome.
2. Verify role changes, business isolation, invalid input, duplicate requests, a timeout, restart and rollback. Check mobile and keyboard use. For voice, include every enabled language, a disabled choice, interruption and an unsupported request.
3. Record the build, environment, [verification commands](../../README.md#checks), test counts, failures, monitoring and independent QA result. Include component and browser failure cases. Fix regressions without skipping or weakening them. Check current official provider docs before integration. Keep paid calls out of automated tests. Label fixtures and provider evidence separately. Leave missing proof open. Reject product paths that substitute demonstration data or preset outcomes. For [Resend](INTEGRATIONS.md#staff-email-through-resend), require inbox delivery and independent membership evidence. Check expiry, replacement, single use, throttling, first enrollment, role switch, revocation and lost-device recovery against the [manual checks](../06-planning/MANUAL_TESTING.md#f04a--email-otp-login). Redact all codes and pairing secrets. A provider receipt alone cannot verify RBAC.
4. After QA and technical review, provide the user with access to the reviewed build, a permitted role, exact steps, expected results and a safe reset. Record the user’s explicit decision in [manual results](../../PROGRESS.md#manual-test-results). Repeat the same feature on failure.
5. Assign one next feature only after approval and authorization to proceed. A manual pass does not authorize production traffic or charges.

The [generated role snapshot](../06-planning/DELIVERY.md) and internal dashboard reflect the earlier handoff. Follow Progress while development is paused. Snapshots must never contain secrets, customer details or private chat text.
