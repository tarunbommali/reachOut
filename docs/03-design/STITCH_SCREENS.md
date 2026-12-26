# reachOut

## Google Stitch Screen References

**V1.0 · Proposed design · India**

Check each screen against the [role permissions by phase](../../PROGRESS.md#role-permissions-by-phase). Keep assigned work, masked review and owner billing distinct. On platform screens separate policy controls, Operations checks and Finance decisions.

**D11 status.** The local screen takes an email and password. OTP, privileged MFA, recovery and business selection are target screens. Track them separately in the [Phase 1 access review](../../PROGRESS.md#authentication-and-rbac).

A screen can serve multiple [features](../../FEATURE_LIST.md). Use the [phase tables](../../PROGRESS.md#phases) to check each user action independently. For example, D14 covers number assignment, readiness and separate call approvals.

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [Project status](../06-planning/PROJECT_STATUS.md)

---

Use the [frontend phase map](../04-engineering/FRONTEND_ARCHITECTURE.md#screens-by-phase) for delivery order. The inventory below records design references.

**Phase 2 screen coverage.** [All employees, Hire an employee and employee details](../../FEATURE_LIST.md#phase-2--ai-employees) are available locally. Show one mode tab per employee and separate saving, saved and conflict states. Phone and campaign screens remain target designs. The [twelve-phase journey](../../FEATURE_LIST.md#employee-journey-by-phase) adds Test chat, Model, Knowledge, Tools, Connectors, Memory and Versions before browser voice. Reuse the employee identity across screens. A reference frame is not a delivery decision.

## Shared prompt

Design a responsive **reachOut** sales dashboard for **reachOut**, a fictional training centre in Hyderabad. Use the [responsive Inter scale](UX_DESIGN.md#61-responsive-typography--tokens) and [shared Stitch style](STITCH_GEMINI_MASTER.md#shared-style) for every screen, including mobile, sign-in, admin and billing. Keep 16 px minimum input text and allow native script labels to expand. The operator is Meera. The customer is Kavya, interested in weekend Excel classes. Use IST and INR. Show phone numbers masked. Build one screen at a time. Preserve the distinction between booked, attended and sold.

### Brand placement across screens

Follow the [brand asset table](UX_DESIGN.md#13-brand-assets). Keep filenames and browser metadata out of the visible design.

| Screen or state | Placement |
|---|---|
| D11 · `/sign-in` | Place `reachout-logo.svg` above email entry. Omit the sidebar. Show email OTP, resend cooldown, app setup, MFA challenge and recovery in the same screen as appropriate. |
| Desktop workspace, owner billing and platform admin | Use `reachout-logo.svg` at the top of the expanded sidebar. Switch to `reachout-icon.svg` when collapsed. Keep the business or platform label separate. |
| M01–M06 and compact headers | Place `reachout-icon.svg` beside the business or platform name. Keep the full logo on sign-in. |
| Loading | Pair `reachout-icon.svg` with a status message. Respect reduced motion. |
| B01, B04 and P08 · `/app/settings/billing` and `/admin/payments` | Use `reachout-logo-mono.svg` on the invoice or receipt. Keep navigation and controls out of print and PDF output. |
| Browser and installed app | Use `favicon.svg` for tabs, bookmarks and home screens. |

## 1. Dashboard · Wednesday, 23 December, 3:55 pm

At `/app/dashboard`, make today’s obligations the first thing Meera sees. Show due callbacks, missed handoffs and unresolved bookings. Place “Review tasks” beside the overdue count.

| Today | Count | Next step |
|---|---:|---|
| Callbacks due | 3 | Kavya at 5 pm, followed by two later calls |
| Human help requested | 1 | Ravi needs a custom quote |
| Demos booked | 2 | Open calendar |
| Overdue tasks | 0 | No action needed |

**P01 · Platform Admin → Providers.** Use the existing Overview for [provider settings](../../FEATURE_LIST.md#1819-provider-settings). Show a clearly labeled environment, supported choices, masked account, readiness, impact and change history. Show which [approval](../05-operations/THIRD_PARTY_APPS.md#accounts-by-phase) is missing without displaying credentials or KYC records. Keep cheaper options blocked until verified. Separate selection from Operations verification and Finance decisions. P08 stays read-only for gateway configuration.

## 2. Business setup

At `/app/settings`, follow the [AI employee setup flow](UX_DESIGN.md#13-ai-employee-setup). Show draft and current versions, the next blocker and a way to resume. On mobile, stack the preview below the form.

For D12–D13, illustrate the [first employee conversation](../../FEATURE_LIST.md#chat-ready-employee) in the same employee workspace. Show the source behind an answer, the proposed time, the corrected choice and the verified result as distinct states. Label draft tests separately from customer calls.

For the planned [knowledge screens](../../FEATURE_LIST.md#72-business-knowledge), reuse D12 for private upload, page selection, review and employee access. Use D13 for a source-backed reply and an unavailable answer. Start with a cited FAQ in [Stage 3](../../PROGRESS.md#phase-4-rag-subtasks). Show document import and refresh in Stage 4. Keep “Uploaded” distinct from “Ready”.

The [AI employees menu](UX_DESIGN.md#ai-employees-menu) below Dashboard links directly to D12. Show All employees expanded with count 1, an indented F avatar and Farhan, then the outlined plus action Hire an employee. This is the manager design example. Mobile uses More.

| Screen | State to illustrate |
|---|---|
| D12 · Business details | Start with an admissions brief. Separate sourced facts from rules. Show a missing fee, taxes, timetable, language and access labels. **Try an answer** explains why an unsupported discount goes to staff. |
| D13 · Scripts | Show the opening in each selected language, editable steps, variables, actions, outcomes and voice samples. Compare real draft output and approved staff-line evidence for four cases in each language. Mark unavailable checks pending. A changed fee requires a retest. Review the saved version before publication. Route activation needs separate approval. |
| D14 · Phone & access | Check inbound readiness and requested callback approval separately. Show a masked line, coverage, backup and the owner of each blocker. Keep live calling off. Staff phone tests and pilot approval remain separate. |

## 3. Leads and import

At `/app/leads`, upload ten example rows. Eight are eligible, one is suppressed and one lacks source evidence. Show all ten in preview. Let the manager correct a missing source. A new upload must never clear a suppression.

## 4. Campaign preview

V1 uses D12 for All employees and Hire an employee. Follow the [mode-specific brief placeholders](UX_DESIGN.md#hiring-form-placeholders). Use the [configured languages](../01-product/PRD.md#calling-language-settings). D14 shows assignment readiness and D15 shows Instant leads by source.

In D19 show a reviewed audience, assigned Bulk employee, eligible count, exclusions, estimated usage and explicit launch. Include pause, resume, cancellation and links to results. Keep import separate from permission to call.

## 5. Customer details

At `/app/leads/:id`, show Kavya, Telugu, Weekend Excel and Meera. Put the last promise above the history. Offer Reschedule, Cancel callback and Stop sales calls. Explain the scope of each before a staff change.

## 6. Incoming call · 4 pm

At `/app/calls/:id`, switch the active language to Hindi and show “Previous details hidden until verified”. After staff verification in this session, display the open 5 pm promise. Hold automated dialling while the caller chooses a slot.

## 7. Appointment confirmed · 4:05 pm

In the demo-only fixture, show Saturday, 26 December, 11 am IST with Meera. Confirm only with team coverage and a named backup. Show “5 pm callback cancelled because the demo is booked.” The work list now has **two** callbacks and **three** bookings. Show the reason on the timeline. No attendance has been recorded.

## 8. Today’s work

At `/app/tasks`, put failed handoffs and missed promises above routine work. Ravi requested a price outside the published list. Show the owner and next action. A representative can accept the task, transfer ownership or resolve it.

## 9. Reports

At `/app/reports`, label the 14-day cohort provisional. Of 100 eligible assigned enquiries, 60 answered and 15 booked. Twelve attended appointments represent 10 distinct enrolled enquiries with verified attendance, or 10 per 100 assigned. Keep unanswered enquiries in the denominator and 3 verified purchases separate. ₹1,500 measured cost ÷ 10 = ₹150 per enquiry with attendance. Filter by language, source and workflow.

## 10. Mobile states

At 390 px, show one customer at a time. Keep the next action visible, provide a clear way back and open the time picker in IST. Keep the blocked state visible even when the timeline is collapsed.

## 11. V1 screen inventory

Use the [42-state Gemini brief](STITCH_GEMINI_MASTER.md) or the [local prompt library](STITCH_PROMPTS.html) with the [existing Stitch project](https://stitch.withgoogle.com/projects/1847248117199236643). Preserve original frames. Reuse matching screens and copy only affected states before editing.

| Area | IDs | Review first |
|---|---|---|
| Staff · 19 | D01–D17, D19, D20 | D05 optional confirmation, D07 one owner, D08 delivery state, D10 masked QA, D13 script rehearsal, D14 managed route, D19 Bulk campaigns |
| Exceptions · 8 | E01–E08 | No duplicate dial, message or booking during recovery |
| Mobile · 6 | M01–M06 | M03 keyboard-safe time selection and M05 separate stop action |
| Platform · 5 | P01–P03, P06, P08 | Gateway status inline, four-column directory, business limits and audit, plain subscription status, payment reconciliation |
| Billing · 4 | B01, B03–B05 | Keep the Growth v2 examples. Planned Flex states reuse owner Billing for access fee, available and held funds, recharge, receipt, recovery and cancellation. No automatic switching. |

Keep D18, P04, P05, P07, P09 and B02 in the [48-screen reference](../99-archive/STITCH_REFERENCE_48.md) only. See [scope](../01-product/V1_SCOPE.md) for release boundaries.

## 12. Acceptance overlays for existing states

Use the [action matrix](../04-engineering/API_DESIGN.md) and [business rules](../02-domain/BUSINESS_RULES.md) during review. Exercise D03 → D04 with failed and expired staff proof, D08 with a competing host and stale confirmation, D10 with a disputed flag, E03 with pending emergency capture and P08 with and without finance authority. B01 is a fixed-price test scenario. Pay-as-you-use is a cost comparison only. Show each variation inside its existing state. Keep staff checks out of live reporting. D11 uses a separate Resend email code, [MFA when required](../../FEATURE_LIST.md#sign-in-by-role) and explicit invitation acceptance. Never show an account picker in the product.

## 13. Review the same states against V1.3

Use [AT-E01–18](../02-domain/BUSINESS_RULES.md#20-minimum-acceptance-scenarios) with the existing design IDs. In the original scenario a demo is the sole purpose, so D06 shows two remaining callbacks. In a separate two-purpose walkthrough the fee question still needs its agreed call. Show three due and three bookings, without the cancellation message. For E08 distinguish verified no-answer, exhausted attempts and an unknown submission. Compare B01 free units with outstanding reservations, B04 grace with suspension, and P08 duplicate events with actual surplus charges. Keep these as variations, not extra routes.

## 14. Existing project review · 23 December 2026

The [Stitch project](https://stitch.withgoogle.com/projects/1847248117199236643) returned 62 design entries. Prefix matching found 42 scoped IDs, the six historical IDs in §11 and F01–F14 future concepts. Leave all 20 extras untouched. All 42 active designs returned readable HTML. The following observations come from that content. They do not establish actual payment controls, rendered behavior or release approval.

| Priority | Existing design evidence | Check on a V1 copy |
|---|---|---|
| Critical | P08 includes “Issue refund”. B03 displays a pending attempt and “Proceed to hosted checkout” together. | Remove refund initiation. Pending or unknown payment offers Check status only. Verify excess capture and read-only provider refund separately. |
| High | P01 shows live default and backup gateways and extra navigation. P06 offers a Starter plan change. | Use one test gateway and the four scoped admin destinations. Keep the original plan fixed. |
| High | B01 and P03 show 380 remaining after 620 used. | Explain the 80 earmarked and 300 free. Match the same term in P02–03. |
| High | D05–06 and M04–05 show cancellation. E03 and M06 show saved suppression. | Inspect the alternate fee-pending branch and both uncertain stop variants. No false closure or saved claim. |
| High | D20 uses eligible leads and attendee cost. | Compare the distinct enquiry and appointment counts in §9. |
| High | D04 and D08 show Meera. E04 shows a 20-second transfer. | Show accountable team, named backup, proof expiry, loss of coverage and illustrative timing. |

Before sign-off record the reviewed copy, reviewer, viewport, interaction and observed result. Test member switching, role denial and expired proof, keyboard focus and return, 360/390/430 px overflow, laptop table widths, Telugu and Hindi wrapping and prototype links. Screenshots, browser interaction and accessibility remain unverified. No remote frame was changed.

## 15. Managed number review

Reuse D14, P01, P03 and B01. Test AT-E13–18 with fictional evidence, including rejected verification, an unresolved purchase, low supplier credit despite 300 free minutes and a posted recharge while a stop remains active. No new routes, self-service rental or live provider actions. See the [prompt library](STITCH_PROMPTS.html).
