import { readFile } from "node:fs/promises";
import { expect, it, vi } from "vitest";
import { buildServer } from "../apps/api/src/server.js";
import { memoryStore } from "@reachout/db";
import { service, type BusinessState } from "@reachout/domain";
import { members, invitees, seeds, fixturePhones } from "@reachout/fixtures";
import { simulatedCalendar } from "@reachout/providers";

const directory = "/v1/demo/pipeline";
const detail = directory + "/enquiries/";
const workspace = "/v1/workspace";

it("keeps a failed representative refresh private and recovers without stale data", async () => {
  const store = memoryStore(seeds);
  const read = store.read;
  let fail = false;
  const marker = "private-marker: Shift change";
  const app = await buildServer({
    ...store,
    async read(...args: Parameters<typeof read>) {
      if (fail) {
        fail = false;
        throw Object.assign(new Error(marker), { name: marker });
      }
      return read(...args);
    },
  });
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    const login = await app.inject({
      method: "POST",
      url: "/v1/demo/session",
      payload: { accountId: "rep" },
    });
    expect(login.statusCode).toBe(200);
    const token = login.json().token;
    for (const status of [200, 503, 200]) {
      fail = status === 503;
      const result = await app.inject({
        method: "GET",
        url: workspace,
        headers: { authorization: "Bearer " + token },
      });
      expect(result.statusCode).toBe(status);
      expect(result.headers["cache-control"]).toBe("no-store");
      expect(sensitive.test(result.body) || result.body.includes(token)).toBe(
        false,
      );
      expect("contacts" in result.json()).toBe(status === 200);
    }
    expect(errors).toHaveBeenCalledTimes(1);
    const log = JSON.stringify(errors.mock.calls);
    expect(sensitive.test(log) || log.includes(token)).toBe(false);
  } finally {
    errors.mockRestore();
    await app.close();
  }
});
const sensitive =
  /private-marker|staff-only|Shift change|Staff coverage|Meera Rao|"(?:from|to|by|reason|transfers|assignedTo|phoneId|assignees|backup|actorRef|sourceAccount|recordId|evidenceRef|originalOwner|batchId|recovery|history)"/;

it("limits the assigned callback in every HTTP view, preserving the authorized receipt and rejecting a stale assignee", async () => {
  const initial = structuredClone(seeds);
  const person = initial[0]!.contacts.find((p) => p.id === "kavya")!;
  person.note = "private-marker: Shift change";
  const store = memoryStore(initial);
  const app = await buildServer(store);
  try {
    async function signIn(accountId: string) {
      const login = await app.inject({
        method: "POST",
        url: "/v1/demo/session",
        payload: { accountId },
      });
      expect(login.statusCode).toBe(200);
      const authorization = "Bearer " + login.json().token;
      return (url: string, payload?: object, key?: string) =>
        app.inject({
          url,
          method: key ? "PATCH" : payload ? "POST" : "GET",
          payload,
          headers: {
            authorization,
            ...(key ? { "idempotency-key": key } : {}),
          },
        });
    }
    const meera = await signIn("meera"),
      diya = await signIn("rep"),
      owner = await signIn("owner");
    const task = "/v1/demo/tasks/kavya";
    const move = { version: 1, assigneeId: "rep", reason: "Shift change" };
    const key = "staff-private-transfer";
    const receipt = await meera(task, move, key);
    expect(receipt.statusCode).toBe(200);
    expect(receipt.json().message).toContain(move.reason);
    expect((await meera(task, move, key)).body).toBe(receipt.body);
    const forbidden = await diya(task, move, key);
    expect(forbidden.statusCode).toBe(403);
    expect(sensitive.test(forbidden.body)).toBe(false);
    const before = await store.read("sahaja");
    const recorded = before.contacts.find((p) => p.id === "kavya")!.transfers!;
    expect(recorded).toEqual([
      {
        from: "Meera Rao",
        to: "Diya Patel",
        by: "Meera Rao",
        reason: move.reason,
        at: expect.any(String),
      },
    ]);
    for (const read of [meera, owner]) {
      for (const url of [workspace, detail + "kavya"]) {
        const result = await read(url);
        expect(result.statusCode).toBe(200);
        expect(result.json().contacts).toContainEqual(
          expect.objectContaining({ id: "kavya", transfers: recorded }),
        );
      }
    }
    for (const response of [
      await diya(workspace),
      await diya(workspace),
      await diya(directory, {}),
      await diya(directory + "/context"),
      await diya(detail + "kavya"),
      await diya(detail + "kavya?page=1"),
    ]) {
      expect(response.statusCode).toBe(200);
      expect(sensitive.test(response.body)).toBe(false);
      expect(response.body.includes("Ravi Teja")).toBe(false);
    }
    const assigned = (await diya(workspace)).json();
    expect(assigned.audit).toEqual([]);
    expect(assigned.contacts).toContainEqual(
      expect.objectContaining({
        id: "kavya",
        owner: "Diya Patel",
        time: "17:00",
        status: "open",
        note: "",
      }),
    );
    const timeline = (await diya(detail + "kavya")).json().timeline;
    expect(timeline.events).toEqual([
      { label: "Assignment changed", at: recorded[0]!.at },
    ]);
    expect(await store.read("sahaja")).toEqual(before);
    const back = await meera(
      task,
      { ...move, version: 2, assigneeId: "meera" },
      "staff-private-return",
    );
    expect(back.statusCode).toBe(200);
    expect((await diya(workspace)).body.includes("Kavya")).toBe(false);
    expect((await diya(directory, { search: "Kavya" })).json().total).toBe(0);
    for (const path of ["kavya", "kavya?page=1"]) {
      const stale = await diya(detail + path);
      expect(stale.statusCode).toBe(404);
      expect(stale.body).toBe((await diya(detail + "missing")).body);
    }
    expect((await meera(task, move, key)).body).toBe(receipt.body);
    expect(
      (await store.read("sahaja")).contacts.find((p) => p.id === "kavya")!
        .transfers,
    ).toHaveLength(2);
  } finally {
    await app.close();
  }
});

it("does not copy legacy or injected fields for closed, imported and shared-phone assignments", async () => {
  const states: BusinessState[] = JSON.parse(
    await readFile(
      new URL("./fixtures/durable-stops-f04.json", import.meta.url),
      "utf8",
    ),
  );
  const state = states[0]!;
  const imported = state.contacts.find((p) => p.name === "Mona")!;
  const closed = state.contacts.find((p) => p.id === "sana")!;
  for (const person of [imported, closed]) {
    Object.assign(person, {
      assignedTo: "rep",
      owner: "Diya Patel",
      note: "staff-only",
      internalNote: "private-marker",
      protection: { history: ["private-marker"] },
      backup: "private-marker",
      transfers: [
        {
          from: "staff-only",
          to: "Diya Patel",
          by: "staff-only",
          at: "2026-12-17T13:00:00.000Z",
          reason: "Staff coverage",
        },
      ],
    });
  }
  const store = memoryStore(states);
  try {
    const api = service(
      store,
      seeds,
      simulatedCalendar,
      [...members, ...invitees],
      fixturePhones,
    );
    const rep = members.find((m) => m.id === "rep")!;
    const view = await api.workspace(rep);
    expect(view.unavailable).not.toContain("11:00");
    expect(sensitive.test(JSON.stringify(view))).toBe(false);
    expect(view.contacts.find((c) => c.id === imported.id)?.enquiry).toEqual({
      scoped: true,
      source: "csv",
      offer: "Weekend Excel",
      objective: "Fees",
      nextStep: "Review enquiry",
    });
    for (const person of [imported, closed]) {
      const item = view.contacts.find((c) => c.id === person.id)!;
      expect(item.note).toBe("");
      for (const key of [
        "internalNote",
        "transfers",
        "backup",
        "assignees",
        "phoneId",
        "assignedTo",
      ])
        expect(item).not.toHaveProperty(key);
      const viewDetail = await api.pipeline.context(rep, person.id);
      expect(sensitive.test(JSON.stringify(viewDetail))).toBe(false);
      expect(viewDetail.timeline?.events).toContainEqual({
        at: "2026-12-17T13:00:00.000Z",
        label: "Assignment changed",
      });
    }
    expect(
      (await api.workspace(members[0]!)).contacts.find(
        (c) => c.id === imported.id,
      )?.transfers,
    ).toEqual(imported.transfers);
  } finally {
    await store.close();
  }
});
