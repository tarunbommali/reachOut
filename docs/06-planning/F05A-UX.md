# F05A · Lead pipeline and enquiry timeline

[P1–P6](TEAM_ASSIGNMENTS.md#f05a-acceptance-criteria) · [Roadmap and progress](../../PROGRESS.md#phase-1) · [Comparison](OUTPERO_COMPARISON.md)

**Stage A · Local simulation.** Meera opens the enquiries she just imported, switches from List to Stages, checks one household member’s history and returns to the same results. These views are read-only. No drag to change stage, automatic assignment, contact, attendance update or change to stop enforcement.

## Last import · P1

Use the existing [CSV result](../../apps/web/src/features/leads/CsvImportView.tsx) and [Leads notice](../../apps/web/src/features/leads/LeadsPage.tsx). Keep **View leads** for the full directory, as covered by the [import](../../e2e/csv-import.spec.ts) and [household](../../e2e/csv-workflow.spec.ts) regressions. Make **View imported enquiries** the primary action in both places when the manager has a saved batch.

> **Last CSV import** · 8 leads saved · 2 left out · 24 Dec 2026, 4:10 pm IST  
> Owner at import · Diya Patel · No contact scheduled.  
> **View imported enquiries**

- Show the manager’s own latest successful commit in this business. Use actual receipt values. The example describes the original import. Only display receipt totals where authorized. A failed upload, preview, cancellation or replay cannot replace the latest successful commit.
- Open **List** on page 1 with search and stage cleared. Focus **Imported enquiries**. Show a removable filter **CSV import · 24 Dec 2026, 4:10 pm IST** and **Clear import filter**. Use the selected receipt’s opaque batch ID and saved enquiry membership. Exclude skipped, rejected, deselected, manual and other-batch records even if their owner, name or masked number matches.
- Pin the selected batch across detail, refresh and retries. If another import succeeds, retain the current selection and offer **View newer import**. Never substitute a different batch silently. A rejected or expired selection gets an unavailable state. Clearing just the batch retains search, stage and view, resets to page 1 and returns focus to the results heading.
- No previous successful import means no last-import notice. Keep **Import CSV** for managers. For an authorized zero-save result show “No enquiries were saved in this import.” Omit the batch action. Never substitute all leads for a zero result.

## List and Stages · P2

Order the controls **Search customers → Stage → List / Stages → results → Previous / Next**. Retain manager actions in the page header. Use labelled, pressed buttons for view choice and a native stage selector with **All stages**. Search authorized names and displayed masked numbers. Keep the current debounce. Clear search or change a filter to restart at page 1. Switching views retains the page, selected batch, query and filters.

Use one authorized result set per revision. Follow the [operations proposal](F05A-OPS.md) with 25 enquiries per page by default, creation time descending, missing times last, then immutable enquiry ID ascending. Reuse the current page when switching views. Group the **same page** by stage in Stages. Preserve the page order within each group. Use distinct enquiry keys, including stable keys for legacy records. Never collapse household members. No per-card history requests.

| Element | Copy and counting rule |
|---|---|
| Results heading | **32 matching enquiries · Showing 1–25**. Count distinct authorized matches across all pages after every filter. Use singular for one. This example uses a larger batch. |
| Stage totals | **Review enquiry 22 · Demo booked 10**. These totals sum to 32 across pages. Omit empty groups. Show the same totals in both views. |
| Stage section | **Review enquiry · 18 on this page · 22 total**. Show **Demo booked · 7 on this page · 10 total** alongside. Render only cards on this page. Do not repeat an enquiry under its stop or booking badge. |
| Navigation | **Previous · Page 1 of 2 · Next**. Disable unavailable directions. On a changed revision discard old cursors and reload page 1 with the same filters and view. Announce “Results changed. Showing the first page.” |

**List** reuses [PersonRow](../../apps/web/src/shared/ui/PersonRow.tsx). **Stages** uses labelled sections and compact cards. Each row or card is one link with name, masked number, offer, objective, owner, stage, next step and any restriction. Show a due time only when recorded. Keep a booking or hold visible even with a stop. Narrow screens stack sections vertically without horizontal board scrolling.

## Choose one stage · P3

Proposed display rules, first applicable row wins. Apply the same rules to both views, counts and detail. Use recorded fields, never free-text notes. Keep [F05 restrictions](../../apps/web/src/features/stops/StopControls.tsx) separate from the stage. The existing [contact status helper](../../apps/web/src/shared/lib/contact.ts) prioritizes protection and cannot supply both labels alone.

| Evidence | Stage and next step |
|---|---|
| Incompatible outcomes or insufficient evidence, e.g. conflicting current booking outcomes or an open callback without a time | **Needs review** · “Check conflicting records” or “Stage information missing”. Preserve any recorded booking and restriction. |
| Pending calendar result | **Calendar pending** · “Review hold”. Keep the held slot visible. |
| Confirmed booking | **Demo booked** · “Attendance pending” unless an actual outcome is recorded. Never infer attendance or completion from a slot or elapsed time. |
| Staff help requested or under review, or new manual/CSV enquiry | **Review enquiry** · show the recorded review action, owner and deadline if available. |
| Open callback with a recorded time and no sales restriction | **Callback scheduled** · display the recorded time in IST. No action starts on view. |
| Explicit callback cancellation or stop that ended unsent sales work | **Callback cancelled** only with evidence of cancellation. A stop alone never proves a callback existed. |
| Other known open work, blocked work or legacy record without a supported outcome | **Needs review** · show the known reason. No fabricated callback time or closure. |

Missing event times alone do not invalidate an explicit outcome. A protection flag suppresses any sales next step. Show **Sales calls stopped**, **Protection pending** or **Stop unconfirmed** alongside the stage. Use “Do not call” for unresolved protection. Retain non-sales review or booking actions. A confirmed booking on a stopped number reads **Demo booked · Sales calls stopped · Attendance pending**.

## Enquiry timeline and access · P4, P5

Open [customer detail](../../apps/web/src/features/leads/CustomerPage.tsx) with the selected enquiry’s heading focused. Keep **Back to leads**, stage, owner and restriction above a single-column **Enquiry timeline**. Leave **Number preferences** and existing stop controls reachable. A direct link without return context goes back to the authorized directory.

- Render a semantic ordered list, newest recorded event first. Break timestamp ties by immutable recorded sequence or event key. Show exact times as **24 Dec 2026, 4:10 pm IST**. Group date-only and undated facts separately under **Time not recorded** with stable ordering. Preserve acquisition dates as dates. Never substitute import time for acquisition, a slot for booking creation, or a due time for a transfer. If more history exists, **Show older activity** appends the next authorized page and moves focus to the first added event.
- Show only available enquiry events such as **Enquiry imported**, **Assigned to Diya Patel**, **Reassigned to Meera Rao**, **Demo confirmed**. Distinguish original and current owner. Use authorized source labels. Omit raw CSV, evidence references, audit payloads and other people’s activity. When only current state exists, display it in the summary. Never fabricate a historical event.
- Present the effective phone restriction in a separate **Number preferences** notice, even when this enquiry predates the stop. “Sales calls stopped for this number at {business}. This applies to everyone using it. Bookings stay unchanged.” Use the same copy for a single user. Never disclose another member’s presence, count, name, event time, notes or reason. Keep authorized masked phone history in F05. Representatives see only the effective status.
- Check membership, role, business and assignment for every page, count, batch, detail and timeline request. Operational owners and managers see permitted business enquiries. Only importing managers see their own batch shortcut. Representatives see assigned records only. QA and platform get no new access. Never send hidden rows, counts, IDs or restricted metadata to the browser.
- Revalidate on tab return, refresh and Back. On reassignment remove unavailable detail and refetch filtered results. On role loss or account switch discard protected content, selections, cached responses and late requests. Follow F04 sign-in recovery for revoked sessions.

## Navigation and exceptional states · P2, P5, P6

Preserve view, batch, search, stage, page anchor, scroll and originating enquiry key in tab-local navigation state. On reload restore valid context or explain any reset. Keep private search text out of URLs and logs. **Back to leads** and browser Back restore the authorized results before focusing the original link. If it vanished, focus the results heading and announce “This enquiry is no longer in these results.” Never focus a different person by row index.

| Situation | Copy and recovery |
|---|---|
| Loading | “Loading enquiries…” Set the region busy. Never show zero before success. |
| Empty workspace or assignment | “No enquiries yet.” Offer authorized creation controls. For a representative use “No enquiries assigned to you.” |
| Empty filtered set | “No enquiries match these filters.” **Clear search and stage** keeps the batch. **Clear import filter** removes only that constraint. |
| Failed read | “We couldn’t load these enquiries.” **Retry** repeats the same query. For timeline failure retry only that section. A successful empty timeline says “No activity recorded for this enquiry.” |
| Unavailable batch or record | “These results are unavailable.” or “This enquiry is unavailable.” Offer **Back to leads**. Use identical responses for inaccessible and unknown targets. Omit previous names, counts and private details. |

Use visible focus, 44 px targets and 16 px inputs. At 780 px and below stack controls and cards. Keep dates, badges and long Telugu/Hindi labels readable at 200% zoom. Use Enter for links, Space or Enter for buttons. Preserve focus while typing or switching views. Announce updated totals once via a polite status region. After explicit pagination focus the results heading. Keep errors actionable above mobile navigation.

## SWE and QA checks · P1–P6

1. Verify both import destinations, exact replay, newer batch, zero saves and clearing. Add a manual record and an older batch. Compare the full set of enquiry IDs and count sums across both views and every page, including tied and missing times.
2. In the [QA fixture](F05A-QA.md), import a distinct household member and an unrelated enquiry. Stop through Ravi after import. Both imported enquiries remain in the batch. Only the new household member inherits the stop. Their timeline excludes Ravi’s transfer and Kavya’s 11 am hold. Kavya’s own record shows **Calendar pending · Sales calls stopped**. Verify all protection states, IST date rollover and conflicting stage evidence.
3. Test direct links, tenant switching, stale replies, revoked roles, reassignment, keyboard return, refresh, failure retry and 360/390/430/1440 px layouts. Check network payloads and accessibility labels for hidden details. Record Chrome, automated and disposable PostgreSQL 17 results, query cost by page and F01–F05 regressions separately. These are acceptance checks awaiting implementation.
