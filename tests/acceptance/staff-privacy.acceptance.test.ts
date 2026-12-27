import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import type { BusinessState } from "@reachout/domain";
import { seeds } from "../fixtures/businesses.js";
import { businessServer } from "../helpers/business-server.js";

const workspace = "/v1/enquiries";
const pipeline = "/v1/leads/search";
const detail = (id: string) => "/v1/leads/records/" + id;
const task = "/v1/enquiries/actions";
const transfer = (id: string, version: number, assigneeId = "rep") => ({
  type: "reassign",
  id,
  version,
  assigneeId,
  reason: "Shift change",
});

async function fixture(states = seeds) {
  const app = await businessServer(states);
  async function login(accountId: string) {
    const auth = await app.signIn(accountId);
    return async (
      url: string,
      payload?: object,
      key?: string,
      status = 200,
    ) => {
      const result = await app.inject({
        method: payload ? "POST" : "GET",
        url,
        payload,
        headers: { ...auth, ...(key ? { "idempotency-key": key } : {}) },
      });
      expect(result.statusCode, url).toBe(status);
      if (status >= 400)
        expect(
          /Kavya|Ravi|Shift change|Diya Patel|Meera Rao|timeline|transfers|contactIds/.test(
            result.body,
          ),
        ).toBe(false);
      return JSON.parse(result.body);
    };
  }
  return { app, login };
}

function privateFields(value: unknown) {
  const forbidden =
    /"(transfers|from|to|by|reason|assignees|originalOwner|sourceAccount|acquisition|batchId|evidenceRef|recordId|phoneId|assignedTo|lastImport|importOwners|contactIds)":|Shift change|Specialist review|EV-A|source-a|QA_PRIVATE_NOTE/;
  expect(
    forbidden.test(JSON.stringify(value)),
    "private data in staff response",
  ).toBe(false);
}

it("F04 keeps Kavya's transfer private on serialized workspace, list, context, detail and fresh login", async () => {
  const { app, login } = await fixture();
  try {
    const manager = await login("meera"),
      rep = await login("rep"),
      other = await login("second");
    const key = randomUUID();
    await rep(detail("kavya"), undefined, undefined, 404);
    const receipt = await manager(task, transfer("kavya", 1), key);
    expect(await manager(task, transfer("kavya", 1), key)).toEqual(receipt);
    await rep(task, transfer("kavya", 1), key, 403);
    await other(task, transfer("kavya", 1), key, 404);
    for (const read of [rep, rep, await login("rep")]) {
      const w = await read(workspace);
      expect(w.audit).toEqual([]);
      expect(w.contacts.map((p: { id: string }) => p.id).sort()).toEqual([
        "kavya",
        "sana",
      ]);
      expect(w.contacts).toContainEqual(
        expect.objectContaining({
          id: "kavya",
          owner: "Diya Patel",
          time: "17:00",
        }),
      );
      const list = await read(pipeline, {});
      expect(list.total).toBe(2);
      expect(list.rows.map((p: { id: string }) => p.id).sort()).toEqual([
        "kavya",
        "sana",
      ]);
      const d = await read(detail("kavya"));
      expect(d.contacts.length).toBe(1);
      expect(d.contacts[0].note === "").toBe(true);
      expect("backup" in d.contacts[0]).toBe(false);
      expect(w.contacts.some((p: object) => "backup" in p)).toBe(false);
      expect(w.contacts.every((p: { note: string }) => p.note === "")).toBe(
        true,
      );
      privateFields(await read(detail("kavya") + "?page=1"));
      expect(d.timeline.events.map((e: { label: string }) => e.label)).toEqual([
        "Assignment changed",
      ]);
      for (const response of [w, list, await read("/v1/leads/context"), d]) {
        privateFields(response);
        expect(
          /Ravi Teja|Meera Rao|"backup":/.test(JSON.stringify(response)),
        ).toBe(false);
      }
    }
    for (const read of [manager, await login("meera")]) {
      const w = await read(workspace);
      expect(w.version).toBe(2);
      expect(w.audit).toHaveLength(1);
      expect((await read("/v1/leads/context")).version).toBe(w.version);
      const d = await read(detail("kavya"));
      for (const data of [w, d]) {
        const person = data.contacts.find(
          (p: { id: string }) => p.id === "kavya",
        );
        expect(person.transfers).toEqual([
          expect.objectContaining({
            from: "Meera Rao",
            to: "Diya Patel",
            by: "Meera Rao",
            reason: "Shift change",
          }),
        ]);
      }
      expect((await read(pipeline, {})).total).toBe(7);
      expect(d.timeline.events[0].label).toBe("Reassigned to Diya Patel");
    }
    for (const result of [
      await other(workspace),
      await other(pipeline, {}),
      await other("/v1/leads/context"),
    ])
      expect(JSON.stringify(result)).not.toMatch(
        /Kavya|Shift change|Diya Patel/,
      );
    await other(detail("kavya"), undefined, undefined, 404);
  } finally {
    await app.close();
  }
});

it("F04 rechecks assignment and current role before cached receipts or refresh", async () => {
  const { app, login } = await fixture();
  try {
    const manager = await login("meera"),
      rep = await login("rep"),
      owner = await login("owner");
    const key = randomUUID(),
      ack = randomUUID();
    await manager(task, transfer("ravi", 1), key);
    const w = await rep(workspace);
    expect(w.contacts).toContainEqual(
      expect.objectContaining({ id: "ravi", reviewDue: "16:30" }),
    );
    privateFields(w);
    const action = { type: "review", id: "ravi", version: 2 };
    const first = await rep("/v1/enquiries/actions", action, ack);
    expect(await rep("/v1/enquiries/actions", action, ack)).toEqual(first);
    privateFields(first);
    await manager(task, transfer("ravi", 3, "meera"), randomUUID());
    await rep("/v1/enquiries/actions", action, ack, 404);
    await rep(detail("ravi"), undefined, undefined, 404);
    expect((await rep(pipeline, {})).total).toBe(1);
    expect(JSON.stringify(await rep(workspace)).includes("Ravi Teja")).toBe(
      false,
    );
    await owner(
      "/v1/team/access",
      {
        type: "changeRole",
        version: 4,
        memberId: "meera",
        role: "reviewer",
        reason: "Responsibilities changed",
        successorId: "rep",
      },
      randomUUID(),
    );
    await manager(task, transfer("ravi", 1), key, 403);
    for (const path of [
      workspace,
      pipeline,
      "/v1/leads/context",
      detail("ravi"),
    ])
      await manager(path, path === pipeline ? {} : undefined, undefined, 403);
    const reviewer = await login("meera");
    expect(
      await reviewer(workspace, undefined, undefined, 403),
    ).not.toHaveProperty("contacts");
    await reviewer(task, transfer("ravi", 1), key, 403);
    await reviewer(detail("ravi"), undefined, undefined, 403);
    privateFields(await rep(workspace));
    privateFields(await rep(detail("ravi")));
    const otherTab = await login("rep");
    await owner(
      "/v1/team/access",
      {
        type: "emergency",
        memberId: "rep",
        version: (await owner(workspace)).version,
        reason: "Access concern",
      },
      randomUUID(),
    );
    for (const stale of [rep, otherTab]) {
      for (const path of [
        workspace,
        pipeline,
        "/v1/leads/context",
        detail("ravi"),
      ])
        await stale(path, path === pipeline ? {} : undefined, undefined, 403);
      await stale("/v1/enquiries/actions", action, ack, 403);
    }
  } finally {
    await app.close();
  }
});

it("F04 a closed task with no eligible successor hides history, notes and unrelated calendar slots", async () => {
  const states = structuredClone(seeds);
  const closed = states[0]!.contacts.find((p) => p.id === "sana")!;
  closed.note = "QA_PRIVATE_NOTE";
  closed.transfers = [
    {
      by: "Meera Rao",
      from: "Meera Rao",
      to: "Diya Patel",
      reason: "Shift change",
      at: "2026-01-18T10:00:00.000Z",
    },
  ];
  states[0]!.contacts.find((p) => p.id === "sai")!.slot = "11:00";
  const { app, login } = await fixture(states);
  try {
    const rep = await login("rep"),
      owner = await login("owner");
    const full = await owner(workspace);
    expect(full.unavailable).toContain("11:00");
    expect(
      full.contacts.find((p: { id: string }) => p.id === "sana").note,
    ).toBe(closed.note);
    const w = await rep(workspace);
    expect.soft(w.unavailable).not.toContain("11:00");
    for (const data of [
      w,
      await rep(pipeline, {}),
      await rep(detail("sana")),
    ]) {
      privateFields(data);
    }
  } finally {
    await app.close();
  }
});

it("F04 assigned CSV work omits acquisition evidence and private history", async () => {
  const states: BusinessState[] = JSON.parse(
    await readFile(
      new URL("../fixtures/durable-stops-f04.json", import.meta.url),
      "utf8",
    ),
  );
  const mona = states[0]!.contacts.find((p) => p.name === "Mona")!;
  const { app, login } = await fixture(states);
  try {
    const manager = await login("meera"),
      rep = await login("rep");
    const before = await manager(workspace);
    const batchId = before.lastImport.id;
    expect(before.lastImport.contactIds).toContain(mona.id);
    await manager(task, transfer(mona.id, before.version), randomUUID());
    const w = await rep(workspace);
    expect(
      w.contacts.find((p: { id: string }) => p.id === mona.id).enquiry,
    ).toMatchObject({ scoped: true, source: "csv" });
    for (const data of [
      w,
      await rep(pipeline, {}),
      await rep("/v1/leads/context"),
      await rep(detail(mona.id)),
    ]) {
      privateFields(data);
      expect(JSON.stringify(data).includes(batchId)).toBe(false);
    }
    await rep(pipeline, { batchId }, undefined, 404);
    expect(
      (await manager(workspace)).contacts.find(
        (p: { id: string }) => p.id === mona.id,
      ).enquiry.batchId,
    ).toBe(batchId);
  } finally {
    await app.close();
  }
});
