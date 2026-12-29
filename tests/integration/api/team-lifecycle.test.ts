import { afterEach, expect, it, vi } from "vitest";
import {
  api,
  getActiveSessionToken,
  setActiveSessionToken,
} from "../../../frontend/src/shared/api/client.js";
import { ACCESS_CHANGED } from "@reachout/contracts";
import { service, type BusinessState } from "@reachout/domain";
import { seeds, invitees, members } from "../../fixtures/businesses.js";
import { domainStore } from "../../helpers/domain-store.js";
import { businessServer } from "../../helpers/business-server.js";

afterEach(() => {
  vi.unstubAllGlobals();
  setActiveSessionToken(null);
});

it("TC-F13.4-01 discards a successful private response after an account switch", async () => {
  let finish!: (response: Response) => void;
  vi.stubGlobal(
    "fetch",
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      }),
  );
  const dispatchEvent = vi.fn();
  vi.stubGlobal("window", { dispatchEvent });
  setActiveSessionToken("previous");
  const pending = api.customerTask(
    "tasks",
    "12345678-1234-4123-8123-123456789abc",
    new AbortController().signal,
  );
  setActiveSessionToken("current");
  finish(Response.json({ privateNote: "Previous business only" }));
  await expect(pending).rejects.toMatchObject({
    status: 403,
    message: ACCESS_CHANGED,
  });
  expect(getActiveSessionToken()).toBe("current");
  expect(dispatchEvent).not.toHaveBeenCalled();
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
    const pending = api.me();
    setActiveSessionToken("next");
    release(Response.json({ message: ACCESS_CHANGED }, { status }));
    await expect(pending).rejects.toMatchObject({ status: 403 });
    expect(dispatchEvent).not.toHaveBeenCalled();
    expect(getActiveSessionToken()).toBe("next");
  },
);
function setup(data: BusinessState[] = seeds) {
  const store = domainStore(data);
  const domain = service(
    store,
    seeds,
    structuredClone([...members, ...invitees]),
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
it("requires a valid session and CSRF proof and rejects a removed session after rejoining", async () => {
  const app = await businessServer();
  const { team } = service(
    app.storage,
    seeds,
    structuredClone([...members, ...invitees]),
  );
  try {
    const login = await app.login("meera");
    expect(login.statusCode).toBe(200);
    const header = String(login.headers["set-cookie"]);
    expect(header).toContain("HttpOnly");
    expect(header).toContain("SameSite=Lax");
    const proof = login.cookies.map((c) => c.name + "=" + c.value).join("; ");
    const token = login.cookies.find(
      (c) => c.name === "reachout_access",
    )!.value;
    expect(login.body).not.toContain(token);
    const resume = (cookie: string) =>
      app.inject({ url: "/v1/auth/me", headers: { cookie } });
    expect((await resume("")).statusCode).toBe(401);
    expect((await resume(proof)).statusCode).toBe(200);
    expect(
      (
        await app.inject({
          url: "/v1/auth/logout",
          method: "POST",
          headers: { cookie: proof },
        })
      ).statusCode,
    ).toBe(403);
    await team.change(owner, "remove-staff", {
      type: "emergency",
      version: 1,
      memberId: "meera",
      reason: "Access concern",
    });
    expect((await resume(proof)).statusCode).toBe(403);
    const issued = await app.inject({
      url: "/v1/team/invitations",
      method: "POST",
      headers: {
        ...(await app.signIn("owner")),
        "idempotency-key": "invite-again",
      },
      payload: { memberId: "meera", role: "manager", version: 2 },
    });
    expect(issued.statusCode).toBe(201);
    const accepted = await app.inject({
      url: "/v1/team/invitations/accept",
      method: "POST",
      headers: { "idempotency-key": "accept-again" },
      payload: {
        ...app.credentials("meera"),
        invitationId: issued.json().invitationId,
      },
    });
    expect(accepted.statusCode).toBe(200);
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
          url: "/v1/enquiries",
          headers: { authorization: "Bearer " + token },
        })
      ).statusCode,
    ).toBe(403);
  } finally {
    await app.close();
  }
});
it("initializes a new team on successful write only and refuses malformed or empty rosters", async () => {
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
it("rechecks coverage under lock and preserves staff recovery after reopening the business", async () => {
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
  const reopened = setup([
    await store.read("sahaja"),
    await store.read("nava"),
  ]);
  expect((await reopened.team.view(owner)).recovery).toHaveLength(4);
  expect((await reopened.team.view(owner)).history).toHaveLength(2);
  await expect(reopened.domain.workspace(manager)).rejects.toMatchObject({
    status: 403,
  });
  await reopened.store.close();
  expect((await team.view(owner)).recovery).toHaveLength(4);
  expect((await team.view(owner)).history).toHaveLength(2);
  await expect(domain.workspace(manager)).rejects.toMatchObject({
    status: 403,
  });
  expect(await store.read("nava")).toEqual(seeds[1]);
});
