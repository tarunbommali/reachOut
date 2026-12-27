import { randomUUID } from "node:crypto";
import type { BusinessState, Command, Store } from "@reachout/domain";
import { scope, type Journal } from "../../packages/db/src/journal.js";

type Claim = Readonly<{
  id: string;
  business: string;
  contact: string;
  phone: string;
  revision: number;
  generation: number;
  expires: number;
  owner: string;
}>;
const deny = (): never => {
  throw new Error("Contact authorization denied");
};

// Exercise the stop ledger across separate authorization and reservation transactions.
// Queue claims finish before any transaction obtains policy or callback locks.
export function contactAuthorization(store: Store, ledger: Journal) {
  const issued = new WeakSet<Claim>();
  const check = (g: number) => {
    if (!ledger.permit(g)) deny();
  };
  async function claim(
    business: string,
    contact: string,
    generation: number,
  ): Promise<Claim> {
    check(generation);
    const state = await store.read(business);
    const p = state.contacts.find((x) => x.id === contact) ?? deny();
    check(generation);
    const ticket = Object.freeze({
      business,
      contact,
      generation,
      id: randomUUID(),
      phone: p.phoneId,
      owner: p.assignedTo,
      revision: state.version,
      expires: ledger.clock() + 15000,
    });
    issued.add(ticket);
    return ticket;
  }
  async function step(t: Claim, phase: "authorize" | "reserve" | "submit") {
    check(t.generation);
    if (!issued.has(t)) deny();
    const key = t.id + "-" + phase;
    const command: Command = {
      businessId: t.business,
      actorId: "policy",
      key,
      action: { type: "authorizeContact", id: t.contact, nonce: t.id },
      phoneIds: [t.phone],
    };
    const phone = scope(t.business, t.phone);
    const validate = (s: BusinessState) => {
      check(t.generation);
      ledger.overlay(s);
      const p = s.contacts.find((c) => c.id === t.contact);
      if (
        ledger.clock() >= t.expires ||
        !p ||
        p.phoneId !== t.phone ||
        p.assignedTo !== t.owner ||
        p.stopped ||
        p.booking === "pending" ||
        p.status !== "open" ||
        !p.time ||
        !p.purposes.length ||
        (s.team &&
          !s.team.members.some((m) => m.id === p.assignedTo && m.active)) ||
        s.holds?.some((h) => h.phoneId === t.phone) ||
        ledger.read().uncertain[phone] ||
        s.version !==
          t.revision + (phase === "authorize" ? 0 : phase === "reserve" ? 1 : 2)
      )
        deny();
      const occupied = s.attempts?.find(
        (a) => a.phoneId === t.phone && a.phase !== "cancelled",
      );
      if (
        phase === "authorize"
          ? !!occupied
          : !occupied ||
            occupied.id !== t.id ||
            occupied.generation !== t.generation ||
            occupied.revision !== t.revision ||
            occupied.phase !== (phase === "reserve" ? "authorized" : "unknown")
      )
        deny();
    };
    await store.commit(command, validate, (s) => {
      if (phase === "authorize") {
        (s.attempts ??= []).push({
          id: t.id,
          contactId: t.contact,
          phoneId: t.phone,
          revision: t.revision,
          generation: t.generation,
          phase: "authorized",
        });
      } else if (phase === "reserve") {
        // Commit uncertainty before the separate last check. A crash requires
        // reconciliation, even if the counter was never advanced.
        s.attempts!.find((a) => a.id === t.id)!.phase = "unknown";
      } else if (!ledger.reserveAttempt(t.generation, phone, t.id)) deny();
      return { version: ++s.version, message: "Authorization recorded." };
    });
  }
  return {
    claim,
    authorize: (t: Claim) => step(t, "authorize"),
    async reserve(t: Claim) {
      await step(t, "reserve");
      await step(t, "submit");
    },
    reservations: () => Object.keys(ledger.read().uncertain).length,
  };
}
