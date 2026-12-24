# F03 · Import leads from CSV

> Original F03 brief. The [final QA report](F03-QA.md) records the delivered behavior. Code links follow the current frontend layout.

[Assignment C1–C6](TEAM_ASSIGNMENTS.md#f03-acceptance-criteria) · [PRD §9.2](../01-product/PRD.md#92-lead-entry-and-import) · [Source ownership](../04-engineering/INTEGRATIONS.md#3-crm-ownership-and-conflicts) · [F02 controls](../../apps/web/src/features/leads/AddLeadForm.tsx)

**Stage A · Synthetic data on loopback.** Meera opens **Leads → Import CSV** beside **Add lead**. Use one panel with four steps, **Choose file → Map fields → Review → Confirm**. Keep the business and current offer visible. Show “Ready means this row can be imported. Importing gives no permission to call or message anyone.”

## 1 · Choose file and map fields · C1, C2

Only active managers see import. Recheck current role, business and batch access on every request, including results and retries. On denial, discard the draft and hide rows. Show “You no longer have access to this import.” Clear local state on account switch and ignore late responses.

- Offer **Download template** (headers only), **Download 10-row example** and a labelled **Choose CSV file**. Show “Fictional data only. Choose one UTF-8 CSV with a header row. Maximum 32 KiB, 100 data rows, 16 columns and 512 UTF-8 bytes per cell.” Show required headers before selection. Use the [CSV contract](../../packages/contracts/src/csv.ts) for limits and headers.
- Parse quoted commas, escaped quotes and UTF-8 Telugu and Hindi. Never render cell markup, evaluate formulas or open links. Reject unsafe cells with a field reason. Allow a valid F02 +91 prefix. For malformed quoting, encoding, empty input or size errors, stop before preview. Say what to fix, e.g. “The CSV has an unclosed quote near row 4. Fix the file and choose it again.” Never echo cell text in errors.
- **Map fields** pairs each destination label with a native column selector. Preselect unique exact headers. Show column labels only, never sample values. Require each required field once. Flag missing or duplicate mappings inline, e.g. “Choose a column for Date obtained.” Allow **Ignore** for extra columns. Do not map owner, consent, stop overrides or scheduling instructions.

Keep the downloaded CSV, mapper and parser in sync.

| Headers | Mapping and checks |
|---|---|
| `name,phone,language,objective` | Required. Apply F02 validation, including the demo phone range, Telugu or Hindi, and Demo or Fees. Label the objective “Book a demo” or “Discuss fees”. |
| `source_id,date_obtained,offer,purpose` | Required. Identify the original source, a valid acquisition date (YYYY-MM-DD), the current offer and an allowed purpose. Never fill blanks with the filename, upload date or invented permission. |
| `source_record_id,evidence_ref` | Optional columns. Preserve supplied references. Show reference presence only. Never invent missing IDs. |

Choose **Source account** (Centre or Events) and **Object type** (Lead or Enquiry) for the batch. An account cannot fill a missing row source. Set **Owner** to the importing manager by default. Offer only eligible active staff in this business. Changing owner reruns checks and clears confirmation. Use **Preview rows** only once required columns are mapped. Announce “Checking rows. No leads have been saved.”

## 2 · Review and correct · C3, C4

Preview is read-only against Leads. Show all ten example rows together in file order. Use a compact table with row number, name, masked phone, language, source, date obtained, offer, purpose, objective, status and action. Group related fields under labelled headings. Use the F02 mask `+91 ••••• ••023` or “Invalid number”. No raw values in hidden text, accessible names, URLs, logs, receipts or shared test evidence.

**Fresh example** · 10 rows · Ready 8 · Stopped 1 · Missing source 1 · Invalid 0 · Duplicate 0 · Needs review 0. Count each row once using the server status. Keep secondary reasons visible. Preselect ready rows with labelled checkboxes. Allow deselection. Show “8 selected of 10” and keep totals and selection independent of filters.

| Status | Inline copy and action |
|---|---|
| Stopped | **“Sales calls stopped for this number. This row won’t be imported. The stop applies to everyone sharing this number.”** No override or include control. Reimport preserves the stop. |
| Missing source | **“Source missing. Add the original source ID and recheck this row, or leave it out of the import.”** Offer **Review source**. |
| Invalid | “Enter the date obtained as YYYY-MM-DD.” Give a specific reason for each failed field and **Edit row**. |
| Duplicate | “This source record is already in Leads.” Offer **View existing enquiry** when authorized. For identical file repeats, show “Repeated source record in this file.” Count at most one eligible copy. |
| Needs review | “We can’t tell who this enquiry belongs to. Check the details or leave this row out.” Offer **Review match**. For conflicting versions show “Source details conflict. Check the original record.” Keep both out. |
| Ready | “Ready to import.” Allow **Edit row**. |

**Correction.** Open a labelled editor beneath the row. Focus the first issue. Offer **Change number** with an empty input and mask on blur. **Discard changes** returns to the original row. **Recheck rows** reruns whole-file and workspace checks, refreshes counts and clears affected decisions. Disable confirmation while edits are unchecked. Correcting only the example’s missing source to a valid value gives **9 ready · 1 stopped**. Focus the updated row and announce the new totals.

**Match review.** Compare stable record IDs within business, source account and object type across the file and previous imports. Row position, name, phone and suffix cannot substitute for a source key. Preserve original attribution and manual changes. A changed record under the same key requires review. Without a stable key, hold plausible repeats for review.

- Show only candidate name, masked phone and active enquiry status. No default choice. For the same normalized name **and** phone, keep the row blocked even if the source ID differs. Say “This name and number already appear together. We can’t distinguish these people in this demo.” No force-create option.
- For different names sharing a number, let staff inspect masked candidate labels. **Different household member** is available only when `canSeparate` is true. Require explicit confirmation and recheck before inclusion. Keep histories separate. A stop always wins. **Leave for review** keeps unresolved rows out.

## 3 · Confirm, recover and verify · C3, C5, C6

**Review import** shows the owner for new enquiries, offer, selected count and exclusions by reason, including deselected rows. With no ready rows, show “No rows are ready. Correct the flagged rows or cancel.” Also disable save when none are selected. Otherwise show “Save 8 leads for Meera Rao? 2 rows will be left out. No calls or messages will be scheduled.” Use live counts and singular forms. **Back to review** keeps edits. **Cancel import** before submission clears the draft, restores Leads search and returns focus to **Import CSV**. Neither preview nor cancel changes contacts.

| State | Expected behavior |
|---|---|
| **Save 8 leads** | Submit only selected, reviewed rows once. Bind selection and household decisions to the checked revision and workspace version. Row numbers are temporary selectors only. Show “Saving leads…” and lock edits, repeat submission and cancellation. Recheck authority, owner, permissions, versions, source keys, matches and stops at commit. A new stop excludes that row. If the selection changes or the preview is stale, return to refreshed review and require fresh confirmation. Never silently add rows. |
| Outcome unknown | “We couldn’t confirm the import. Retry to check the same request.” **Retry import** sends the original key and unchanged payload. For conflicting reuse, show “This request was used for another import. Check Leads before starting again.” Never automatically send a new key. |
| Confirmed rollback | “No leads were saved. Review the rows and try again.” Use only after confirmed rollback. |
| Success | “8 leads saved. 2 left out. No contact scheduled.” Show final server counts by reason, owner and **View leads**. Reconcile saved plus excluded to total. After refresh, restore the authorized summary and verify saved leads by name with source, owner and **Review enquiry**. Keep file contents and raw numbers out of the receipt. |

## Interaction and QA handoff · C1–C6

Reuse F02’s `.leadForm`, `.leadFields`, `.leadSummary`, `.actions` and focus styles. At 780 px and below, replace the table with labelled row cards in the same order. Stack controls above bottom navigation. Keep status, reason and action visible. Use 16 px inputs, 44 px targets and wrapping Noto script text. Focus each new heading, link inline errors to fields, announce count changes politely and failures as alerts. Label repeated controls by row, e.g. “Review source, row 10”. Support keyboard-only navigation and visible focus with the mobile keyboard open.

**QA evidence.** Run the example unchanged and corrected on desktop and at 360, 390 and 430 px with 200% zoom. Check cancel, denied access, account switch, malformed and oversized files, missing columns, mixed scripts, quoted fields, shared households and same-name blocks. Reorder and reimport, race a stop and two saves, lose a response, retry, conflict and force rollback in memory and disposable PostgreSQL 17. Verify one effect after refresh, unchanged manual edits, zero permission, schedule, message, payment or provider activity, and passing F01/F02 regressions.
