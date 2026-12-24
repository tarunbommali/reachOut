import { afterEach, describe, expect, it } from "vitest";
import { buildServer } from "../apps/api/src/server.js";
import { members, seeds } from "../packages/fixtures/src/index.js";
import { memoryStore } from "../packages/db/src/index.js";
import { service } from "@reachout/domain";
import { dispatchGate, simulatedCalendar } from "@reachout/providers";
import { parseSettings } from "../packages/config/src/index.js";

const meera = members[0]!;
function setup() {
  const store = memoryStore(seeds);
  return service(store, seeds, simulatedCalendar, members);
}
const book = {
  type: "book",
  id: "kavya",
  version: 1,
  slot: "11:00",
  result: "confirmed",
} as const;
describe("Stage A", () => {
  const handoff = {
    type: "reassign",
    id: "ravi",
    version: 1,
    assigneeId: "rep",
    reason: "Specialist review",
  } as const;
  it("transfers one review, preserves the deadline and checks access again on receipt replay", async () => {
    const s = setup();
    const rep = members[2]!;
    const original = await s.workspace(meera);
    const ravi = original.contacts.find((p) => p.id === "ravi")!;
    expect(ravi.assignees?.map((a) => a.id)).toEqual(["rep"]);
    const receipt = await s.execute(meera, "transfer", handoff);
    expect(await s.execute(meera, "transfer", handoff)).toEqual(receipt);
    const after = await s.workspace(meera);
    expect(after.contacts).toHaveLength(original.contacts.length);
    expect(after.audit).toHaveLength(1);
    expect(after.contacts.filter((p) => p.id !== "ravi")).toEqual(
      original.contacts.filter((p) => p.id !== "ravi"),
    );
    const assigned = (await s.workspace(rep)).contacts.find(
      (p) => p.id === "ravi",
    );
    expect(assigned).toMatchObject({
      owner: "Diya Patel",
      reviewDue: "16:30",
      status: "help",
      time: null,
      note: "",
    });
    expect(assigned).not.toHaveProperty("transfers");
    expect(assigned).not.toHaveProperty("backup");
    expect(after.contacts.find((p) => p.id === "ravi")).toMatchObject({
      transfers: [
        {
          from: "Meera Rao",
          to: "Diya Patel",
          by: "Meera Rao",
          reason: handoff.reason,
        },
      ],
    });
    expect(assigned).not.toHaveProperty("assignees");
    const review = { type: "review", id: "ravi", version: 2 } as const;
    await s.execute(rep, "ack", review);
    await s.execute(meera, "return", {
      ...handoff,
      version: 3,
      assigneeId: "meera",
    });
    await expect(s.execute(rep, "ack", review)).rejects.toMatchObject({
      status: 404,
    });
    expect((await s.workspace(rep)).contacts.map((p) => p.id)).toEqual([
      "sana",
    ]);
    const returned = (await s.workspace(meera)).contacts.find(
      (p) => p.id === "ravi",
    )!;
    expect(returned.transfers).toHaveLength(2);
    expect(returned).toMatchObject({
      status: "reviewed",
      reviewDue: ravi.reviewDue,
    });
  });
  it("rejects ineligible owners, unauthorized transfers and closed work without changes", async () => {
    const roster = members.map((m) => ({ ...m, active: m.id !== "rep" }));
    const s = service(memoryStore(seeds), seeds, simulatedCalendar, roster);
    for (const assigneeId of [
      "meera",
      "qa",
      "rep",
      "second",
      "ops",
      "unknown",
    ]) {
      await expect(
        s.execute(meera, "try", { ...handoff, assigneeId }),
      ).rejects.toMatchObject({ status: 409 });
    }
    for (const actor of members.slice(2)) {
      await expect(s.execute(actor, "try", handoff)).rejects.toMatchObject({
        status: actor.id === "second" ? 404 : 403,
      });
    }
    expect((await s.workspace(meera)).version).toBe(1);
    await expect(
      setup().execute(meera, "closed", {
        ...handoff,
        id: "sana",
        assigneeId: "meera",
      }),
    ).rejects.toMatchObject({ status: 409 });
  });
  it("keeps a single callback at the agreed time when the owner changes", async () => {
    const s = setup();
    await s.execute(meera, "handoff", { ...handoff, id: "kavya" });
    const current = await s.workspace(meera);
    const callbacks = current.contacts.filter((p) => p.status === "open");
    expect(callbacks).toHaveLength(3);
    expect(callbacks.filter((p) => p.id === "kavya")).toMatchObject([
      {
        owner: "Diya Patel",
        backup: "Meera Rao",
        time: "17:00",
        purposes: ["Demo"],
        booking: "none",
      },
    ]);
    const assigned = await s.workspace(members[2]!);
    expect(assigned.contacts.map((p) => p.id)).toEqual(["kavya", "sana"]);
    expect(assigned.contacts.some((p) => p.id === "ravi")).toBe(false);
  });
  it("serializes competing edits and preserves a held demo, stop and callback details", async () => {
    const s = setup();
    await s.execute(meera, "book", { ...book, result: "timeout" });
    await s.execute(meera, "stop", { type: "stop", id: "ravi", version: 2 });
    const transfer = { ...handoff, id: "kavya", version: 3 };
    const results = await Promise.allSettled([
      s.execute(meera, "a", transfer),
      s.execute(members[1]!, "b", transfer),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(results.find((r) => r.status === "rejected")).toMatchObject({
      reason: { status: 409 },
    });
    const state = await s.workspace(meera);
    expect(state.version).toBe(4);
    expect(state.contacts[0]).toMatchObject({
      owner: "Diya Patel",
      status: "stopped",
      stopped: true,
      time: "17:00",
      purposes: ["Demo"],
      booking: "pending",
      slot: "11:00",
    });
    expect(state.unavailable).toEqual(["11:00"]);
  });
  it("resolves only the agreed purpose and deduplicates exact retries", async () => {
    const s = setup();
    const receipt = await s.execute(meera, "a", book);
    expect(await s.execute(meera, "a", book)).toEqual(receipt);
    expect(
      (await s.workspace(meera)).contacts.filter((p) => p.status === "open"),
    ).toHaveLength(2);
    await expect(
      s.execute(meera, "a", { ...book, slot: "15:00" }),
    ).rejects.toMatchObject({ status: 409 });
    await s.execute(meera, "b", {
      type: "restart",
      scenario: "both",
      version: 2,
    });
    await s.execute(meera, "c", { ...book, version: 3 });
    const state = await s.workspace(meera);
    expect(state.contacts[0]).toMatchObject({
      status: "open",
      purposes: ["Fees"],
      time: "17:00",
      booking: "confirmed",
    });
    expect(state.contacts.filter((p) => p.status === "open")).toHaveLength(3);
  });
  it("holds an uncertain slot, rejects competing bookings and never reopens a stopped number", async () => {
    const s = setup();
    await s.execute(meera, "a", { ...book, result: "timeout" });
    await expect(
      s.execute(meera, "b", { ...book, id: "imran", version: 2 }),
    ).rejects.toMatchObject({ status: 409 });
    await s.execute(meera, "c", { type: "stop", id: "ravi", version: 1 });
    await s.execute(meera, "d", { type: "reconcile", id: "kavya", version: 3 });
    const { contacts } = await s.workspace(meera);
    expect(contacts[0]).toMatchObject({
      status: "stopped",
      booking: "confirmed",
      stopped: true,
    });
    expect(contacts.find((p) => p.id === "ravi")?.stopped).toBe(true);
    expect((await s.workspace(members[4]!)).contacts[0]?.stopped).toBe(false);
  });
  it("prevents stale changes and cross-business or role access", async () => {
    const s = setup();
    await s.execute(meera, "a", {
      type: "reschedule",
      id: "kavya",
      version: 1,
      time: "18:00",
    });
    await expect(s.execute(meera, "b", book)).rejects.toMatchObject({
      status: 409,
    });
    for (const user of members.slice(2))
      await expect(s.execute(user, "x", book)).rejects.toMatchObject({
        status: expect.any(Number),
      });
    expect((await s.workspace(members[2]!)).contacts.map((c) => c.id)).toEqual([
      "sana",
    ]);
    expect((await s.workspace(members[3]!)).contacts).toEqual([]);
    expect((await s.workspace(members[5]!)).company).toBeNull();
    expect((await s.workspace(meera)).billing).toBeNull();
    expect((await s.workspace(members[1]!)).billing?.reserved).toBe(80);
  });
  it("starts closed and rejects live, invalid or external configuration", () => {
    expect(dispatchGate.canClaimCalls).toBe(false);
    for (const env of [
      { LIVE_OUTBOUND_ENABLED: "true" },
      { COLD_CALLING_ENABLED: "true" },
      { VOICE_PROVIDER: "live" },
      { DB_API_POOL_MAX: "3" },
      { DATABASE_URL: "postgres://external.example/reachout_local" },
      { APP_ENV: "production" },
    ])
      expect(() => parseSettings(env)).toThrow();
  });
});
describe("Fastify contracts", () => {
  let app: Awaited<ReturnType<typeof buildServer>>;
  afterEach(async () => {
    await app.close();
  });
  it("requires a session, reason, revision and request key for task transfers", async () => {
    app = await buildServer(memoryStore(seeds));
    const login = await app.inject({
      method: "POST",
      url: "/v1/demo/session",
      payload: { accountId: "meera" },
    });
    const authorization = "Bearer " + login.json().token;
    const payload = { version: 1, reason: "Shift change", assigneeId: "rep" };
    const req = {
      method: "PATCH",
      url: "/v1/demo/tasks/ravi",
      headers: { authorization, "idempotency-key": "assign-01" },
      payload,
    } as const;
    expect(
      (
        await app.inject({
          ...req,
          headers: { "idempotency-key": "assign-01" },
        })
      ).statusCode,
    ).toBe(403);
    expect(
      (await app.inject({ ...req, headers: { authorization } })).statusCode,
    ).toBe(422);
    for (const invalid of [
      { reason: "" },
      { version: undefined },
      { businessId: "nava" },
    ]) {
      expect(
        (await app.inject({ ...req, payload: { ...payload, ...invalid } }))
          .statusCode,
      ).toBe(422);
    }
    const result = await app.inject(req);
    expect(result.statusCode).toBe(200);
    expect((await app.inject(req)).body).toEqual(result.body);
    expect(
      (
        await app.inject({
          ...req,
          payload: { ...payload, reason: "Language support" },
        })
      ).statusCode,
    ).toBe(409);
    const spec = (await app.inject("/v1/openapi.json")).json();
    expect(spec.paths["/v1/demo/tasks/{id}"].patch.operationId).toBe(
      "reassignDemoTask",
    );
  });
  it("validates requests and scopes reads to the staff session", async () => {
    app = await buildServer(memoryStore(seeds));
    expect((await app.inject("/v1/workspace")).statusCode).toBe(403);
    const login = await app.inject({
      method: "POST",
      url: "/v1/demo/session",
      payload: { accountId: "meera" },
    });
    expect(login.statusCode).toBe(200);
    const headers = { authorization: "Bearer " + login.json().token };
    const read = await app.inject({ url: "/v1/workspace", headers });
    expect(read.json().contacts).toHaveLength(7);
    expect(read.body).not.toContain("phoneId");
    const req = {
      method: "POST",
      url: "/v1/demo/actions",
      payload: book,
      headers,
    } as const;
    expect((await app.inject(req)).statusCode).toBe(422);
    const permitted = {
      ...req,
      headers: { ...headers, "idempotency-key": "receipt-01" },
    };
    expect(
      (
        await app.inject({
          ...permitted,
          payload: { ...book, businessId: "nava" },
        })
      ).statusCode,
    ).toBe(422);
    expect((await app.inject(permitted)).statusCode).toBe(200);
    expect((await app.inject("/v1/openapi.json")).json().openapi).toBe("3.1.0");
    await app.inject({ method: "DELETE", url: "/v1/demo/session", headers });
    expect(
      (await app.inject({ url: "/v1/workspace", headers })).statusCode,
    ).toBe(403);
  });
});
