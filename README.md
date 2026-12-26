# reachOut

reachOut is a workspace for handling enquiries, assigning callbacks and scheduling appointments. The team is building AI calling support for Telugu and Hindi.

**Development is paused.** The current build runs locally with synthetic data. Live calling, outbound messages and payments are disabled. Email OTP, privileged MFA and account recovery are planned. The F04 privacy retest is still open.

[Feature list](FEATURE_LIST.md) · [Roadmap and progress](PROGRESS.md) · [Documentation](docs/README.md) · [Contributing](CONTRIBUTING.md) · [Chat readiness](PROGRESS.md#chat-readiness)

## Start

Install Node.js 24 and run these commands from the repository root. On Windows, use `npm.cmd` if PowerShell blocks `npm`.

```sh
npm ci
npm run dev
```

Open [the local workspace](http://127.0.0.1:5173). This starts the web app, API and worker. Press Ctrl+C to stop them. The default setup needs no provider credentials. See [.env.example](.env.example) for optional settings.

## Try the local build

1. Sign up with a fictional business and sign in as its owner.
2. Add a manager and staff member under **Team & Roles**. Use separate browser profiles to compare access.
3. [Create an AI employee](http://127.0.0.1:5173/app/employees/new) and save a draft. Confirm the manager can see it and staff cannot.
4. In **Test chat**, ask about a saved FAQ. The current matcher returns saved text. A real follow-up, approved document lookup and confirmed calendar booking are the [next employee milestone](FEATURE_LIST.md#chat-ready-employee). See the [test plan](docs/06-planning/MANUAL_TESTING.md#chat-acceptance) before adding speech. Phase 4 has [7 stages and 17 subtasks](PROGRESS.md#phase-4-rag-subtasks). Seven have partial support and ten are missing. Stage 3 targets the first answer with a verified passage.

The [earlier walkthrough](docs/LOCAL_TESTING.md#try-the-walkthrough) uses a separate test session for leads, tasks and stops. F04 is still pending.

By default, restarting the API clears accounts and sessions. Employee drafts persist separately in `.local-employees/`. Use [standalone PostgreSQL](docs/LOCAL_TESTING.md#optional-postgresql) to persist accounts too. Switching databases does not transfer records.

## Repository

| Path | Purpose |
| --- | --- |
| [apps/web](apps/web) | React and Vite workspace |
| [apps/api](apps/api) | Fastify API, sessions and [local OpenAPI schema](http://127.0.0.1:3100/v1/openapi.json) |
| [apps/worker](apps/worker) | Processes simulation events with live dispatch disabled |
| [packages](packages) | Business rules, API contracts, storage, fixtures, providers and configuration |
| [tests](tests) and [e2e](e2e) | Unit, integration and browser tests |

## Checks

Run `npm run check` for linting, TypeScript, module boundaries, unit tests and the production build. To test browser flows, stop the development servers so ports 3100 and 5173 are free.

```sh
npx playwright install chromium
npm run test:e2e
```

Use a disposable database for [PostgreSQL recovery checks](docs/LOCAL_TESTING.md#isolated-f05-database-checks). See [manual tests](docs/06-planning/MANUAL_TESTING.md) for role checks and [the team workflow](CONTRIBUTING.md) for PR requirements.
