# reachOut

[Features and status (`F01`–`F18`)](FEATURE_LIST.md) · [Build order and sign-off](PROGRESS.md) · [Documentation](docs/README.md) · [Contributing](CONTRIBUTING.md)

[Work packages](docs/work-packages/README.md) · [Acceptance cases](docs/06-planning/MANUAL_TESTING.md#acceptance-cases) · [API contracts](docs/04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Installed database](docs/04-engineering/DATABASE_DESIGN.md#installed-schema)

**reachOut** is an AI voice and lead-operations platform built as a TypeScript modular monolith (`Fastify` + `React` + `PostgreSQL`). It currently supports signed-in lead entry and CSV imports, callbacks, staff access & RBAC, sales stops, local booking holds, and AI employee drafts. The application requires PostgreSQL initialized from [`packages/db/schema.sql`](packages/db/schema.sql). Live calls, outbound messages, and payments remain disabled.

---

## Quick Start

### Run locally in PowerShell or Command Prompt

Start Docker Desktop. With dependencies installed and a configured `.env`, run this from the repository root in either Windows shell.

```powershell
npm.cmd run dev:local
```

Open [reachOut](http://127.0.0.1:5173) and check [API health through the web client](http://127.0.0.1:5173/health). Keep the terminal that started the app open. Press `Ctrl+C` there to stop it.

- **Already running** means the web page and API responded. Open the URL shown. The command exits successfully and leaves the existing servers and database settings unchanged.
- **Port in use** means the launcher could not verify both servers. If startup is still in progress, wait and retry. Otherwise stop the conflicting server in its terminal and run the same command again.

This starts PostgreSQL 16 in the separate Compose project `reachout-dev16`, installs or verifies the schema, then starts the API and web client. It sets `DATABASE_URL` only for these processes, so you can keep a hosted URL in `.env`. No manual environment commands are needed.

Only one database can use port `5440` at a time. To stop this database after closing the app, run `docker compose -p reachout-dev16 stop db`.

### Run with an existing database

If dependencies are installed and `.env` points to a running PostgreSQL database with the reachOut schema, run this from the repository root in Command Prompt or PowerShell.

```bat
npm.cmd run dev
```

Use this alternative only when you want the database configured in your shell or `.env`. Stop the existing app before switching databases. For the separate local database above, use `npm.cmd run dev:local` each time.

### First-time setup with local PostgreSQL

Use **Node.js 24** (`>=22.14.0`) and **Docker**. From the repository root:

1. Install dependencies:
   ```sh
   npm ci
   ```
2. Copy [`.env.example`](.env.example) to `.env` if it does not exist. Set an independent local `AUTH_TOKEN_SECRET` of at least 32 characters.
3. Run `npm run dev:local` (or `npm.cmd run dev:local` on Windows).

Both startup commands run the TypeScript watcher, Fastify API, and Vite web client. The optional worker runs separately. Before using `npm run dev -w @reachout/worker` in a second terminal, set its `DATABASE_URL` to the same database as the API. The local override does not carry over to another terminal.

---

## Try the Local Build

1. Sign up with a test business.
2. Create manager and staff accounts in **Team & Roles**.
3. Follow the [signed-in callback walkthrough](docs/LOCAL_TESTING.md#try-the-walkthrough) and save an AI employee draft.
4. Sign out, restart the API, and sign back in to verify PostgreSQL persistence.

---

## Repository Structure

- **Apps:** [`apps/web`](apps/web/src) (React + Vite) · [`apps/api`](apps/api/src/server.ts) (Fastify REST API) · [`apps/worker`](apps/worker/src/main.ts) (Outbox & background worker)
- **Packages:** [`packages/contracts`](packages/contracts/src) (Zod schemas) · [`packages/domain`](packages/domain/src) (Business rules) · [`packages/db`](packages/db/src) (Kysely repositories & [`schema.sql`](packages/db/schema.sql)) · [`packages/providers`](packages/providers/src) (Provider adapters) · [`packages/config`](packages/config/src) (Env validation)
- **Engineering Docs:** [API Design](docs/04-engineering/API_SPECIFICATIONS.md) · [Database Design](docs/04-engineering/DATABASE_DESIGN.md) · [Low-Level Design](docs/04-engineering/REACHOUT_LLD.md) · [System Design](docs/04-engineering/SYSTEM_DESIGN.md)

See [docs/INDEX.md](./docs/INDEX.md) for a quick guide to all documentation files.

---

## Checks & Useful Commands

| Command | Purpose |
|---|---|
| `npm run db:init` | Install or verify [schema.sql](packages/db/schema.sql). See [existing databases and schema changes](CONTRIBUTING.md#database-changes-during-development). |
| `docker compose up -d --wait test-db` | Start the separate Vitest database before `npm run check` or `npm test` |
| `npm run typecheck` | Strict TypeScript project check (`tsc -b --force`) |
| `npm run check` | Delivery check, ESLint + dependency boundaries, Vitest suite, boundary checks, and web build |
| `npm run test:e2e` | Build and run Playwright end-to-end browser tests |
| `npm run db:seed:admin` | Seed a local Platform Admin account |
| `npm run worker:once` | Check local stop evidence when configured and remove up to 100 expired import reviews |
| `npm run openapi` | Generate OpenAPI 3.1 schema from Zod contracts |

See [the latest verification and its limits](docs/06-planning/PROJECT_STATUS.md#browser-regressions), [local testing](docs/LOCAL_TESTING.md#checks) for browser tests, and [manual testing](docs/06-planning/MANUAL_TESTING.md) for approval steps. The [feature register](FEATURE_LIST.md#master-feature-index) now tracks 122 IDs, including 32 platform features. The generator and browser test check all 122 in [work package order](PROGRESS.md#work-packages-in-build-order).
