# F05A · Lead pipeline and timeline · Independent QA

**Engineering in progress. QA pending. Personal verification pending.** [Assignment](TEAM_ASSIGNMENTS.md) · [Roadmap and progress](../../PROGRESS.md#phase-1)

**Timing finding for SWE.** On isolated PostgreSQL 17, the 1,000-record first page exceeded the proposed 200 ms warm p95 twice (274.07 and 353.18 ms). Reproduce with [the QA drill](../../tests/lead-pipeline.acceptance.postgres.mjs) and QA_PIPELINE_SIZE=1000 on a newly migrated disposable DB. This deliberately skewed fixture repeats a household phone and ties creation times. Inspect the cost of shared-phone lookup. The initial counter included START TRANSACTION. The corrected data-query counts and 30 warm Fastify injection samples follow.

| Records | Read | First ms | Warm p95 ms | Maximum warm ms | Data queries | Bytes |
|---|---|---:|---:|---:|---:|---:|
| 25 | List | 222.31 | 47.68 | 55 | 3 | 5900 |
| 25 | Detail | 66.53 | 68.69 | 71.78 | 4 | 1045 |
| 1000 | List | 175.78 | 353.18 | 388.44 | 3 | 11721 |
| 1000 | Detail | 49.83 | 58.08 | 61.99 | 4 | 1045 |

Memory and PostgreSQL returned matching groups and ordered IDs across twenty 50-record pages without repeats. All five independent API, domain and workspace tests passed on the partial delivery.

## Baseline evidence · 24 December 2026

**Partial delivery.** Four independent domain and workspace checks passed. The full run passed 80/82. Two existing tests expected the old representative payload. [Manual lead line 62](../../tests/manual-lead.test.ts#L62) compared the representative’s full enquiry with the manager’s. [Staff access line 266](../../tests/staff-access.acceptance.test.ts#L266) counted transferred enquiries by that private object. SWE should verify original attribution in authorized storage and check the representative’s permitted origin and assigned IDs without returning private CSV provenance. Final regression verification is pending.

QA compiled a private copy using offline dependencies. All 80 Vitest cases passed in 12 files, including 78 existing automated checks and two independent fixture checks. Strict TypeScript and Prettier checks passed for the new file. This snapshot preceded the pipeline contract edits.

- **P1 setup passed.** The five-row preview included a household match, two other ready candidates, a stopped number and a missing source. After explicit household review, Meera saved Leela and Uma. The receipt matched exactly two stored IDs with identical creation times. The three skipped rows, older Mona and manual Nira were absent from the new batch. Replaying this receipt after saving Jaya returned the original receipt and preserved Jaya’s newer summary without changing the store.
- **P5 setup passed.** The representative workspace showed Ravi and omitted Kavya. The representative, other-business manager and platform sessions exposed neither the manager batch ID nor its saved contact. The new pipeline endpoints and timeline require their own response checks.
- **Delivery dependency.** The first partial delivery introduced the pipeline schema and a domain import before the corresponding domain implementation was available. Browser controls, query measurements, isolated PostgreSQL verification and full candidate regressions remain pending.

The [UX handoff](F05A-UX.md) proposes retaining the same page when changing views. Check each group against that page’s order and compare totals over the full filtered set. The [operations proposal](F05A-OPS.md) targets 25 rows by default, a maximum of 50, four data statements per read, flat statement counts from 25 to 1,000 records and warm p95 at most 200 ms locally. Record observed results alongside the targets.

## Independent comparison

Start with the [populated two-business fixture](../../tests/fixtures/durable-stops-f04.json). Mona belongs to an older import. Nira was added manually and shares the household’s last three digits only. Ravi and Kavya share the full phone. Ravi has a transfer and a 16:30 review. Kavya has an 11:00 pending booking. Priya has a prior stop. Add a separately reviewed household member and an unrelated enquiry in one batch. Record the committed contact IDs before opening either view. Use these IDs and the underlying enquiry records as the expected set. [Independent checks](../../tests/lead-pipeline.acceptance.test.ts)

| Criterion | Exercise on delivered source | Required evidence |
|---|---|---|
| P1 | Open last import after a partial save. Retry the commit, save another batch, replay the older receipt and clear the filter. Check empty history, zero eligible rows and a cancelled preview. | Only the successful selected rows appear. Manual, older, skipped, stopped and invalid rows stay outside the selection. Replay leaves the newest successful summary intact. |
| P2 | Record the ID sequence and totals across every list page and every stage group. Repeat with search, combined filters, no matches, a failed read and retry. Visit a detail page and return, then reload. | Equal accessible sets and totals, no duplicates or gaps, stable tie ordering, restored filters, page and focus. Errors differ from empty results. |
| P3 | Compare new, callback, help, held, confirmed, stopped, conflicting and missing evidence with the documented stage rules. Stop an already booked phone. | One stage per accessible enquiry. Restrictions remain visible alongside bookings. Compare versions, assignments, attendance, callbacks and events before and after navigation. |
| P4 | Open only the new household member. Compare source, transfer and outcome events, tied timestamps, missing timestamps and IST date rollover. Repeat after a shared stop. | Deterministic event order. No invented times, Ravi transfer, Kavya booking, household names, raw phone, CSV contents or private evidence in that timeline. |
| P5 | Request counts, pages, detail and history as manager, assigned and unassigned staff, reviewer, platform and another business. Reassign or revoke with detail open. Try Back, refresh and a direct URL. | Current membership governs each response. Hidden rows, counts, activity and cached details stay inaccessible. The fresh assignee sees only authorized work. |
| P6 | Test keyboard navigation, focus return and 360, 390, 430 and 1440 px. Measure cold and repeated reads, query count and pagination stability at small and multi-page sizes against the operations budget. | Record exact observations, faults and retries. Run the service, Chrome and disposable PostgreSQL 17 suites serially, including F01–F05. Keep timing separate from browser activity. |

The accepted F05 baseline was 78 service tests, 39 Chrome cases and five PostgreSQL regressions. These are comparison counts only. [F05 evidence](F05-QA.md)

## Personal verification · PENDING

Use a fresh F05A synthetic preview after engineering, QA and review. The following labels follow the UX proposal and await confirmation on the delivered screens.

1. Sign in as **Meera Rao · manager**. Open **Leads → Import CSV** and choose the [five-row demo CSV](../../tests/fixtures/lead-pipeline-demo.csv). Preview the rows. For Leela, choose **Different household member**. Deselect Renu and keep Meera as owner. Tina is stopped and Mira lacks a source. Review and save only Leela and Uma.
2. From the last-import summary choose **View imported enquiries**. Expect exactly two results. Switch from **List** to **Stages**. Both belong to review. Search for Leela, open her timeline and return. Expect Leela’s creation and assignment, no Ravi transfer or Kavya booking, and the same one-result search and batch filter on return.
3. Clear search and the import filter to restore the full directory. Copy Leela’s detail link. In a separate tab sign in as **Diya Patel · representative** and open that link. Expect an unavailable enquiry with no history or batch totals.
4. Close the test tabs and discard the disposable preview. For a repeat use a fresh synthetic instance. Scenario restart preserves sales stops. Personal approval awaits the user’s own test.
