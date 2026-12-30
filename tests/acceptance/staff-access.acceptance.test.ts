import { randomUUID } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { businessServer } from "../helpers/business-server.js";
import type { Workspace, TeamView } from "@reachout/contracts";

type App = Awaited<ReturnType<typeof businessServer>>;
const servers = new Set<App>();
async function setup() {
  const app = await businessServer();
  servers.add(app);
  return app;
}
afterEach(async () => {
  vi.restoreAllMocks();
  for (const app of servers) await app.close();
  servers.clear();
});

const batches = "/v1/leads/imports";
const lead = {
  name: "Nira",
  phone: "9000000813",
  language: "Hindi",
  objective: "Demo",
};
const csv = {
  csv: "name,phone,language,objective,source_id,date_obtained,offer,purpose,source_record_id,evidence_ref\nMona,9000000819,Telugu,Fees,form,2026-01-15,Weekend Excel,Staff review,source-a,EV-A",
  sourceAccount: "centre",
  objectType: "Lead",
  ownerId: "meera",
};
function login(app: App, id: string) {
  return app.login(id);
}
async function as(app: App, accountId: string) {
  const res = await login(app, accountId);
  const credentials = app.credentials(accountId);
  if (res.statusCode === 403) {
    const review = await app.inject({
      method: "POST",
      url: "/v1/team/invitations/review",
      payload: credentials,
    });
    expect(review.statusCode).toBe(200);
  } else expect(res.statusCode).toBe(200);
  const cookie = res.cookies.map((c) => c.name + "=" + c.value).join("; ");
  async function request(
    url: string,
    payload?: object,
    key: string = randomUUID(),
    method: "GET" | "POST" | "PATCH" | "DELETE" = payload ? "POST" : "GET",
  ) {
    const response = await app.inject({
      url,
      method,
      payload:
        url === "/v1/team/invitations/accept"
          ? { ...credentials, ...payload }
          : payload,
      headers: {
        cookie,
        "x-csrf-token": res.json().csrfToken ?? "",
        ...(payload ? { "idempotency-key": key } : {}),
      },
    });
    expect(/90000[ -]?0[01]\d{3}|phoneId|Bearer /.test(response.body)).toBe(
      false,
    );
    return response;
  }
  async function read(): Promise<Workspace> {
    const r = await request("/v1/enquiries");
    expect(r.statusCode).toBe(200);
    return r.json();
  }
  return { request, read, pending: res.statusCode === 403 };
}
type Client = Awaited<ReturnType<typeof as>>;

async function prepareWork(meera: Client) {
  const initial = await meera.read();
  const hold = await meera.request("/v1/enquiries/actions", {
    type: "book",
    id: "kavya",
    slot: "11:00",
    intent: "hold",
    version: initial.version,
  });
  expect(hold.statusCode).toBe(202);
  const stop = await meera.request("/v1/enquiries/actions", {
    type: "stop",
    id: "ravi",
    version: hold.json().version,
  });
  expect(stop.statusCode).toBe(200);
  const create = {
    ...lead,
    version: stop.json().version,
    decision: "new",
    reviewedIds: [],
  };
  const key = randomUUID();
  const result = await meera.request("/v1/leads", create, key);
  expect(result.statusCode).toBe(201);
  const preview = await meera.request(batches, csv);
  expect(preview.statusCode).toBe(200);
  const { revision, version, id } = preview.json();
  const commit = {
    revision,
    version,
    selected: [1],
    confirm: true,
    ownerId: "meera",
  };
  const url = batches + "/" + id + "/commit";
  const csvKey = randomUUID();
  const saved = await meera.request(url, commit, csvKey);
  expect(saved.statusCode).toBe(201);
  return { create, key, commit, url, csvKey };
}

it("S6: work stays scoped across manager, representative, reviewer, owner and platform sessions", async () => {
  const app = await setup();
  const manager = await as(app, "meera");
  await prepareWork(manager);
  const visible = await manager.read();
  const rep = await (await as(app, "rep")).read();
  const reviewer = await as(app, "qa");
  const owner = await (await as(app, "owner")).read();
  const platform = await as(app, "ops");
  const other = await (await as(app, "second")).read();
  expect(visible.contacts.filter((c) => c.enquiry)).toHaveLength(2);
  expect(owner.billing).toEqual({ balancePaise: 1000, reservedPaise: 80 });
  for (const w of [visible, rep, other]) expect(w.billing).toBeNull();
  expect(rep.contacts.map((c) => c.id)).toEqual(["sana"]);
  for (const w of [reviewer, platform]) {
    const denied = await w.request("/v1/enquiries");
    expect(denied.statusCode).toBe(403);
    expect(denied.body).not.toMatch(
      /contacts|audit|lastImport|company|billing|balancePaise|reservedPaise/,
    );
  }
  expect(other.contacts.map((c) => c.id)).toEqual(["dev"]);
  expect(other.contacts[0]!.stopped).toBe(false);
  expect(visible.contacts.find((c) => c.id === "kavya")).toMatchObject({
    booking: "pending",
    stopped: true,
    slot: "11:00",
  });
  expect(visible.contacts.find((c) => c.id === "ravi")).toMatchObject({
    stopped: true,
    reviewDue: "16:30",
  });
});

const teamPath = "/v1/team/access";
const change = (owner: Client, body: object, key?: string) => {
  if ("type" in body && body.type === "invite") {
    const { type, ...input } = body;
    return owner.request("/v1/team/invitations", input, key);
  }
  if (
    "type" in body &&
    body.type === "withdraw" &&
    "invitationId" in body &&
    "version" in body
  )
    return owner.request(
      "/v1/team/invitations/" + body.invitationId,
      { version: body.version },
      key,
      "DELETE",
    );
  return owner.request(teamPath, body, key);
};
const accept = (user: Client, invitationId: string, key?: string) =>
  user.request("/v1/team/invitations/accept", { invitationId }, key);
async function team(owner: Client): Promise<TeamView> {
  const response = await owner.request(teamPath);
  expect(response.statusCode).toBe(200);
  return response.json();
}

const departure = {
  memberId: "meera",
  reason: "Staff departure",
  type: "remove",
};
const emergency = (memberId: string, version: number) => ({
  type: "emergency",
  memberId,
  reason: "Access concern",
  version,
});
const invite = (
  memberId: string,
  version: number,
  role = "representative",
) => ({ type: "invite", memberId, version, role });
const deny = async (staff: Client) => {
  const r = await staff.request("/v1/enquiries");
  expect(r.statusCode).toBe(staff.pending ? 401 : 403);
  expect(r.json()).not.toHaveProperty("contacts");
};
const protectedDetails = (w: Workspace) =>
  w.contacts.map(
    ({
      id,
      time,
      stopped,
      reviewDue,
      booking,
      slot,
      status,
      purposes,
      enquiry,
    }) => ({
      id,
      time,
      stopped,
      reviewDue,
      booking,
      slot,
      status,
      purposes,
      enquiry,
    }),
  );

it("S3–S4: planned handoff preserves held and stopped work, blocks old sessions, receipts and CSV drafts", async () => {
  const app = await setup();
  const owner = await as(app, "owner"),
    a = await as(app, "meera"),
    b = await as(app, "meera");
  const saved = await prepareWork(a);
  const draft = await b.request(batches, {
    ...csv,
    csv: csv.csv
      .replace("0819", "0818")
      .replace("Mona", "Mina")
      .replace("source-a", "source-b"),
  });
  expect(draft.statusCode).toBe(200);
  const { version, revision, id, counts } = draft.json();
  expect(counts.ready).toBe(1);
  const pending = batches + "/" + id + "/commit";
  const body = {
    version,
    revision,
    ownerId: "meera",
    selected: [1],
    confirm: true,
  };
  const before = await owner.read();
  const plan = await team(owner);
  expect(plan.active.find((m) => m.id === "meera")?.work).toHaveLength(6);
  for (const successorId of [undefined, "meera", "qa", "second", "tara"]) {
    const res = await change(owner, { ...departure, version, successorId });
    expect([403, 409, 422]).toContain(res.statusCode);
  }
  expect(await owner.read()).toEqual(before);
  const result = await change(owner, {
    ...departure,
    version,
    successorId: "rep",
  });
  expect(result.statusCode).toBe(200);
  const refused = await a.request("/v1/leads", saved.create, saved.key);
  expect(refused.statusCode).toBe(403);
  expect(refused.json()).not.toHaveProperty("contactId");
  expect((await b.request(pending, body)).statusCode).toBe(403);
  await deny(a);
  await deny(b);
  expect((await a.request("/v1/leads/preview", lead)).statusCode).toBe(403);
  expect(
    (await b.request(saved.url, saved.commit, saved.csvKey)).statusCode,
  ).toBe(403);
  const after = await owner.read();
  expect(after.version).toBe(before.version + 1);
  expect(protectedDetails(after)).toEqual(protectedDetails(before));
  expect(after.unavailable).toEqual(before.unavailable);
  expect(
    (await team(owner)).active.find((m) => m.id === "rep")?.work,
  ).toHaveLength(6);
  const rep = await (await as(app, "rep")).read();
  expect(rep.contacts.filter((c) => c.enquiry)).toHaveLength(2);
  expect(rep.contacts.find((c) => c.id === "kavya")).toMatchObject({
    stopped: true,
    booking: "pending",
    slot: "11:00",
  });
  expect(rep.contacts.find((c) => c.id === "ravi")).toMatchObject({
    reviewDue: "16:30",
    stopped: true,
  });
  expect((await login(app, "meera")).statusCode).toBe(403);
});

it("S4: emergency loss routes open work to the backup, then recovery when the last operator leaves", async () => {
  const app = await setup();
  const owner = await as(app, "owner"),
    meera = await as(app, "meera");
  await prepareWork(meera);
  const before = await owner.read();
  const one = await change(owner, emergency("meera", before.version));
  expect(one.statusCode).toBe(200);
  await deny(meera);
  const interim = await team(owner);
  expect(interim.active.find((m) => m.id === "rep")?.work).toHaveLength(6);
  expect(interim.recovery).toHaveLength(0);
  const two = await change(owner, emergency("rep", interim.version));
  expect(two.statusCode).toBe(200);
  const queued = await team(owner);
  expect(queued.recovery).toHaveLength(6);
  expect(protectedDetails(await owner.read())).toEqual(
    protectedDetails(before),
  );
  expect(
    (
      await change(owner, {
        type: "recover",
        version: queued.version,
        successorId: "second",
      })
    ).statusCode,
  ).toBe(409);
  expect((await team(owner)).recovery).toHaveLength(6);
});

it("S1: owner-only administration, scoped candidates, no self, owner, platform or foreign grant", async () => {
  const app = await setup();
  const owner = await as(app, "owner");
  const initial = await team(owner);
  expect(initial.pending).toHaveLength(0);
  expect(initial.active.map((m) => m.id).sort()).toEqual([
    "meera",
    "owner",
    "qa",
    "rep",
  ]);
  expect(initial.candidates.map((c) => c.id)).toContain("tara");
  const action = invite("tara", initial.version);
  expect((await app.inject(teamPath)).statusCode).toBe(401);
  for (const id of ["meera", "ops", "qa", "rep", "second"]) {
    const actor = await as(app, id);
    expect((await actor.request(teamPath)).statusCode).toBe(403);
    expect((await change(actor, action)).statusCode).toBe(403);
    expect(
      (
        await change(actor, {
          type: "changeRole",
          version: initial.version,
          memberId: id,
          role: "manager",
          reason: "Temporary cover",
        })
      ).statusCode,
    ).toBe(403);
  }
  const version = initial.version;
  for (const invalid of [
    { ...departure, memberId: "owner", version },
    {
      ...departure,
      memberId: "owner",
      type: "changeRole",
      role: "manager",
      version,
    },
    emergency("owner", version),
    invite("second", version),
    invite("ops", version),
    { ...action, businessId: "nava" },
    invite("tara", version, "owner"),
    invite("tara", version, "platform"),
  ])
    expect([403, 409, 422]).toContain(
      (await change(owner, invalid)).statusCode,
    );
  expect(await team(owner)).toEqual(initial);
});

it("S4–S5: losing operational access needs coverage and only one concurrent owner edit applies", async () => {
  const app = await setup();
  const owner = await as(app, "owner");
  const secondTab = await as(app, "owner");
  const manager = await as(app, "meera");
  await prepareWork(manager);
  const before = await owner.read();
  const role = {
    type: "changeRole",
    version: before.version,
    memberId: "meera",
    role: "reviewer",
    reason: "Responsibilities changed",
  };
  expect([409, 422]).toContain((await change(owner, role)).statusCode);
  expect(await owner.read()).toEqual(before);
  const edits = [
    { ...role, successorId: "rep" },
    { ...departure, version: before.version, successorId: "rep" },
  ];
  const outcomes = await Promise.all([
    change(owner, edits[0]!),
    change(secondTab, edits[1]!),
  ]);
  expect(outcomes.map((r) => r.statusCode).sort()).toEqual([200, 409]);
  const accepted = outcomes.findIndex((r) => r.statusCode === 200);
  const after = await team(owner);
  expect(after.version).toBe(before.version + 1);
  expect(after.history).toHaveLength(1);
  expect(after.history[0]!.action).toBe(edits[accepted]!.type);
  expect(after.active.find((m) => m.id === "rep")?.work).toHaveLength(6);
  expect(after.active.find((m) => m.id === "meera")?.role).toBe(
    accepted === 0 ? "reviewer" : undefined,
  );
  expect(protectedDetails(await owner.read())).toEqual(
    protectedDetails(before),
  );
  await deny(manager);
});

it("S2, S5: only the intended recipient wins one acceptance across competing requests", async () => {
  const app = await setup();
  const owner = await as(app, "owner");
  const before = await team(owner);
  const command = invite("tara", before.version);
  const key = randomUUID();
  const receipt = await change(owner, command, key);
  expect(receipt.statusCode).toBe(201);
  expect((await change(owner, command, key)).json()).toEqual(receipt.json());
  expect(
    (await change(owner, { ...command, role: "manager" }, key)).statusCode,
  ).toBe(409);
  const pending = await team(owner);
  const offer = pending.pending[0]!;
  expect(offer).toMatchObject({
    recipient: "Tara Sen",
    issuer: "Anil Kumar",
    business: before.business,
    role: "representative",
  });
  expect(Date.parse(offer.expiresAt)).toBeGreaterThan(Date.now());
  expect(pending.active).toEqual(before.active);
  const tara = await as(app, "tara");
  await deny(tara);
  const other = await as(app, "second");
  for (const actor of [owner, other])
    expect((await accept(actor, offer.id)).statusCode).toBe(403);
  expect(
    (await change(owner, invite("nikhil", pending.version))).statusCode,
  ).toBe(201);
  const wrong = await as(app, "nikhil");
  expect((await accept(wrong, offer.id)).statusCode).toBe(403);
  const clients = [tara, await as(app, "tara")];
  const keys = [randomUUID(), randomUUID()];
  const attempts = await Promise.all(
    clients.map((client, i) => accept(client, offer.id, keys[i])),
  );
  expect(attempts.map((r) => r.statusCode).sort()).toEqual([200, 403]);
  const winner = attempts.findIndex((r) => r.statusCode === 200);
  const replay = await accept(clients[winner]!, offer.id, keys[winner]);
  expect(replay.json()).toEqual(attempts[winner]!.json());
  expect((await accept(tara, offer.id)).statusCode).toBe(403);
  const active = await team(owner);
  expect(active.active.filter((m) => m.id === "tara")).toHaveLength(1);
  expect(active.history.filter((h) => h.action === "accept")).toHaveLength(1);
  expect(active.history).toHaveLength(3);
  for (const event of active.history) {
    for (const ref of [event.actor, event.subject, event.business])
      expect(ref).toMatch(/^••/);
    expect(
      event.reason &&
        event.from &&
        event.to &&
        Number.isFinite(Date.parse(event.at)),
    ).toBe(true);
  }
  expect(
    /Nikhil|Tara|Anil|Kavya|acceptedKey|invitationId/.test(
      JSON.stringify(active.history),
    ),
  ).toBe(false);
  const member = await as(app, "tara");
  expect((await member.read()).contacts).toHaveLength(0);
  expect(
    (await change(owner, emergency("tara", active.version))).statusCode,
  ).toBe(200);
  expect(
    (await accept(clients[winner]!, offer.id, keys[winner])).statusCode,
  ).toBe(403);
  await deny(member);
});

it("S2: withdrawn and expired offers cannot grant access", async () => {
  const app = await setup();
  const owner = await as(app, "owner");
  await change(owner, invite("tara", (await team(owner)).version));
  const p = await team(owner);
  const old = p.pending[0]!.id;
  const recipient = await as(app, "tara");
  expect(
    (
      await change(owner, {
        type: "withdraw",
        invitationId: old,
        version: p.pending[0]!.version,
      })
    ).statusCode,
  ).toBe(200);
  expect((await accept(recipient, old)).statusCode).toBe(403);
  await change(owner, invite("tara", (await team(owner)).version));
  const offer = (await team(owner)).pending[0]!;
  expect(offer.id).not.toBe(old);
  const expiry = Date.parse(offer.expiresAt);
  vi.spyOn(Date, "now").mockReturnValue(expiry - 1000);
  const invited = await as(app, "tara");
  const freshOwner = await as(app, "owner");
  vi.spyOn(Date, "now").mockReturnValue(expiry);
  expect((await accept(invited, offer.id)).statusCode).toBe(403);
  expect((await team(freshOwner)).pending).toHaveLength(0);
  expect((await login(app, "tara")).statusCode).toBe(403);
});

it("S3: restoring the original role never restores prior tokens or queued manager requests", async () => {
  const app = await setup();
  const owner = await as(app, "owner"),
    manager = await as(app, "meera");
  const prior = await prepareWork(manager);
  const pending = await manager.request(batches, {
    ...csv,
    csv: csv.csv
      .replace("0819", "0818")
      .replace("Mona", "Nina")
      .replace("source-a", "source-b"),
  });
  const { id, revision, version } = pending.json();
  const role = {
    type: "changeRole",
    memberId: "meera",
    version,
    role: "representative",
    reason: "Responsibilities changed",
  };
  expect((await change(owner, role)).statusCode).toBe(200);
  const rep = await as(app, "meera");
  expect((await rep.read()).account.role).toBe("representative");
  expect((await rep.request("/v1/leads/preview", lead)).statusCode).toBe(403);
  expect((await rep.request(batches, csv)).statusCode).toBe(403);
  expect(
    (await change(owner, { ...role, version: version + 1, role: "manager" }))
      .statusCode,
  ).toBe(200);
  await deny(manager);
  await deny(rep);
  const fresh = await as(app, "meera");
  expect((await fresh.read()).account.role).toBe("manager");
  expect(
    (
      await fresh.request(batches + "/" + id + "/commit", {
        revision,
        version,
        ownerId: "meera",
        selected: [1],
        confirm: true,
      })
    ).statusCode,
  ).not.toBe(201);
  expect(
    (await fresh.request("/v1/leads", prior.create, prior.key)).statusCode,
  ).toBe(409);
  expect((await fresh.read()).contacts.filter((c) => c.enquiry)).toHaveLength(
    2,
  );
});

it("S5: a staged emergency transfer rolls back, retry retains exactly one audit event", async () => {
  const app = await setup();

  const owner = await as(app, "owner"),
    manager = await as(app, "meera");
  await prepareWork(manager);
  const before = await manager.read();
  const old = await team(owner);
  // Observe the staged rows from the same transaction. Sequence changes survive rollback.
  await app.pg.query(`
    CREATE SEQUENCE staged_moves MINVALUE 0 START 0;
    CREATE FUNCTION reject_handoff() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      PERFORM setval('staged_moves',(SELECT count(*) FROM business_enquiries
        WHERE business_id=NEW.business_id AND jsonb_array_length(details->'transfers')>0));
      RAISE EXCEPTION 'Synthetic staff transaction rollback';
    END $$;
    CREATE TRIGGER reject_handoff BEFORE INSERT ON business_receipts
      FOR EACH ROW EXECUTE FUNCTION reject_handoff();`);
  const key = randomUUID();
  const action = emergency("meera", before.version);
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const failed = await change(owner, action, key);
  log.mockRestore();
  expect(failed.statusCode).toBe(503);
  expect(
    (await app.pg.query("SELECT last_value::int AS staged FROM staged_moves"))
      .rows[0].staged,
  ).toBe(6);
  await app.pg.query("DROP TRIGGER reject_handoff ON business_receipts");
  expect(
    (
      await app.pg.query(
        "SELECT 1 FROM business_receipts WHERE request_key=$1",
        [key],
      )
    ).rowCount,
  ).toBe(0);
  expect(await manager.read()).toEqual(before);
  expect(await team(owner)).toEqual(old);
  const success = await change(owner, action, key);
  expect(success.statusCode).toBe(200);
  expect((await change(owner, action, key)).json()).toEqual(success.json());
  expect((await team(owner)).history).toHaveLength(1);
  await deny(manager);
});
