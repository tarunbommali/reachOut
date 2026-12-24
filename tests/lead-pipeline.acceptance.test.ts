import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import type {
  ImportPreview,
  ImportReceipt,
  Workspace,
} from "@reachout/contracts";
import type { BusinessState } from "@reachout/domain";
import { service } from "@reachout/domain";
import { fixturePhones, invitees, members, seeds } from "@reachout/fixtures";
import { simulatedCalendar } from "@reachout/providers";
import { buildServer } from "../apps/api/src/server.js";
import { memoryStore } from "../packages/db/src/index.js";

const imports = "/v1/demo/leads/imports";
const pipeline = "/v1/demo/pipeline";
const header =
  "name,phone,language,objective,source_id,date_obtained,offer,purpose,source_record_id,evidence_ref";
function row(name: string, phone: string, id: string, source = "form") {
  return [
    name,
    phone,
    "Hindi",
    "Fees",
    source,
    "2026-01-15",
    "Weekend Excel",
    "Staff review",
    id,
    "",
  ].join(",");
}

async function scenario(assignImported = false) {
  const states: BusinessState[] = JSON.parse(
    await readFile(
      new URL("./fixtures/durable-stops-f04.json", import.meta.url),
      "utf8",
    ),
  );
  if (assignImported) {
    const mona = states[0]!.contacts.find((c) => c.name === "Mona")!;
    mona.assignedTo = "rep";
    mona.owner = "Diya Patel";
  }
  const store = memoryStore(states);
  const domain = service(
    store,
    seeds,
    simulatedCalendar,
    [...members, ...invitees],
    fixturePhones,
  );
  const app = await buildServer(store);
  async function session(accountId: string) {
    const login = await app.inject({
      method: "POST",
      url: "/v1/demo/session",
      payload: { accountId },
    });
    expect(login.statusCode).toBe(200);
    const authorization = "Bearer " + login.json().token;
    async function request<T>(
      url: string,
      payload?: object,
      key?: string,
      method: "GET" | "POST" | "PUT" = payload ? "POST" : "GET",
    ): Promise<T> {
      const result = await app.inject({
        url,
        method,
        payload,
        headers: { authorization, ...(key ? { "idempotency-key": key } : {}) },
      });
      expect([200, 201]).toContain(result.statusCode);
      expect(
        /90000[ -]?0[01]\d{3}|phoneId|Bearer |name,phone,language/.test(
          result.body,
        ),
      ).toBe(false);
      return result.json();
    }
    const workspace = () => request<Workspace>("/v1/workspace");
    return { workspace, request };
  }
  return { app, store, session, domain };
}

it("P1 data: a partial household batch retains exact membership and replay cannot replace a newer import", async () => {
  const { app, store, session, domain } = await scenario();
  try {
    const manager = await session("meera");
    const original = await manager.workspace();
    expect(original.lastImport?.imported).toBe(1);
    const draft = {
      sourceAccount: "centre",
      objectType: "Lead",
      ownerId: "meera",
      csv: [
        header,
        row("Leela", "9000000482", "household"),
        row("Uma", "9000001324", "ordinary"),
        row("Renu", "9000001325", "skip"),
        row("Tina", "9000000023", "blocked"),
        row("Mira", "9000001326", "invalid", ""),
      ].join("\n"),
    };
    const preview = await manager.request<ImportPreview>(imports, draft);
    expect(preview.rows[0]).toMatchObject({
      status: "review",
      canSeparate: true,
    });
    const path = imports + "/" + preview.id;
    const reviewed = await manager.request<ImportPreview>(
      path,
      { ...draft, revision: preview.revision, distinct: [1] },
      undefined,
      "PUT",
    );
    expect(reviewed.counts).toMatchObject({ ready: 3, stopped: 1 });
    function save(batch: ImportPreview, selected: number[]) {
      const key = randomUUID();
      return () =>
        manager.request<ReturnType<typeof ImportReceipt.parse>>(
          imports + "/" + batch.id + "/commit",
          {
            revision: batch.revision,
            version: batch.version,
            ownerId: "meera",
            selected,
            confirm: true,
          },
          key,
        );
    }
    const commit = save(reviewed, [1, 2]);
    const receipt = await commit();
    const viaApi = await manager.request<{
      rows: { id: string }[];
      total: number;
    }>(pipeline, { batchId: receipt.summary.id });
    expect(viaApi.total).toBe(2);
    expect(viaApi.rows.map((r) => r.id).sort()).toEqual(
      [...receipt.summary.contactIds].sort(),
    );
    expect(receipt.summary).toMatchObject({ imported: 2, skipped: 3 });
    const state = await store.read("sahaja");
    const saved = state.contacts.filter(
      (c) => c.enquiry?.source === "csv" && c.enquiry.batchId === preview.id,
    );
    expect(saved.map((c) => c.name).sort()).toEqual(["Leela", "Uma"]);
    expect(saved.map((c) => c.id).sort()).toEqual(
      [...receipt.summary.contactIds].sort(),
    );
    expect(saved[0]!.enquiry!.createdAt).toBe(saved[1]!.enquiry!.createdAt);
    expect(saved.find((c) => c.name === "Leela")?.phoneId).toBe(
      state.contacts.find((c) => c.id === "ravi")?.phoneId,
    );
    expect((await manager.workspace()).lastImport).toEqual(receipt.summary);
    const actor = members.find((m) => m.id === "meera")!;
    const filter = { batchId: preview.id, search: "", size: 1 };
    const first = await domain.pipeline.list(actor, filter);
    expect(first.total).toBe(2);
    expect(first.groups).toEqual([{ stage: "review", total: 2 }]);
    expect(first.next).toBeTruthy();
    const second = await domain.pipeline.list(actor, {
      ...filter,
      cursor: first.next,
    });
    expect(second.next).toBeUndefined();
    const expected = [...saved].sort((a, b) =>
      a.enquiry!.id.localeCompare(b.enquiry!.id),
    );
    expect([...first.rows, ...second.rows].map((r) => r.id)).toEqual(
      expected.map((c) => c.id),
    );
    expect(await domain.pipeline.list(actor, filter)).toEqual(first);
    const search = await domain.pipeline.list(actor, {
      ...filter,
      search: "LEE",
      stage: "review",
    });
    expect(search.rows.map((r) => r.name)).toEqual(["Leela"]);
    expect(search.total).toBe(1);
    const detail = await domain.pipeline.context(actor, search.rows[0]!.id);
    expect(detail.timeline?.source).toBe("csv");
    expect(detail.timeline?.events.map((e) => e.label)).toContain(
      "Enquiry imported",
    );
    expect(
      /Kavya|Ravi|Shift change|evidenceRef|recordId/.test(
        JSON.stringify(detail.timeline),
      ),
    ).toBe(false);
    expect(detail.timeline?.summary).toMatchObject({ slot: null, due: null });
    expect(await store.read("sahaja")).toEqual(state);
    const blocked = await manager.request<ImportPreview>(imports, {
      ...draft,
      csv: [header, row("Tina", "9000000023", "stopped-only")].join("\n"),
    });
    expect(blocked.counts).toMatchObject({ ready: 0, stopped: 1 });
    expect((await manager.workspace()).lastImport).toEqual(receipt.summary);
    const newer = await manager.request<ImportPreview>(imports, {
      ...draft,
      csv: [header, row("Jaya", "9000001327", "later")].join("\n"),
    });
    const recent = await save(newer, [1])();
    await expect(
      domain.pipeline.list(actor, { ...filter, cursor: first.next }),
    ).rejects.toMatchObject({ status: 409 });
    const beforeReplay = await store.read("sahaja");
    expect(await commit()).toEqual(receipt);
    expect((await manager.workspace()).lastImport).toEqual(recent.summary);
    expect(await store.read("sahaja")).toEqual(beforeReplay);
  } finally {
    await app.close();
  }
});

it("P2–P5 HTTP: scoped totals, errors, direct links and immediate role loss", async () => {
  const { app, store, domain } = await scenario();
  try {
    async function client(accountId: string, server = app) {
      const login = await server.inject({
        method: "POST",
        url: "/v1/demo/session",
        payload: { accountId },
      });
      expect(login.statusCode).toBe(200);
      return async (path: string, body?: object) =>
        server.inject({
          method: body ? "POST" : "GET",
          url: pipeline + path,
          payload: body,
          headers: { authorization: "Bearer " + login.json().token },
        });
    }
    const manager = await client("meera"),
      rep = await client("rep"),
      other = await client("second");
    const state = await store.read("sahaja");
    const batchId = state.imports![0]!.summary.id;
    // The populated F04 fixture revoked Isha. Use active seed accounts here.
    const fresh = await buildServer(memoryStore(seeds));
    try {
      const clean = await client("meera", fresh);
      const empty = await clean("/context");
      expect(empty.statusCode).toBe(200);
      expect(empty.json().lastImport).toBeUndefined();
      for (const id of ["qa", "ops"]) {
        const denied = await client(id, fresh);
        for (const result of [
          await denied("", {}),
          await denied("/context"),
          await denied("/enquiries/ravi"),
        ]) {
          expect(result.statusCode).toBe(403);
          expect(/Ravi|total|timeline|batchId/.test(result.body)).toBe(false);
        }
      }
    } finally {
      await fresh.close();
    }
    for (const size of [0, 51, 1.5])
      expect((await manager("", { size })).statusCode).toBe(422);
    const summary = await manager("/context");
    expect(summary.statusCode).toBe(200);
    expect(summary.json().lastImport).toMatchObject({
      id: batchId,
      contactIds: [],
    });
    const scoped = await rep("", {});
    expect(scoped.statusCode).toBe(200);
    expect(scoped.json().total).toBe(2);
    expect(
      (await manager("", { search: "No such person" })).json(),
    ).toMatchObject({ total: 0, rows: [], groups: [] });
    for (const read of [other, rep]) {
      const hidden = await read("/enquiries/kavya");
      expect(hidden.statusCode).toBe(404);
      expect(hidden.json()).toEqual((await read("/enquiries/missing")).json());
      expect((await read("", { batchId })).statusCode).toBe(404);
    }
    const detail = await rep("/enquiries/ravi");
    expect(detail.statusCode).toBe(200);
    expect(detail.json().contacts).toHaveLength(1);
    expect(/Kavya|phoneId|Shift change|9000000/.test(detail.body)).toBe(false);
    const page = (await rep("", { size: 1 })).json();
    expect(page.total).toBe(2);
    expect(page.next).toBeTruthy();
    await domain.execute(
      members.find((m) => m.id === "meera")!,
      "qa-transfer-back",
      {
        type: "reassign",
        id: "ravi",
        assigneeId: "meera",
        reason: "Shift change",
        version: state.version,
      },
    );
    expect((await rep("/enquiries/ravi")).statusCode).toBe(404);
    expect((await rep("", { size: 1, cursor: page.next })).statusCode).toBe(
      409,
    );
    expect((await rep("", {})).json()).toMatchObject({
      total: 1,
      rows: [{ id: "sana" }],
    });
    expect((await manager("/enquiries/ravi")).json().contacts[0].owner).toBe(
      "Meera Rao",
    );
    await domain.team.change(
      members.find((m) => m.id === "owner")!,
      "qa-http-loss",
      {
        type: "emergency",
        memberId: "rep",
        reason: "Access concern",
        version: (await store.read("sahaja")).version,
      },
    );
    for (const result of [
      await rep("", {}),
      await rep("", { size: 1, cursor: page.next }),
      await rep("", { size: 2, cursor: page.next }),
      await rep("/context"),
      await rep("/enquiries/ravi"),
    ]) {
      expect(result.statusCode).toBe(403);
      expect(/Ravi|total|timeline/.test(result.body)).toBe(false);
    }
  } finally {
    await app.close();
  }
});

it("P2–P5: reconcile every group, keep shared restrictions beside holds and deny hidden detail", async () => {
  const { app, domain, store } = await scenario();
  try {
    const manager = members.find((m) => m.id === "meera")!;
    const rep = members.find((m) => m.id === "rep")!;
    const before = await store.read("sahaja");
    const all = await domain.pipeline.list(manager, { search: "", size: 50 });
    expect(all.total).toBe(before.contacts.length);
    const ids: string[] = [];
    for (const group of all.groups) {
      const selected = await domain.pipeline.list(manager, {
        search: "",
        stage: group.stage,
        size: 50,
      });
      expect(selected.total).toBe(group.total);
      expect(selected.rows).toEqual(
        all.rows.filter((r) => r.stage === group.stage),
      );
      ids.push(...selected.rows.map((r) => r.id));
    }
    expect(ids.sort()).toEqual(before.contacts.map((c) => c.id).sort());
    const assigned = await domain.pipeline.list(rep, { search: "", size: 50 });
    expect(assigned.total).toBe(2);
    expect(assigned.rows.map((r) => r.id).sort()).toEqual(["ravi", "sana"]);
    for (const id of ["rep", "second", "ops"]) {
      await expect(
        domain.pipeline.context(
          members.find((m) => m.id === id)!,
          "kavya",
        ),
      ).rejects.toMatchObject({ status: id === "ops" ? 403 : 404 });
    }
    await domain.execute(manager, "pipeline-household-stop", {
      type: "stop",
      id: "ravi",
      version: before.version,
    });
    const detail = await domain.pipeline.context(manager, "kavya");
    expect(detail.timeline?.summary).toMatchObject({
      stage: "pending",
      booking: "pending",
      slot: "11:00",
      restriction: "confirmed",
    });
    expect(/Ravi|Shift change/.test(JSON.stringify(detail))).toBe(false);
    expect(detail.contacts[0]?.protection?.history).toHaveLength(1);
    const owner = members.find((m) => m.id === "owner")!;
    await domain.team.change(owner, "qa-revoke-rep", {
      type: "emergency",
      memberId: "rep",
      version: detail.version,
      reason: "Access concern",
    });
    await expect(
      domain.pipeline.list(rep, { search: "", size: 25 }),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      domain.pipeline.list(rep, {
        search: "",
        size: 25,
        cursor: "invalid.cursor",
      }),
    ).rejects.toMatchObject({ status: 403 });
    await expect(domain.pipeline.context(rep, "ravi")).rejects.toMatchObject({
      status: 403,
    });
    expect(
      (await domain.pipeline.context(manager, "sana")).timeline?.summary.stage,
    ).toBe("booked");
  } finally {
    await app.close();
  }
});

it("P5: assigned CSV enquiry hides manager provenance on workspace, list and detail", async () => {
  const { app, domain, session } = await scenario(true);
  try {
    const rep = members.find((m) => m.id === "rep")!;
    const workspace = await (await session("rep")).workspace();
    const mona = workspace.contacts.find((c) => c.name === "Mona")!;
    expect(mona).toBeDefined();
    const list = await domain.pipeline.list(rep, { search: "Mona", size: 25 });
    expect(list.total).toBe(1);
    const detail = await domain.pipeline.context(rep, mona.id);
    for (const response of [workspace, list, detail]) {
      expect(
        /legacy-a|EV-A|batchId|evidenceRef|recordId|sourceAccount|originalOwner/.test(
          JSON.stringify(response),
        ),
      ).toBe(false);
    }
  } finally {
    await app.close();
  }
});

it("P5 data: a representative sees Ravi without his household's pending booking or manager batch identifiers", async () => {
  const { app, session } = await scenario();
  try {
    const manager = await (await session("meera")).workspace();
    const batch = manager.lastImport!;
    expect(batch.contactIds).toHaveLength(1);
    for (const id of ["rep", "second", "ops"]) {
      const view = await (await session(id)).workspace();
      expect(view.lastImport).toBeUndefined();
      expect(JSON.stringify(view).includes(batch.id)).toBe(false);
      expect(view.contacts.some((c) => batch.contactIds.includes(c.id))).toBe(
        false,
      );
      expect(view.contacts.some((c) => c.id === "kavya")).toBe(false);
      expect(view.contacts.some((c) => c.id === "ravi")).toBe(id === "rep");
    }
  } finally {
    await app.close();
  }
});
