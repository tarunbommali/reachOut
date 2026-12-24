import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  mapCsv,
  parseCsv,
  encodeRows,
  CSV_BYTES,
  CsvError,
} from "@reachout/contracts";
import { service, type Store } from "@reachout/domain";
import { memoryStore } from "@reachout/db";
import { members, seeds, fixturePhones } from "@reachout/fixtures";
import { simulatedCalendar } from "@reachout/providers";

const csv = readFileSync("packages/fixtures/csv/ten-leads.csv", "utf8");
const source = mapCsv(parseCsv(csv));
const actor = members[0]!;
const base = {
  sourceAccount: "centre",
  objectType: "Lead",
  ownerId: "meera",
  csv,
} as const;
function setup(store: Store = memoryStore(seeds)) {
  return service(store, seeds, simulatedCalendar, members, fixturePhones);
}
function intent(p: { revision: string; version: number }, selected = [1]) {
  return {
    revision: p.revision,
    version: p.version,
    ownerId: actor.id,
    selected,
    confirm: true as const,
  };
}
it("bounds UTF-8 CSV and parses quoted commas, escaped quotes and multiline fields", () => {
  expect(
    parseCsv('\uFEFFname,detail\r\n"अवनि","a, ""b""\nసి"\r\n').rows[0],
  ).toEqual(["अवनि", 'a, "b"\nసి']);
  const table = "a,b\n1,2\n";
  const exact = table.padEnd(CSV_BYTES, "\n");
  expect(parseCsv(exact).rows).toHaveLength(1);
  for (const bad of [
    exact + "\n",
    'a,b\n"one,two',
    'a,b\n"hi"x,2',
    "a,a\n1,2",
    "a,b\n1",
    "a,b\n1,\0",
    "a,b\n1,\uFFFD",
    "a,b\n1," + "హ".repeat(171),
    "a\n" + "1\n".repeat(101),
  ])
    expect(() => parseCsv(bad)).toThrow(CsvError);
  expect(() => mapCsv(parseCsv(table))).toThrow(CsvError);
});
it("preserves household separation and keeps same-name or same-phone ambiguity out until reviewed", async () => {
  const s = setup();
  const custom = encodeRows([
    { ...source[0]!, phone: "9000000482" },
    { ...source[1]!, name: "Kavya Reddy", phone: "9000000482" },
    { ...source[2]!, name: "Asha Singh" },
  ]);
  const input = { ...base, csv: custom };
  const p = await s.batches.preview(actor, input);
  expect(p.rows.map((r) => r.canSeparate)).toEqual([true, false, false]);
  expect(p.counts.review).toBe(3);
  await expect(
    s.batches.commit(actor, "bad", p.id, intent(p)),
  ).rejects.toMatchObject({ status: 409 });
  const next = await s.batches.preview(actor, input, {
    id: p.id,
    change: { ...input, revision: p.revision, distinct: [1] },
  });
  expect(next.counts.ready).toBe(1);
  await expect(
    s.batches.commit(actor, "bad", p.id, intent(p)),
  ).rejects.toMatchObject({ status: 409 });
  await s.batches.commit(actor, "household", next.id, intent(next));
  const saved = await s.workspace(actor);
  expect(saved.contacts[0]).toMatchObject({
    status: "new",
    booking: "none",
    time: null,
  });
  expect(saved.contacts[1]?.status).toBe("open");
});
it("keeps a corrected source and original attribution through F01 reassignment and conflicting reimports", async () => {
  const s = setup();
  const corrected = {
    ...base,
    csv: encodeRows(
      source.map((r) => ({ ...r, source_id: r.source_id || "walkin" })),
    ),
  };
  const p = await s.batches.preview(actor, corrected);
  expect(p.counts.ready).toBe(9);
  const result = await s.batches.commit(
    actor,
    "batch",
    p.id,
    intent(p, [1, 10]),
  );
  expect(result.summary).toMatchObject({ total: 10, imported: 2, skipped: 8 });
  const id = result.summary.contactIds[0]!;
  await s.execute(actor, "assign", {
    type: "reassign",
    id,
    version: 2,
    assigneeId: "rep",
    reason: "Shift change",
  });
  const changed = { ...source[0]!, objective: "Fees", evidence_ref: "EV-20" };
  const again = await s.batches.preview(actor, {
    ...base,
    csv: encodeRows([changed]),
  });
  expect(again.counts.review).toBe(1);
  expect((await s.workspace(actor)).contacts[0]).toMatchObject({
    id,
    owner: "Diya Patel",
    enquiry: {
      originalOwner: "Meera Rao",
      objective: "Demo",
      acquisition: { evidenceRef: "EV-01", recordId: "lead-01" },
    },
  });
  const other = { ...source[3]!, source_record_id: "lead-01" };
  for (const options of [
    { objectType: "Enquiry" as const },
    { sourceAccount: "events" as const },
  ]) {
    const separate = await s.batches.preview(actor, {
      ...base,
      ...options,
      csv: encodeRows([other]),
    });
    expect(separate.counts.ready).toBe(1);
  }
});
it("rolls back an injected failure after constructing all in-memory effects, then accepts the identical retry once", async () => {
  const store = memoryStore(seeds);
  let fail = true;
  const s = setup({
    ...store,
    commit: (c, auth, update) =>
      store.commit(c, auth, (state) => {
        const receipt = update(state);
        if (fail) throw new Error("rollback");
        return receipt;
      }),
  });
  const before = await s.workspace(actor);
  const p = await s.batches.preview(actor, base);
  const save = () => s.batches.commit(actor, "once", p.id, intent(p, [1, 2]));
  await expect(save()).rejects.toThrow("rollback");
  expect(await s.workspace(actor)).toEqual(before);
  fail = false;
  const pair = await Promise.all([save(), save()]);
  expect(pair[0]).toEqual(pair[1]);
  const after = await s.workspace(actor);
  expect(after.version).toBe(2);
  expect(after.audit).toHaveLength(1);
  expect(after.contacts).toHaveLength(before.contacts.length + 2);
  expect(after.unavailable).toEqual(before.unavailable);
});
