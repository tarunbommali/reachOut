# Production infrastructure and reliability review

**Historical decision · Stage A.** See [Progress](../../PROGRESS.md#phases) for the current position and [release checks](../06-planning/PROJECT_STATUS.md#14-stage-acceptance) for outstanding evidence. Continue local rehearsal with synthetic data. The current build cannot support a live pilot. The first operational priority is detecting loss of storage and worker progress independently. Before outbound use, the team must also prove that a restore preserves every accepted stop request.

This review covers the workspace, local build and isolated fault tests. It makes no claims about deployed cloud resources. The [system design](../04-engineering/SYSTEM_DESIGN.md) describes a proposed single host, separate API and worker, and PostgreSQL. The [Compose file](../../compose.yaml) starts only a local database. The [CI workflow](../../.github/workflows/checks.yml) checks the scaffold. Neither establishes a production deployment or rollback procedure. Verify [cloud access and deployment roles](THIRD_PARTY_APPS.md#phase-1) separately. The [smaller pilot host](../06-planning/COSTS.md#cost-options) still needs a separate load, deployment and restore comparison. The [10- and 25-business allocations](../06-planning/COSTS.md#contribution-model) are cost assumptions. Verify peak capacity independently, including concurrent Flex holds, delayed payment events and wallet recovery under load.

**Phase 1 release checks.** Repeat [local access checks](../06-planning/MANUAL_TESTING.md#local-access-checks) on a durable database after restart. Verify invitation-only activation, OTP, MFA, recovery and revocation on the deployment candidate. Require signed-in lead reassignment and field privacy before clearing F04. Earlier demo evidence covers a separate session.

**Access evidence.** Attach [phase-specific allowed and denied cases](../06-planning/MANUAL_TESTING.md#employee-journey-checks) for the same build. Verify changed membership, revoked sources, connector scope and pending actions across chat and voice. Never treat the local password flow as proof of privileged MFA.

**Text decision.** Require the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) for the exact model, employee revision, sources and permissions. Check redacted evidence of a corrected booking, revocation and an uncertain provider result. Keep speech, calling and billing disabled until their separate checks pass.

**Knowledge readiness.** Check private file access, crawl limits, worker recovery and rollback of a failed refresh. Restore the approved text and index together. Confirm withdrawn passages remain unavailable after restart. Require [F05E evidence](../06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks) for the selected search and embedding settings.

**Later evidence.** The [Phase 2 restart test](../06-planning/PROJECT_STATUS.md#employee-build-evidence) reopened an isolated embedded database. It gives no assurance about external PostgreSQL failover, backups or production readiness. The historical observations below retain their original scope. Review [text, knowledge and tool tests](../06-planning/MANUAL_TESTING.md#employee-journey-checks) separately from voice and telephony recovery.

## Follow-up

These findings describe the pre-F05 build. [F04](../06-planning/F04-QA.md) tested staff access and transfer continuity. [F05 operations](../06-planning/F05-OPS.md) defines the restore and saturation drills. Use the [QA report](../06-planning/F05-QA.md) for executed checks. Keep production readiness separate from local simulation evidence.

## Reproduced locally

| Fault test | Observed result | What must pass before rollout |
|---|---|---|
| Create a demo session on Fastify instance A. Use its bearer token to read the workspace on A and a second instance B. | A returned 200 and B returned 403. [Sessions](../../apps/api/src/server.ts#L42) live in a process-local map. Restart or overlapping replicas invalidate access on another process. | Keep the demo account chooser local. Verify staff identity and current tenant membership on either replica. Repeat during a rolling restart and verify revoked access fails on both. |
| After a successful authenticated read, replace the in-memory store's read method with one that throws. Query both endpoints again. | [GET /health](../../apps/api/src/server.ts#L93) returned 200 while GET /v1/workspace returned 503. A router using this health response would keep forwarding workspace traffic. | Retain process liveness. Add a bounded storage and schema readiness check for workspace traffic. Show that loss and restoration change readiness without a restart loop. Keep independent stop intake and fallback available during the outage. |
| Start the compiled worker in continuous mode against a loopback test listener that closes each accepted socket. | The [worker loop](../../apps/worker/src/main.ts#L20) exited with code 1 after one connection. Pending simulation events need another worker or a restart. Dispatch stayed closed. | Supervise the process with bounded restart backoff. Alert on a stale successful poll and the oldest pending event. Drop and restore connectivity, then demonstrate automatic recovery and one durable acknowledgement per event. Never blindly retry an external submission. |

The fault tests used Fastify injection, two independent memory stores and a disposable TCP listener. They exercised application behavior without contacting a database or provider. The worker test covered an initial connection failure. It did not exercise a crash during commit.

## Release blockers from code and configuration

1. **Restore can lose stop requests.** The [simulation schema](../../packages/db/migrations/001_simulation.sql) stores snapshots, receipts and outbox rows in the same database. Restoring an older copy can remove all three traces of a later stop. The [mock gate](../../packages/providers/src/index.ts#L9) keeps dispatch closed today. Before enabling outbound, run the [restore drill](RUNBOOK_RECOVERY.md) with independent evidence, empty queues and a deliberately missing journal position. Prove stale workers cannot submit, the gap prevents reopening, and recovered stops still cover shared phones. Record the recovery time and any data loss against approved objectives.
2. **Rollout capacity is unverified.** The [pool implementation](../../packages/db/src/index.ts) subtracts reserves from the pool maximum. At defaults this leaves five ordinary API and three ordinary worker connections per process. There is no checkout path for the protected traffic. [Settings](../../packages/config/src/index.ts) omit the deployment budget. Enforce the [capacity calculation](CONFIGURATION.md) before rollout. One API and one worker require 16 usable slots including four for operations. Two of each require 28. Reject a 27-slot overlap and test actual protected checkouts under saturation on PostgreSQL.
3. **A migration can wait indefinitely.** The [migration runner](../../packages/db/src/migrate.ts) bounds connection establishment but sets no lock or statement deadline before taking its advisory lock. Under contention a release can stall after connecting. Use transaction-local deadlines and rehearse a competing lock. Verify bounded failure, rollback with no new migration record and a successful rerun after release.
4. **A release and rollback have yet to be demonstrated.** In isolated staging, deploy a versioned API and worker with dispatch closed. Verify the previous release can use the migrated schema, interrupt the rollout, drain or fence old workers and roll back. Record release IDs, readiness transitions, backlog age, alert delivery and recovery time. Assign a responder and backup before the exercise.

## Evidence and next review

`npm.cmd run check` passed locally on Node 26.13.1, including lint, dependency boundaries, 11 tests, TypeScript compilation and the web build. CI specifies Node 24. The separate PostgreSQL 17 integration test, browser suite, staging rollout and host-loss drill were outside this run.

Record the next results against [ARC07–ARC10](../06-planning/PROJECT_STATUS.md) in [Build readiness](../06-planning/BUILD_READINESS.md). The local checks leave those gates open.
