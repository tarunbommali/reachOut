import { sql, type Transaction } from "kysely";
import type { BusinessState, Command } from "@reachout/domain";
import type { Schema } from "./schema.js";
import { setTimeout as delay } from "node:timers/promises";

const ranks = [
  "access",
  "phone_numbers",
  "contacts",
  "contact_phones",
  "enquiries",
  "callbacks",
  "suppressions",
  "mock_attempts",
  "simulation_receipts",
] as const;
type Relation = (typeof ranks)[number];
export type Lock = {
  table: Relation;
  business: string;
  id: string;
  exclusive?: boolean;
};
const compare = (a: Lock, b: Lock) =>
  ranks.indexOf(a.table) - ranks.indexOf(b.table) ||
  (a.business < b.business
    ? -1
    : a.business > b.business
      ? 1
      : a.id < b.id
        ? -1
        : a.id > b.id
          ? 1
          : 0);
export class LockOrder {
  private last?: Lock;
  plan(keys: Lock[]) {
    const next: Lock[] = [];
    for (const key of [...keys].sort(compare)) {
      if (this.last && compare(this.last, key) >= 0)
        throw new Error("Lock order inversion");
      const prior = next.at(-1);
      if (prior && compare(prior, key) === 0) {
        prior.exclusive ||= key.exclusive;
        continue;
      }
      next.push({ ...key });
    }
    if (next.length) this.last = next.at(-1);
    return next;
  }
}
export class Rediscover extends Error {}
export async function retryLocal<T>(
  work: () => Promise<T>,
  deadline = Date.now() + 3000,
): Promise<T> {
  for (let retry = 0; ; retry++) {
    try {
      return await work();
    } catch (error) {
      if (
        retry >= 2 ||
        Date.now() + 25 >= deadline ||
        !(
          error instanceof Rediscover ||
          (error instanceof Error &&
            "code" in error &&
            (error.code === "40P01" || error.code === "40001"))
        )
      )
        throw error;
      await delay(3 + Math.floor(Math.random() * 15));
    }
  }
}
export function discover(c: Command, state: BusinessState): Lock[] {
  const business = c.businessId;
  const a = c.action;
  const broad = [
    "restart",
    "recover",
    "remove",
    "emergency",
    "changeRole",
  ].includes(a.type);
  const exclusive = broad || ["accept", "invite", "withdraw"].includes(a.type);
  const plan: Lock[] = [{ table: "access", business, id: business, exclusive }];
  const phones = new Set(c.phoneIds);
  for (const p of state.contacts)
    if (broad || ("id" in a && a.id === p.id)) phones.add(p.phoneId);
  for (const id of phones) {
    plan.push(
      { business, id, table: "phone_numbers" },
      { business, id, table: "suppressions" },
    );
    for (const p of state.contacts.filter((p) => p.phoneId === id)) {
      for (const table of [
        "contacts",
        "contact_phones",
        "enquiries",
        "callbacks",
      ] as const)
        plan.push({ table, business, id: p.id });
    }
    for (const row of state.attempts ?? [])
      if (row.phoneId === id)
        plan.push({ business, id: row.id, table: "mock_attempts" });
  }
  plan.push({
    business,
    table: "simulation_receipts",
    id: JSON.stringify([c.actorId, c.key]),
  });
  return new LockOrder().plan(plan);
}
export async function acquire(tx: Transaction<Schema>, keys: Lock[]) {
  // Transaction advisory keys also serialize parents that do not exist yet.
  // Existing policy rows are never skipped. No joined query determines order.
  for (const key of keys) {
    const { business, id, table } = key;
    const ref = JSON.stringify([table, business, id]);
    if (table === "access" && !key.exclusive) {
      await sql`select pg_advisory_xact_lock_shared(hashtextextended(${ref},0))`.execute(
        tx,
      );
    } else if (
      table === "access" ||
      table === "simulation_receipts" ||
      table === "phone_numbers"
    ) {
      await sql`select pg_advisory_xact_lock(hashtextextended(${ref},0))`.execute(
        tx,
      );
    }
    if (table === "access" || table === "simulation_receipts") continue;
    const column =
      table === "phone_numbers" || table === "suppressions"
        ? "phone_id"
        : table === "mock_attempts"
          ? "attempt_id"
          : "contact_id";
    await sql`select 1 from ${sql.table(table)} where business_id=${business} and ${sql.ref(column)}=${id} for update`.execute(
      tx,
    );
  }
}
