# Production infrastructure and reliability review

Compare deployed OpenAPI with the [registered inventory](../04-engineering/API_SPECIFICATIONS.md#registered-routes). Exclude legacy workspace and demo handlers. Check actor scope, file grants, [provider verification](../04-engineering/API_SPECIFICATIONS.md#contract-review), duplicate delivery and worker recovery before enabling each external operation. Check [logging exclusions](../04-engineering/API_SPECIFICATIONS.md#contract-review) on successes, failures and retries.

**Historical decision · Stage A.** See [Progress](../../PROGRESS.md#phases) for the current position and [release checks](../06-planning/PROJECT_STATUS.md#14-stage-acceptance) for outstanding evidence. Continue local rehearsal with synthetic data. The current build cannot support a live pilot. The first operational priority is detecting loss of storage and worker progress independently. Before outbound use, the team must also prove that a restore preserves every accepted stop request.

This review covers the workspace, local build and isolated fault tests. It makes no claims about deployed cloud resources. The [system design](../04-engineering/SYSTEM_DESIGN.md) describes a proposed single host, separate API and worker, and PostgreSQL. The [Compose file](../../compose.yaml) starts only a local database. The [CI workflow](../../.github/workflows/checks.yml) checks the scaffold. Neither establishes a production deployment or rollback procedure. Verify [cloud access and deployment roles](THIRD_PARTY_APPS.md#phase-1) separately. The [smaller pilot host](../06-planning/COSTS.md#cost-options) still needs a separate load, deployment and restore comparison. The [10- and 25-business allocations](../06-planning/COSTS.md#contribution-model) are cost assumptions. Verify peak capacity independently, including concurrent Flex holds, delayed payment events and wallet recovery under load.

**Platform release checks.** Follow the [console checks](../06-planning/MANUAL_TESTING.md#platform-console-checks). Verify grant separation and administrative MFA. Confirm provisioning cannot silently promote an existing business account or restore revoked privileges on restart. Verify authorized stop capture while business service is suspended. Check masked health and incident evidence separately from API liveness.

**Phase 1 release checks.** Repeat [local access checks](../06-planning/MANUAL_TESTING.md#local-access-checks) on a durable database after restart. Verify invitation-only activation, OTP, MFA, recovery and revocation on the deployment candidate. The [WP02 run](../06-planning/PROJECT_STATUS.md#wp02-verification) verified local reassignment and field privacy on disposable PostgreSQL. Repeat the [six base cases and regressions](../06-planning/MANUAL_TESTING.md#wp02) independently. Technical review and user approval remain pending.

**Access evidence.** Attach [phase-specific allowed and denied cases](../06-planning/MANUAL_TESTING.md#employee-journey-checks) for the same build. Verify changed membership, revoked sources, connector scope and pending actions across chat and voice. Never treat the local password flow as proof of privileged MFA.

**Text decision.** Require the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) for the exact model, employee revision, sources and permissions. Check redacted evidence of a corrected booking, revocation and an uncertain provider result. Keep speech, calling and billing disabled until their separate checks pass.

**Knowledge readiness.** [Stage 7](../../FEATURE_LIST.md#72-business-knowledge) remains open. Compare the selected approach with the Stage 3 text results and confirm per-business usage limits. Check private file access, crawl limits, worker recovery and rollback of a failed refresh. Restore the approved text and index together. Confirm withdrawn passages remain unavailable after restart. Require [F07.2 evidence](../06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks) for the selected search and embedding settings.

**Signed-in workflows.** The [authenticated regression run](../06-planning/PROJECT_STATUS.md#browser-regressions) covered lead intake, CSV, stops, access changes and persistence. No unexpected 503 occurred in that run. Independent review, manual checks, deployment capacity and disaster recovery remain open.

**Later evidence.** [Employee restart](../06-planning/PROJECT_STATUS.md#employee-build-evidence) passed on disposable PostgreSQL 17.12 databases, both fresh and upgraded from 004. The owner recovered the edited draft after a backend restart without a demo workspace. Existing deployments, database failover, backup recovery and [manual acceptance](../06-planning/MANUAL_TESTING.md#standalone-employee-persistence) remain unverified. The historical observations below retain their original scope. Review [text, knowledge and tool tests](../06-planning/MANUAL_TESTING.md#employee-journey-checks) separately from voice and telephony recovery.

## Follow-up

These findings predate the local [staff access](../../FEATURE_LIST.md#f02--team-management) and [stop recovery](../../FEATURE_LIST.md#f10--calling-permission-and-customer-protection) checks. Production readiness requires separate evidence.

## Reproduced locally

| Fault test | Observed result | What must pass before rollout |
|---|---|---|
| Create a demo session on Fastify instance A. Use its bearer token to read the workspace on A and a second instance B. | A returned 200 and B returned 403. [Sessions](../../backend/api/src/server.ts#L42) live in a process-local map. Restart or overlapping replicas invalidate access on another process. | Keep the demo account chooser local. Verify staff identity and current tenant membership on either replica. Repeat during a rolling restart and verify revoked access fails on both. |
| Interrupt a signed-in read and then restore storage. | The API can return 503 while process health is green. | Verify bounded readiness and successful recovery before routing traffic. |
| Restart the worker after a database interruption. | Its current job is expiry of import reviews. | Check that active reviews survive, expired reviews are removed and no provider request is made. |

The fault tests used Fastify injection, two independent memory stores and a disposable TCP listener. They exercised application behavior without contacting a database or provider. The worker test covered an initial connection failure. It did not exercise a crash during commit.

## Release blockers from code and configuration

1. **Rehearse recovery before enabling outbound.** The [dispatch gate](../../backend/providers/src/index.ts) remains closed. The [PostgreSQL recovery test](../../tests/acceptance/durable-stops.acceptance.test.ts) checks empty queues, missing evidence and shared phones. Repeat the [restore drill](RUNBOOK_RECOVERY.md) on deployment infrastructure and record the recovery time and any data loss.
2. **Verify capacity on deployment infrastructure.** The [connection pools](../../backend/db/src/pool.ts) reserve space for urgent requests. At default settings one API and one worker need 16 usable connections including four for operations. Two of each need 28. Repeat the [saturation checks](../../tests/integration/db/capacity.test.ts) against the deployment budget before rollout.
3. **Schema setup under contention.** The [installer](../../backend/db/src/setup.ts) sets a five-second lock timeout and a 30-second statement timeout before taking its transaction lock. Rehearse contention on a disposable database. Confirm a failed install leaves no partial tables or new marker and that setup succeeds once the lock is released.
4. **A release and rollback have yet to be demonstrated.** In isolated staging, deploy a versioned API and worker with dispatch closed. Verify the previous release can use the migrated schema, interrupt the rollout, drain or fence old workers and roll back. Record release IDs, readiness transitions, backlog age, alert delivery and recovery time. Assign a responder and backup before the exercise.

## Evidence and next review

`npm.cmd run check` passed locally on Node 26.13.1, including lint, dependency boundaries, 11 tests, TypeScript compilation and the web build. CI specifies Node 24. The separate PostgreSQL 17 integration test, browser suite, staging rollout and host-loss drill were outside this run.

Record the next results against [ARC07–ARC10](../06-planning/PROJECT_STATUS.md) in [Build readiness](../06-planning/BUILD_READINESS.md). The local checks leave those gates open.
