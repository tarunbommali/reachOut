# Working on reachOut

Follow the [roadmap](PROGRESS.md) and [role assignments](docs/06-planning/TEAM_ASSIGNMENTS.md). Development remains paused until the team resumes it. A passing build alone does not authorize a production deployment.

## Pick one issue

For AI employee work, use the existing ID from the [chat tasks](PROGRESS.md#chat-readiness). Put the relevant subtasks and [acceptance cases](docs/06-planning/MANUAL_TESTING.md#chat-acceptance) in the issue. A text decision covers the tested revision only. Track speech and phone checks separately. For knowledge work, cite F05E, the stage and the original [subtask number](PROGRESS.md#phase-4-rag-subtasks). Record evidence against the [matching check](docs/06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks).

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
2. Keep related changes in `apps/web`, `apps/api`, `apps/worker`, `packages/` and `docs/` together. Aim for fewer than 300 changed lines per PR. Use clear commit and PR titles such as `fix: expire sessions on sign-out`.
3. Use Node 24 and `npm ci`. Copy `.env.example` to `.env` if needed. Keep keys and local data out of Git. Run `npm run check` for lint, TypeScript compilation, tests, boundaries and build. Run `npm run test:e2e` with Chromium and free ports for browser changes.
4. Explain what changed and how to verify it. Attach a screenshot or video for UI changes using synthetic data. Use `Closes #42` when verification finishes before merge. If verification must follow merge, use `Refs #42` and close the issue after verification.
5. Keep `main` deployable. No direct pushes. Require one independent approval and passing **Monorepo checks** before squash merging. Delete the merged branch.

## Team rhythm

Post three lines daily in team chat covering yesterday’s result, today’s work and blockers. Review teammates’ PRs within 24 hours before starting new work. Spend 30 minutes each week choosing the shipping goal, prioritizing the backlog and assigning Ready issues.

## GitHub setup

Allow squash merges only. Protect `main` with required pull requests, one approval and the **Monorepo checks** status check, including for administrators. Ensure another reviewer can approve the owner's PRs. [CODEOWNERS](.github/CODEOWNERS) routes auth, billing and migration reviews.

Link a private GitHub Project to the repository. Group its board by the five statuses above. Enable the issue-closed workflow to set Done and reopen the issue if verification fails.
