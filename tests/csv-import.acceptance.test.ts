import { randomUUID } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { buildServer } from "../apps/api/src/server.js";
import { memoryStore } from "../packages/db/src/index.js";
import {
  seeds,
  members,
  fixturePhones,
} from "../packages/fixtures/src/index.js";
import { service } from "@reachout/domain";
import { simulatedCalendar } from "@reachout/providers";
import type {
  Workspace,
  ImportPreview,
  ImportDraft,
} from "@reachout/contracts";

type Server = Awaited<ReturnType<typeof buildServer>>;
const open = new Set<Server>();
async function start(store = memoryStore(seeds)) {
  const app = await buildServer(store);
  open.add(app);
  return app;
}
afterEach(async () => {
  for (const app of open) await app.close();
  open.clear();
});

async function session(app: Server, id = "meera") {
  const login = await app.inject({
    method: "POST",
    url: "/v1/demo/session",
    payload: { accountId: id },
  });
  expect(login.statusCode).toBe(200);
  const authorization = "Bearer " + login.json().token;
  async function request(
    url: string,
    payload?: object,
    key?: string,
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = payload
      ? "POST"
      : "GET",
  ) {
    const res = await app.inject({
      url,
      method,
      payload,
      headers: { authorization, ...(key ? { "idempotency-key": key } : {}) },
    });
    // Keep source CSV and unmasked fixture phones out of assertion diffs.
    expect(
      /90000[ -]?0[01]\d{3}|phoneId|name,phone,language/.test(res.body),
    ).toBe(false);
    return res;
  }
  async function workspace(): Promise<Workspace> {
    const res = await request("/v1/workspace");
    expect(res.statusCode).toBe(200);
    return res.json();
  }
  return { request, workspace };
}

const names = [
  "మేఘన",
  "अनया",
  "Tara",
  "Mihir",
  "Nira",
  "Devika",
  "Amit",
  "Usha",
  "Sita",
  "Arjun",
];
const phones = [
  "9000000876",
  "+91 90000-01876",
  "9000000802",
  "9000000803",
  "9000000804",
  "9000000805",
  "9000000806",
  "9000000807",
  "9000000023",
  "9000000809",
];

import { CsvError, mapCsv, parseCsv } from "../packages/contracts/src/csv.js";

it("C2: maps multilingual UTF-8, CRLF, escaped quotes and quoted newlines without shifting cells", () => {
  const table = parseCsv(
    '\uFEFFName,Note,Language\r\n"మేఘన","one, ""two""\r\nthree",Telugu\r\n\r\nअनया,नमस्ते,Hindi\r\n',
  );
  expect(table.headers).toEqual(["name", "note", "language"]);
  expect(table.rows).toEqual([
    ["మేఘన", 'one, "two"\r\nthree', "Telugu"],
    ["अनया", "नमस्ते", "Hindi"],
  ]);
  expect(() => mapCsv(table)).toThrow(CsvError);
});

it("C2: rejects malformed records and enforces byte, row, column and cell limits", () => {
  for (const malformed of [
    "name\n",
    "a,a\n1,2",
    "source id,Source-ID\nx,y",
    "a,b\n1",
    "a\n1,2",
    'a\n"open',
    'a\nun"quoted',
    'a\n"x"tail',
    "a\n\0",
    "a\n\uFFFD",
    "a\n" + "X".repeat(513),
  ])
    expect(() => parseCsv(malformed)).toThrow(CsvError);

  const base = "name\nअनया\n";
  const exact = base + "\n".repeat(32768 - Buffer.byteLength(base));
  expect(parseCsv(exact).rows).toHaveLength(1);
  expect(() => parseCsv(exact + "\n")).toThrow(CsvError);
  expect(parseCsv("name\n" + "A\n".repeat(100)).rows).toHaveLength(100);
  expect(() => parseCsv("name\n" + "A\n".repeat(101))).toThrow(CsvError);
  expect(parseCsv("name\n" + "अ".repeat(170) + "AA").rows).toHaveLength(1);
  expect(() => parseCsv("name\n" + "अ".repeat(171))).toThrow(CsvError);
  const columns = (n: number) => {
    const names = [..."abcdefghijklmnopqrstuvwxyz"].slice(0, n).join(",");
    return names + "\n" + names;
  };
  expect(parseCsv(columns(16)).headers).toHaveLength(16);
  expect(() => parseCsv(columns(17))).toThrow(CsvError);
});

it("C2: manual mapping ignores unselected columns and rejects missing or repeated targets", () => {
  const table = parseCsv(
    "Person,skip,Phone,Language,Objective,Source ID,Date obtained,Offer,Purpose\nMegha,=1+1,masked,Telugu,Demo,form,2026-01-15,Weekend Excel,review",
  );
  const mapping = ["name", "", ...table.headers.slice(2)];
  expect(mapCsv(table, mapping)).toMatchObject([
    {
      name: "Megha",
      phone: "masked",
      language: "Telugu",
      source_id: "form",
      date_obtained: "2026-01-15",
    },
  ]);
  expect(() => mapCsv(table, ["name", "name", ...mapping.slice(2)])).toThrow(
    CsvError,
  );
  expect(() => mapCsv(table, ["", ...mapping.slice(1)])).toThrow(CsvError);
});

// Independent data, deliberately different from the downloadable example.
const header =
  "name,phone,language,objective,source_id,date_obtained,offer,purpose,source_record_id,evidence_ref";
function row(i: number, changes: Record<string, string> = {}) {
  const fields = {
    name: names[i],
    phone: phones[i],
    language: i % 2 ? "Hindi" : "Telugu",
    objective: i % 2 ? "Fees" : "Demo",
    source_id: i === 9 ? "" : "centre-form",
    date_obtained: "2026-01-15",
    offer: "Weekend Excel",
    purpose: "Staff review",
    source_record_id: "qa-" + i,
    evidence_ref: "ev-" + i,
    ...changes,
  };
  return Object.values(fields)
    .map((s) => '"' + (s ?? "").replaceAll('"', '""') + '"')
    .join(",");
}
function file(...rows: string[]) {
  return [header, ...rows].join("\r\n");
}
const sample = file(...names.map((_, i) => row(i)));
const draft = {
  csv: sample,
  sourceAccount: "centre",
  objectType: "Lead",
  ownerId: "meera",
} as const;

const root = "/v1/demo/leads/imports";
type User = Awaited<ReturnType<typeof session>>;
const path = (p: ImportPreview) => root + "/" + p.id;
function command(p: ImportPreview, ownerId: string = draft.ownerId) {
  return {
    revision: p.revision,
    version: p.version,
    confirm: true,
    ownerId,
    selected: p.rows.filter((r) => r.status === "ready").map((r) => r.row),
  };
}
async function preview(
  u: User,
  body: ImportDraft = draft,
): Promise<ImportPreview> {
  const r = await u.request(root, body);
  expect(r.statusCode).toBe(200);
  return r.json();
}
function commit(
  u: User,
  p: ImportPreview,
  body: object = command(p),
  key: string = randomUUID(),
) {
  return u.request(path(p) + "/commit", body, key);
}
function recheck(
  u: User,
  p: ImportPreview,
  body: ImportDraft,
  distinct: number[] = [],
) {
  return u.request(
    path(p),
    { ...body, revision: p.revision, distinct },
    undefined,
    "PUT",
  );
}

it("C3, C5: reconciles 8/1/1 and saves only the reviewed eight, with no contact scheduled", async () => {
  const app = await start();
  const u = await session(app);
  const before = await u.workspace();
  const owner = await session(app, "owner");
  const { billing } = await owner.workspace();
  const p = await preview(u);
  expect(p.counts).toEqual({
    ready: 8,
    stopped: 1,
    missingSource: 1,
    invalid: 0,
    duplicate: 0,
    review: 0,
  });
  expect(p.rows).toHaveLength(10);
  expect(p.rows.map((r) => r.status)).toEqual([
    ...Array(8).fill("ready"),
    "stopped",
    "missingSource",
  ]);
  expect(p.rows.every((r) => r.reason && r.number.includes("•"))).toBe(true);
  expect(p.rows[8]!.matches).toEqual([]);
  expect(p.rows[0]!.number).toBe(p.rows[1]!.number);
  expect(await u.workspace()).toEqual(before);
  expect(
    (await commit(u, p, { ...command(p), confirm: false })).statusCode,
  ).toBe(422);
  for (const selected of [[1, 1], [1, 9], [1, 10], [11]]) {
    expect((await commit(u, p, { ...command(p), selected })).statusCode).toBe(
      409,
    );
  }
  expect(await u.workspace()).toEqual(before);
  const response = await commit(u, p);
  expect(response.statusCode).toBe(201);
  const { summary } = response.json();
  expect(summary).toMatchObject({
    total: 10,
    imported: 8,
    skipped: 2,
    counts: p.counts,
  });
  expect(new Set(summary.contactIds).size).toBe(8);
  expect(/ev-0|centre-form|మేఘన/.test(response.body)).toBe(false);
  const fresh = await session(app);
  const after = await fresh.workspace();
  expect(after.lastImport).toEqual(summary);
  expect((await fresh.request(path(p))).json()).toEqual(summary);
  expect(
    after.contacts.filter((c) => !summary.contactIds.includes(c.id)),
  ).toEqual(before.contacts);
  const added = after.contacts.filter((c) => summary.contactIds.includes(c.id));
  expect(added.map((c) => c.name).sort()).toEqual(names.slice(0, 8).sort());
  for (const c of added)
    expect(c).toMatchObject({
      owner: "Meera Rao",
      status: "new",
      time: null,
      slot: null,
      booking: "none",
      purposes: [],
      enquiry: { source: "csv", nextStep: "Review enquiry", batchId: p.id },
    });
  expect(added.find((c) => c.name === names[0])?.enquiry).toMatchObject({
    acquisition: {
      recordId: "qa-0",
      evidenceRef: "ev-0",
      sourceId: "centre-form",
      purpose: "Staff review",
      dateObtained: "2026-01-15",
    },
  });
  expect(after.unavailable).toEqual(before.unavailable);
  expect((await owner.workspace()).billing).toEqual(billing);
  expect((await app.inject("/health")).json()).toMatchObject({
    dispatch: "CLOSED",
    live: false,
  });
});

it("C1, C3: protects drafts, rechecks owner changes and invalidates cancelled revisions", async () => {
  const app = await start();
  const u = await session(app);
  const before = await u.workspace();
  const p = await preview(u);
  const other = await session(app, "second");
  const foreign = await other.workspace();
  for (const id of ["rep", "owner", "qa", "ops", "second"]) {
    const actor = await session(app, id);
    const denied = id === "second" ? 404 : 403;
    if (id !== "second") {
      expect((await actor.request(root, draft)).statusCode).toBe(403);
      expect((await actor.request(root + "/files/example")).statusCode).toBe(
        403,
      );
    }
    for (const response of [
      await actor.request(path(p)),
      await recheck(actor, p, { ...draft, ownerId: id }),
      await commit(actor, p),
      await actor.request(path(p), undefined, undefined, "DELETE"),
    ]) {
      expect(response.statusCode).toBe(denied);
      expect(response.json()).not.toHaveProperty("rows");
    }
  }
  expect((await app.inject(path(p))).statusCode).toBe(403);
  expect(
    (await u.request(root, { ...draft, ownerId: "second" })).statusCode,
  ).toBe(409);
  const edit = {
    ...draft,
    ownerId: "rep",
    csv: sample.replace('"","2026-01-15"', '"centre-form","2026-01-15"'),
  };
  const response = await recheck(u, p, edit);
  expect(response.statusCode).toBe(200);
  const revised: ImportPreview = response.json();
  expect(revised.counts).toMatchObject({
    ready: 9,
    stopped: 1,
    missingSource: 0,
  });
  expect(revised.owner).toBe("Diya Patel");
  expect(revised.revision).not.toBe(p.revision);
  expect((await recheck(u, p, draft)).statusCode).toBe(409);
  expect((await commit(u, p)).statusCode).toBe(409);
  expect((await commit(u, revised)).statusCode).toBe(409);
  expect(
    (await u.request(path(p), undefined, undefined, "DELETE")).statusCode,
  ).toBe(204);
  expect((await commit(u, revised, command(revised, "rep"))).statusCode).toBe(
    404,
  );
  expect(await u.workspace()).toEqual(before);
  expect(await other.workspace()).toEqual(foreign);
});

it("C2: rejects bad files and quarantines unsafe, uncertain or invalid fields", async () => {
  const u = await session(await start());
  const before = await u.workspace();
  for (const csv of [
    sample.replace("source_id", "other"),
    sample.replace("source_id", "offer"),
    header + '\n"unclosed',
    header + "\nx,y",
    sample + "\uFFFD",
  ]) {
    expect((await u.request(root, { ...draft, csv })).statusCode).toBe(422);
  }
  const exact = sample + "\n".repeat(32768 - Buffer.byteLength(sample));
  expect((await u.request(root, { ...draft, csv: exact })).statusCode).toBe(
    200,
  );
  expect(
    (await u.request(root, { ...draft, csv: exact + "\n" })).statusCode,
  ).toBe(413);
  const invalid: Record<string, string>[] = [
    { name: "=1+1" },
    { name: "<b>markup</b>" },
    { phone: "123" },
    { language: "English" },
    { objective: "Call" },
    { source_id: "unknown" },
    { date_obtained: "2026-02-29" },
    { date_obtained: "2999-01-01" },
    { purpose: "Contact" },
    { offer: "Wrong offer" },
    { evidence_ref: "EV-revoked" },
    { source_record_id: "=1+1" },
  ];
  const p = await preview(u, {
    ...draft,
    csv: file(
      ...invalid.map((bad, i) =>
        row(0, { source_record_id: "bad-" + i, ...bad }),
      ),
    ),
  });
  expect(p.counts.invalid).toBe(invalid.length);
  expect(/=1\+1|<b>/.test(JSON.stringify(p))).toBe(false);
  expect(
    (await commit(u, p, { ...command(p), selected: [1] })).statusCode,
  ).toBe(409);
  expect(await u.workspace()).toEqual(before);
});

it("C4: stable source keys survive reordered reimports, changed evidence and manual reassignment", async () => {
  const app = await start();
  const u = await session(app);
  const batch = await preview(u, {
    ...draft,
    csv: file(row(0), row(0), row(1)),
  });
  expect(batch.counts).toMatchObject({ ready: 2, duplicate: 1 });
  const saved = await commit(u, batch);
  expect(saved.statusCode).toBe(201);
  const { version, summary } = saved.json();
  const move = await u.request(
    "/v1/demo/tasks/" + summary.contactIds[0],
    { version, assigneeId: "rep", reason: "Shift change" },
    randomUUID(),
    "PATCH",
  );
  expect(move.statusCode).toBe(200);
  const before = await u.workspace();
  const reordered = await preview(u, {
    ...draft,
    csv: file(row(1), row(0, { phone: "+91 90000-00876" })),
  });
  expect(reordered.counts.duplicate).toBe(2);
  const changed = await preview(u, {
    ...draft,
    csv: file(
      row(0, { evidence_ref: "EV-Changed" }),
      row(1, { objective: "Demo" }),
    ),
  });
  expect(changed.counts.review).toBe(2);
  expect(changed.rows.every((r) => !r.canSeparate)).toBe(true);
  expect(
    (await commit(u, changed, { ...command(changed), selected: [1] }))
      .statusCode,
  ).toBe(409);
  const collision = await preview(u, {
    ...draft,
    csv: file(row(2), row(2, { evidence_ref: "EV-Changed" })),
  });
  expect(collision.counts.review).toBe(2);
  const csv = file(row(2, { source_record_id: "qa-0" }));
  for (const input of [
    { ...draft, csv, sourceAccount: "events" },
    { ...draft, csv, objectType: "Enquiry" },
  ] as const) {
    expect((await preview(u, input)).counts.ready).toBe(1);
  }
  const arun = await session(app, "second");
  expect((await arun.request(path(batch))).statusCode).toBe(404);
  const own = await preview(arun, {
    ...draft,
    ownerId: "second",
    csv: file(row(0, { offer: "Spoken English" })),
  });
  expect(own.counts.ready).toBe(1);
  expect((await commit(arun, own, command(own, "second"))).statusCode).toBe(
    201,
  );
  expect(await u.workspace()).toEqual(before);
});

it("C4–C5: a stop after household review wins, and a namesake cannot bypass review", async () => {
  const app = await start();
  const u = await session(app);
  const number = "9000000482";
  const same = {
    ...draft,
    csv: file(row(0, { name: " KAVYA REDDY ", phone: number })),
  };
  const blocked = await preview(u, same);
  expect(blocked.rows[0]).toMatchObject({
    canSeparate: false,
    status: "review",
  });
  expect((await recheck(u, blocked, same, [1])).statusCode).toBe(409);
  const household = {
    ...draft,
    csv: file(row(0, { phone: number, source_record_id: "" })),
  };
  const p = await preview(u, household);
  expect(p.rows[0]).toMatchObject({ status: "review", canSeparate: true });
  const reviewed = await recheck(u, p, household, [1]);
  expect(reviewed.statusCode).toBe(200);
  const confirmed: ImportPreview = reviewed.json();
  expect(confirmed.counts.ready).toBe(1);
  const stop = await u.request(
    "/v1/demo/actions",
    { type: "stop", id: "ravi", version: p.version },
    randomUUID(),
  );
  expect(stop.statusCode).toBe(200);
  const afterStop = await u.workspace();
  expect((await commit(u, confirmed)).statusCode).toBe(409);
  expect((await preview(u, household)).counts.stopped).toBe(1);
  expect(await u.workspace()).toEqual(afterStop);
});

it("C6: one effect across concurrent submissions and replay after a lost response", async () => {
  const app = await start();
  const u = await session(app);
  const before = await u.workspace();
  const p = await preview(u);
  const key = randomUUID();
  const [left, right] = await Promise.all([
    commit(u, p, command(p), key),
    commit(u, p, command(p), key),
  ]);
  expect([left.statusCode, right.statusCode]).toEqual([201, 201]);
  expect(left.json()).toEqual(right.json());
  const second = await session(app);
  expect((await commit(second, p, command(p), key)).json()).toEqual(
    left.json(),
  );
  expect(
    (await commit(u, p, { ...command(p), selected: [1] }, key)).statusCode,
  ).toBe(409);
  expect((await commit(u, p)).statusCode).toBe(409);
  const after = await u.workspace();
  expect(after.version).toBe(before.version + 1);
  expect(after.audit).toHaveLength(before.audit.length + 1);
  expect(after.contacts).toHaveLength(before.contacts.length + 8);
  await u.request("/v1/demo/session", undefined, undefined, "DELETE");
  expect((await commit(u, p, command(p), key)).statusCode).toBe(403);
});

it("C6: different keys racing separate previews commit only one batch", async () => {
  const app = await start();
  const u = await session(app);
  const v = await session(app);
  const a = await preview(u, { ...draft, csv: file(row(0), row(1)) });
  const b = await preview(v, { ...draft, csv: file(row(1), row(0)) });
  const results = await Promise.all([commit(u, a), commit(v, b)]);
  expect(results.map((r) => r.statusCode).sort()).toEqual([201, 409]);
  const after = await u.workspace();
  expect(
    after.contacts.filter((c) => c.enquiry?.source === "csv"),
  ).toHaveLength(2);
  expect(after.audit).toHaveLength(1);
});

it("C6: memory rollback discards staged rows and leaves the same key retryable", async () => {
  const store = memoryStore(seeds);
  const commitToMemory = store.commit;
  let fault = true;
  store.commit = (cmd, authorize, apply) =>
    commitToMemory(cmd, authorize, (state) => {
      const receipt = apply(state);
      if (fault && cmd.action.type === "importLeads") {
        fault = false;
        throw new Error("Simulated failure before publication");
      }
      return receipt;
    });
  const u = await session(await start(store));
  const before = await u.workspace();
  const p = await preview(u);
  const key = randomUUID();
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    expect((await commit(u, p, command(p), key)).statusCode).toBe(503);
    expect(
      /90000|ev-0|centre-form|మేఘన/.test(JSON.stringify(log.mock.calls)),
    ).toBe(false);
  } finally {
    log.mockRestore();
  }
  expect(fault).toBe(false);
  expect(await u.workspace()).toEqual(before);
  expect((await commit(u, p, command(p), key)).statusCode).toBe(201);
  const after = await u.workspace();
  expect(after.contacts).toHaveLength(before.contacts.length + 8);
  expect(after.audit).toHaveLength(before.audit.length + 1);
});

it("C1, C4: expired previews cannot commit and reviewed household histories remain independent", async () => {
  const app = await start();
  const u = await session(app);
  const before = await u.workspace();
  const p = await preview(u);
  const clock = vi
    .spyOn(Date, "now")
    .mockReturnValue(Date.now() + 16 * 60 * 1000);
  try {
    expect((await commit(u, p)).statusCode).toBe(404);
  } finally {
    clock.mockRestore();
  }
  expect(await u.workspace()).toEqual(before);
  const shared = {
    ...draft,
    csv: file(
      row(0, { phone: "9000000482", source_record_id: "", evidence_ref: "" }),
    ),
    ownerId: "rep",
  };
  const household = await preview(u, shared);
  const reviewed = await recheck(u, household, shared, [1]);
  expect(reviewed.statusCode).toBe(200);
  const current = reviewed.json();
  expect((await commit(u, current, command(current, "rep"))).statusCode).toBe(
    201,
  );
  const after = await u.workspace();
  expect(after.contacts.slice(1)).toEqual(before.contacts);
  const added = after.contacts[0]!;
  expect(added).toMatchObject({
    owner: "Diya Patel",
    time: null,
    booking: "none",
    stopped: false,
  });
  expect(added.enquiry).not.toHaveProperty("acquisition.recordId");
  expect(added.enquiry).not.toHaveProperty("acquisition.evidenceRef");
  const rep = await session(app, "rep");
  const visible = (await rep.workspace()).contacts;
  expect(visible.some((c) => c.id === added.id)).toBe(true);
  expect(visible.some((c) => ["kavya", "ravi"].includes(c.id))).toBe(false);
});

it("C1, C5: checks current actor and owner eligibility at confirmation, including replay", async () => {
  const roster = structuredClone(members);
  const actor = roster.find((m) => m.id === "meera")!;
  const rep = roster.find((m) => m.id === "rep")!;
  const store = memoryStore(seeds);
  try {
    const { batches } = service(
      store,
      seeds,
      simulatedCalendar,
      roster,
      fixturePhones,
    );
    const p = await batches.preview(actor, { ...draft, ownerId: rep.id });
    const before = await store.read("sahaja");
    const save = () =>
      batches.commit(actor, "role-check", p.id, {
        ...command(p, rep.id),
        confirm: true,
      });
    rep.active = false;
    await expect(save()).rejects.toMatchObject({ status: 409 });
    rep.active = true;
    actor.role = "owner";
    await expect(batches.inspect(actor, p.id)).rejects.toMatchObject({
      status: 403,
    });
    await expect(save()).rejects.toMatchObject({ status: 403 });
    expect(await store.read("sahaja")).toEqual(before);
    actor.role = "manager";
    await save();
    const after = await store.read("sahaja");
    actor.active = false;
    await expect(save()).rejects.toMatchObject({ status: 403 });
    expect(await store.read("sahaja")).toEqual(after);
  } finally {
    await store.close();
  }
});
