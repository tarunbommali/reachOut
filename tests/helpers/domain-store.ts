import { createHash } from "node:crypto";
import { Reject, type BusinessState, type Command } from "@reachout/domain";
import type { Receipt } from "@reachout/contracts";
import {
  protectedStore,
  inherit,
  publishable,
  type Primary,
} from "../../packages/db/src/stops.js";
import { journal, type JournalOptions } from "../../packages/db/src/journal.js";

type Identity = { business_id: string; actor_id: string; request_key: string };
type RecordResult = { fingerprint: string; receipt: Receipt };

function identity(c: Command): Identity {
  return { business_id: c.businessId, actor_id: c.actorId, request_key: c.key };
}
function fingerprint(c: Command) {
  // Keep existing receipts replayable. Never copy lead input into the receipt table.
  const input = JSON.stringify(
    c.generation ? [c.generation, c.action] : c.action,
  );
  return c.generation ||
    [
      "createLead",
      "importLeads",
      "invite",
      "accept",
      "withdraw",
      "changeRole",
      "remove",
      "emergency",
      "recover",
    ].includes(c.action.type)
    ? createHash("sha256").update(input).digest("hex")
    : input;
}
function replay(c: Command, row: RecordResult) {
  if (row.fingerprint !== fingerprint(c))
    throw new Reject(
      409,
      "This request key already identifies a different change.",
    );
  return row.receipt;
}

export function domainStore(
  seeds: BusinessState[],
  options: JournalOptions & {} = {},
) {
  const ledger = journal(options);
  if (options.initialize !== false)
    ledger.checkpoint(
      seeds.map((s) => {
        const initial = structuredClone(s);
        inherit(initial);
        return initial;
      }),
    );
  const data = new Map(seeds.map((s) => [s.company.id, structuredClone(s)]));
  const receipts = new Map<string, RecordResult>();
  function read(id: string) {
    const state = data.get(id);
    if (!state) throw new Reject(404, "Workspace unavailable.");
    return structuredClone(state);
  }
  const raw: Primary = {
    async read(id) {
      return read(id);
    },
    async previous(c) {
      const prev = receipts.get(JSON.stringify(identity(c)));
      return prev && replay(c, prev);
    },
    async commit(c, authorize, update) {
      const id = JSON.stringify(identity(c));
      const next = read(c.businessId);
      inherit(next);
      authorize(next);
      const prev = receipts.get(id);
      if (prev) return replay(c, prev);
      const receipt = update(next);
      publishable(next);
      data.set(c.businessId, next);
      receipts.set(id, { fingerprint: fingerprint(c), receipt });
      return receipt;
    },
    async close() {
      data.clear();
      receipts.clear();
    },
  };
  return protectedStore(raw, ledger);
}
