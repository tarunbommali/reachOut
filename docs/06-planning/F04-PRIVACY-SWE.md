# F04 · Staff response privacy

**Server source ready for independent QA.** Engineering checks are in progress. Independent QA, reviewer approval and personal verification remain pending. This correction is limited to staff response privacy.

## Change and scope

[contact-view.ts](../../packages/domain/src/leads/contact-view.ts) selects allowed contact fields for [workspace](../../packages/domain/src/index.ts) and [enquiry detail](../../packages/domain/src/leads/pipeline.ts) after current membership validation. Both surfaces check business and current assignment. They use the original stored record only for the facts needed by that role. The previous workspace response copied the remaining stored fields after dropping two identifiers. Both its open and closed assignment paths could return staff history and raw notes.

- Diya receives assigned work, the current owner, masked number, deadline, purpose, booking and effective stop status. The required `note` string is empty. No transfer property, staff picker, historical attribution, reason, audit entries, raw source evidence or hidden customer slots. The existing timeline may show **Assignment changed** and its recorded time.
- **Final source for QA.** Representative responses omit `backup` on all tasks. The projection returns before looking up eligible colleagues. This matches the operations check and the acceptance case that rejects the backup field. Compliance permits an exception when operationally necessary. Booking does not require the colleague’s identity, so the exception is unused. Supervisors keep their existing coverage labels. The unchanged slot picker can show its “unassigned” fallback to representatives even when the supervisor sees a designated backup.
- Meera and operational owner Anil retain authorized task history. The existing detail limit remains unchanged. Only the importing manager gets the F03 workspace provenance exception. No changes to storage, receipt keys, write authorization, calendar reservation checks, stop enforcement, frontend or dispatch.
- The workspace availability list now derives from visible contacts. A slot occupied only by an inaccessible record may appear selectable to a representative. The existing server reservation check still rejects a conflict without identifying another customer.

## Manual verification · pending

Use fresh isolated local synthetic sessions. Choose **Meera Rao** in one tab and **Diya Patel** in another. As Meera open Kavya Reddy, choose **Reassign task**, select **Diya Patel**, choose **Shift change** and confirm. Meera can inspect the transfer once. Diya sees the 5 pm callback and can open Kavya. Expect **Assignment changed** with the event time and no staff history disclosure. Check the representative's workspace and detail JSON on refresh for absent `transfers`, absent `backup` and an empty note.

Return Kavya to Meera. Diya's old link and a missing record must both return 404 and disclose no customer data. Meera should retain both transfers. Reset by closing only the disposable memory instance and starting a fresh one. Never reset shared data. No real contact or provider activity is involved.

## Verification entry points

Run in a fresh private copy with offline dependencies. [Implementation cases](../../tests/staff-response.test.ts) exercise the HTTP response, replay, closed work, synthetic private markers and assignment loss. The [flow regression](../../tests/flow.test.ts) verifies the original named history through the manager and checks the representative's due time and permitted action.

```powershell
npm.cmd ci --offline --no-audit --no-fund
node_modules\.bin\tsc.cmd -b apps/api apps/worker
node_modules\.bin\vitest.cmd run tests/staff-response.test.ts tests/staff-privacy.acceptance.test.ts tests/flow.test.ts tests/staff-access.acceptance.test.ts tests/lead-pipeline.acceptance.test.ts tests/team-lifecycle.test.ts
npm.cmd run check
```
