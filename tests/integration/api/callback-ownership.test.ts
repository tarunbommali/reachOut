import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import type { TeamView } from "@reachout/contracts";
import { businessServer } from "../../helpers/business-server.js";
import { seeds } from "../../fixtures/businesses.js";
import { workCounts } from "../../../apps/web/src/shared/lib/contact.js";

const dueAt = "2024-12-20T15:45:00.000Z";
const callback = {
  name: "Private customer",
  purpose: "Follow up",
  phoneLast4: "3421",
  dueAt,
  privateNote: "Supervisor only",
  assigneeId: "rep",
};
async function setup(withContacts = false) {
  const app = await businessServer(
    withContacts ? seeds : seeds.map((s) => ({ ...s, contacts: [] })),
  );
  const owner = await app.signIn("owner");
  const rep = await app.signIn("rep");
  const manager = await app.signIn("meera");
  async function send(
    path: string,
    body?: object,
    code = 200,
    auth = owner,
    method: "GET" | "POST" | "PATCH" = body ? "POST" : "GET",
    key: string = randomUUID(),
  ) {
    const r = await app.inject({
      method,
      url: "/v1/" + path,
      payload: body,
      headers: { ...auth, "idempotency-key": key },
    });
    expect(
      r.statusCode,
      path + " " + (r.statusCode === code ? "" : r.body),
    ).toBe(code);
    return r.json();
  }
  const team = (): Promise<TeamView> => send("team/access");
  const change = async (action: object, status = 200) =>
    send(
      "team/access",
      {
        version: (await team()).version,
        reason: "Access concern",
        memberId: "rep",
        ...action,
      },
      status,
    );
  const create = async () => "tasks/" + (await send("tasks", callback, 201)).id;
  return { app, send, rep, owner, manager, team, change, create };
}
it("TC-F01.3-03 and TC-F06.2-02 reject reviewers, foreign members and invalid replacements without partial writes", async () => {
  const { app, send, create, rep, change, team } = await setup();
  try {
    const path = await create();
    const before = await team();
    expect(
      (await send(path)).assignees.map((v: { id: string }) => v.id),
    ).toEqual(["meera"]);
    expect(await send("team/members")).toContainEqual(
      expect.objectContaining({ membershipId: "qa", reviewOnly: true }),
    );
    for (const assigneeId of ["qa", "second", "owner", "tara"]) {
      await send("tasks", { ...callback, assigneeId }, 409);
      await send(
        path,
        { assigneeId, reason: "Shift change", expected_version: 1 },
        409,
        undefined,
        "PATCH",
      );
      await change({ type: "remove", successorId: assigneeId }, 409);
      await send(
        "team/members/rep",
        { status: "deactivated", successorId: assigneeId },
        409,
        undefined,
        "PATCH",
      );
    }
    await change({ type: "remove" }, 409);
    await change({ type: "changeRole", role: "reviewer" }, 409);
    expect(await team()).toEqual(before);
    expect(await send("tasks")).toHaveLength(1);
    expect(await send(path, undefined, 200, rep)).toMatchObject({
      dueAt,
      version: 1,
    });
    expect(await send(path + "/history")).toEqual([]);
  } finally {
    await app.close();
  }
}, 60000);
it.each(["access", "members"])(
  "TC-F01.3-04 and TC-F06.2-01 %s moves open callbacks and enquiries together and revokes the old login",
  async (route) => {
    const { app, send, manager, team, rep } = await setup(true);
    try {
      const path =
        "tasks/" +
        (await send("tasks", { ...callback, assigneeId: "meera" }, 201)).id;
      const view = await team();
      const items = view.active.find((m) => m.id === "meera")!.work;
      expect(items.length).toBeGreaterThan(1);
      expect(
        items.some((item) => item.type === "Callback" && item.overdue),
      ).toBe(true);
      if (route === "access") {
        const body = {
          version: view.version,
          type: "remove",
          reason: "Staff departure",
          memberId: "meera",
          successorId: "rep",
        };
        const key = randomUUID();
        const receipt = await send(
          "team/access",
          body,
          200,
          undefined,
          "POST",
          key,
        );
        expect(
          await send("team/access", body, 200, undefined, "POST", key),
        ).toEqual(receipt);
      } else
        await send(
          "team/members/meera",
          { status: "deactivated", successorId: "rep" },
          200,
          undefined,
          "PATCH",
        );
      expect((await team()).active.find((m) => m.id === "rep")!.work).toEqual(
        expect.arrayContaining(items),
      );
      await send(path, undefined, 403, manager);
      expect(await send(path, undefined, 200, rep)).toMatchObject({
        dueAt,
        version: 2,
        owner: "Diya Patel",
      });
      expect(await send(path + "/history")).toEqual([
        expect.objectContaining({
          from: "Meera Rao",
          to: "Diya Patel",
          reason: "Staff coverage",
        }),
      ]);
      expect(
        JSON.stringify(await send("leads/records/kavya", undefined, 200, rep)),
      ).not.toMatch(/Meera|Staff coverage|Supervisor only/);
    } finally {
      await app.close();
    }
  },
  60000,
);
it.each([true, false])(
  "TC-F06.2-03 emergency prioritizes an eligible backup (%s) and otherwise requires owner recovery",
  async (backup) => {
    const { app, send, create, rep, team, change, manager } = await setup();
    try {
      if (!backup)
        await app.pg.query(
          "update memberships set backup_id='qa' where id='rep'",
        );
      const path = await create();
      await change({ type: "emergency" });
      await send(path, undefined, 403, rep);
      const view = await team();
      expect(view.recovery).toHaveLength(backup ? 0 : 1);
      if (!backup) {
        expect(await send(path)).toMatchObject({
          inRecovery: true,
          owner: "Staff recovery",
          assignees: [],
          dueAt,
        });
        await send(
          path,
          { assigneeId: "meera", expected_version: 2, reason: "Shift change" },
          409,
          undefined,
          "PATCH",
        );
        const recovery = {
          type: "recover",
          version: view.version,
          successorId: "meera",
        };
        await send("team/access", recovery, 403, manager);
        await send("team/access", recovery);
        expect((await team()).recovery).toEqual([]);
      }
      expect(await send(path)).toMatchObject({
        version: backup ? 2 : 3,
        owner: "Meera Rao",
        dueAt,
      });
      expect(await send(path + "/history")).toHaveLength(backup ? 1 : 2);
    } finally {
      await app.close();
    }
  },
  60000,
);
it("TC-F06.3-02 a transfer and removal serialize to one handoff with the original deadline", async () => {
  const { app, send, create, team, manager, owner } = await setup();
  try {
    const path = await create();
    const v = (await team()).version;
    const responses = await Promise.all([
      app.inject({
        method: "PATCH",
        url: "/v1/" + path,
        headers: { ...manager, "idempotency-key": randomUUID() },
        payload: {
          assigneeId: "meera",
          expected_version: 1,
          reason: "Shift change",
        },
      }),
      app.inject({
        method: "POST",
        url: "/v1/team/access",
        headers: { ...owner, "idempotency-key": randomUUID() },
        payload: {
          type: "remove",
          version: v,
          reason: "Staff departure",
          memberId: "rep",
          successorId: "meera",
        },
      }),
    ]);
    expect(responses.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    if (responses[1]!.statusCode === 409)
      await send(
        "team/members/rep",
        { status: "deactivated" },
        200,
        undefined,
        "PATCH",
      );
    expect(await send(path)).toMatchObject({
      version: 2,
      owner: "Meera Rao",
      dueAt,
    });
    expect(await send(path + "/history")).toHaveLength(1);
    expect((await team()).active.map((m) => m.id)).not.toContain("rep");
  } finally {
    await app.close();
  }
}, 60000);
it("TC-F04.3-01 a shared phone never grants access to another enquiry or its private history", async () => {
  const state = structuredClone(seeds);
  const contacts = state[0]!.contacts;
  const a = contacts.find((p) => p.id === "kavya")!,
    b = contacts.find((p) => p.id === "ravi")!;
  expect(a.phoneId).toBe(b.phoneId);
  a.assignedTo = "rep";
  a.owner = "Diya Patel";
  b.note = "Hidden sibling enquiry";
  const app = await businessServer(state);
  try {
    const headers = await app.signIn("rep");
    const context = await app.inject({ url: "/v1/leads/context", headers });
    expect(context.statusCode).toBe(200);
    expect(context.json().contacts).toEqual([]);
    const search = await app.inject({
      url: "/v1/leads/search",
      headers,
      method: "POST",
      payload: { search: "Ravi Teja" },
    });
    expect(search.statusCode).toBe(200);
    expect(search.json()).toMatchObject({ rows: [], total: 0 });
    for (const url of ["/v1/enquiries", "/v1/leads/records/kavya"]) {
      const r = await app.inject({ url, headers });
      expect(r.statusCode).toBe(200);
      expect(r.body).toContain("Kavya Reddy");
      expect(r.body).not.toMatch(/Ravi Teja|Hidden sibling enquiry|Meera Rao/);
    }
    const denied = await app.inject({ url: "/v1/leads/records/ravi", headers });
    expect(denied.statusCode).toBe(404);
    expect(denied.body).not.toContain(b.note);
  } finally {
    await app.close();
  }
}, 60000);
it("TC-F06.1-02 business midnight changes today's count without resetting overdue work", () => {
  const tasks = [
    { dueAt: "2026-12-31T18:29:00Z" },
    { dueAt: "2026-12-31T18:30:00Z" },
    { dueAt: "2026-12-31T18:31:00Z" },
  ];
  const midnight = new Date("2026-12-31T18:30:00Z");
  expect(workCounts([], tasks, "Asia/Kolkata", midnight)).toEqual({
    due: 2,
    overdue: 1,
  });
  expect(workCounts([], tasks, "UTC", midnight)).toEqual({
    due: 3,
    overdue: 1,
  });
  expect(
    workCounts([], tasks, "Asia/Kolkata", new Date(midnight.getTime() - 1)),
  ).toEqual({ due: 1, overdue: 1 });
});
