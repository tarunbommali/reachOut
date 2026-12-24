# F03 · CSV lead import · Independent QA

**Stage A · QA complete · Ready for REVIEWER.** [C1–C6 and handoffs](TEAM_ASSIGNMENTS.md#f03-acceptance-criteria) · [PRD §9.2](../01-product/PRD.md#92-lead-entry-and-import) · [Business rules](../02-domain/BUSINESS_RULES.md) · [API design](../04-engineering/API_DESIGN.md) · [Source identity](../04-engineering/INTEGRATIONS.md)

Meera imports fictional Weekend Excel enquiries at reachOut. A ready row is eligible to store for review. Import grants no authority to contact anyone. REVIEWER decides acceptance.

## Independent fixtures and expected results

- Check the product example against a separate ten-row file. Use eight distinct synthetic leads, one number already stopped for this business and one row missing its source identifier. Include Telugu, Hindi, a quoted field and two different numbers with the same masked suffix. Count every row once.
- **Uncorrected path** — preview 10 = 8 ready + 1 stopped + 1 missing source. Confirming the eight ready rows must add exactly eight distinct contacts. The other two remain out. **Correction path** — fix the missing source, recheck and expect 9 ready + 1 stopped. Cancel changes no contacts. Run each path against fresh data.
- Use an existing household, a new household member with a distinct name, an identical name and phone, a reordered reimport, a changed evidence reference and the same external key under different accounts, object types and tenants. A phone match alone never authorizes a merge.
- Compare before and after using workspace versions, stable IDs, original source, evidence, owners, history, audit, receipts, events, work queues, calendar and usage. Keep file data and full digits out of evidence, screenshots and failure traces.

## Acceptance matrix

| Case | Exercise | Required result |
|---|---|---|
| C1a | Try upload, inspection, correction, confirmation and cancellation as manager, owner, representative, reviewer, platform, signed-out user and manager of Nava Learning. Repeat after authority changes. | Only a current authorized manager can act. A foreign batch reveals no rows. Rejected requests leave both businesses intact. |
| C1b | Inspect the Leads entry point and download template and example. | Manager sees required columns, supported encoding, limits and synthetic-only guidance. Both downloads agree with the parser. |
| C2a | Use UTF-8 with and without BOM, Telugu and Hindi, quoted cells, escaped quotes, embedded delimiters, line endings and blank lines. | Valid data retains its meaning. Unsupported content receives a specific rejection without shifting columns or silently changing data. |
| C2b | Try malformed quoting, ragged rows, duplicate and missing headers, invalid encoding, oversized input, too many rows, formula-like text and markup. | Invalid files or rows cannot be committed. Cells remain inert. Check file and row boundaries independently. |
| C2c | Vary source, obtained date, offer, purpose, reference, evidence, phone, name, language and objective. | Invalid or uncertain input stays out. Retain supplied provenance and apply F02 checks. |
| C3 | Reconcile both ten-row paths. Check reasons, masking, edit and recheck, owner choices, cancel and explicit confirmation. | No contact mutation before confirmation. Owner must be active and in scope. Only the reviewed rows are saved once. |
| C4a | Duplicate a record within a file, reorder it across batches, change evidence or objective and reimport after a manual reassignment. | No duplicate or silent overwrite. Keep original attribution, evidence and manual work. Distinguish source account, object type and business. |
| C4b | Compare normalized formats, identical suffixes, shared phones and same-name matches. | No automatic person merge. Show matches only in the business. Separate reviewed household histories and block indistinguishable identities. |
| C5 | Stop the phone, create a conflicting contact or change authority after preview. Submit stale and unreviewed rows. Inspect returned and persisted effects. | A stop wins. Reject stale or unresolved input. No raw phone or file in receipts, logs or shared evidence. No new permission, callback, booking, message, charge or provider action. |
| C6a | Use separate sessions for concurrent same-key and different-key submissions. Discard a success response and retry. Reuse the key with a changed request. | One effect, stable replay, explicit conflict and accurate totals after refresh. Recheck after reopening PostgreSQL. |
| C6b | Fail a commit in memory and force an outbox failure on disposable PostgreSQL 17, then retry the same intent. | No partial contacts, audit, receipt or event on failure. A valid retry commits once. |
| C6c | Exercise desktop and mobile upload, preview, correction, cancel, commit and refresh. Rerun F01 and F02. | Accessible controls and readable results without clipping. Handoffs, roles, manual creation, stops, callbacks and bookings still work. |

## Execution record · 23 December 2026

**Environment.** Local Stage A working tree, Node 26.13.1, installed Chrome, mock dispatch and synthetic data. Tests used fresh memory stores, isolated browser servers on loopback ports 13581 and 16581 and separate disposable PostgreSQL 17 instances. Browser traces were disabled. The temporary compiled API copy used the isolated origins and a fixture path adjusted for its temporary location. The first download run timed out because that path still pointed at the original relative location. The application and shared services were untouched.

### API, parser and storage

[Independent acceptance tests](../../tests/csv-import.acceptance.test.ts) · [Project workflow tests](../../tests/csv-workflow.test.ts) · [PostgreSQL drill](../../tests/csv-workflow.postgres.mjs)

| Case | Evidence |
|---|---|
| C1 | Non-manager requests returned 403. A second business manager using a valid owner in that business received 404 on another tenant’s preview, correction, commit, cancellation and saved result. No rows were disclosed. The same stable source key succeeded independently in Nava. Loss of manager status, inactive membership, inactive owner, logout and expired preview prevented the affected actions. |
| C2 | Parsed Telugu, Hindi, BOM, CRLF, blank lines, escaped quotes and multiline fields. Exact 32 KiB, 100 data rows, 16 columns and 512 UTF-8 bytes per cell passed. Excess sizes, ambiguous mapping, duplicate headers, ragged rows and broken quoting failed. The API returned 413 at 32 KiB + 1 byte. Twelve invalid row variants stayed out, including formula-like and markup values, invalid phone, language and objective, unsupported offer and purpose, future or impossible date, unknown origin and disputed evidence. |
| C3 | Independent preview returned 8 ready, 1 stopped and 1 missing source. Stopped row disclosed no candidate names. Correction gave 9 ready and owner Diya. The previous revision and mismatched owner failed. Cancel invalidated the batch and left both workspaces unchanged. Committing the uncorrected valid selection separately returned 8 distinct IDs, 2 skipped and the same summary on a new login. |
| C4 | Exact in-file repeat counted once. Reversed rows with equivalent phone formatting counted as duplicates. A changed objective or evidence reference stayed in review. An F01 handoff and original attribution survived reimport. The same record ID under another source account or object type remained independent. Separate contacts could share a reviewed number without inheriting appointments or history. Identical name and number stayed blocked. |
| C5 | A stop recorded after household review invalidated the commit with 409. A fresh preview showed stopped. Duplicate selections, excluded and nonexistent rows and missing confirmation could not save. Sample contacts had no scheduled time, slot, booking or callback purposes. Existing records, unavailable slots and billing stayed unchanged. Health reported closed dispatch. No permission, provider action, charge or message was observed in the simulation. |
| C6 | Concurrent identical requests produced the same receipt. Changed selection under the same key and a second key on the saved batch returned 409. Independent previews of the same data in reverse order produced one 201 and one 409. Memory failure after staging all rows returned 503 with no published state. Retrying the original key committed once. |
| C5–C6 PostgreSQL | Applied migrations twice on empty instances. Independent two-pool checks forced an outbox insert failure with eight staged contacts. The original snapshot, audit and zero receipts and events remained intact. Concurrent same-key retry produced eight contacts, one revision, one audit entry, one receipt and one simulation event. Replay survived reopening and reauthentication. A separate project drill covered a shared stop and ended with four receipts and four events. No raw fixture phone or CSV marker appeared in checked responses, receipts or captured failure diagnostics. |

### Browser and regression evidence

| Run | Result |
|---|---|
| [Independent Chrome cases](../../e2e/csv-import.spec.ts) | **4/4 passed.** On 1440 × 960 and 360 × 800, downloaded the product template and example, verified the 8/1/1 split, corrected the source, changed the owner and cancelled. A fresh upload confirmed eight. The browser lost the first successful reply, then retried with the original key and body. Refresh showed eight saved, two left out and 15 contacts including the original seven. No horizontal overflow or raw fixture phone appeared in checked views. Owner and representative lacked the import control. Invalid UTF-8, oversized input and incomplete mapping produced no preview request. |
| [Project Chrome cases](../../e2e/csv-workflow.spec.ts) | **4/4 passed** at widths 1440, 360, 390 and 430 px, including household review, selective import, cancellation, retry and reopening the enquiry. |
| Combined regression | **37/37 Vitest** across six files, including 13 independent CSV cases. **24/24 Playwright** with one worker and zero automatic retries, including the eight CSV cases and all 16 baseline cases. F01 reassignment, F02 manual creation and recovery, callback and booking scenarios, navigation and brand checks passed. Both QA files passed Prettier and strict TypeScript checks. |

### Reproduction and boundaries

1. From the compiled workspace, run `node node_modules/vitest/vitest.mjs run`. For the independent cases only, append `tests/csv-import.acceptance.test.ts`.
2. In a clean test workspace with free loopback ports, set `PW_CHANNEL=chrome` and run `npm run test:e2e -- --trace off`. The tests reset only their own fictional memory server. Do not reuse the shared demo.
3. Follow [F03 operations](F03-OPS.md) to start a new disposable PostgreSQL 17 instance, migrate twice, set the job-local database URL and disposable flag and run `node tests/csv-workflow.postgres.mjs`. A deliberately failed outbox insert should log a request error. Verify unchanged counts, then a successful retry. The independent drill used its own separate database and reversed input order across pools.

### Findings and handoff

**No blocking product defect reproduced for C1–C6.** REVIEWER owns the Stage A decision. Same-name, same-phone rows remain blocked. No unresolved dependency remains for the cases above.

**Environment observation for DevOps.** One repeat PostgreSQL job timed out acquiring a connection while browser tests ran. The initial independent run, the project drill and a fresh independent rerun after browser completion all passed. The standalone retry used the same default 250 ms pool acquisition setting. The cause is unconfirmed. Track recurrence before interpreting concurrent load results.

Evidence covers fictional local operation, selected response and diagnostic checks and Chrome viewport emulation. No real import, provider request, live permission, physical device certification or load qualification was attempted. All job-owned database containers were disposed of.
