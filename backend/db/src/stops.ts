import {
  Reject,
  type Command,
  type Store,
  type BusinessState,
  type StopRecord,
} from "@reachout/domain";
import type { Receipt } from "@reachout/contracts";
import {
  digest,
  operation,
  scope,
  type Intake,
  type Journal,
} from "./journal.js";

export type Primary = Store & {
  previous: (c: Command) => Promise<Receipt | undefined>;
};
export function inherit(state: BusinessState) {
  for (const p of state.contacts) {
    if (
      (p.stopped || p.status === "stopped") &&
      !state.stops?.some((s) => s.phoneId === p.phoneId)
    ) {
      (state.stops ??= []).push({
        phoneId: p.phoneId,
        operationId: "existing-" + p.phoneId,
        source: "existing",
        number: p.number,
        at: null,
      });
    }
  }
  enforce(state);
}
export function enforce(state: BusinessState) {
  const blocked = new Set(state.stops?.map((s) => s.phoneId));
  for (const p of state.contacts) {
    p.stopped = blocked.has(p.phoneId);
    if (p.stopped && p.status === "open") p.status = "stopped";
  }
  for (const a of state.attempts ?? []) {
    if (
      a.phase === "authorized" &&
      (blocked.has(a.phoneId) ||
        !state.contacts.some(
          (p) =>
            p.id === a.contactId &&
            p.phoneId === a.phoneId &&
            p.status === "open" &&
            p.booking !== "pending",
        ))
    )
      a.phase = "cancelled";
  }
}
export function publishable(state: BusinessState) {
  delete state.recovery;
  delete state.holds;
  enforce(state);
}
const uncertain =
  "Stop unconfirmed. We couldn’t verify the stop. Do not call. Ask a manager for help.";
function save(state: BusinessState, record: StopRecord) {
  if (state.stops?.some((r) => r.operationId === record.operationId))
    throw new Reject(503, uncertain);
  (state.stops ??= []).unshift(record);
  enforce(state);
}
function checked(state: BusinessState, item: Intake) {
  const r = item.record;
  const s = state.stops?.find((t) => t.operationId === r.operationId);
  return (
    s &&
    s.phoneId === r.phoneId &&
    s.at === r.at &&
    s.number === r.number &&
    s.actorRef === r.actorRef &&
    !state.contacts.some(
      (p) => p.phoneId === r.phoneId && (!p.stopped || p.status === "open"),
    ) &&
    s.source === r.source &&
    s.authority === r.authority &&
    !state.attempts?.some(
      (a) => a.phoneId === r.phoneId && a.phase === "authorized",
    )
  );
}
export function protectedStore(raw: Primary, ledger: Journal) {
  async function verify(item: Intake) {
    if (ledger.faults.has("primary")) throw new Error("Primary unavailable");
    const state = await raw.read(item.command.businessId, true);
    if (!checked(state, item) || !(await raw.previous(item.command)))
      throw new Error("Primary evidence incomplete");
    return digest(
      JSON.stringify([
        item.record.operationId,
        item.record.phoneId,
        item.record.at,
      ]),
    );
  }
  async function apply(
    item: Intake,
    authorize: (s: BusinessState) => void,
    update?: (s: BusinessState) => Receipt,
  ) {
    const { record, command } = item;
    if (ledger.faults.has("primary")) throw new Error("Primary unavailable");
    return raw.commit(
      { ...command, phoneIds: [record.phoneId] },
      (state) => {
        authorize(state);
        if (update && "id" in command.action) {
          const id = command.action.id;
          if (
            !state.contacts.some(
              (p) => p.id === id && p.phoneId === record.phoneId,
            )
          )
            throw new Reject(
              409,
              "Stop binding changed. Manager review required.",
            );
        }
      },
      (state) => {
        save(
          state,
          update
            ? record
            : {
                ...record,
                recoveredAt: new Date(ledger.clock()).toISOString(),
              },
        );
        const receipt = update
          ? update(state)
          : {
              message:
                "Sales calls blocked for this number across the business.",
              version: ++state.version,
            };
        if (!update) state.audit.unshift("Sales stop · recovered");
        if (ledger.faults.has("beforePublish"))
          throw new Error("Injected rollback");
        return { ...receipt, stopState: "confirmed" };
      },
    );
  }
  async function complete(item: Intake) {
    const stamp = await verify(item);
    if (ledger.faults.has("afterCommit"))
      throw new Error("Injected acknowledgement loss");
    ledger.finish(item.record.operationId, stamp);
  }
  async function protect(
    c: Command,
    authorize: (s: BusinessState) => void,
    update: (s: BusinessState) => Receipt,
  ) {
    const action = c.action;
    if (action.type !== "stop") throw new Reject(409, uncertain);
    // Resolve a trusted scope before registering a restrictive operation. A stale
    // or guessed contact cannot cause an independent stop on another phone.
    const before = await raw.read(c.businessId, true);
    authorize(before);
    const p = before.contacts.find((p) => p.id === action.id);
    if (!p) throw new Reject(404, "Record unavailable.");
    const prior = await raw.previous(c);
    const id = operation(c);
    if (prior && !prior.stopState) {
      if (!p.stopped) throw new Reject(503, uncertain);
      return prior;
    }
    let item: Intake = {
      command: c,
      producer: "local-api",
      record: {
        phoneId: p.phoneId,
        number: p.number,
        operationId: id,
        source: "staff",
        actorRef: scope(c.businessId, c.actorId),
        authority: c.authority ?? "staff",
        at: new Date(ledger.clock()).toISOString(),
      },
    };
    // A missing gate can leave a restrictive primary commit without a journal
    // entry. Repair on exact replay using its original time and attribution.
    const existing = before.stops?.find((s) => s.operationId === id);
    if (existing && prior) {
      if (
        existing.phoneId !== p.phoneId ||
        existing.actorRef !== item.record.actorRef
      )
        throw new Reject(409, uncertain);
      item.record = { ...item.record, at: existing.at };
    }
    let captured = false;
    try {
      item = ledger.capture(item);
      captured = true;
    } catch (error) {
      if (error instanceof Reject) throw error;
      ledger.contain();
    }
    try {
      const receipt = await apply(item, authorize, update);
      if (!captured) throw new Reject(503, uncertain);
      await complete(item);
      return receipt;
    } catch (error) {
      if (error instanceof Reject && error.status !== 503) {
        ledger.contain();
        throw error;
      }
      // A concurrent identical request can own the phone lock longer than
      // our local lock budget. Reconcile a committed peer before enqueueing.
      if (captured && !ledger.faults.size && !(error instanceof Reject)) {
        try {
          const current = await raw.read(c.businessId, true);
          authorize(current);
          const saved = await raw.previous(c);
          if (
            saved?.stopState === "confirmed" &&
            current.contacts.some(
              (row) =>
                row.id === action.id && row.phoneId === item.record.phoneId,
            )
          ) {
            await complete(item);
            return saved;
          }
        } catch (check) {
          if (check instanceof Reject && check.status !== 503) throw check;
        }
      }
      ledger.contain();
      if (captured) {
        try {
          ledger.enqueue(id);
          return {
            version: before.version,
            stopState: "pending" as const,
            message:
              "Protection pending. Sales calls are on hold. We’re still saving the stop.",
          };
        } catch {
          /* Never turn a failed fallback delivery into confirmation. */
        }
      }
      throw new Reject(503, uncertain);
    }
  }
  // Trusted synthetic intake is separate from staff HTTP. It only accepts an
  // already resolved business phone reference, never a suffix or customer name.
  function emergency(
    businessId: string,
    phoneId: string,
    number: string,
    key: string,
  ) {
    if (
      !/^manual-[a-f0-9]{64}$/.test(phoneId) ||
      !/^\+91 ••••• ••\d{3}$/.test(number) ||
      !key ||
      !businessId
    ) {
      ledger.contain();
      throw new Reject(503, uncertain);
    }
    const command: Command = {
      businessId,
      key,
      actorId: "recovery",
      action: { type: "stop", id: "emergency", version: 0 },
    };
    const id = operation(command);
    ledger.contain();
    try {
      ledger.capture({
        command,
        producer: "local-fallback",
        record: {
          phoneId,
          number,
          operationId: id,
          source: "emergency",
          actorRef: "system",
          authority: "system",
          at: new Date(ledger.clock()).toISOString(),
        },
      });
      ledger.enqueue(id);
      return id;
    } catch {
      throw new Reject(503, uncertain);
    }
  }
  const store: Store = {
    readLeads: raw.readLeads,
    read: (id, priority) => raw.read(id, priority),
    overlay(state, partial) {
      ledger.overlay(state, partial);
    },
    async lookupStop(c, phoneId) {
      try {
        const id = operation(c);
        const control = ledger.read();
        const entry = control.registry[id];
        if (!entry) {
          const current = await raw.read(c.businessId, true);
          if (
            c.action.type !== "stop" ||
            current.version !== c.action.version ||
            (await raw.previous(c))
          )
            return "unconfirmed";
          return "absent";
        }
        const item = ledger
          .all(control)
          .find((i) => i.record.operationId === id);
        if (
          !item ||
          item.record.phoneId !== phoneId ||
          (item.command.generation ?? 0) !== (c.generation ?? 0) ||
          c.action.type !== "stop" ||
          item.command.action.type !== "stop" ||
          c.action.id !== item.command.action.id ||
          c.action.version !== item.command.action.version
        )
          return "unconfirmed";
        if (entry.pending)
          return control.queue.some((d) => d.id === id)
            ? "pending"
            : "unconfirmed";
        return (await verify(item)) === entry.receipt
          ? "confirmed"
          : "unconfirmed";
      } catch {
        return "unconfirmed";
      }
    },
    async commit(c, authorize, update) {
      if (c.action.type === "stop") return protect(c, authorize, update);
      const receipt = await raw.commit(c, authorize, (state) => {
        const before = new Map(
          state.contacts.map((p) => [p.id, JSON.stringify(p)]),
        );
        const r = update(state);
        if (c.action.type !== "authorizeContact")
          for (const a of state.attempts ?? []) {
            const contact = state.contacts.find((p) => p.id === a.contactId);
            if (
              a.phase === "authorized" &&
              (["remove", "emergency", "changeRole"].includes(
                c.action.type,
              ) ||
                before.get(a.contactId) !== JSON.stringify(contact))
            )
              a.phase = "cancelled";
          }
        return r;
      });
      if (
        ["changeRole", "remove", "emergency", "accept"].includes(c.action.type)
      )
        ledger.remember(await raw.read(c.businessId, true));
      return receipt;
    },
    async close() {
      ledger.close();
      await raw.close();
    },
  };
  const recovery = {
    ledger,
    emergency,
    async drain(queuedOnly = false) {
      try {
        if (ledger.faults.has("queueRead"))
          throw new Error("Queue unavailable");
        const control = ledger.read();
        const queued = new Set(control.queue.map((d) => d.id));
        // Automatic retries must never race an in-flight API capture or
        // apply a rejected request. Full history replay is a restore action.
        const list = ledger.all(control).filter(
          (item) => !queuedOnly || queued.has(item.record.operationId),
        );
        for (const item of list) {
          const deliveries = ledger
            .read()
            .queue.filter((d) => d.id === item.record.operationId);
          if (
            deliveries.some((d) => d.lane === "dead" || d.state !== "visible")
          )
            throw new Error("Delivery needs review");
          await apply(item, () => {});
          await complete(item);
        }
        return list.length;
      } catch {
        ledger.contain();
        throw new Reject(
          503,
          "Recovery incomplete. Sales activity remains paused.",
        );
      }
    },
    async sample(leader: string) {
      try {
        const control = ledger.read();
        if (
          ledger.faults.has("primary") ||
          !Object.keys(control.baseline).length
        )
          throw new Error("No verified primary");
        for (const [business, phones] of Object.entries(control.baseline)) {
          const state = await raw.read(business, true);
          inherit(state);
          const existing =
            state.stops
              ?.filter((s) => s.source === "existing")
              .map((s) => scope(business, s.phoneId)) ?? [];
          if (
            phones.length !== existing.length ||
            phones.some((p) => !existing.includes(p)) ||
            state.stops?.some(
              (s) => s.source !== "existing" && !control.registry[s.operationId],
            )
          )
            throw new Error("Checkpoint mismatch");
          for (const [key, generation] of Object.entries(control.access)) {
            if (control.accessBusiness[key] !== business) continue;
            const m = state.team?.members.find(
              (row) => scope(business, row.id) === key,
            );
            if (!m || m.generation < generation)
              throw new Error("Access evidence mismatch");
          }
        }
        for (const item of ledger.all(control)) {
          const receipt = await verify(item);
          if (control.registry[item.record.operationId]?.receipt !== receipt)
            throw new Error("Receipt mismatch");
        }
        return ledger.sample(leader, control.generation);
      } catch {
        ledger.contain();
        return false;
      }
    },
  };
  return { ...store, recovery };
}
