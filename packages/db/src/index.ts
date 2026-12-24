import { fileURLToPath } from "node:url";
import { embeddedEmployees, postgresEmployees } from "./employees.js";
import { sql, type Transaction } from "kysely";
import { createHash, randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { Reject, type BusinessState, type Command } from "@reachout/domain";
import {
  type Identity,
  type RecordResult,
  type Schema,
  type LeadsTx,
  type SchedulingTx,
  type EvidenceTx,
} from "./schema.js";
import { project, header } from "./records.js";
import { leadSlice } from "./lead-slice.js";
import { writeLeads, restrict } from "./repositories/leads.js";
import { callbacks, attempts } from "./repositories/scheduling.js";
import { saveEvidence } from "./repositories/evidence.js";
import { memoryAuth, postgresAuth } from "./repositories/auth.js";
export { memoryAuth, postgresAuth, type AuthRepo } from "./repositories/auth.js";
export { migrations, migrationSql } from "./migrations.js";
import { protectedStore, inherit, publishable, type Primary } from "./stops.js";
import { journal, type JournalOptions } from "./journal.js";
import {
  discover,
  acquire,
  Rediscover,
  retryLocal,
  type Lock,
} from "./locks.js";
import { processPool, type Settings } from "./pool.js";
export { LockOrder, retryLocal } from "./locks.js";
export { budget } from "./pool.js";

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

export function memoryStore(
  seeds: BusinessState[],
  options: JournalOptions & { employeeDirectory?: string } = {},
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
  const local = embeddedEmployees(read, options.employeeDirectory);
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
      await local.close();
      data.clear();
      receipts.clear();
    },
  };
  return {
    ...protectedStore(raw, ledger),
    employees: local.employees,
    auth: memoryAuth(),
  };
}
function evidence(tx: Transaction<Schema>): EvidenceTx {
  return { insertInto: tx.insertInto.bind(tx) };
}
async function records(
  tx: Transaction<Schema>,
  old: BusinessState,
  state: BusinessState,
) {
  const leads: LeadsTx = {
    insertInto: tx.insertInto.bind(tx),
    updateTable: tx.updateTable.bind(tx),
    removeContacts: async (business, ids) => {
      await tx
        .deleteFrom("contacts")
        .where("business_id", "=", business)
        .where("contact_id", "in", ids)
        .execute();
    },
  };
  const scheduling: SchedulingTx = {
    insertInto: tx.insertInto.bind(tx),
    updateTable: tx.updateTable.bind(tx),
  };
  const added = await writeLeads(leads, old, state);
  await callbacks(scheduling, old, state);
  for (const s of added) await restrict(leads, state.company.id, s.phoneId);
  await attempts(scheduling, old, state);
  return added;
}
export interface StoreOptions {
  clock?: () => number;
  // Test barriers observe only table order. No fixture bindings in traces.
  trace?: (
    step: "discovered" | "locked" | "publishing",
    tables: Lock["table"][],
    action: Command["action"]["type"],
  ) => Promise<void>;
}
export async function openStore(
  cfg: Settings,
  seeds: BusinessState[],
  options: StoreOptions = {},
) {
  if (!cfg.DATABASE_URL)
    return memoryStore(seeds, {
      clock: options.clock,
      employeeDirectory: fileURLToPath(
        new URL("../../../.local-employees", import.meta.url),
      ),
    });
  const pool = processPool(cfg, "api");
  try {
    await pool.warm();
    const binding = await pool.use(false, (db) =>
      db.transaction().execute(async (tx) => {
        const created = await tx
          .insertInto("simulation_control")
          .values({ id: 1, environment: randomUUID() })
          .onConflict((c) => c.doNothing())
          .returningAll()
          .executeTakeFirst();
        const { environment } =
          created ??
          (await tx
            .selectFrom("simulation_control")
            .selectAll()
            .executeTakeFirstOrThrow());
        for (const seed of seeds) {
          const state = structuredClone(seed);
          inherit(state);
          const inserted = await tx
            .insertInto("simulation_workspaces")
            .values({ business_id: state.company.id, snapshot: header(state) })
            .onConflict((c) => c.doNothing())
            .returning("business_id")
            .executeTakeFirst();
          if (!inserted) continue;
          const added = await records(
            tx,
            { ...state, contacts: [], stops: [], attempts: [] },
            state,
          );
          await saveEvidence(evidence(tx), state.company.id, added);
        }
        const baseline: BusinessState[] = [];
        if (created)
          for (const row of await tx
            .selectFrom("simulation_workspaces")
            .select("business_id")
            .execute())
            baseline.push(await project(tx, row.business_id));
        return { environment, initialize: !!created, baseline };
      }),
    );
    const ledger = journal({
      ...binding,
      clock: options.clock,
      directory:
        cfg.STOP_EVIDENCE_DIR ?? resolve(".local-stops", binding.environment),
    });
    if (binding.initialize) ledger.checkpoint(binding.baseline);
    ledger.read();
    const raw: Primary = {
      readLeads: (id, scope) =>
        pool.use(false, (db) =>
          db
            .transaction()
            .setIsolationLevel("repeatable read")
            .execute((tx) => leadSlice(tx, id, scope, ledger)),
        ),
      read(id, priority = false) {
        return pool.use(priority, (db) =>
          db
            .transaction()
            .setIsolationLevel("repeatable read")
            .execute((tx) => project(tx, id)),
        );
      },
      previous(c) {
        return pool.use(true, async (db) => {
          const row = await db
            .selectFrom("simulation_receipts")
            .select(["fingerprint", "receipt"])
            .where((eb) => eb.and(identity(c)))
            .executeTakeFirst();
          return row && replay(c, row);
        });
      },
      commit(c, authorize, update) {
        const id = identity(c);
        const priority = c.action.type === "stop";
        return retryLocal(() =>
          pool.use(priority, (db) =>
            db.transaction().execute(async (tx) => {
              // Policy locks use the transaction's local statement budget.
              // Pool admission has its own independent 250 ms deadline.
              await sql`SET LOCAL lock_timeout = '2s'`.execute(tx);
              const discovery = await project(tx, c.businessId);
              const plan = discover(c, discovery);
              const tables = plan.map((l) => l.table);
              await options.trace?.("discovered", tables, c.action.type);
              await acquire(tx, plan);
              await options.trace?.("locked", tables, c.action.type);
              const old = await project(tx, c.businessId);
              if (JSON.stringify(discover(c, old)) !== JSON.stringify(plan))
                throw new Rediscover();
              const state = structuredClone(old);
              authorize(state);
              const prev = await tx
                .selectFrom("simulation_receipts")
                .select(["fingerprint", "receipt"])
                .where((eb) => eb.and(id))
                .executeTakeFirst();
              if (prev) return replay(c, prev);
              const receipt = update(state);
              publishable(state);
              const added = await records(tx, old, state);
              // Publish the new header only if the read model still has its version.
              const changed = await tx
                .updateTable("simulation_workspaces")
                .set({ snapshot: header(state) })
                .where("business_id", "=", id.business_id)
                .where(
                  sql<boolean>`(snapshot->>'version')::integer=${old.version}`,
                )
                .executeTakeFirst();
              if (!changed.numUpdatedRows) throw new Rediscover();
              await tx
                .insertInto("simulation_receipts")
                .values({ ...id, receipt, fingerprint: fingerprint(c) })
                .execute();
              await saveEvidence(evidence(tx), c.businessId, added, id);
              await options.trace?.("publishing", tables, c.action.type);
              return receipt;
            }),
          ),
        );
      },
      close: () => pool.close(),
    };
    return {
      ...protectedStore(raw, ledger),
      employees: postgresEmployees(pool),
      auth: postgresAuth(pool),
    };
  } catch (error) {
    await pool.close();
    throw error;
  }
}
export function openWorker(cfg: Settings) {
  const pool = cfg.DATABASE_URL ? processPool(cfg, "worker") : null;
  return {
    async tick() {
      if (!pool) return 0;
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          const rows = await tx
            .selectFrom("simulation_outbox")
            .select("id")
            .where("processed_at", "is", null)
            .where("kind", "=", "simulation.recorded")
            .orderBy("id")
            .limit(25)
            .forUpdate()
            .skipLocked()
            .execute();
          if (rows.length)
            await tx
              .updateTable("simulation_outbox")
              .set({ processed_at: sql<Date>`now()` })
              .where(
                "id",
                "in",
                rows.map((r) => r.id),
              )
              .execute();

          return rows.length;
        }),
      );
    },
    async close() {
      await pool?.close();
    },
  };
}
