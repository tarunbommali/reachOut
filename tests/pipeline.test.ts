import { it, expect } from "vitest";
import { readFile } from "node:fs/promises";
import { service, type BusinessState } from "@reachout/domain";
import { memoryStore } from "@reachout/db";
import { members, invitees, seeds } from "@reachout/fixtures";
import { simulatedCalendar } from "@reachout/providers";

const manager = members.find((m) => m.id === "meera")!;
const rep = members.find((m) => m.id === "rep")!;
const query = { search: "", size: 25 };
async function setup(mutate: (state: BusinessState) => void) {
  const sample: BusinessState[] = JSON.parse(
    await readFile(
      new URL("./fixtures/durable-stops-f04.json", import.meta.url),
      "utf8",
    ),
  );
  mutate(sample[0]!);
  const store = memoryStore(sample);
  const domain = service(store, seeds, simulatedCalendar, [
    ...members,
    ...invitees,
  ]);
  return { store, ...domain };
}
it("paginates a single visible set across ties and missing timestamps, binding cursors to actor and filter", async () => {
  const { pipeline, store } = await setup((state) => {
    const p = state.contacts[0]!;
    state.contacts = Array.from({ length: 103 }, (_, i) => ({
      ...p,
      id: "test-" + i,
      assignedTo: i % 4 ? "meera" : "rep",
      enquiry:
        i % 10 === 9
          ? undefined
          : { ...p.enquiry!, id: "tie" + String(i).padStart(3, "0") },
    })).reverse();
  });
  try {
    const first = await pipeline.list(manager, query);
    expect(first.total).toBe(103);
    for (const q of [
      { ...query, stage: "review" as const },
      { ...query, size: 1 },
      { ...query, search: "Mona" },
    ]) {
      await expect(
        pipeline.list(manager, { ...q, cursor: first.next }),
      ).rejects.toMatchObject({ status: 409 });
    }
    await expect(
      pipeline.list(rep, { ...query, cursor: first.next }),
    ).rejects.toMatchObject({ status: 409 });
    const ids = [];
    let page = first;
    for (;;) {
      expect(page.groups.reduce((n, g) => n + g.total, 0)).toEqual(page.total);
      ids.push(...page.rows.map((p) => p.id));
      if (!page.next) break;
      page = await pipeline.list(manager, { ...query, cursor: page.next });
    }
    expect(new Set(ids).size).toBe(103);
    expect(ids.slice(0, 3)).toEqual(["test-0", "test-1", "test-2"]);
    expect(ids.slice(-10)).toEqual(
      Array.from({ length: 10 }, (_, i) => "test-" + (10 * i + 9)).sort(),
    );
    expect((await pipeline.list(rep, query)).total).toEqual(26);
  } finally {
    await store.close();
  }
});

it("keeps cancellations, bookings and unresolved evidence distinct and never fabricates a callback", async () => {
  const { pipeline, store } = await setup((state) => {
    const p = state.contacts[0]!;
    state.contacts = [
      {
        ...p,
        id: "booked",
        status: "fulfilled",
        booking: "confirmed",
        stopped: true,
      },
      { ...p, id: "missing", status: "stopped", stopped: true },
      {
        ...p,
        id: "conflict",
        status: "new",
        booking: "confirmed",
        stopped: true,
      },
      { ...p, id: "ended", status: "stopped", stopped: true, time: "14:00" },
      {
        ...p,
        id: "hold",
        status: "stopped",
        booking: "pending",
        slot: "11:00",
        stopped: true,
      },
    ];
  });
  try {
    const original = await store.read("sahaja");
    const { rows } = await pipeline.list(manager, query);
    expect(Object.fromEntries(rows.map((r) => [r.id, r.stage]))).toEqual({
      booked: "booked",
      missing: "unknown",
      conflict: "unknown",
      ended: "cancelled",
      hold: "pending",
    });
    expect(rows.every((r) => !r.due && r.restriction === "confirmed")).toBe(
      true,
    );
    expect(
      (await pipeline.context(manager, "booked")).timeline?.summary.nextStep,
    ).toBe("Attendance pending");
    expect(await store.read("sahaja")).toEqual(original);
  } finally {
    await store.close();
  }
});
it("keeps acquisition dates separate and paginates ties without mixing other activity", async () => {
  let id = "";
  const { pipeline, store } = await setup((state) => {
    const p = state.contacts[0]!;
    id = p.id;
    p.transfers = Array.from({ length: 104 }, (_, i) => ({
      from: "Team",
      to: "Team " + i,
      by: "Manager",
      reason: "Shift change",
      at: "2026-12-23T19:00:00.000Z",
    }));
  });
  try {
    const slices = await Promise.all(
      [0, 1, 2, 3].map(
        async (page) => (await pipeline.context(manager, id, page)).timeline!,
      ),
    );
    expect(slices.map((s) => s.more)).toEqual([true, true, false, false]);
    const events = slices.flatMap((s) => s.events);
    expect(events).toHaveLength(107);
    expect(events.slice(0, 104).map((e) => e.label)).toEqual(
      Array.from({ length: 104 }, (_, i) => "Reassigned to Team " + i),
    );
    expect(events.at(-1)).toEqual({
      label: "Source obtained",
      date: "2026-01-15",
      at: null,
    });
  } finally {
    await store.close();
  }
});
