# F04 · Staff response privacy · Operations handoff

**Baseline failed. Updated local memory probe passed.** During review the compiled domain changed from the 12:42 build to the 12:59 build on 24 December 2026 (local file times). The same wire check went from exit 1 to exit 0. This F04 handoff uses the existing scoped detail as a comparison control. It does not grant acceptance.

## Evidence and cause

The [LLD](../04-engineering/REACHOUT_LLD.md) requires current membership and scoped visibility. The [field matrix](F05A-COMPLIANCE.md) permits the current owner and necessary assignment events for representatives. The original workspace mapper filtered visible rows but copied the optional [transfer array](../../packages/contracts/src/index.ts) through both the early return and backup branch. The updated [workspace mapper](../../packages/domain/src/index.ts) uses the [contact projection](../../packages/domain/src/leads/contact-view.ts). Compare with [scoped detail](../../packages/domain/src/leads/pipeline.ts).

I used Node 26.13.1, existing compiled packages, cloned synthetic fixtures, an in-memory journal and Fastify injection. No listener, database or external service was used. These observations apply to the tested build.

| Check | Baseline observation |
|---|---|
| Manager transfers Kavya to Diya and replays the exact request | Both returned 200. One transfer remained. Manager and operational owner retained its four staff fields. |
| Representative before and after transfer | Initially absent. After assignment the deadline was unchanged and Ravi stayed hidden. Both reads included `transfers[].from`, `to`, `by` and `reason` despite empty workspace audit. **Fail.** |
| Representative detail | 200 with “Assignment changed”, no transfer array or private reason. |
| Controls | QA reviewer, platform and other business saw neither Kavya nor the reason. Representative transfer attempt returned 403. Invalid reason returned 422. Returning the task removed it from the representative workspace and detail returned 404. |
| Injected read failure | 200 → 503 → 200 with `Cache-Control: no-store` throughout. One captured console error. Neither injected marker nor bearer token appeared in that entry or the error body. This did not exercise browser traces or hosted CI. |

**Updated build retest.** Two representative reads omitted the transfer fields and reason. The note was blank, the backup label and assignee roster were absent, the deadline remained intact and Ravi stayed hidden. Manager and operational owner still saw all four fields. Replay left one event. Scoped detail retained “Assignment changed”. The 403, 422 and post-return 404 controls repeated successfully. A separate post-transfer fault probe repeated 200 → 503 → 200 with no-store headers. Neither the error body nor the single captured console error contained the injected marker, either token, request key or reason. The recovered read remained private.

## Repeatable smoke check

Use an isolated copy with dependencies installed. Build with `npm run compile` there and run the following from its root in PowerShell. No server startup or database configuration is needed. The probe checks JSON after HTTP serialization. Exit 1 indicates a failed predicate. Investigate setup failures separately. The baseline returned true for every predicate except `workspacePrivate` and exited 1.

```powershell
@'
import { buildServer } from "./apps/api/dist/server.js";
import { memoryStore } from "./packages/db/dist/index.js";
import { seeds } from "./packages/fixtures/dist/index.js";
import { dispatchGate } from "@reachout/providers";
import { randomUUID } from "node:crypto";
if (dispatchGate.state !== "CLOSED" || dispatchGate.canClaimCalls) throw Error("gate");
const app = await buildServer(memoryStore(structuredClone(seeds)));
const key = randomUUID(), reason = "Specialist review";
const login = async accountId => {
  const r = await app.inject({method:"POST", url:"/v1/demo/session", payload:{accountId}});
  if (r.statusCode !== 200 || !r.json().token) throw Error("login");
  return r.json().token;
};
const read = async (token, url = "/v1/workspace", payload) => {
  const r = await app.inject({url, method:payload ? "PATCH" : "GET", payload,
    headers:{authorization:"Bearer " + token, "idempotency-key":key}});
  if (r.statusCode !== 200) throw Error("unexpected status");
  return r.json();
};
const row = w => w.contacts.find(c => c.id === "kavya");
try {
  const m = await login("meera"), r = await login("rep");
  const before = await read(m);
  if (row(await read(r)) || !row(before)) throw Error("seed");
  const cmd = {version:before.version, assigneeId:"rep", reason};
  for (let i=0; i<2; i++) await read(m, "/v1/demo/tasks/kavya", cmd);
  const history = row(await read(m))?.transfers;
  const views = [await read(r), await read(r)];
  const detail = await read(r, "/v1/demo/pipeline/enquiries/kavya");
  const safe = w => !!row(w) && !Object.hasOwn(row(w),"transfers") &&
    !Object.hasOwn(row(w),"assignees") && !w.audit.length &&
    !JSON.stringify(w).includes(reason) && !w.contacts.some(c => c.id === "ravi");
  const result = {
    managerControl: history?.length === 1 && history[0].reason === reason,
    assigned: views.every(w => row(w)?.owner === "Diya Patel" &&
      row(w)?.time === row(before).time),
    workspacePrivate: views.every(safe),
    detailPrivate: safe(detail) && JSON.stringify(detail.timeline ?? {}).includes("Assignment changed")
  };
  console.log(result);
  if (!Object.values(result).every(Boolean)) process.exitCode = 1;
} catch { console.log("Fixture or request failed"); process.exitCode = 2; }
finally { await app.close(); }
'@ | node --input-type=module
```

## Regression matrix for SWE and QA

- **Wire contract.** Inspect the actual JSON before client parsing. Require the representative's assigned contact, current owner, deadline, permitted actions and effective stop. Require absence of the transfer property, staff audit, assignee roster and private reasons, including nested or renamed copies. Check every assigned row and every refresh. An empty history panel alone cannot prove privacy.
- **Positive and negative controls.** Keep the manager and operational owner's same-business history intact after a representative reads. Assert that the manager still sees the original event once after replay. Check representative visibility before handoff, after return and after role loss using the original token. Verify an old receipt cannot recover access. Check QA, platform and another business. Repeat with a multi-transfer fixture, a completed task with no eligible candidates and a staff-coverage transfer. Preserve the separate household member's privacy.
- **Safe assertions.** Use distinct synthetic marker values in a cloned transfer for actor and former owner. Compare the current owner's allowed label by field path. The transfer recipient may legitimately appear as the current owner. Require the backup field to be absent and the note blank. Check the reason and unique private markers across the full representative JSON, errors and captured diagnostics. Assert booleans or numeric counts only.
- **Failure injection.** In a fresh harness wrap the memory store's `read` before `buildServer`. After login and one successful read, throw `Error(randomMarker)` for one request, restore reads and repeat. Capture console errors in memory and restore the original function in `finally`. Verify the status sequence above and repeat the privacy assertion after recovery. Reject any reflected marker on malformed, denied and failed requests.

## Safe logs, traces and CI

1. **Keep the wire regression mandatory.** The original [flow test](../../tests/flow.test.ts#L46) required a representative to receive private history. The updated test moves that positive check to the manager. The [response tests](../../tests/staff-response.test.ts) and [independent acceptance cases](../../tests/staff-privacy.acceptance.test.ts) match [Vitest discovery](../../vitest.config.ts) under `tests/**/*.test.ts`. The [push and pull-request workflow](../../.github/workflows/checks.yml) runs `npm run check`. Confirm both suites execute on a clean build. Replace direct response-body matchers with boolean checks so failed assertions cannot print private values or full receipts.
2. **Check side channels.** Capture test-only stdout, stderr, browser console and error responses privately. Test for unique private markers, raw phone patterns, authorization headers, session tokens, cookies, request keys and database URLs. Never print matched lines, payloads, exceptions containing input, or unfiltered diffs. Retain only status, route template, role class, boolean results and counts. Scan for a deliberately planted marker in an in-memory sample first to prove the detector works.
3. **Browser verification.** In isolated browser tests use distinct manager and representative contexts, unique loopback ports, local fixtures and blocked external hosts. Inspect the representative's workspace response in memory on initial load, polling, refresh and Back. Require at least one actual workspace read. Check stale access disappears after transfer away or revocation. Keep full manager history visible only in its authorized context.
4. **Artifact control.** [Playwright](../../playwright.config.ts) defaults to retaining failure traces. Disable trace, video, automatic screenshots and HAR capture for privacy runs. [Existing workspace tests](../../e2e/workspace.spec.ts#L105) explicitly write screenshots, including a populated reassignment form. Automatic settings do not suppress explicit captures. Isolate those outputs and exclude them from uploads. Force a safe assertion failure in a private trial, inspect reports and output paths, and reject retained network bodies, images, trace archives or unmasked failure context. Publish only aggregate results.
5. **Persistence check.** Repeat the same wire assertions on a fresh disposable loopback PostgreSQL 17 target with its own evidence directory, after migration and again after reopening and signing in. Check authorized history still exists, stale tokens fail and no additional transfer was written. Keep this separate from shared databases and concurrent browser runs.

**Pending** · Clean-build CI run, safe failure-output verification, PostgreSQL and browser artifact checks, independent QA, reviewer decision and personal sign-off. Only this report was edited for the operations handoff.
