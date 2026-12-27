# reachOut

For each tab, compare the [registered operations](../04-engineering/API_SPECIFICATIONS.md#registered-routes) with the [phase contracts](../04-engineering/API_SPECIFICATIONS.md#package-contracts). Show draft saved, processing, waiting for confirmation, verified and failed as separate states. A preview cannot imply a real call or charge.

## UI/UX Design Specification

**V1.0 · Proposed design · India**

Maintain navigation, page layouts and interaction states here. Use [call scripts](CALL_SCRIPTS.md) for spoken wording and [typography.css](typography.css) for the type scale.

[Navigation](#3-application-sitemap) · [Role journeys](#4-user-journeys) · [Loading and errors](#5-empty-loading-and-error-states) · [Visual design](#6-visual-design) · [Mobile layouts](#8-responsive-layout) · [AI employees](#13-ai-employee-setup)

### Page review checklist

| Area | What to check |
|---|---|
| Sign-in and workspace | The local form uses email and password. Show business selection, email codes, privileged MFA and recovery only when supported. Check [role permissions](../../FEATURE_LIST.md#separate-permissions-by-phase) on entry and after switching businesses. |
| Dashboard, leads and tasks | Show the next action, owner and deadline. Representatives see assigned work only. Keep private transfer reasons and backup names out of their views. Distinguish no results from denied access. Show due and overdue counts for the active business and current assignments. Clear private details and forms after access loss. |
| Team coverage | Offer eligible successors only. Show the Owner the work and deadlines before planned removal. Emergency removal with no backup puts work in recovery until the Owner assigns it. |
| AI employees | Keep the directory, hiring form and employee details separate. Reopen the saved draft in its original mode. Distinguish text testing, voice testing, publication and live calling. |
| Business knowledge | Use one [shared library](../../FEATURE_LIST.md#72-business-knowledge). Show the source version, selected pages, review status and employee access. Let reviewers inspect evidence and retry failed processing without losing the approved version. |
| Calling and billing | Show why a scheduled call, dispatch or retry is blocked and who can resolve it. Keep spending controls with authorized billing users. |
| Platform console | Keep [provider settings](../../FEATURE_LIST.md#f18--platform-administration-and-finance) in the platform area. Separate configuration, operational checks and financial decisions by permission. |

Use the [feature list](../../FEATURE_LIST.md) for the behavior behind each screen and [Progress](../../PROGRESS.md#phases) for acceptance. A shared screen can have several decisions. For example, customer details, privacy requests and enquiry closure have separate checks even when opened from the same record.

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [Project status](../06-planning/PROJECT_STATUS.md)

---

# 1. Document Overview

## 1.1 Purpose

Give a busy sales team a simple answer to “What do I need to do now?” A customer should be able to complete a call in their own language without opening a website.

## 1.2 Scope

Use [feature names](../04-engineering/FRONTEND_ARCHITECTURE.md#feature-folders) and [screens by phase](../04-engineering/FRONTEND_ARCHITECTURE.md#screens-by-phase). Make each journey work through the server and the saved result. Restrict internal test controls, project status and team assignments to the development workspace.

Show the selected business, such as reachOut, separately from the product logo. The private sales workspace supports owners, managers, representatives and reviewers. Platform operations use a separate console. The entire customer journey works by phone. A verified caller may optionally request one WhatsApp booking confirmation where enabled. See [Call Scripts](CALL_SCRIPTS.md).

## 1.3 Brand assets

Use the supplied files in [the web brand folder](../../apps/web/public/brand/) at their original aspect ratios. The web app serves them under `/brand/`.

| File | Where it appears |
|---|---|
| [`reachout-logo.svg`](../../apps/web/public/brand/reachout-logo.svg) | Sign-in (`/sign-in`), expanded desktop sidebar header in both consoles and email headers |
| [`favicon.svg`](../../apps/web/public/brand/favicon.svg) | Browser tabs, bookmarks and PWA/mobile home-screen icons |
| [`reachout-icon.svg`](../../apps/web/public/brand/reachout-icon.svg) | Collapsed sidebar, compact mobile header and loading spinners |
| [`reachout-logo-mono.svg`](../../apps/web/public/brand/reachout-logo-mono.svg) | Printable invoices and billing receipts, including PDFs, at `/app/settings/billing` and `/admin/payments` |

Give the product image the accessible name “reachOut”. Keep the loading icon decorative beside a visible status message. Only the surrounding ring rotates, and it stays still with reduced motion. The home-screen PNGs at 180, 192 and 512 px are exports of `favicon.svg`. Refresh them when the favicon changes.

For email headers, use the full logo with an absolute HTTPS asset URL and a text alternative. The following template assumes `assetOrigin` is the public web origin. Use [Resend](../04-engineering/INTEGRATIONS.md#staff-email-through-resend) for login codes, invitations and access notices. Show email delivery separately from invitation acceptance in Team. A failed notice leaves the saved access decision in force.

```html
<img src="{{assetOrigin}}/brand/reachout-logo.svg" width="194" height="54" alt="reachOut">
```

# 2. Target Users

| User | What they need | Evidence of success |
|---|---|---|
| Prospect or caller | Choose a ready language, ask a question, decline, or reach a person. | The assistant respects the choice immediately and confirms any commitment. |
| Sales representative | Know who needs attention and why. | A transfer or task includes the reason, preferred language, open question and promised time. |
| Owner or manager | Control what the assistant says, who it calls and what it costs. | The manager can review a callback queue, explain a blocked request, pause eligible work and compare outcomes. |

# 3. Application Sitemap

| Navigation | Route | First action |
|---|---|---|
| Sign-in | `/sign-in` | Verify the email code, complete required MFA and accept a pending invitation before opening the authorized workspace. |
| Dashboard | `/app/dashboard` | Review today's exceptions |
| AI employees | `/app/settings` · [Sidebar shortcuts](#ai-employees-menu) | Open All employees, select a name or start Hire an employee |
| Leads | `/app/leads` and `/app/leads/:id` | Find a customer or import a list |
| Campaigns | `/app/campaigns` | Review a list and assign a Bulk employee before launch |
| Today’s work | `/app/tasks` | Handle the next promise |
| Calls | `/app/calls` | Review masked call history within the selected business |
| Call detail | `/app/calls/:id` | Open an authorized detail and return to the filtered list |
| Reports | `/app/reports` | Compare attendance and cost |
| Settings | `/app/settings` | Review business details and phone routes |

These paths are proposed navigation contracts. One route can show several states. Recheck current access before resolving any deep link, including Back and cached tabs. An expired session goes to sign-in. On a revoked grant, wrong business or unassigned record, clear sensitive data and show “You do not have access” without confirming whether the record exists. On stale edits refresh the authorized version and require a fresh decision. Do not silently repeat a submission.

Representatives see assigned records. Verified caller context unlocks only approved fields for that subject and action. Reviewers see masked outcomes and a flag action. Only the business owner sees billing. Platform grants expose only their permitted administrative fields, with a separate finance grant for reconciliation. Enforce field access on the server before rendering.

## Workspace journey

Use the [required workspace flow](../../FEATURE_LIST.md#required-workspace-flow) on desktop and mobile. Keep these labels discoverable within the existing destinations.

| User looks for | Where to start | What to show next |
|---|---|---|
| Numbers & channels, Credits & billing, Settings | Settings → Phone & access or Billing | Status, remaining setup, who can act and a way back after checkout. Show Developers only for approved connections and roles. |
| AI employees | AI EMPLOYEES → All employees | Active count, mode, status, assignment and published version. Keep Hire an employee visible beside the list. Open an employee to edit its own draft. |
| Calling | Phone & access for Inbound, Leads → Instant leads, Campaigns for Bulk and Today’s work for requested callbacks | Show who handles each entry point and whether it is ready. Keep import separate from launch. On mobile, put Campaigns under More. |
| Leads & Results | Leads → Pipeline or List | Keep [totals, filters and cards](../../FEATURE_LIST.md#f04--leads-and-enquiries) consistent. Label Hot and Difficulty in text. Show permitted export and follow-up actions. |
| Conversations and Performance | Calls and Reports | Link the enquiry, call log and employee results. Preserve filters and position on return. Recheck access before showing any detail. |

## 3.1 Business billing and platform routes

A business owner opens Billing under Settings. A platform administrator enters a separate console after authorization. Use the same logo with a separate “Platform admin” label. Show the current business or platform context in the header. An owner with multiple memberships explicitly selects the active business. On mobile, offer owner billing under More → Settings. Keep platform navigation separate. Show the saved monthly terms, available minutes and renewal date. Explain actual call duration and billed minutes separately. Warnings explain the effect on new calls. Never imply an automatic charge or present an unapproved price as an offer.

| Area | Route | Task |
|---|---|---|
| Owner billing | /app/settings/billing | See quota, complete hosted checkout, review invoices and schedule cancellation |
| Overview | /admin/dashboard | Inspect business counts, monthly recurring revenue and exceptions |
| Businesses | /admin/businesses and /admin/businesses/:id | Invite an owner, inspect limits, suspend or restore service |
| Subscriptions | /admin/subscriptions | Inspect contracts, changes and effective dates |
| Payments | /admin/payments | Inspect attempts and provider refunds. Reconciliation requires the finance grant. |

**Planned platform navigation.** Use [the feature register](../../FEATURE_LIST.md#f18--platform-administration-and-finance) for status. Show sections only when implemented and permitted. Use the current environment and role in the header. Never show private customer details in a platform view.

| Phase | Area | Permitted work |
|---|---|---|
| 1 | Global users and Access | F18.21–F18.22 · Find a masked identity, preview the impact and revoke access. Keep business memberships in the Owner workspace. |
| 1, 10 | Health and Incidents | F18.31–F18.32 · Show a masked summary on Overview. Operations can open the affected service, assign an incident and verify recovery. Add phone routes in Phase 10. |
| 3–6, 9 | AI capabilities | F18.23–F18.27 · Separate Models, Knowledge settings, Tools, Connectors and MCP, and Voices. Explain blocked combinations and link to provider approval. |
| 11 | Subscriptions, Wallets and Invoices | F18.28–F18.30 · Finance follows an accepted term through reservations, usage, invoice and payment evidence. Keep checkout in Owner billing. |

**Owner journey.** Check usage → check the accepted model, price and effective date → use hosted checkout when payment is required → wait for verified settlement → see receipt. A payment in progress exposes Check status. Only a verified retryable failure exposes retry on that invoice. A second actual charge shows finance review, separate from the single accepted settlement. Show a verified provider refund against its original charge. No owner or console refund initiation. Scheduled cancellation shows remaining access and its cutoff.

**Planned Flex states.** Reuse owner Billing. Separate the monthly access fee and prepaid recharge. Show posted, held and available rupees alongside call duration, rate and balance history. Explain the recharge minimum, pending confirmation and unused-credit rules. Show a comparison only for eligible usage and seats. Require owner confirmation before a scheduled change. Managers have no payment controls.

**Platform journey.** Find a payment exception → open the business summary → inspect subscription and matching invoice → request finance reconciliation through the original gateway → review audit entry. Gateway health is part of Overview. Audit history and the accepted plan grants sit inside business detail. No platform panel exposes lead history.

# 4. User Journeys

## 4.1 Manager

Sign in → define the job → review facts and rules → rehearse in each selected language → compare results → submit for review. A published version still needs independent approval for each phone route. An imported enquiry grants no right to dial.

## 4.2 Representative

Today’s work → Kavya → Read the last promise → See the confirmed appointment → Record attendance. If another person changed the booking, refresh it before acting.

## 4.3 Caller

Give the business name and AI disclosure. Answer in the language requested. Allow the caller to say “మనిషితో మాట్లాడాలి” or “किसी व्यक्ति से बात कराइए” at any moment. In the pilot example 1 selects Telugu and 2 selects Hindi. Show only choices ready for the line. Reserve 0 for staff.

## 4.4 Other role views

Use the [role permissions by phase](../../FEATURE_LIST.md#separate-permissions-by-phase) for each screen. Show the owner Team and Billing within scope. A manager sees business settings and spending limits. A Reviewer opens a masked call and can flag an outcome. Keep correction, approval and restoration controls out of that view.

In the platform console, show policy controls to Platform Admin, connection checks to Operations and financial evidence to Finance. Show a masked status where detail is restricted. Clear earlier details when access changes.

# 5. Empty, Loading and Error States

| Situation | Message | Action |
|---|---|---|
| No leads for a manager | Add your first lead or import a CSV. | Add lead |
| No assigned leads for a representative | You have no assigned leads. | Return to Today |
| Eligibility pending | Checking these numbers. No calls have started. | View progress |
| Unknown source | We cannot verify where this number came from. | Review source |
| Appointment delayed | We are checking whether this slot was booked. | Check status |
| Demo only, unsent callback closed | Kavya booked at 4:05 pm. The 5 pm call was cancelled. | View booking |
| Demo confirmed, fees outstanding | Demo booked. The 5 pm call about fees is still scheduled. | View remaining question |
| Free minutes exhausted | No minutes left for new promises. Eligible reserved calls can continue. | Review reservations |
| Hard spend or safety cap | Affected outgoing calls are paused, including reserved calls. Inbound fallback remains available. | Review limit |
| Approved renewal grace | Only eligible calls already funded can run before the cutoff. | View approved cutoff |
| Grace expired or unapproved | Automated follow-up paused. Staff review required. | Open work queue |
| Administrative suspension | Service restricted. Payment cannot remove this restriction. | View reason and support |

# 6. Visual Design

Use Inter throughout the business workspace, platform console and billing screens. Put the customer’s next action above secondary details. Keep “Stop sales calls” visible on actionable call and customer views.

| Token | Value | Use |
|---|---|---|
| Canvas | `#FFFDF8` | Page background |
| Primary text | `#1C1E21` | Headings, body, field values and critical messages |
| Secondary text | `#606770` | Supporting text and captions |
| Link | `#0064E0` | Underlined text links |
| Accent | `#8F2635` | Selected navigation, keyboard focus and primary actions with white text |
| Rule | `#C9A24D` | Decorative line only |
| Surface | `#FAF5EC` | Grouped work and notes |

## 6.1 Responsive typography & tokens

The web app implements this visual system through two centralized stylesheets in `apps/web/src/styles/`:
- `tokens.css` (single source of truth for palette, `clamp()` typography, spacing, radii, and touch targets)
- `system.css` (`@layer reset, base, layout, primitives;` consuming `var(--*)` tokens exclusively)

Do not create per-component CSS files or hardcode colors/sizes in `.tsx` files. See [Frontend Architecture & UI Design Pattern](../04-engineering/FRONTEND_ARCHITECTURE.md) for the full component, validation, and security rules.

Use [typography.css](typography.css) for the reference CSS scale. Inter loads at weights 400, 500, 600 and 700. The fallback stack uses the Apple system font, Roboto, Segoe UI and available script fonts. Keep the browser’s root font size adjustable.

| Role | CSS size token | Range at a 16 px root | Weight | Line height |
|---|---|---|---|---|
| Screen heading | `--text-heading` | 22–28 px | 600 | 1.25 |
| Dialog or sign-in title | `--text-title` | 20–24 px | 600 | 1.3 |
| Top navigation title | `--text-nav` | 17–20 px | 500 | 1.3 |
| Section heading | `--text-subhead` | 17–19 px | 500 | 1.35 |
| Body and field values | `--text-body` | 15–16 px, editable fields at least 16 px | 400 | 1.45 |
| Primary and secondary buttons | `--text-button` | 15–16 px | 600 primary, 500 secondary | 1.2 |
| Persistent or floating input label | `--text-label` | 13–14 px | 400 | 1.2 |
| Captions, legal text and footer links | `--text-caption` | 12–13 px | 400 | 1.4 |

Keep inline links at the surrounding text size. Use tabular figures for times, amounts and usage. Show critical status in words at body size. Use 700 sparingly for emphasis.

Tag Telugu with `lang="te"` and Hindi with `lang="hi"`. Use Noto Sans Telugu or Noto Sans Devanagari and a 1.6 line height for those scripts and mixed-language previews. Allow marks above and below the baseline to remain visible. For native clients, use platform text scaling and scalable units such as Android sp.

Use at least 44 × 44 px touch targets, 12 × 16 px vertical and horizontal input padding and 14 × 20 px button padding. Allow text, labels and actions to wrap and grow. Keep focus visible and labels readable when fields are filled. At 360, 390 and 430 px, tablet and desktop widths, check text enlargement to 200%, keyboard access, script wrapping, offline font fallback and uninterrupted access to stop and confirmation actions.

# 7. Reusable Components

Customer summary · Language selector · Eligibility reason · Next action · Call timeline · Slot confirmation · Spend limit · Human handoff. Show a date, time in IST and owner for every scheduled item.

# 8. Responsive Layout

At desktop width, use a 240 px sidebar, a work list and a detail panel. On mobile, use Dashboard, Leads, Work and More. Move the detail panel into a full screen. Replace wide lists with labelled rows. Test at 360 px and 430 px with long Telugu and Hindi strings.

# 9. V1 workspace checks

- The script editor shows the configured provider’s draft answers and voice preview alongside observed staff checks. Quality review shows masked review data. Phone setup shows the managed route and optional confirmation readiness.
- Booking confirmation can show the caller’s separate decision after confirmed booking. The calendar reports message delivery independently. Never prompt when disabled. The task list allows explicit reassignment with no change to the due time.
- On the mobile callback form, allow the source note to collapse and scroll the sheet independently of Save. On mobile customer details, keep Stop sales calls near the customer header and View booking in the footer. Stop remains immediate and always visible.
- At 1280 and 1366 px, the business list uses four primary columns and a drawer. the subscriptions page reports stale data as “This subscription changed. Refresh to continue.” Do not display technical locks.
- At 360, 390 and 430 px, stack billing labels, totals and primary actions. No extra mobile routes. Verify keyboard access, script wrapping, target separation and horizontal overflow before sign-off.

# 10. Support and integration states

V1 uses existing surfaces. Phone setup shows configured service health and fallback. The task list shows owner, next action and deadline for unresolved work. Quality review includes a masked reference for reporting a problem. The platform overview shows service exceptions without exposing customer content. The billing page distinguishes a pending check from an actionable failure. Include last checked time and one safe next step.

Reserve a future Settings → Connections page for owner-managed accounts. Follow the setup, mapping, preview, conflict and disconnect states in [Integration design](../04-engineering/INTEGRATIONS.md). Keep connection credentials, arbitrary endpoints and MCP controls outside the current workspace.

## 11. Customer safety and staff continuity

**Current screens.** The [router](../../apps/web/src/app/router.tsx) exposes Login and Sign up. An Owner adds a member directly. Managers can read Team & Roles. The [Phase 1 access review](../../FEATURE_LIST.md#phase-1-access-today) distinguishes the active form from planned verification steps. Keep the email entry and workspace context familiar as verification changes. Only show a code prompt when the server requires it. Show a workspace load failure separately from a successful empty list. Do not show a confirmed customer action based on a local chat response.

**Sign-in and permissions.** Sign-in establishes identity. Role-based access control (RBAC) determines the screens, actions and fields for this business. Representatives see current work and deadline only within their assignment. Never render a hidden backup as “unassigned”. Clear restricted data on access loss.

**Email and authenticator.** Ask for the invited or registered address. Use “If this email is eligible, we’ll send a code.” Support paste and keyboard entry for the six digits. Show the five-minute expiry, resend cooldown, attempt limit and an option to change the address. State that only the newest email code works.

For [privileged roles](../../FEATURE_LIST.md#sign-in-by-role), label the next step “Enter the code from your authenticator app”. For initial setup show the pairing QR code and an accessible manual setup option in the protected flow. Confirm with an app code. Never display setup secrets again after enrollment. Offer “Lost your device?” and show recovery status without opening the workspace. Never include codes or setup data in screenshots or analytics.

- The incoming caller stays anonymous until an authorized employee completes the approved check. The caller panel indicates staff verification, scope and expiry. Loss of proof clears private panels and cached history. Only a signed-in authorized verifier issues or revokes proof. Record verifier, method reference, result, time, session, association, scope and expiry. For two linked people never list both to a caller. Failure, expiry or a new speaker clears cached details and stops private actions immediately. Keep public help and stop available. BD01 method and lifetime remain open.
- The booking page displays one shared calendar. Pilot capacity is one across all hosts. Require the staffed team and a named active backup covering the interval before booking confirmation or a move. Host may be pending. During an uncertain move protect old and new intervals. Show held, confirmed and uncertain separately without double counting. Show another date for zero available slots and one choice for a single slot. A conflict refreshes availability. Unknown calendar results show a pending check and an owner, with no resubmit. Show a stale delivered summary separately.
- Desktop, mobile and in-call stop requests follow the same immediate policy. Show “Saved” only for committed suppression plus independently recoverable evidence. A durable 202 is pending. An unverified 503 is urgent. Neither permits a success claim or forced restoration. Pending capture and unverified capture show separate paused states, owner and status lookup. Never ask for a second confirmation.
- Tasks and escalation notices show the current owner, original deadline and next action. Show the fallback owner and private cause only to authorized supervisors. A conflicting assignment refreshes before another edit. Escalate gaps to the backup or show a coverage incident. Quality flags create review work. QA has no restoration controls.
- Clear the previous workspace when switching businesses. Deny expired invitations, removed members and unassigned records even via deep links. Preserve existing work when restricting a business. Payment reconciliation needs finance authority. Billing shows the accepted price, usage units and cutoff. Never invent a price or allow unapproved overage.
- Check each state with keyboard, screen reader, enlarged text, narrow screen and interrupted network. Announce pending and failed status in text, preserve focus and never use color alone. Review [pending and final responses](../04-engineering/API_SPECIFICATIONS.md#contract-review) and [manual cases](../06-planning/MANUAL_TESTING.md) before signing off.

## 12. Commitment and funding variations

| Surface | Visible decision | Error or alternate state |
|---|---|---|
| Callback scheduling and conflicts | Show enquiry, agreed purposes and current callback revision. Explicitly accept combined purposes and a replacement time. | No agreement leaves original scope intact. No funding means no confirmation. Hold a time the customer has explicitly rejected. |
| Dashboard, booking and follow-up | Start at 3 due / 2 booked. Demo only ends at 2 / 3. Demo plus open fees ends at 3 / 3. Show one booking. Optional permission requires verified booking independently of callback closure. | Partial completion leaves the outstanding question visible and retains its call. No blanket cancellation claim. |
| Callback tasks and call history | Distinguish local skip, carrier acceptance, verified no-answer, bounded retry scheduled, unknown submission, cancellation requested and staff disposition. Include attempt ordinal and next eligible time. | Unknown carrier outcome blocks every new dial on the phone. No manual retry shortcut. |
| Usage and account restrictions | For December show 620 consumed + 80 reserved + 300 free = 1,000 minutes. Label the term. Show a grace cutoff only if approved. Separate grace end from contract expiry. | Free balance of zero preserves eligible funded work. Unfunded, expired or suspended obligations go to staff. |
| Payments | Show distinct funds captured, invoice settlement, surplus and provider refunds separately. | Repeated receipt counts once. A second transaction opens a finance exception without a second term. |

---

# 13. AI employee setup

**Current local workflow.** Owners and managers open [AI employees](../../PROGRESS.md#phase-2) from the sidebar or **More** on mobile. Use **All employees**, **Hire an employee** or an employee’s name. The detail page contains Overview, one mode tab, Call script, Training, Test chat, Connectors, Actions, Outcomes, Voice and Settings. Show the difference between saved preferences and a connected account. Follow the [access table](../../FEATURE_LIST.md#current-access-and-planned-roles) on direct links and in the menu. Staff accounts stay in Team. Live readiness and publication below remain design targets.

### Planned employee navigation

| Phase | Employee controls | Evidence visible to authorized staff |
|---|---|---|
| 2 | Overview, mode and Settings | Identity, draft revision and save state |
| 3 | Instructions, Model and Test chat | Streaming answers, language, cost and errors |
| 4 | Knowledge | Indexing progress, source, version, expiry and missing answers |
| 5–6 | Tools, Actions and Connectors | Scope, connection test, confirmation, receipt, retry and disconnect |
| 7–8 | Memory, Outcomes, Versions and Test chat | Masked context, source and tool results, conflicts, comparison and approval |
| 9–10 | Voice and Calling | Browser tests before staff line, number assignment, mode and live blockers |
| 11–12 | Wallet link and Analytics | Permitted balance, quality, cost and outcomes |

Keep business connections, number inventory, wallet and billing in the workspace. The employee selects approved resources only. A draft can reach Test chat before number assignment. See [phase checks](../06-planning/MANUAL_TESTING.md#employee-journey-checks).

**Test chat first.** Keep the current employee, revision and language visible. Let a tester start fresh, inspect the source passage and see a pending operation resolve. When the date changes, remove the old confirmation. Show a saved booking separately from a pending lead update. Distinguish an unavailable model from an unanswered question. Use the [chat acceptance cases](../06-planning/MANUAL_TESTING.md#chat-acceptance) for the review screen.

**Phase 4 · Knowledge.** Today the tester sees a source title and type. Design the [Stage 3 citation](../../FEATURE_LIST.md#72-business-knowledge) to open the permitted passage and its version. Add import and refresh states in Stage 4. Let authorized managers open the [business knowledge library](../../FEATURE_LIST.md#72-business-knowledge) from Training. Show owner, language, audience, source type, current version, assigned employees, last refresh and status. Separate source removal from removing this employee’s access. Before withdrawal, show affected employees. Keep the previous valid version visible during refresh. Explain failed steps, show retry where allowed and avoid exposing private source addresses.

## AI employees menu

Place this group between Dashboard and Leads in the business sidebar. Use the same group under **More** on mobile. The shortcuts open the employee setup views.

```text
AI EMPLOYEES
  All employees        1  ⌃
  │  Ⓕ  Farhan
╭──────────────────────────╮
│  ＋  Hire an employee    │
╰──────────────────────────╯
```

- Use a small, muted heading and an outline people icon. **All employees** opens the directory. Its separate chevron expands or collapses the names. Keep the count and hire action visible when collapsed.
- Indent each name beside a thin guide and a circular initial. Selecting a name opens that employee’s setup. Use a light rose avatar for the example above.
- The outlined **＋ Hire an employee** button opens a new brief for an authorized manager. Keep the existing Instant, Bulk and Inbound choices in the form.
- The local demo starts with **Farhan** in one business. Use the current business’s unarchived count and saved names. Show **0** when empty. Hide the group without access. Archiving removes the shortcut. Restoring from the archived list brings it back.

### Admin settings

Use the [settings matrix](../05-operations/CONFIGURATION.md#who-controls-each-setting) to decide what each person can edit. Show the selected business, source of each limit, units, effective date and permitted range. Describe the affected work before saving. Explain why an edit is blocked and who can resolve it. On a conflict, show the current version and preserve the proposed changes for comparison.

- **[Platform Admin](../../FEATURE_LIST.md#platform-admin-by-phase).** Show service health, businesses, languages, limits and approved choices. Keep platform policy edits separate from the values selected by a business.
- **Providers.** Show service, environment, business scope, masked account, last check and blocking reason. Let Platform Admin compare choices, review affected work and record a reason before enabling, pausing or restoring a provider. Show who can verify each blocker. Never preselect a replacement based on price. Keep account secrets and payment routing controls out of P08. See the [account approvals by phase](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase).
- **Restricted platform work.** Operations verifies line, calendar and gateway connections. Finance reviews approved terms, supplier funds, grace and reconciliation. Hide actions without the matching grant. Never show credentials.
- **[Business Admin](../../FEATURE_LIST.md#business-admin-by-phase).** Identify the selected business. Show the permitted range beside each local value. Keep owner billing and access reasons separate from manager spending thresholds and transfer reasons. Show source and purpose lists beside the active offer. Keep access reasons and transfer reasons under Team. Preview available demo and callback times separately for a chosen day. Use a blocked time to explain the relevant holiday, coverage gap or restriction.
- **History.** Display retired labels on the original decisions. Do not offer them on new forms. Recheck open drafts after a change.

### Calling language controls

- **Platform admin → Languages (F18.7).** Show the code, name, native name, availability and speech evidence. Before disabling, show affected businesses, routes and pending promises to authorized operators without exposing callers.
- **Business settings → Languages (F03.5).** Show only platform-enabled choices for selection. Keep a disabled former choice visible with the reason. Choose one default. Flag unavailable defaults and unsupported voices.
- **Scripts and calls.** Build the review list from selected languages. Keep ready choices available when another fails review. Use the same catalog for lead forms, imports, call history and report filters. Label retired languages in history.

## 13.1 First visit and return

Show **All employees** with the active count and one row per employee. Keep **Hire an employee** visible even when other employees are active. It opens a new brief. Offer **Use admissions template** or **Start with a blank brief**. Ask “What should the assistant help callers do?” and “What must it never promise?” Explain what each answer affects. Templates contain suggested steps and empty business facts. An optional walkthrough supports Back, Next and Skip. Skipping help never completes a check.

### Hiring form placeholders

After creation, open the employee’s overview and show its sidebar shortcut. Changes save automatically. Show **Saving changes…**, **Saved to this business** or **Unsaved changes**. A stale revision must preserve the user’s typed edits until they choose to reload. **Reset to original setup** affects only this employee.

Keep **What should your AI employee do?** above the brief on desktop and mobile. Offer **Instant**, **Bulk** and **Inbound** as three mutually exclusive choices in V1. Show the language selector, **Natural spoken**, **Templates** and **Continue**.

| Selected mode | Example shown while the brief is empty |
|---|---|
| Instant | Call people who ask to speak now, find out what they need and offer a demo. |
| Bulk | Call learners on the approved list at their requested times and confirm who wants a demo. |
| Inbound | Answer incoming calls, explain the course and help callers book a demo. |

When changing the mode on a new hire, update only the hint. Keep any typed brief. Never submit a hint as business instructions. Require a brief or a selected template to continue. Keep the saved mode fixed when editing. Check the suggested identity, opening and steps in **Call script**, preview **Voice**, then test in chat and on an approved staff line.

On return, show the last saved draft alongside the current approved version, the next unresolved item and one primary action. Example after a manager changes the fee wording:

> **Weekend Excel admissions** · Draft for review  
> Draft 4 · Approved version 3 · Telugu and Hindi  
> **Hindi fee answer needs review.** The earlier test used version 3.  
> **Review fee answer** · Compare versions · View test results

## 13.2 Business details and knowledge

1. **Job.** Set the internal name, spoken business name, offer, objective, responsible manager, supported call directions and limits. Keep mandatory disclosure, privacy and stop rules visible and locked.
2. **Business context.** Collect service area, hours, holidays, timetable, fee per course, taxes, exclusions, common questions and pronunciations. Leave missing values blank. Label answers **Public**, **Verification required** or **Staff only**. A staff-only item can guide routing but cannot be spoken to the caller.
3. **Facts and rules.** Provide search and filters for type, topic, language and review state. Each item shows its source, owner, effective dates and last review. **Add fact** asks what is true. **Add rule** asks what the assistant must do or avoid. Flag overlapping answers on the same topic. Keep proposed changes in a draft.
4. **Try an answer.** Select a language and caller context, then enter a staff question. Show the reply, supporting item and version, or why the assistant must defer. For “Can you waive the fee?” show “No approved discount. Offer staff help.” **Suggest a correction** starts an edit with no caller details. If the source changes, mark the old result **Needs retest**.

## 13.3 Script, voice and outcomes

| Editor section | Controls and feedback |
|---|---|
| Opening and steps | Select inbound or requested follow-up, then a selected language. Preview the exact opening and disclosure. Each ordered step has a goal, allowed response, branch and exit. Offer **Move up**, **Move down** and **Undo edit**. Keep interruption, wrong person, stop and staff-help paths accessible throughout. |
| Inputs before the call | Insert a field at the cursor. Show source, type, when the value can be used and missing-value behavior. Highlight literal personal data and fixed amounts. “This fee can change. Use the approved course fee.” Offer **Insert course fee** and show the rendered phrase in every selected language. Block unresolved or private substitutions. |
| Voice | Choose opening language and an available sample for each language. Label **Play Telugu sample** and **Play Hindi sample** with text equivalents and a stop control. If unavailable, offer typed rehearsal and keep audio review outstanding. |
| Actions | For each supported action show the trigger, required proof, expected saved result and fallback. Example “Calendar unavailable. Offer staff help. Do not confirm a slot.” Keep unavailable actions disabled with a reason. A script edit cannot enable a provider. |
| Outcomes and captured answers | Define each job outcome with an example and a counterexample. Set field label, purpose, type and allowed choices. Separate information supplied before the call from answers collected during it. Show **Not captured** for unknown answers. Keep **Offer declined**, **Stop requested**, **No answer** and **Call failed** distinct. |

## 13.4 Rehearse, compare and recover

Show the saved draft and **Check results** side by side. Select a revision, language and scenario. Display actual provider wording and source. A preview cannot trigger a customer action. Show evidence from approved staff calls separately, including observed read-back, result, receipt and measured time. Use **Not run** for missing checks. Mark mismatches **Needs review** and link to the affected step.

Show one row per selected language for the [four required scenarios](../01-product/PRD.md#910-script-rehearsal-and-publication). Each cell reads **Not run**, **Passed**, **Needs review** or **Needs retest**. Separate language review and staff phone checks from text previews. **Compare versions** shows old and new facts, rules, actions and wording. Use descriptive labels for additions and removals.

| State | What the manager sees |
|---|---|
| Incomplete draft | **Save draft** remains available. “Enter an approved fee or remove the fee claim.” Link directly to the missing field. |
| Unsaved changes or save failure | Offer **Keep editing** and **Discard changes** before leaving. On failure keep edits and show “Draft not saved. Try again.” Check the saved revision after a lost response. |
| Conflicting edits | “Another manager saved a newer version.” Offer **Compare changes** before a new save. Never overwrite silently. |
| Ready for review | Show what changed, the test results and who can approve it. Publication affects future calls. Route approval remains separate. |
| Rollback or withdrawal | Show the selected version, current validity and affected claims. Require a reason. Disable invalid versions. Withdrawn claims stop immediately. Existing bookings remain intact. |

## 13.5 Calling readiness and feedback in calls and reports

Show blocked callback reasons before dispatch. On resume, refresh eligibility. Keep test calls visibly labelled and out of live totals. Match filters across summaries, detail and permitted exports. Show low-balance warnings and separate optional quiet-hour summaries from urgent safety alerts.

Present separate rows for **Inbound** and **Requested callbacks**. Show the masked route, staffing and backup, IST hours, holiday exceptions, call window, relevant source, retry eligibility and status where applicable. Explain blockers in plain language. For example, “Requested callbacks paused. The outbound route needs approval from operations.” Never offer an unrestricted dial or number purchase. A missing route leaves rehearsal available.

After a call, show connection result, verified action, open question, accountable staff owner and due time. Link **View enquiry** only where authorized. A missed inbound call enters staff review. An uncertain prior attempt offers **Check status** without a redial option. Keep the existing [number protection states](../../FEATURE_LIST.md#f10--calling-permission-and-customer-protection) and [enquiry views](../../FEATURE_LIST.md#f04--leads-and-enquiries).

In Calls and Reports synchronize **Include test calls**, off by default. Keep a **Test call** badge and a separate subtotal when included. With tests only, say “No live calls in this period.” Keep live conversion denominators unchanged. Filter by time, direction, employee version and outcome. Opening a result preserves the selected filters on return.

## 13.6 Keyboard and mobile

At 780 px and below stack the editor, rendered preview and test results. Show one language at a time with a persistent language label. Preserve edits on language switch. Keep the next action above mobile navigation and reachable with the keyboard open. Use native controls, visible focus, text status, 44 px targets, 16 px inputs and script-aware wrapping. Check 360, 390 and 430 px at 200% zoom. Focus the first invalid field on submit, announce test completion once and return focus to the originating step after comparison. Clear protected drafts and results on business switch or access loss.

## Managed phone setup within existing screens

Use Phone setup for owner setup and manager readiness, Platform overview for operational alerts, Businesses for assisted allocation and Billing for customer usage. Show **Phone setup pending** alongside **Subscription active** when appropriate. Give each blocked step a reason, responsible party and next action. Keep documents and billing secrets out of previews. Use role-restricted provider funding details only in the platform console. Rehearse status changes with fictional data under [BD19](../02-domain/BUSINESS_RULES.md#143-managed-cloud-telephony-and-commercial-release-gate).
