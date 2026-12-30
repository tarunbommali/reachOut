import { describe, expect, it, vi } from "vitest";
import {
  changeMembership,
  type MembershipCommand,
  type MembershipResult,
  type MembershipSnapshot,
  type RunMembershipTransaction,
} from "@reachout/application";
import { members, seeds } from "../fixtures/businesses.js";

const owner = members.find((m) => m.id === "owner")!;
const removal: MembershipCommand = {
  key: "remove-meera",
  reason: "Staff departure",
  expectedVersion: 1,
  edit: { membershipId: "meera", status: "deactivated", successorId: "rep" },
};
const dueAt = "2026-12-28T09:00:00.000Z";

function fixture() {
  const directory = members.filter((m) => m.businessId === owner.businessId);
  const state: MembershipSnapshot = {
    ...structuredClone(seeds[0]!),
    contacts: [structuredClone(seeds[0]!.contacts[0]!)],
    callbacks: [{ id: "callback", assignedTo: "meera", dueAt, version: 3 }],
    team: {
      schema: 1,
      members: directory.map(({ id, role, active }) => {
        if (role === "platform") throw Error("Invalid fixture");
        return { id, role, active, generation: 0 };
      }),
      invitations: [],
      history: [],
    },
  };
  let committed = {
    state,
    receipts: new Map<
      string,
      { fingerprint: string; result: MembershipResult }
    >(),
    revoked: [] as string[],
    importOwners: ["meera", "rep"],
    events: [] as string[],
  };
  const beforeCommit = vi.fn(() => {});
  const afterCommit = vi.fn(() => {});
  const lookup = vi.fn(() => {});
  const publish = vi.fn(() => {});

  // Stage changes privately. A rejected callback or failed commit exposes none
  // of them. A lost response after commit leaves all effects visible to retry.
  const run: RunMembershipTransaction = async (business, actor, work) => {
    const draft = structuredClone(committed);
    const scoped = (key: string) => JSON.stringify([business, actor, key]);
    const result = await work({
      state: draft.state,
      directory,
      async requireReason() {
        return "departure";
      },
      async previous(key, fingerprint) {
        lookup();
        const prior = draft.receipts.get(scoped(key));
        return (
          prior && {
            matches: prior.fingerprint === fingerprint,
            result: prior.result,
          }
        );
      },
      async publish(next) {
        publish();
        for (const member of next.team.members) {
          const old = draft.state.team.members.find((m) => m.id === member.id)!;
          if (member.generation === old.generation) continue;
          draft.revoked.push(member.id);
          draft.importOwners = draft.importOwners.filter(
            (id) => id !== member.id,
          );
        }
        for (const task of next.callbacks) {
          const old = draft.state.callbacks.find((t) => t.id === task.id)!;
          if (task.assignedTo !== old.assignedTo) draft.events.push(task.id);
        }
        draft.state = next;
      },
      async remember(key, fingerprint, result) {
        draft.receipts.set(scoped(key), { fingerprint, result });
      },
    });
    beforeCommit();
    committed = structuredClone(draft);
    afterCommit();
    return result;
  };
  return {
    run,
    read: () => committed,
    beforeCommit,
    afterCommit,
    lookup,
    publish,
  };
}

describe("WP03 membership application workflow", () => {
  it("updates a role without transferring the member's open work", async () => {
    const f = fixture();
    await changeMembership(f.run, owner, {
      key: "change-role",
      expectedVersion: 1,
      reason: "Responsibilities changed",
      edit: { membershipId: "meera", role: "STAFF" },
    });
    const saved = f.read();
    expect(
      saved.state.team.members.find((m) => m.id === "meera"),
    ).toMatchObject({ role: "representative", generation: 1, active: true });
    expect(saved.state.callbacks[0]).toMatchObject({
      assignedTo: "meera",
      dueAt,
    });
    expect(saved.state.team.history[0]?.action).toBe("changeRole");
    expect(saved.events).toEqual([]);
  });

  it("reactivates without reclaiming work or allowing an old removal to run again", async () => {
    const f = fixture();
    const result = await changeMembership(f.run, owner, removal);
    await changeMembership(f.run, owner, {
      key: "restore-meera",
      expectedVersion: 2,
      reason: "Temporary cover",
      edit: { membershipId: "meera", status: "active" },
    });
    await expect(changeMembership(f.run, owner, removal)).resolves.toEqual(
      result,
    );
    const saved = f.read();
    expect(
      saved.state.team.members.find((m) => m.id === "meera"),
    ).toMatchObject({ active: true, generation: 2 });
    expect(saved.state.callbacks[0]).toMatchObject({
      assignedTo: "rep",
      dueAt,
    });
    expect(saved.state.version).toBe(3);
    expect(saved.events).toEqual(["callback"]);
  });

  it("fails closed when the transaction omits the callback inventory", async () => {
    const f = fixture();
    const incomplete: RunMembershipTransaction = (business, actor, work) =>
      f.run(business, actor, (tx) => {
        Reflect.deleteProperty(tx.state, "callbacks");
        return work(tx);
      });
    await expect(
      changeMembership(incomplete, owner, removal),
    ).rejects.toMatchObject({ status: 503 });
    expect(f.publish).not.toHaveBeenCalled();
    expect(f.read().receipts.size).toBe(0);
  });

  it("moves open enquiries and callbacks once, even after a lost reply", async () => {
    const f = fixture();
    f.afterCommit.mockImplementationOnce(() => {
      throw Error("reply lost");
    });
    await expect(changeMembership(f.run, owner, removal)).rejects.toThrow(
      "reply lost",
    );
    const saved = structuredClone(f.read());
    const receipt = await changeMembership(f.run, owner, {
      ...removal,
      edit: {
        successorId: "rep",
        membershipId: "meera",
        status: "deactivated",
      },
    });
    expect(receipt).toMatchObject({ changed: true, version: 2 });
    expect(f.read()).toEqual(saved);
    expect(f.publish).toHaveBeenCalledTimes(1);
    expect(saved.state.callbacks[0]).toMatchObject({
      assignedTo: "rep",
      dueAt,
    });
    expect(saved.state.contacts[0]).toMatchObject({ assignedTo: "rep" });
    expect(saved.state.team.history).toHaveLength(1);
    expect(
      saved.state.team.members.find((m) => m.id === "meera"),
    ).toMatchObject({ active: false, generation: 1, changedAtVersion: 2 });
    expect(saved.revoked).toEqual(["meera"]);
    expect(saved.importOwners).toEqual(["rep"]);
    expect(saved.events).toEqual(["callback"]);
    expect(saved.receipts.size).toBe(1);
  });

  it("rolls back staged effects and the receipt, then permits a clean retry", async () => {
    const f = fixture();
    const original = structuredClone(f.read());
    f.beforeCommit.mockImplementationOnce(() => {
      throw Error("commit failed");
    });
    await expect(changeMembership(f.run, owner, removal)).rejects.toThrow(
      "commit failed",
    );
    expect(f.publish).toHaveBeenCalledOnce();
    expect(f.read()).toEqual(original);
    await changeMembership(f.run, owner, removal);
    expect(f.read().events).toEqual(["callback"]);
  });

  it("rechecks current authority before disclosing any prior receipt", async () => {
    const f = fixture();
    await changeMembership(f.run, owner, removal);
    f.read().state.team.members.find((m) => m.id === owner.id)!.generation++;
    for (const actor of [
      owner,
      { ...owner, businessId: "nava" },
      members[0]!,
    ]) {
      await expect(
        changeMembership(f.run, actor, removal),
      ).rejects.toMatchObject({ status: 403 });
    }
    expect(f.lookup).toHaveBeenCalledOnce();
  });

  it("records a no-op receipt without publishing state, audit or revocation", async () => {
    const f = fixture();
    const original = structuredClone(f.read().state);
    const unchanged = {
      ...removal,
      edit: { membershipId: "rep", role: "STAFF" as const },
    };
    const result = await changeMembership(f.run, owner, unchanged);
    expect(result).toMatchObject({ changed: false, version: 1 });
    expect(f.read().state).toEqual(original);
    expect(f.publish).not.toHaveBeenCalled();
    await expect(changeMembership(f.run, owner, removal)).rejects.toMatchObject(
      { status: 409 },
    );
    expect(f.read().receipts.size).toBe(1);
  });

  it("rejects stale decisions and conflicting retries before a second write", async () => {
    const f = fixture();
    await changeMembership(f.run, owner, removal);
    for (const change of [{ key: "different-key" }, { expectedVersion: 2 }]) {
      await expect(
        changeMembership(f.run, owner, { ...removal, ...change }),
      ).rejects.toMatchObject({ status: 409 });
    }
    expect(f.publish).toHaveBeenCalledOnce();
  });

  it.each([undefined, "qa", "second", "meera"])(
    "blocks invalid successor %s",
    async (successorId) => {
      const f = fixture();
      await expect(
        changeMembership(f.run, owner, {
          ...removal,
          edit: { ...removal.edit, successorId },
        }),
      ).rejects.toMatchObject({ status: 409 });
      expect(f.publish).not.toHaveBeenCalled();
      expect(f.read().receipts.size).toBe(0);
    },
  );

  it("rejects owner targets, foreign targets and malformed requests", async () => {
    const f = fixture();
    for (const [membershipId, status] of [
      ["owner", 403],
      ["second", 404],
    ] as const) {
      await expect(
        changeMembership(f.run, owner, {
          ...removal,
          edit: { ...removal.edit, membershipId },
        }),
      ).rejects.toMatchObject({ status });
    }
    for (const bad of [
      { key: "short" },
      { expectedVersion: -1 },
      { edit: { membershipId: "rep" } },
    ]) {
      await expect(
        changeMembership(f.run, owner, { ...removal, ...bad }),
      ).rejects.toMatchObject({ status: 422 });
    }
    expect(f.publish).not.toHaveBeenCalled();
  });
});
