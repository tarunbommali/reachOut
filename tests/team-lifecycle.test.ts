import { afterEach, expect, it, vi } from "vitest";
import {
  api,
  getActiveSessionToken,
  setActiveSessionToken,
} from "../apps/web/src/shared/api/client.js";
import { ACCESS_CHANGED } from "@reachout/contracts";
import { service, type BusinessState } from "@reachout/domain";
import { seeds, fixturePhones, invitees, members } from "@reachout/fixtures";
import { memoryStore } from "@reachout/db";
import { simulatedCalendar } from "@reachout/providers";
import { buildServer } from "../apps/api/src/server.js";

afterEach(() => {
  vi.unstubAllGlobals();
  setActiveSessionToken(null);
});

it.each([401, 403])(
  "ignores a late %i from a previous account without clearing the active token",
  async (status) => {
    let release!: (response: Response) => void;
    vi.stubGlobal(
      "fetch",
      () =>
        new Promise<Response>((resolve) => {
          release = resolve;
        }),
    );
    const dispatchEvent = vi.fn();
    vi.stubGlobal("window", { dispatchEvent });
    setActiveSessionToken("first");
    const pending = api.access("first");
    setActiveSessionToken("next");
    release(Response.json({ message: ACCESS_CHANGED }, { status }));
    await expect(pending).rejects.toMatchObject({ status: 403 });
    expect(dispatchEvent).not.toHaveBeenCalled();
    expect(getActiveSessionToken()).toBe("next");
  },
);
function setup(data: BusinessState[] = seeds) {
  const store = memoryStore(data);
  const domain = service(
    store,
    seeds,
    simulatedCalendar,
    structuredClone([...members, ...invitees]),
    fixturePhones,
  );
  return { store, domain, team: domain.team };
}
const owner = members[1]!;
const manager = members[0]!;
const invitation = {
  type: "invite",
  memberId: "tara",
  role: "representative",
  version: 1,
} as const;
it("requires both parts of a live, current per-tab session after reload", async () => {
  const { store, team } = setup();
  const app = await buildServer(store);
  try {
    const login = await app.inject({
      url: "/v1/demo/session",
      method: "POST",
      payload: { accountId: "meera" },
    });
    const { tabId, token } = login.json();
    const header = String(login.headers["set-cookie"]);
    expect(
      header.includes("HttpOnly") && header.includes("SameSite=Strict"),
    ).toBe(true);
    expect(header.includes(token)).toBe(false);
    const resume = (cookie: string) =>
      app.inject({
        url: "/v1/demo/session",
        headers: { cookie, "x-demo-tab": tabId },
      });
    expect((await resume("")).statusCode).toBe(403);
    const proof = header.split(";")[0]!;
    expect((await resume(proof)).statusCode).toBe(200);
    await team.change(owner, "remove-staff", {
      type: "emergency",
      version: 1,
      memberId: "meera",
      reason: "Access concern",
    });
    expect((await resume(proof)).statusCode).toBe(403);
    await team.change(owner, "invite-again", {
      ...invitation,
      memberId: "meera",
      role: "manager",
      version: 2,
    });
    const recipient = (await team.identities("meera"))[0]!;
    await team.accept(
      recipient.member,
      "accept-again",
      recipient.invitation!.id,
    );
    await expect(
      team.change(owner, "stale-emergency", {
        type: "emergency",
        version: 1,
        memberId: "meera",
        reason: "Access concern",
      }),
    ).rejects.toMatchObject({ status: 409 });
    expect((await resume(proof)).statusCode).toBe(403);
    expect(
      (
        await app.inject({
          url: "/v1/workspace",
          headers: { authorization: "Bearer " + token },
        })
      ).statusCode,
    ).toBe(403);
  } finally {
    await app.close();
  }
});
it("initializes a legacy team on successful write only and refuses malformed or empty rosters", async () => {
  const { team, store } = setup();
  expect((await team.view(owner)).active).toHaveLength(4);
  expect((await store.read("sahaja")).team).toBeUndefined();
  await team.change(owner, "one-invite", invitation);
  expect((await setup().team.view(owner)).pending).toHaveLength(0);
  expect((await store.read("sahaja")).team?.schema).toEqual(1);
  for (const team of [
    null,
    { schema: 1, members: [], invitations: [], history: [] },
  ]) {
    const state = { ...seeds[0]!, team } as BusinessState;
    await expect(setup([state]).domain.workspace(manager)).rejects.toThrow();
  }
});
it.each([true, false])(
  "serializes acceptance and withdrawal, recipient first %s",
  async (first) => {
    const { team } = setup();
    const result = await team.change(owner, "one-invite", invitation);
    expect(await team.change(owner, "one-invite", invitation)).toEqual(result);
    await expect(
      team.change(owner, "one-invite", { ...invitation, role: "manager" }),
    ).rejects.toMatchObject({ status: 409 });
    const recipient = (await team.identities("tara"))[0]!;
    const id = recipient.invitation!.id;
    const calls = [
      () => team.accept(recipient.member, "accepted", id),
      () =>
        team.change(owner, "withdrawn", {
          type: "withdraw",
          version: 2,
          invitationId: id,
        }),
    ];
    const outcomes = await Promise.allSettled(
      (first ? calls : calls.reverse()).map((f) => f()),
    );
    expect(outcomes.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const final = await team.view(owner);
    expect(final.active.some((m) => m.id === "tara")).toBe(first);
    expect(final.pending).toHaveLength(0);
    expect(final.history).toHaveLength(2);
    expect(JSON.stringify(final.history)).not.toMatch(
      /Anil|Tara|sahaja|withdrawn-key/,
    );
  },
);
it("rechecks coverage under lock and preserves staff recovery across a scenario reset", async () => {
  const { domain, store, team } = setup();
  const action = {
    type: "changeRole",
    role: "reviewer",
    memberId: "meera",
    version: 1,
    reason: "Responsibilities changed",
    successorId: "rep",
  } as const;
  await domain.execute(manager, "handoff", {
    type: "reassign",
    id: "kavya",
    version: 1,
    assigneeId: "rep",
    reason: "Shift change",
  });
  await expect(team.change(owner, "stale", action)).rejects.toMatchObject({
    status: 409,
  });
  await team.change(owner, "demote", { ...action, version: 2 });
  await team.change(owner, "emergency", {
    type: "emergency",
    memberId: "rep",
    version: 3,
    reason: "Access concern",
  });
  expect((await team.view(owner)).recovery).toHaveLength(4);
  await domain.execute(owner, "reset", {
    type: "restart",
    version: 4,
    scenario: "demo",
  });
  expect((await team.view(owner)).recovery).toHaveLength(4);
  expect((await team.view(owner)).history).toHaveLength(2);
  await expect(domain.workspace(manager)).rejects.toMatchObject({
    status: 403,
  });
  expect(await store.read("nava")).toEqual(seeds[1]);
});
