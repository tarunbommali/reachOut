# F03 · CSV lead import · Compliance handoff

**Stage A · 23 December 2026 · SWE and REVIEWER**  
Use fictional data on loopback only. **Ready for import** means a manager may save an enquiry for staff review. Upload, preview, correction, confirmation and replay grant no permission. They initiate no call, callback, booking, message, provider request, recording, provisioning, payment or usage charge. Dispatch stays closed.

## Project policy · C1–C2

Follow the [assignment](TEAM_ASSIGNMENTS.md#f03-acceptance-criteria), [PRD §9.2](../01-product/PRD.md#92-lead-entry-and-import), [business rules](../02-domain/BUSINESS_RULES.md) and [source mapping](../04-engineering/INTEGRATIONS.md). Use the [template and mapping](F03-UX.md) and [local limits and expiry](F03-OPS.md).

Require `name,phone,language,objective,source_id,date_obtained,offer,purpose`. Accept `source_record_id,evidence_ref` when available. Confirm the source account for the batch and bind the object type to Lead. A batch account cannot fill a missing row source.

Only an active manager in the owning business may upload, inspect, correct, recheck, cancel, confirm or retrieve a batch result. Check the current session and business on every request, including retries. Deny access without exposing another business’s batch, counts, matches or stops. Resolve the business and actor on the server. Validate the selected owner against the active, eligible roster of that business.

| Field | Treatment before import |
|---|---|
| Source identifier · required | Identify the original acquisition source, for example a fictional training-centre enquiry form. Resolve its source account in this business. A filename, “CSV”, the uploader or a row number cannot establish origin. Missing or ambiguous source blocks the row. |
| Date obtained · required | Preserve the date the source originally obtained the lead. Keep upload and commit times separate. Recommend an unambiguous calendar date in YYYY-MM-DD format. Reject impossible, future or missing dates. Never default to today. |
| Offer and permitted purpose · required | Match the active Weekend Excel offer. Limit the declared use to the supported rehearsal purpose, such as staff review of an enquiry. Hold blank, incompatible or disputed purposes. A declared use cannot authorize outreach. |
| Name, synthetic phone, language and objective | Apply [F02 validation](../../packages/contracts/src/index.ts) before commit. Use only fixture phones, Telugu or Hindi and Demo or Fees. The objective records the topic of interest. Hold incomplete or uncertain identities for review without inventing values. |
| Original source record ID · optional when unavailable | Preserve the stable reference when supplied. Scope it by business, source account and object type. Leave absent IDs empty. Do not manufacture an ID from a row position, name or phone. |
| Relevant permission evidence reference · optional when unavailable | Preserve a scoped, inert reference to fictional evidence when supplied. Missing evidence grants nothing. A reference or “yes” cell never verifies consent. Hold conflicting, disputed or out-of-scope evidence for review. Never open an uploaded link or request proof from a provider. |

## Project policy · C3–C5

**Preview is read-only.** Show masked rows, reasons, a proposed owner and counts. Count every row once even if it has several issues. The example reconciles to **10 total = 8 ready for import + 1 stopped + 1 missing source**. Changes require a fresh check. Cancel leaves contacts unchanged. Confirm only the reviewed, ready selection.

| Finding within the business | Decision |
|---|---|
| Existing sales stop on the full normalized phone, including another household member’s stop | **Exclude from CSV commit.** The restriction covers all contacts and offers for that business number. Preserve existing records, bookings and the stop. Never identify who requested it. An evidence reference, correction or reimport cannot lift it. |
| Same normalized name, same normalized phone, or both, within the file or against existing records | **Hold for staff review.** Block ambiguous rows even if the source IDs differ. Keep the same-name and same-phone combination blocked. For different names sharing an unstopped phone, require an explicit distinct-household decision and recheck before inclusion. No bulk override, automatic merge, history disclosure or copying of another person’s permission. Distinct people retain separate histories. A matching masked suffix alone is irrelevant. |
| Stable source key already seen | Exact replay has no new effect. Conflicting data under that key goes to review. Preserve original source, acquisition date, evidence, owner history and manual corrections. Never create a second active enquiry for a known contact and offer. |
| No source record ID | Apply all other checks, including within-file and prior-import comparisons. Reordered files must not silently duplicate records. Route uncertain matches to review. |
| Disputed link, wrong number, conflicting evidence or unclear provenance | Keep the row out. Preserve restrictions and existing facts. Record a masked reason for authorized review. Correct only supported facts, then recheck. Escalate any newly reported stop through the existing stop process independently of the import. |

**Implementation caution.** [F02 manual entry](../../packages/domain/src/leads/manual.ts) allows saving a distinct household member with an inherited stop and checks names among phone matches. F03 needs independent name and phone checks and excludes stopped rows entirely. Reuse validation without inheriting the manual save decision.

At commit, recheck manager authority, owner eligibility, business, reviewed version, purpose, evidence conflicts, current stops, full-number matches and source keys in the protected write. A later stop wins. Require another preview if the reviewed selection changes. Preserve the receipt for an exact authorized retry. Reject a changed payload under the same key without mutation. See the [API design](../04-engineering/API_DESIGN.md).

## Recommended handling and retention

These are Stage A design recommendations. No production retention period is approved.

- **Upload.** Show byte and row limits, UTF-8 requirements, required headers and the template before selection. Validate quoted fields, malformed input, duplicate or missing headers and size limits before committing anything. Treat cells as text. Never evaluate formulas, render markup or follow links. Preserve valid +91 phone syntax. Exclude documents, payment details, free-form notes and credentials.
- **Review.** Show a row number, minimal name label, masked phone with at most the final three digits, short reason and action. Show only whether optional references are present. Allow replacement without returning the original phone. Do not expose raw rows in errors, URLs, analytics, browser storage, screenshots or shared test reports.
- **Cleanup.** Discard raw bytes after parsing. Keep temporary correction data only for the active review. Clear it on cancellation, completion, expiry, account switch or access loss. Expire abandoned previews. Do not archive rejected rows or attach a CSV to a ticket. If real data is suspected, stop the rehearsal, restrict access and notify the privacy owner without forwarding the file.
- **After commit.** Retain only accepted enquiry data, necessary scoped source and evidence references, actor, owner, times and minimal replay information in the isolated demo. Receipts and logs should contain opaque IDs, counts, outcomes and reason codes. Exclude phone values, names, filenames, raw cells and evidence contents. Keep replay records separate from preview cleanup. Cleanup must never erase a stop or reset eligibility.

## Suggested manager copy

| Moment | Copy |
|---|---|
| Upload | Simulation only. Use fictional data from the template. Importing saves enquiries for staff review. It gives no permission to call or message. |
| Missing source | Enter the original source and the date it obtained this enquiry, then recheck. |
| Possible match | This name or number may already be in use. The row is on hold for staff review. |
| Disputed evidence | The evidence conflicts with an existing record. This row will stay out of the import. |
| Stopped | Sales calls are stopped for this number in this business. This row will be skipped. |
| Confirmation for the example | Import 8 reviewed enquiries? The 2 blocked rows will be skipped. No contact will be scheduled. |
| Stale preview | The records changed. Review the updated results before confirming. |
| Unknown outcome | We couldn’t confirm the result. Check this batch again before starting another import. |

## Evidence for REVIEWER · C1–C6

SWE and QA should supply masked results. Implementation and acceptance remain pending.

- **C1–C3** Show cross-business denial and revoked access on preview and retry. Exercise bilingual quoted cells, malformed and oversized files, missing headers, invalid dates, unsupported purposes and inert formula-like input. Reconcile the sample before and after correction. Verify cancellation leaves contacts unchanged.
- **C4–C5** Test independent name and phone collisions, a shared stopped number, unrelated matching suffixes, changed evidence, missing optional IDs, reordered replay and a stop arriving after preview. Verify unchanged manual edits, separate histories, zero permissions and no external effects. Inspect logs, receipts and cleanup.
- **C6** Verify concurrent confirmation, lost response, conflicting keys, rollback and exact retry on memory and disposable PostgreSQL 17. Compare counts and records after refresh. Include desktop, mobile and F01/F02 regressions.

## Legal sources and open counsel decisions

**Verified legal context.** India’s DPDP Act commencement notification and the 2025 Rules specify phased commencement. Rule 1(4) schedules Rule 3 on notice for 18 months after Gazette publication. See [G.S.R. 843(E), clauses (a)–(c)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf#page=2) and [DPDP Rules 1 and 3](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=24). [TRAI’s TCCCPR overview](https://www.trai.gov.in/tcccpr) explains the importance of intended recipients and preferences for commercial communications. The CSV fields, screening decisions and cleanup recommendations above are reachOut controls.

**Before real data or outreach**, obtain written decisions on the following issues. Record scoped evidence in the [evidence log](BUILD_READINESS.md#5-evidence-log).

1. **Privacy counsel and business owner** should confirm provisions in force at rollout, each source’s authority to collect and share, the permitted use, roles, notices, handling of minors and processes for correction, withdrawal, deletion and complaints.
2. **Privacy and operations** should define retention and deletion for uploads, rejected rows, accepted leads, evidence, logs and backups. Resolve how to preserve minimum suppression evidence through deletion and restore. Test dispute handling and restricted access.
3. **Telecom counsel and carrier** should assess each proposed route and purpose separately, including proof of origin, recipient, scope, validity, withdrawal and screening. Obtain independent carrier and business approval before live use. No CSV result qualifies a number for contact.
