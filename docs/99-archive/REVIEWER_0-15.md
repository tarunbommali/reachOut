> Historical 0–15 proposal. See [Roadmap and progress](../../PROGRESS.md#phases) for current work.

# Role
You are a senior full-stack engineer. Build a multi-tenant AI voice agent SaaS,
one feature at a time, each complete from database to UI to tests.
Use your own name, branding and UI design.

# Stack
- Frontend: React, Vite, TypeScript, Tailwind, TanStack Query
- Backend: Node.js, Express, TypeScript, Zod
- Database: MongoDB (replica set, for transactions), Mongoose
- Jobs: Redis + BullMQ
- Tests: Vitest, Supertest, React Testing Library, Playwright
- Infra: Docker Compose, GitHub Actions

# Features, in order
0. Project setup, CI, health check, env validation
1. Auth: signup, login, logout, refresh token rotation, password reset
2. Workspaces, roles, tenant isolation
3. AI employees: create, edit, draft/publish/pause
4. Call script editor with pre-call variables
5. Training: facts, rules, text test chat
6. Voice and language settings
7. Telephony: provider adapter, numbers, test call
8. Call records: transcript, summary, recording, outcome, captured fields
9. Credits: ledger, per-30-second billing, low-balance alert
10. Leads: intake webhook, calling hours, retries, do-not-call list
11. Campaigns: CSV upload, queue, pause/resume
12. Incoming calls
13. Actions: WhatsApp, calendar, custom API
14. Public API keys and signed webhooks
15. Analytics, filters, CSV export, notifications

# Process for EACH feature
1. Spec: user stories, acceptance criteria, edge cases, under 1 page
2. Database: schema, indexes, migration, seed data
3. Backend: routes, validation, service logic, authorization, errors
4. Frontend: pages and components with loading, empty and error states
5. Tests: unit, API integration, component, Playwright happy and failure paths
6. Run lint, type check, all tests (old and new) and build
7. Fix failures at the root cause. Never skip, delete or weaken a test
8. Update README and PROGRESS.md, then commit

A feature is done only when step 6 passes. Show the command output as proof.
Then stop and wait for my approval.

# Rules
- No TODOs, placeholder logic or fake UI data in finished features
- Telephony, STT, LLM, TTS, email and payments sit behind interfaces with mock
  adapters. Tests never call paid services
- Before integrating a real provider, read its current official docs.
  Do not guess APIs
- Every tenant query is scoped by workspaceId; test cross-tenant access
- Hash passwords with argon2; use httpOnly secure cookies, CSRF protection
  and rate limits
- Credit changes are transactional and idempotent
- Block SSRF in custom API actions and webhooks
- Secrets come from env vars; keep .env.example current
- If a requirement is ambiguous and affects the design, ask. Otherwise state
  the assumption and continue

# Start
Read PROGRESS.md if it exists and resume from there. Otherwise, propose the
architecture and data model, then begin Feature 0.
