# reachOut

[Features and status (`F01`–`F18`)](FEATURE_LIST.md) · [Build order and sign-off](PROGRESS.md) · [Documentation](docs/README.md) · [Contributing](CONTRIBUTING.md)

[Work packages](docs/work-packages/README.md) · [Acceptance cases](docs/06-planning/MANUAL_TESTING.md#acceptance-cases) · [API contracts](docs/04-engineering/API_SPECIFICATIONS.md#package-contracts) · [Installed database](docs/04-engineering/DATABASE_DESIGN.md#installed-schema)

**reachOut** is an AI voice and lead-operations platform built as a TypeScript modular monolith (`Fastify` + `React` + `PostgreSQL`). It currently supports signed-in lead entry and CSV imports, callbacks, staff access & RBAC, sales stops, local booking holds, and AI employee drafts. The application requires PostgreSQL initialized from [`backend/db/schema.sql`](backend/db/schema.sql). Live calls, outbound messages, and payments remain disabled.

---

## Quick Start

Only **PostgreSQL 16 with pgvector** runs in Docker, on port `5440`. The **Fastify backend** (port `3100`) and **React + Vite frontend** (port `5173`) run locally with Node.js.

With Docker Desktop running and dependencies installed, run these two commands in order from the repository root in PowerShell or Command Prompt.

```powershell
npm.cmd run db:up
npm.cmd run dev
```

The first command builds the local image `reachout-db:latest` from PostgreSQL 16 with pgvector, starts the `reachout-db` container, and enables the vector extension. Its data persists in the `reachout-db_data` volume. The second checks the database connection and pgvector, then installs or verifies the schema before starting the API and web client. For a schema mismatch, follow the [database recovery instructions](CONTRIBUTING.md#database-changes-during-development). If the connection or pgvector check fails, startup stops with **Database is not connected**.

Open [reachOut](http://127.0.0.1:5173). Keep the terminal open and press `Ctrl+C` to stop the local servers.

---

## Try the Local Build

1. Sign up with a test business.
2. [Prepare separate business profiles](docs/06-planning/MANUAL_TESTING.md#prepare-business-accounts). Invite existing test identities in **Team & Roles** and confirm the business after acceptance.
3. Follow [WP01 Progress](docs/06-planning/MANUAL_TESTING.md#wp01-progress-walkthrough) and [WP02 callback privacy](docs/06-planning/MANUAL_TESTING.md#callback-privacy-review). For the separate employee check, save an AI employee draft.
4. Sign out, restart the API, and sign back in to verify PostgreSQL persistence.

---

## Repository Structure

- [Frontend](frontend/) contains the React and Vite web client.
- [Backend](backend/) contains the [Fastify API](backend/api/) and [background worker](backend/worker/).
- Both folders use the root npm workspace and share [API contracts](shared/contracts/).
- The [application workspace](backend/application/) exports the [WP03 membership workflow](docs/work-packages/wp03-team.md#phase-3-roles-and-removal). Both staff editing routes use it. Owners can [invite staff by email](docs/work-packages/wp03-team.md#phase-4-invitation-lifecycle). Delivery is simulated locally. Recipients use **Review invitations** at sign-in with an existing local account.
- Backend packages include [domain logic](backend/domain/), [database access](backend/db/), [providers](backend/providers/), [configuration](backend/config/) and [RAG](backend/rag/).
- **Engineering Docs:** [API Design](docs/04-engineering/API_SPECIFICATIONS.md) · [Database Design](docs/04-engineering/DATABASE_DESIGN.md) · [Low-Level Design](docs/04-engineering/REACHOUT_LLD.md) · [System Design](docs/04-engineering/SYSTEM_DESIGN.md)

See [docs/INDEX.md](./docs/INDEX.md) for a quick guide to all documentation files.

---

## Verification

See [the latest verification and its limits](docs/06-planning/PROJECT_STATUS.md#browser-regressions), [local testing](docs/LOCAL_TESTING.md#checks) for browser tests, and [manual testing](docs/06-planning/MANUAL_TESTING.md) for approval steps. The [feature register](FEATURE_LIST.md#master-feature-index) now tracks 122 IDs, including 32 platform features. The generator and browser test check all 122 in [work package order](PROGRESS.md#work-packages-in-build-order).
