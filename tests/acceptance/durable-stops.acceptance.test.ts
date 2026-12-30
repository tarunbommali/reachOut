import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { BusinessState } from "@reachout/domain";
import { businessServer } from "../helpers/business-server.js";

it("stops the existing household once and preserves its commitments and tenant boundary", async () => {
  const states: BusinessState[] = JSON.parse(
    await readFile(
      new URL("../fixtures/durable-stops-f04.json", import.meta.url),
      "utf8",
    ),
  );
  const app = await businessServer(states);
  const store = app.storage;
  const other = await store.read("nava");
  try {
    const before = await store.read("sahaja");
    expect(before.contacts).toHaveLength(9);
    expect(before.imports).toHaveLength(1);
    expect(before.team?.members.find((m) => m.id === "qa")).toMatchObject({
      active: false,
      generation: 1,
    });
    const auth = await app.signIn("meera");
    const stop = () =>
      app.inject({
        method: "POST",
        url: "/v1/enquiries/actions",
        headers: {
          ...auth,
          "idempotency-key": "qa-f05-existing-stop",
        },
        payload: { type: "stop", id: "ravi", version: before.version },
      });
    const first = await stop();
    expect(first.statusCode).toBe(200);
    const after = await store.read("sahaja");
    const replay = await stop();
    expect(replay.statusCode).toBe(200);
    expect(replay.json()).toEqual(first.json());
    expect(await store.read("sahaja")).toEqual(after);
    expect(await store.read("nava")).toEqual(other);
    for (const id of ["ravi", "kavya", "priya"])
      expect(after.contacts.find((c) => c.id === id)?.stopped).toBe(true);
    expect(after.contacts.find((c) => c.name === "Nira")?.stopped).toBe(false);
    expect(after.contacts.find((c) => c.id === "kavya")).toMatchObject({
      booking: "pending",
      slot: "11:00",
    });
    expect(after.contacts.find((c) => c.id === "ravi")).toMatchObject({
      owner: "Diya Patel",
      reviewDue: "16:30",
    });
    expect(after.contacts.find((c) => c.id === "sana")?.booking).toBe(
      "confirmed",
    );
    expect(after.team).toEqual(before.team);
    expect(after.imports).toEqual(before.imports);
  } finally {
    await app.close();
  }
});

it("replays independent evidence after restoring a pre-stop primary with empty queues", async () => {
  const states: BusinessState[] = JSON.parse(
    await readFile(
      new URL("../fixtures/durable-stops-f04.json", import.meta.url),
      "utf8",
    ),
  );
  const directory = await mkdtemp(join(tmpdir(), "qa-f05-restore-"));
  let now = 1000;
  const options = { directory, environment: "qa-restore", clock: () => now };
  let app = await businessServer(states, options);
  let store = app.storage;
  try {
    const baseline = await store.read("sahaja");
    store.recovery.ledger.checkpoint([baseline]);
    const ravi = baseline.contacts.find((c) => c.id === "ravi")!;
    store.recovery.emergency(
      "sahaja",
      ravi.phoneId,
      ravi.number,
      "qa-f05-restore",
    );
    await store.recovery.drain();
    expect(store.recovery.ledger.read().queue).toHaveLength(0);
    const previousLeader = store.recovery.ledger.lead();
    for (let sample = 0; sample < 7; sample++) {
      expect(await store.recovery.sample(previousLeader)).toBe(sample === 6);
      if (sample < 6) now += 30000;
    }
    store.recovery.ledger.pause(false);
    const oldGeneration = store.recovery.ledger.read().generation;
    expect(store.recovery.ledger.permit(oldGeneration)).toBe(true);
    await app.close();
    app = await businessServer(states, options);
    store = app.storage;
    const { ledger } = store.recovery;
    expect(
      (await store.read("sahaja")).contacts.find((c) => c.id === "ravi")
        ?.stopped,
    ).toBe(false);
    expect(ledger.permit(oldGeneration)).toBe(false);
    now += 61000;
    const leader = ledger.lead();
    expect(await store.recovery.sample(leader)).toBe(false);
    ledger.missing.add(1);
    await expect(store.recovery.drain()).rejects.toThrow();
    expect(ledger.permit(oldGeneration)).toBe(false);
    ledger.missing.clear();
    await store.recovery.drain();
    const recovered = await store.read("sahaja");
    expect(
      recovered.contacts
        .filter((c) => c.phoneId === ravi.phoneId)
        .map((c) => c.stopped),
    ).toEqual([true, true]);
    expect(recovered.contacts.find((c) => c.name === "Nira")?.stopped).toBe(
      false,
    );
    await store.recovery.drain();
    expect(await store.read("sahaja")).toEqual(recovered);
    for (let sample = 0; sample < 7; sample++) {
      expect(await store.recovery.sample(leader)).toBe(sample === 6);
      if (sample < 6) now += 30000;
    }
    ledger.pause(false);
    expect(ledger.permit(oldGeneration)).toBe(false);
    expect(ledger.permit(ledger.read().generation)).toBe(true);
  } finally {
    await app.close();
    await rm(directory, { recursive: true, force: true });
  }
});
