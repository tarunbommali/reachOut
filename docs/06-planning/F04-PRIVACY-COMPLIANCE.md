# F04 · Staff response privacy correction

**Compliance handoff for SWE, QA and REVIEWER · Stage A · Blocking finding**

An assigned representative may see who owns the work now, what to do and when it is due. **Omit the entire `transfers` property from representative responses.** Where a timeline already exists, “Assignment changed” and its recorded time are sufficient. Keep the underlying handoff evidence intact for authorized supervision.

This correction covers response privacy only. It uses the [LLD read paths](../04-engineering/REACHOUT_LLD.md#4-f05a-read-path), [F04 access matrix](F04-COMPLIANCE.md), [field visibility guidance](F05A-COMPLIANCE.md#role-and-field-visibility--p1-p4-p5) and [privacy UX handoff](F04-PRIVACY-UX.md). It makes no changes to stage logic, history length, storage, stop enforcement or permissions.

## Confirmed mismatch

In the [workspace projection](../../packages/domain/src/index.ts), the access check selects visible contacts. The mapper then copies the contact after removing `phoneId` and `assignedTo`. Narrowing `enquiry` leaves sibling fields such as `transfers` and `note` intact. The early return with no candidates and the representative return with a backup both expose them. The [contact contract](../../packages/contracts/src/index.ts) accepts these fields, so serialization retains them. The [scoped detail projection](../../packages/domain/src/leads/pipeline.ts) already provides the safer representative result.

**Two checks must change together.** Build each response from permitted fields before any return branch. Keep stored transfers unchanged. The [existing flow test](../../tests/flow.test.ts#L47) explicitly expects the assigned representative to receive named transfer history and a reason. Move that positive assertion to an authorized manager read. For the representative assert the current owner, unchanged deadline and permitted action, plus absence of the transfer array and private values. Preserve the existing checks for loss of access and historical continuity.

## Role and surface decisions

Validate active membership, business, role and membership generation on every read. Then apply current assignment. Reuse these limits for initial loads, repeated requests, direct URLs, page changes, polling, reloads and session restoration. A workspace response may contain several accessible tasks. Apply the field rules independently to each one.

| Surface | Representative | Manager and operational demo owner |
|---|---|---|
| `GET /v1/workspace` | Assigned contacts only. Current owner, permitted task facts, masked phone and effective restriction. No staff history, reason, audit text, assignee picker or batch summary. | Business-scoped operational records. Keep supervision details for authorized tasks. Only the importing manager receives the CSV exception below. |
| `GET /v1/demo/pipeline/context` | Current account and business. No customer records, staff roster, import owners or latest batch. | Current account and business. Manager may receive eligible import owners and their own latest summary without contact IDs. Owner gets no import shortcut. |
| `POST /v1/demo/pipeline` | Assigned rows only. Count and group after authorization. Search only visible fields. No hidden totals, staff history, notes or provenance. | Same minimal row shape over authorized business rows. An owned batch filter is available only to its importing manager. |
| `GET /v1/demo/pipeline/enquiries/:id?page=…` | One assigned enquiry. Current owner and generic assignment event with time. No transfer array in the contact, names in event text, historical owner or private source details. | One business-scoped enquiry. Authorized assignment history, recorded original owner and safe source labels may appear. Keep raw evidence and batch identifiers out of detail. |
| Refresh, Back, restored tab or replay | Recheck access before returning data. Remove lost records and counts. Never reuse an earlier manager response. | Recheck the same conditions, including ownership of any selected batch. A downgrade ends the previous grant immediately. |

**No lead access** for reviewer, platform, billing-only, pending, inactive or revoked identities. Existing masked QA samples and platform business summaries remain separate. A different business may access its own directory only. For a valid business user, a missing, foreign or unassigned detail has the same 404 response. A revoked session receives 403. A valid empty list reveals no hidden count.

## Field decisions and limited exceptions

| Field | Decision |
|---|---|
| Current assignment and coverage | Keep the current owner label, due time, next step, booking or hold and task state. A current designated backup label may appear in the workspace when operational coverage requires it. Never infer a backup from a previous transfer. Keep the candidate list restricted to eligible supervisors. A name can legitimately appear as current owner or backup even when historical attribution is private. |
| Staff attribution and reasons | Omit `transfers`, `from`, `to`, `by`, `reason`, prior owner IDs, `originalOwner`, actor IDs and staff audit summaries from representative records. Never mirror them in notices, notes, search results, error text or receipt messages. The selected enquiry’s generic timeline event may carry its own recorded time. No assignment history count or disclosure on the representative task panel. |
| Supervisor exception | Active managers and the existing operational owner may inspect that business’s recorded transfer parties, actor, controlled handoff reason and time for authorized work. Keep Team administration, access-change reasons, invitation history and private personnel notes separate. Manager status alone grants no Team audit access. |
| Notes | The representative workspace returned an arbitrary marker in `note`. Treat free text as unreviewed. Supply only necessary structured task context or an approved safe summary. Use an empty string if the existing contract requires a note and no safe summary exists. Do not hide staff metadata inside a task note. Keep raw notes out of directory and timeline for all roles. Supervisors may see relevant operational task context in their workspace within existing scope. |
| Source and evidence | Representatives may see manual, CSV or unknown source, offer, objective and next step. Omit acquisition details, source account, source record ID, evidence reference, batch ID and receipt membership. Authorized supervisors may see a safe original source label, acquisition date and declared purpose in detail. No raw source record or evidence tokens in directory or detail. |
| Importing manager exception | Preserve the [F03 actor-scoped contract](../../tests/csv-import.acceptance.test.ts#L274) only when current role is manager, business matches, the saved batch belongs to that actor, the enquiry’s batch ID matches and its contact is in the committed set. Only this workspace path may retain the stored CSV provenance for that record. Limit the latest receipt and batch shortcut to that actor. An owner, another manager or an assigned representative cannot inherit the exception. Missing or conflicting linkage defaults to the scoped summary. |
| Household and stops | A shared number grants no access to another enquiry, assignment, booking or note. Keep the effective business-phone restriction visible to assigned staff. Only authorized supervisors see masked stop history. Omit requester, household count, contact links, raw numbers and recovery evidence. Calendar availability may indicate unavailable slots without identifying another customer. |

## Isolated evidence

I used Fastify request injection against the existing compiled [API](../../apps/api/src/server.ts), a process-local memory store and an in-memory journal. Each run loaded a private copy of the [synthetic fixture](../../tests/fixtures/durable-stops-f04.json). I activated fictional QA and second-manager memberships in that copy, marked a note with a synthetic sentinel and reassigned Kavya and a saved CSV enquiry from Meera to Diya. A second run added a synthetic transfer to a fulfilled task with no eligible successor. No listening ports, shared database, external accounts or application file changes were needed.

| Check | Observed result on the tested build |
|---|---|
| Representative workspace after transfer | **Fail.** First read, repeated read and second session returned `from`, `to`, `by`, `reason` and `at` in `transfers`. The private note sentinel was present. The fulfilled task also returned all five transfer fields. |
| Representative context, directory and detail | The checked responses omitted the transfer payload and note sentinel. Both assigned detail timelines showed “Assignment changed”. No raw record ID, evidence reference, batch ID, original owner or latest import appeared in the checked representative responses. |
| Positive supervisor controls | Manager, operational owner and second business-local manager retained transfer details. Only the importing manager’s workspace contained the tested CSV provenance and latest import. Authorized detail did not include the tested raw CSV keys. |
| Assignment and isolation | Representative detail returned 404 before assignment and 200 after. On return to Meera, Kavya disappeared from Diya’s workspace, direct detail returned 404 and name search returned zero. Another business received 404 on that detail. QA and platform sessions received 403 for directory and detail. |
| Role loss | After emergency revocation, workspace, context, directory and detail returned 403 across two representative sessions. A separate manager downgrade invalidated the old workspace token. A fresh representative session received no latest batch. |

These results refine the earlier CSV finding. The tested build withheld the checked CSV fields from representatives. **The remaining reproduced exposure is in workspace staff history and unrestricted note content.** A successful scoped detail read cannot clear that finding.

## Required verification before sign-off

- Inspect serialized JSON and field paths on the corrected build for assigned, reassigned, fulfilled, held and recovery cases. Exercise both early-return branches. Use distinct synthetic markers for previous owner, actor, private reason, note and evidence. Check nested and duplicate copies. Verify permitted live task labels separately.
- Repeat with a manager who owns the import, a different manager, the operational owner and a representative. Include missing batch linkage, changed membership generation, revoked receipt replay, an inaccessible same-phone contact and another business. Confirm stored evidence remains available to authorized supervisors.
- Independently test real browser refresh, two stale tabs, Back, delayed responses, role downgrade, failed refresh and fresh sign-in. Clear protected caches, dialogs, history and counts on access loss. Reject late replies. Inspect hidden and accessible text as well as network payloads. Repeat the response checks against isolated PostgreSQL.

**Status** · F04 privacy correction remains open. This is a baseline review. Corrected-build verification, independent QA, REVIEWER review and personal sign-off remain outstanding.
