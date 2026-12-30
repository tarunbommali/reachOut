# Working on reachOut

Use the [backend architecture rules](docs/04-engineering/ADR_001_MODULAR_MONOLITH.md#choosing-a-use-case) to choose between a scoped repository call and a workflow shared by the API and worker.

For browser regressions, follow the [disposable PostgreSQL setup](docs/LOCAL_TESTING.md#checks). Use authenticated accounts and separate browser contexts for different roles. Keep scenario data and fault injection inside tests. Record automated evidence separately from manual approval.

For backend changes, start with the [phase contract](docs/04-engineering/API_SPECIFICATIONS.md#package-contracts) and [folder hierarchy](docs/04-engineering/REACHOUT_LLD.md#backend-folder-hierarchy). Keep registered and proposed operations separate. Check the [authorization matrix](docs/04-engineering/API_SPECIFICATIONS.md#contract-review), request and response schemas, version conflicts, replay and durable outcomes before recording a pass. Count each method and path once. Update the registered list only when the handler is present. Use the [package order](PROGRESS.md#work-packages-in-build-order) to choose dependencies. State whether the evidence comes from a unit check, signed-in PostgreSQL or a verified provider.

Follow the [roadmap](PROGRESS.md) and [role assignments](docs/06-planning/TEAM_ASSIGNMENTS.md). Development remains paused until the team resumes it. A passing build alone does not authorize a production deployment.

## Documentation and scope

Update existing Markdown files in place only when the implementation requires it. Create a new Markdown file only when explicitly requested. Keep each requirement in one place and link to it elsewhere.

| Decision | Where to look |
| --- | --- |
| Scope, build order and completion | [Feature list](FEATURE_LIST.md) and [progress](PROGRESS.md) |
| Current task and acceptance criteria | [Work packages](docs/work-packages/README.md) and the [review checklist](docs/work-packages/GUIDE.md#before-implementation) |
| Safety, privacy, authorization and billing requirements | [Business rules](docs/02-domain/BUSINESS_RULES.md). Preserve these requirements in every change. |
| Technical contracts | [API specifications](docs/04-engineering/API_SPECIFICATIONS.md), [database design](docs/04-engineering/DATABASE_DESIGN.md) and [testing standards](docs/04-engineering/TESTING.md) |
| Implemented behavior | [Database schema](backend/db/schema.sql), running code and [tests](tests/) |

Choose a package, task, feature ID and [acceptance case](docs/06-planning/MANUAL_TESTING.md#acceptance-cases) before implementation. Implement the change, run the relevant tests and verify the acceptance criteria. Only then mark the feature complete in the progress tracker and move to the next task.

Keep `docs/01-product/` and `docs/06-planning/` narratives unchanged during implementation except to record actual release evidence or sign-off. Leave `docs/99-archive/` unchanged and out of routine research. The root `.ignore` excludes it from normal ripgrep searches. For historical research, run `rg --no-ignore "search term" docs/99-archive/`.

## Pick one issue

For AI employee work, use the existing ID from the [chat tasks](FEATURE_LIST.md#chat-ready-employee). Put the relevant subtasks and [acceptance cases](docs/06-planning/MANUAL_TESTING.md#chat-acceptance) in the issue. A text decision covers the tested revision only. Track speech and phone checks separately. For knowledge work, cite F07.2, the stage and the original [subtask number](FEATURE_LIST.md#72-business-knowledge). Record evidence against the [matching check](docs/06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks).

Use the bug or feature template. Link the shared feature brief, explain the impact in one or two sentences and list observable acceptance criteria. Set a single assignee and priority (high, medium or low).

| GitHub Projects status | When to use it |
| --- | --- |
| Backlog | Capture an idea or reported problem. |
| Ready | The owner, priority and acceptance checks are clear. |
| In Progress | The owner is working on it. Limit active issues to one or two per person. |
| In Review | A PR is open. Include test results and any required QA evidence. |
| Done | The change is merged and verified. |

## Ship a small change

1. Update `main` with `git pull --ff-only`. Create a short-lived branch with `git switch -c feat/owner-sidebar-roles` or `git switch -c fix/session-expiry`. Use a shared staging branch only if QA needs one.
2. Keep related changes in `frontend/`, `backend/`, `shared/contracts/` and `docs/` together. Aim for fewer than 300 changed lines per PR. Use clear commit and PR titles such as `fix: expire sessions on sign-out`.
3. Use Node 24 and `npm ci`. Copy `.env.example` to `.env` if needed. Keep keys and local data out of Git. Run `npm run check` for lint, TypeScript compilation, tests, boundaries and build. Run `npm run test:e2e` with Chromium and free ports for browser changes.
4. Explain what changed and how to verify it. Attach a screenshot or video for UI changes using synthetic data. Use `Closes #42` when verification finishes before merge. If verification must follow merge, use `Refs #42` and close the issue after verification.
5. Keep `main` deployable. No direct pushes. Require one independent approval and passing **Monorepo checks** before squash merging. Delete the merged branch.

## Database changes during development

Use the same [schema.sql](backend/db/schema.sql) for all work packages. Record why existing data is sufficient or why a new field, constraint, index or relation is needed. Edit the schema directly only when the current feature requires it. Update the installed relationships, [database design](docs/04-engineering/DATABASE_DESIGN.md), repository types, route contract and tests in the same change as applicable.

**Use an empty database or a matching installation.** Setup refuses populated databases without a matching checksum.

Run `npm run db:up` and then `npm run db:init`. The installer creates the schema in an empty database and records its checksum in `operations_instance`. Repeating the command verifies the checksum and preserves the data.

**Retaining WP02 data for WP03.** Stop the API, worker and other writers. Verify a restorable backup and preserve the matching build and stop journal. Rehearse on an isolated copy first. For the exact [Phase 0 checksum](docs/work-packages/wp03-team.md#phase-0-baseline-evidence), run `npm.cmd run db:upgrade:wp03` once with Docker PostgreSQL and pgvector running. It always targets the local Docker database `reachout_local` on port 5440, regardless of shell URLs.

Run `npm.cmd run db:init` to verify the installation. Compare the [migration invariants](docs/work-packages/wp03-team.md#migration-fallback-and-rollback) before reopening writes. Failure during the transaction rolls back. If verification fails after commit, restore the matched snapshot and build before reopening writes. After new writes, reconcile changes before repair.

**After editing an installed schema, prefer a fresh disposable database. Reset only if all local data can be lost.** Run `docker compose -p reachout-db port db 5432` and confirm it reports `127.0.0.1:5440`. The launcher and installer select this project's `reachout_local` database even when the shell sets another URL. Stop the app, then run `docker compose -p reachout-db down -v` to delete the project's volumes, then `npm run db:up` and `npm run db:init`.

For other versions where data must be kept, back it up and plan a reviewed transfer to a new database. Never reset a shared database or rewrite its checksum to bypass the check.

## Team rhythm

Post three lines daily in team chat covering yesterday’s result, today’s work and blockers. Review teammates’ PRs within 24 hours before starting new work. Spend 30 minutes each week choosing the shipping goal, prioritizing the backlog and assigning Ready issues.

## GitHub setup

Allow squash merges only. Protect `main` with required pull requests, one approval and the **Monorepo checks** status check, including for administrators. Ensure another reviewer can approve the owner's PRs. [CODEOWNERS](.github/CODEOWNERS) routes auth, billing and schema reviews.

Link a private GitHub Project to the repository. Group its board by the five statuses above. Enable the issue-closed workflow to set Done and reopen the issue if verification fails.
