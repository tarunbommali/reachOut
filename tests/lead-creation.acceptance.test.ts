import { afterEach, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { buildServer } from "../apps/api/src/server.js";
import { memoryStore } from "../packages/db/src/index.js";
import { seeds } from "../packages/fixtures/src/index.js";
import type { Workspace, LeadPreview } from "@reachout/contracts";

type App = Awaited<ReturnType<typeof buildServer>>;
const servers: App[] = [];
async function setup(fixtures = seeds) {
  const app = await buildServer(memoryStore(fixtures));
  servers.push(app);
  return app;
}
afterEach(async () => {
  for (const app of servers.splice(0)) await app.close();
});

const create = "/v1/demo/leads";
const preview = create + "/preview";
const draft = {
  name: "మేఘన",
  phone: "9000000876",
  language: "Telugu",
  objective: "Demo",
};
const alternate = "+91 90000-00876";
const different = "9000001876";
const first = { ...draft, version: 1, decision: "new", reviewedIds: [] };

async function login(app: App, accountId = "meera") {
  const response = await app.inject({
    method: "POST",
    url: "/v1/demo/session",
    payload: { accountId },
  });
  expect(response.statusCode).toBe(200);
  return { authorization: "Bearer " + response.json().token };
}
type Auth = Awaited<ReturnType<typeof login>>;
function masked(body: string) {
  // Keep synthetic numbers out of failure output as well as responses.
  expect(/90000[ -]?0[01]\d{3}|phoneId/.test(body)).toBe(false);
}
async function read(app: App, headers: Auth): Promise<Workspace> {
  const response = await app.inject({ url: "/v1/workspace", headers });
  expect(response.statusCode).toBe(200);
  masked(response.body);
  return response.json();
}
async function post(
  app: App,
  auth: Auth | undefined,
  url: string,
  payload: object,
  key: string = randomUUID(),
) {
  const response = await app.inject({
    method: "POST",
    url,
    payload,
    headers: {
      ...auth,
      ...(url === preview ? {} : { "idempotency-key": key }),
    },
  });
  masked(response.body);
  return response;
}

it("A1–A2: checks match and write authority before returning any result", async () => {
  const app = await setup();
  const manager = await login(app);
  const original = await read(app, manager);
  const expired = await login(app);
  await app.inject({
    method: "DELETE",
    url: "/v1/demo/session",
    headers: expired,
  });
  for (const actor of [
    undefined,
    expired,
    ...(await Promise.all(
      ["owner", "rep", "qa", "ops"].map((id) => login(app, id)),
    )),
  ]) {
    expect((await post(app, actor, preview, draft)).statusCode).toBe(403);
    expect((await post(app, actor, create, first)).statusCode).toBe(403);
  }
  for (const invalid of [
    { name: "  " },
    { language: "English" },
    { objective: null },
    { phone: "90000" },
    { phone: "90000008765" },
    { phone: "900000087x" },
    { phone: "+1 9000000876" },
    { phone: "9000002876" },
    { businessId: "nava" },
    { owner: "second" },
  ]) {
    expect(
      (await post(app, manager, preview, { ...draft, ...invalid })).statusCode,
    ).toBe(422);
    expect(
      (await post(app, manager, create, { ...first, ...invalid })).statusCode,
    ).toBe(422);
  }
  expect(await read(app, manager)).toEqual(original);
});

it("A1: missing current offer blocks matching and saving without any write", async () => {
  const fixtures = structuredClone(seeds);
  fixtures.find((s) => s.company.id === "sahaja")!.company.offer = "";
  const app = await setup(fixtures);
  const manager = await login(app);
  const before = await read(app, manager);
  const lookup = await post(app, manager, preview, draft);
  expect(lookup.statusCode).toBe(409);
  expect(lookup.json()).not.toHaveProperty("matches");
  expect((await post(app, manager, create, first)).statusCode).toBe(409);
  expect(await read(app, manager)).toEqual(before);
});

it("A1, A4: saves an attributed enquiry with no scheduled work or usage change", async () => {
  const app = await setup();
  const manager = await login(app);
  const owner = await login(app, "owner");
  const before = await read(app, owner);
  const start = Date.now();
  const response = await post(app, manager, create, first);
  expect(response.statusCode).toBe(201);
  const id = response.json().contactId;
  const saved = await read(app, await login(app));
  const person = saved.contacts.find((c) => c.id === id);
  expect(person).toMatchObject({
    name: draft.name,
    language: "Telugu",
    owner: "Meera Rao",
    status: "new",
    time: null,
    booking: "none",
    slot: null,
    purposes: [],
    stopped: false,
    enquiry: {
      source: "manual",
      offer: "Weekend Excel",
      objective: "Demo",
      originalOwner: "Meera Rao",
      nextStep: "Review enquiry",
    },
  });
  expect(Date.parse(person!.enquiry!.createdAt)).toBeGreaterThanOrEqual(start);
  expect(Date.parse(person!.enquiry!.createdAt)).toBeLessThanOrEqual(
    Date.now(),
  );
  expect(saved.contacts.filter((c) => c.id !== id)).toEqual(before.contacts);
  expect(saved.unavailable).toEqual(before.unavailable);
  expect((await read(app, owner)).billing).toEqual(before.billing);
  expect(
    (await read(app, await login(app, "rep"))).contacts.some(
      (c) => c.id === id,
    ),
  ).toBe(false);
  for (const action of [
    { type: "reschedule", time: "18:00" },
    { type: "book", slot: "11:00", result: "confirmed" },
  ]) {
    expect(
      (
        await post(app, manager, "/v1/demo/actions", {
          ...action,
          version: saved.version,
          id,
        })
      ).statusCode,
    ).toBe(409);
  }
  expect(await read(app, manager)).toEqual(saved);
  expect((await app.inject("/health")).json()).toMatchObject({
    live: false,
    dispatch: "CLOSED",
  });
});

it("A2–A4: equivalent phones share a stop, never an identity, suffix match or other tenant's history", async () => {
  const app = await setup();
  const manager = await login(app);
  const arun = await login(app, "second");
  const household = {
    ...draft,
    name: "अनया",
    language: "Hindi",
    objective: "Fees",
    phone: alternate,
  };
  async function check(
    input: typeof draft,
    auth = manager,
  ): Promise<LeadPreview> {
    const result = await post(app, auth, preview, input);
    expect(result.statusCode).toBe(200);
    return result.json();
  }
  async function save(input: typeof draft, auth = manager) {
    const { matches, version } = await check(input, auth);
    const response = await post(app, auth, create, {
      ...input,
      version,
      decision: matches.length ? "distinct" : "new",
      reviewedIds: matches.map((m) => m.id),
    });
    expect(response.statusCode).toBe(201);
    return response.json().contactId as string;
  }
  const a = await save(draft);
  const match = await check(household);
  expect(match.matches).toMatchObject([{ id: a, sameName: false }]);
  expect(
    (
      await post(app, manager, create, {
        ...first,
        ...household,
        version: match.version,
      })
    ).statusCode,
  ).toBe(409);
  const b = await save(household);
  const suffix = { ...draft, phone: different, name: "Nira" };
  expect(await check(suffix)).toMatchObject({
    matches: [],
    number: match.number,
  });
  const q = await save(suffix);
  expect(await check(household, arun)).toMatchObject({
    matches: [],
    stopped: false,
  });
  await save(household, arun);
  const other = await read(app, arun);
  const prior = await read(app, manager);
  const byId = (w: Workspace, id: string) =>
    w.contacts.find((c) => c.id === id)!;
  expect(byId(prior, a).enquiry!.id).not.toBe(byId(prior, b).enquiry!.id);
  expect(byId(prior, b)).toMatchObject({
    language: "Hindi",
    enquiry: { objective: "Fees" },
  });
  const third = { ...household, name: "Mira" };
  const stale = await check(third);
  expect(
    (
      await post(app, manager, "/v1/demo/actions", {
        type: "stop",
        version: prior.version,
        id: a,
      })
    ).statusCode,
  ).toBe(200);
  expect(
    (
      await post(app, manager, create, {
        ...third,
        version: stale.version,
        decision: "distinct",
        reviewedIds: stale.matches.map((m) => m.id),
      })
    ).statusCode,
  ).toBe(409);
  expect((await check(third)).stopped).toBe(true);
  const c = await save(third);
  const seeded = await save({ ...draft, name: "Tara", phone: "9000000023" });
  const after = await read(app, manager);
  for (const id of [a, b, c, seeded])
    expect(byId(after, id).stopped).toBe(true);
  expect(byId(after, q)).toEqual(byId(prior, q));
  expect(byId(after, b).enquiry).toEqual(byId(prior, b).enquiry);
  expect(await read(app, arun)).toEqual(other);
  expect(await check(household, arun)).toMatchObject({
    stopped: false,
    matches: [{ name: household.name }],
  });
});

it("A3, A5: concurrent retries, lost replies and competing new requests commit exactly once", async () => {
  const app = await setup();
  const one = await login(app);
  const two = await login(app);
  const key = randomUUID();
  const before = await read(app, one);
  const pair = await Promise.all(
    [one, two].map((auth) => post(app, auth, create, first, key)),
  );
  expect(pair.map((r) => r.statusCode)).toEqual([201, 201]);
  expect(pair[0]!.json()).toEqual(pair[1]!.json());
  const replay = await post(app, two, create, first, key);
  expect(replay.json()).toEqual(pair[0]!.json());
  expect(
    (await post(app, two, create, { ...first, objective: "Fees" }, key))
      .statusCode,
  ).toBe(409);
  await app.inject({ method: "DELETE", url: "/v1/demo/session", headers: one });
  expect((await post(app, one, create, first, key)).statusCode).toBe(403);

  const after = await read(app, two);
  expect(after.version).toBe(before.version + 1);
  expect(after.audit).toHaveLength(before.audit.length + 1);
  expect(after.contacts).toHaveLength(before.contacts.length + 1);
  const competing = {
    ...first,
    version: after.version,
    name: "Indu",
    phone: different,
  };
  const race = await Promise.all(
    [two, await login(app)].map((auth) => post(app, auth, create, competing)),
  );
  expect(race.map((r) => r.statusCode).sort()).toEqual([201, 409]);
  const winner = race.find((r) => r.statusCode === 201)!.json();
  const latest = await read(app, two);
  expect(latest.audit).toHaveLength(after.audit.length + 1);
  expect(latest.contacts.filter((c) => c.name === competing.name)).toHaveLength(
    1,
  );
  const duplicate = {
    ...competing,
    version: latest.version,
    name: " INDU ",
    objective: "Fees",
    decision: "distinct",
    reviewedIds: [winner.contactId],
  };
  expect((await post(app, two, create, duplicate)).statusCode).toBe(409);
  expect(await read(app, two)).toEqual(latest);
});
