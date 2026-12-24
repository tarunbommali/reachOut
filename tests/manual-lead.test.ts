import { expect, it } from "vitest";
import { memoryStore } from "@reachout/db";
import { service } from "@reachout/domain";
import { fixturePhones, members, seeds } from "@reachout/fixtures";
import { simulatedCalendar } from "@reachout/providers";

function setup() {
  const store = memoryStore(seeds);
  const actor = { ...members[0]! };
  const app = service(store, seeds, simulatedCalendar, members, fixturePhones);
  return { actor, app, store };
}
it("keeps the current business label and existing stop on a legacy snapshot", async () => {
  const legacy = structuredClone(seeds);
  legacy[0]!.company.name = "Earlier demo label";
  const store = memoryStore(legacy);
  const app = service(store, seeds, simulatedCalendar, members, fixturePhones);
  const manager = members[0]!;
  const workspace = await app.workspace(manager);
  expect(workspace.company?.name).toBe(manager.business);
  expect(workspace.company?.id).toBe(legacy[0]!.company.id);
  expect(
    (await app.preview(manager, { ...draft, phone: "9000000023" })).stopped,
  ).toBe(true);
  expect(await store.read(legacy[0]!.company.id)).toEqual(legacy[0]);
});
const draft = {
  name: "Tanvi",
  phone: "+91 90000-00482",
  language: "Hindi",
  objective: "Fees",
} as const;
const command = {
  ...draft,
  decision: "distinct",
  reviewedIds: ["kavya", "ravi"],
  version: 1,
} as const;

it("binds review to every matching ID and preserves the original attribution on transfer", async () => {
  const { actor, app, store } = setup();
  const preview = await app.preview(actor, draft);
  const save = { ...command, reviewedIds: preview.matches.map((m) => m.id) };
  expect(save.reviewedIds).toEqual(["kavya", "ravi"]);
  for (const reviewedIds of [[], ["dev"], ["ravi"], ["kavya", "kavya"]]) {
    await expect(
      app.createLead(actor, "change", { ...save, reviewedIds }),
    ).rejects.toMatchObject({ status: 409 });
  }
  const first = await app.createLead(actor, "change", save);
  const original = (await app.workspace(actor)).contacts[0]!;
  await app.execute(actor, "transfer", {
    type: "reassign",
    version: 2,
    id: first.contactId,
    assigneeId: "rep",
    reason: "Shift change",
  });
  const assigned = (await app.workspace(members[2]!)).contacts.find(
    (p) => p.id === first.contactId,
  )!;
  const stored = (await store.read("sahaja")).contacts.find(
    (p) => p.id === first.contactId,
  )!;
  expect(stored.enquiry).toEqual(original.enquiry);
  expect(
    (await app.workspace(actor)).contacts.find((p) => p.id === first.contactId)
      ?.enquiry,
  ).toEqual(original.enquiry);
  expect(assigned.enquiry).toEqual({
    source: "manual",
    objective: "Fees",
    offer: original.enquiry!.offer,
    nextStep: "Review enquiry",
    scoped: true,
  });
  expect(assigned.owner).toBe("Diya Patel");
  expect(
    JSON.stringify(await store.read("sahaja")).includes("9000000482"),
  ).toBe(false);
  expect(
    await app.createLead(actor, "change", { ...save, phone: "9000000482" }),
  ).toEqual(first);
  actor.role = "owner";
  await expect(app.createLead(actor, "change", save)).rejects.toMatchObject({
    status: 403,
  });
  actor.role = "manager";
  actor.active = false;
  await expect(app.preview(actor, draft)).rejects.toMatchObject({
    status: 403,
  });
  await expect(app.createLead(actor, "change", save)).rejects.toMatchObject({
    status: 403,
  });
});

it.each([true, false])(
  "keeps the household stop in either write order (stop first %s)",
  async (stopFirst) => {
    const { actor, app } = setup();
    const save = (version: number) =>
      app.createLead(actor, "add", {
        ...command,
        reviewedIds: [...command.reviewedIds],
        version,
      });
    const stop = () =>
      app.execute(actor, "block", { type: "stop", id: "ravi", version: 1 });
    if (stopFirst) {
      await stop();
      await expect(save(1)).rejects.toMatchObject({ status: 409 });
      expect((await app.preview(actor, draft)).stopped).toBe(true);
      await save(2);
    } else {
      await save(1);
      await stop();
    }
    const state = await app.workspace(actor);
    expect(
      state.contacts
        .filter((p) => p.number.endsWith("482"))
        .map((p) => p.stopped),
    ).toEqual([true, true, true]);
    expect(state.contacts[0]).toMatchObject({
      status: "new",
      time: null,
      booking: "none",
    });
    expect((await app.workspace(members[4]!)).contacts[0]?.stopped).toBe(false);
    expect(state.audit).toHaveLength(2);
  },
);
