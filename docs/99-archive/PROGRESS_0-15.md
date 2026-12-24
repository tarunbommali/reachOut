> Historical 0–15 proposal. See [Roadmap and progress](../../PROGRESS.md#phases) for current work.
>
> **For manual testing today**, use the [current feature checks](../06-planning/MANUAL_TESTING.md) and [personal results](../../PROGRESS.md#manual-test-results). The historical feature numbers below differ from the current delivery order.

# reachOut · Implementation Progress

> **Resume point:** Start at **Feature 0** (Project setup, CI, health check, env validation).
> Follow the 8-step process below for each feature; a feature is **Done** only when lint, typecheck, all tests, and build pass with command output shown and user approval granted.

---

## 1. Current Repository Baseline

- **Monorepo:** Modular monolith (`apps/api`, `apps/worker`, `apps/web`, `packages/contracts`, `packages/db`, `packages/domain`, `packages/providers`, `packages/fixtures`, `packages/config`).
- **Frontend (`apps/web/src`):** Feature-sliced React + TypeScript architecture (`app/`, `styles/`, `shared/api/`, `shared/lib/`, `shared/ui/`, `features/`), Midnight Indigo light/dark theme (`tokens.css` + `system.css`), Inter + Geist typography, Zod validation, and route-level code splitting.
- **Docs:** Aligned in [AI_VOICE_PLATFORM.md](../01-product/AI_VOICE_PLATFORM.md), [V1_SCOPE.md](../01-product/V1_SCOPE.md), [UX_DESIGN.md](../03-design/UX_DESIGN.md), [PROGRESS.md](../../PROGRESS.md#phases), and [FRONTEND_ARCHITECTURE.md](../04-engineering/FRONTEND_ARCHITECTURE.md).
- **Verification baseline:** `npm run check` (`eslint`, `depcruise`, 8 Vitest files / 52 tests, `vite build`) passing.

---

## 2. Proposed Architecture & Data Model (Features 0–15)

### Architecture Boundaries
- **Transport (`apps/api`):** Fastify/HTTP routes, `httpOnly` secure cookie auth, CSRF token check, rate limiting, Zod request validation, and `workspaceId` scoping on every tenant query.
- **Domain (`packages/domain`):** Pure business rules, script variable linter, outcome evaluation, credit ledger calculations, calling-window/retry policies, and SSRF URL validator.
- **Providers (`packages/providers`):** Interface-first adapters with mock implementations for **Telephony**, **STT**, **LLM**, **TTS**, **Email**, and **Payments** (tests never call paid services).
- **Persistence (`packages/db`):** PostgreSQL schema + migrations (`workspaceId` foreign keys and composite indexes on all tenant tables; transactional & idempotent credit ledger).
- **Worker (`apps/worker`):** Queued campaign dialing, webhook delivery with retries, and scheduled alerts.
- **Frontend (`apps/web/src`):** Feature slices (`agents/`, `conversations/`, `performance/`, `numbers/`, `developers/`, `leads/`, `tasks/`, `calls/`, `team/`).

### Core Data Model (by Feature Group)
- **Auth & Workspaces (F1–F2):** `users` (`password_hash` via argon2), `refresh_tokens` (rotated, hashed, family-tracked), `password_resets`, `workspaces`, `memberships` (`workspace_id`, `user_id`, `role`).
- **AI Employees & Training (F3–F6):** `ai_employees` (`workspace_id`, `status`: `draft|live|paused`, `brief`, `never_say_rules`), `script_revisions` (`opens_with`, `steps`, `variables`, `published_at`), `knowledge_items` (`type`: `fact|rule`, `source`: `text|photo|voice`), `voice_configs` (`language`, `voice_id`, `ambient_sound`).
- **Telephony, Calls & Credits (F7–F9):** `phone_numbers` (`workspace_id`, `e164`, `type`: `mobile|landline`, `monthly_inr`), `calls` (`workspace_id`, `ai_employee_id`, `is_test`, `status`, `outcome`, `duration_sec`, `transcript`, `summary`, `recording_url`, `captured_fields`), `credit_ledger` (`workspace_id`, `idempotency_key`, `delta_credits`, `reason`, `call_id`).
- **Leads, Campaigns & Actions (F10–F13):** `leads` (`workspace_id`, `phone`, `variables`), `dnc_numbers` (`workspace_id`, `phone`), `campaigns` (`workspace_id`, `status`: `draft|running|paused|completed`), `campaign_items`, `agent_actions` (`whatsapp|calendar|custom_api`).
- **API, Webhooks & Analytics (F14–F15):** `api_keys` (`workspace_id`, `key_hash`, `scopes`), `webhooks` (`workspace_id`, `url` SSRF-validated, `secret_hash`), `webhook_deliveries`, `notifications`.

---

## 3. Feature Tracker (In Order)

| # | Feature | Status | Notes |
|---|---|---|---|
| 0 | Project setup, CI, health check, env validation | **Next up** | Verify existing `npm run check`, `/health`, `.env.example`, and env schema |
| 1 | Auth: signup, login, logout, refresh token rotation, password reset | Not started | `argon2`, `httpOnly` secure cookies, CSRF, rate limits |
| 2 | Workspaces, roles, tenant isolation | Not started | All queries scoped by `workspaceId`; cross-tenant tests |
| 3 | AI employees: create, edit, draft/publish/pause | Not started | One per job; `Draft`, `Live`, `Paused` states |
| 4 | Call script editor with pre-call variables | Not started | Fixed opening line, steps, Swara, variable linter (no hardcoded `₹5000`) |
| 5 | Training: facts, rules, text test chat | Not started | Text/photo/voice sources + `Try it` chat |
| 6 | Voice and language settings | Not started | English, Telugu, Hindi, Tamil, etc. + ambient sounds |
| 7 | Telephony: provider adapter, numbers, test call | Not started | Mock adapter + mobile (`₹649/mo`) / landline + test call flow |
| 8 | Call records: transcript, summary, recording, outcome, captured fields | Not started | `Test call` tagging + job-specific outcome definitions |
| 9 | Credits: ledger, per-30-second billing, low-balance alert | Not started | Transactional & idempotent; `1 credit = ₹1`, `₹5/min` Std, `₹6.8/min` Prem |
| 10 | Leads: intake webhook, calling hours, retries, do-not-call list | Not started | IST calling window, bounded retries, mandatory DNC |
| 11 | Campaigns: CSV upload, queue, pause/resume | Not started | Dry-run exclusions, worker queue, pause/resume |
| 12 | Incoming calls | Not started | AI receptionist, messages, missed callers |
| 13 | Actions: WhatsApp, calendar, custom API | Not started | Interakt/AiSensy/Meta, Google Calendar, SSRF-safe custom API |
| 14 | Public API keys and signed webhooks | Not started | Scoped keys, HMAC-signed webhooks, SSRF guard, delivery logs |
| 15 | Analytics, filters, CSV export, notifications | Not started | Synchronized test-vs-live metrics, funnel, CSV export, quiet-hours alerts |

---

## 4. Process & Mandatory Rules

### Process for EACH Feature
1. **Spec:** User stories, acceptance criteria, edge cases (under 1 page).
2. **Database:** Schema, indexes, migration, seed data.
3. **Backend:** Routes, validation, service logic, authorization, errors.
4. **Frontend:** Pages and components with loading, empty, and error states.
5. **Tests:** Unit, API integration, component, Playwright happy and failure paths.
6. **Verify:** Run lint, typecheck, all tests (old and new), and build.
7. **Fix:** Fix failures at the root cause. Never skip, delete, or weaken a test.
8. **Record:** Update `README.md` and `PROGRESS.md`, then commit.

### Non-Negotiable Rules
- No TODOs, placeholder logic, or fake UI data in finished features.
- Telephony, STT, LLM, TTS, email, and payments sit behind interfaces with mock adapters; tests never call paid services.
- Read current official provider docs before integrating a real provider—never guess APIs.
- Every tenant query is scoped by `workspaceId`; test cross-tenant access.
- Hash passwords with `argon2`; use `httpOnly` secure cookies, CSRF protection, and rate limits.
- Credit changes are transactional and idempotent.
- Block SSRF in custom API actions and webhooks.
- Secrets come from env vars; keep `.env.example` current.
