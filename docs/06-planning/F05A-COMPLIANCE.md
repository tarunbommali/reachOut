# F05A · Lead pipeline and timeline · Compliance handoff

**24 December 2026 · Stage A · For SWE, QA and REVIEWER**

**Count only enquiries the viewer can open. Show activity only for the selected enquiry.** A sales stop applies to the business phone across contacts and offers. It gives no access to the other people who use that phone.

Scope follows [P1–P6](TEAM_ASSIGNMENTS.md#f05a-acceptance-criteria), the [feature plan and team responsibilities](../../PROGRESS.md#assignments-by-feature). These are local project controls for synthetic records. All pipeline reads are side-effect free. Keep F05 enforcement and closed dispatch unchanged.

## Finding for SWE and QA · P4–P5

**Open exposure in the baseline workspace response.** The [workspace mapper](../../packages/domain/src/index.ts) checks row access, then returns most of the contact. The [CSV contract](../../packages/contracts/src/csv.ts) includes record and evidence references. [Customer detail](../../apps/web/src/features/leads/CustomerEnquiryDetails.tsx) displays their presence, but the assigned representative still received the values and batch ID in an isolated check.

Use an explicit field list on the server. Check every response used to load the page, including the underlying workspace, direct detail and refresh. A restricted value remains exposed if it reaches the browser in JSON but is hidden in the component. Keep full provenance in authorized storage. The [F03 regression](../../tests/csv-import.acceptance.test.ts) checks the importing manager’s saved records and receipt. Preserve that scoped contract without copying its raw fields into F05A or returning them to a representative. **Hold P5 acceptance if this exposure persists on the delivered build.**

## Role and field visibility · P1, P4, P5

Apply [current membership](../../packages/domain/src/identity/membership.ts) and [assignment visibility](../../packages/domain/src/identity/index.ts) before searching, grouping or counting. The owner column assumes Anil’s existing demo operational access. Billing alone grants no lead access. The manager’s import rights are specific to the importing actor.

| Surface | Active manager | Operational demo owner | Active representative |
|---|---|---|---|
| Directory, stages, filter choices and totals | Current business | Current business | Currently assigned enquiries only |
| Last import, receipt totals and batch shortcut | Own successful batch only | None | None, even if assigned every saved row |
| Source | Manual, CSV or unknown. Show safe source label, original date and permitted purpose when recorded | Same business-scoped labels | Source kind only, with the assigned objective and offer |
| Owner and assignment | Current owner, recorded original owner and relevant changes | Same as manager | Current owner and necessary assignment events for this enquiry only |
| Timeline | Recorded creation, transfer and outcome facts for the selected enquiry | Same as manager | Same enquiry while assigned, without staff audit details or private reasons |
| Business phone restriction | Effective status and separate masked F05 history | Same as manager | Effective status only. Omit event times, history, counts and recovery diagnostics |

**No pipeline access** for QA reviewers, platform staff, billing-only users, pending invitees or revoked members. A manager in another business sees only their own business. Preserve the existing masked QA samples outside this feature. No new access to Team history, import drafts, journals, other staff activity or raw evidence. See [F04 access](F04-COMPLIANCE.md) and [F05 protection](F05-COMPLIANCE.md).

**Minimum fields.** List and stage cards need an opaque navigation key, display name, masked phone, offer, objective, owner label, stage, safe next step, recorded due time if applicable and restriction or booking indicators. Use the existing last-three-digit mask. Show “Staff recovery” when recorded and “Owner unavailable” when unknown. Never infer the current owner from the importing manager. Keep full phones, internal phone keys, source account identifiers, record IDs, evidence tokens, raw notes, CSV cells, audit payloads and request keys out of F05A responses. Only an authorized batch selection needs its opaque handle. Search only fields the viewer may see. Apply the same exclusions to accessible names, errors, URLs, logs and screenshots.

## Batch and count rules · P1–P2

1. Resolve the current business, actor, membership generation and role on each request. For a batch filter verify the manager owns that import. Intersect the [committed saved set](../../packages/domain/src/leads/import.ts) with current authorized enquiries and matching CSV provenance. Ignore uploaded row positions, matching names, phones and original owner. Keep manual, rejected, skipped, deselected and unrelated rows out.
2. A later stop remains visible on an already saved enquiry. A row skipped at import because of a stop never entered the saved set. Preserve the selected batch across detail, refresh and retries. A newer successful commit updates the shortcut. Replaying an earlier receipt must not move it to the front.
3. Count distinct authorized enquiry keys after applying the same search and filters to both views, before pagination. Each enquiry contributes to one stage. The sum of group totals equals the matching total across all pages. Do not multiply records by transfers, stop events or phone links. Compute page bounds, next-page flags, suggestions and filter choices from the same visible set. Never expose a hidden denominator or a “restricted rows” count.
4. Keep historical receipt totals distinct from current results. For example, Meera’s receipt can say “8 saved · 2 skipped.” If search matches three, both views show three matches. Diya assigned one sees one in her directory and no batch total. When she loses that assignment, remove it from all counts.
5. An authorized empty result, failed read and inaccessible selection require different handling. Zero saved means no batch rows. Failed reads offer retry without a false zero. Unknown and unauthorized IDs share an unavailable response without counts or identifying data. Never silently broaden a failed batch filter. Clearing the filter returns only the current viewer’s authorized directory.

## Stage, timeline and shared numbers · P3–P4

Use the [UX evidence order](F05A-UX.md#choose-one-stage--p3). Conflicting or insufficient facts go to **Needs review**. Otherwise use recorded calendar hold, confirmed booking, staff review, timed unrestricted callback or evidenced cancellation as applicable. A stop alone cannot prove a callback existed. Keep any recorded booking or hold visible and suppress sales next steps under pending, unconfirmed or confirmed restrictions. Viewing a record cannot change assignments, permissions, bookings, attendance or scheduled work.

- Bind activity to business and selected enquiry. For legacy records use only facts demonstrably linked to that record. Never join general activity by phone, masked suffix, customer name, offer or contact alone across multiple enquiries. A current state without transition evidence belongs in the summary.
- Sort newest recorded time first with an immutable tie-breaker. Show IST for known instants. Preserve date-only acquisition facts without inventing midnight. Group undated facts under “Time not recorded.” Never use a callback deadline or appointment slot as the time of an event.
- Keep **Number preferences** separate from enquiry activity. Apply the [F05 protection view](../../packages/domain/src/leads/index.ts) to the full business phone binding. For authorized history show masked scope, state, known event time and separate recovery time. Omit requester, actor, household size, related names, other bookings and internal IDs, even when a manager can open those records individually.
- Show the same wording for single and shared numbers. For a confirmed stop use “Sales calls stopped for this number at this business. Bookings stay unchanged.” For pending or unconfirmed protection use the corresponding F05 label and “Do not call.” Failed history reads must preserve known restrictions. No positive permission claim follows from absent history.

## Access changes and evidence · P5–P6

Recheck membership, current assignment and business on every page, count, history, status lookup and direct link. On transfer, drop the former representative’s record, timeline, affected counts and cached pages. Grant the successor only the assigned view. On revocation or role loss clear protected screens, search state, selection, cached queries and stale links. Ignore late responses from the prior context. Back, refresh, a copied link or reinstatement cannot revive stale access. Restore navigation context only while authorization still holds.

**Baseline check performed.** An isolated Node process loaded the existing compiled domain service and parsed its workspace results through the workspace contract. It used cloned synthetic fixtures and an in-memory read stub. An assigned CSV enquiry shared a stopped phone with an unassigned contact. The representative saw the assigned enquiry and restriction without stop history. The other contact stayed hidden. The manager received masked stop history, QA received no contacts and the other business was unaffected. Changing assignment removed the record on the next read. Inactive membership returned 403. The representative response included all three restricted CSV fields identified above. This check exercised read projections only, with no server or database writes.

**Remaining independent checks** belong in [F05A QA](F05A-QA.md).

| Scope | Evidence needed on the delivered build |
|---|---|
| P1–P2 | Compare actual saved IDs to both views across pages, partial save, zero results, replay, newer import, failed read and clear. Check totals and search for hidden rows. |
| P3–P4 | Use a new household member, Ravi’s transfer, Kavya’s booking, a matching suffix and another business. Only the effective phone stop may cross enquiries. Verify timestamp ties, missing times, conflicting evidence and unchanged records after navigation. |
| P5 | Inspect response bodies as owner, importing and other manager, assigned and former representative, QA, platform and another tenant. Use sentinel references in hidden fields. Test stale tabs, delayed responses, direct IDs, reassignment, downgrade and revoked sessions. |
| P6 | Capture masked keyboard and mobile results, refresh and focus return, query cost, stable paging, automated and Chrome results, disposable PostgreSQL checks and F01–F05 regressions. Record failures and untested paths separately. |

No delivered-build verdict or live approval is granted.
