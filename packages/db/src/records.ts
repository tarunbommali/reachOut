import type { Transaction } from "kysely";
import { StoredEnquiry } from "@reachout/contracts";
import type { BusinessState } from "@reachout/domain";
import type { Header, Schema } from "./schema.js";

export function header(state: BusinessState): Header {
  const { contacts, stops, attempts, holds, recovery, ...meta } = state;
  return meta;
}
export async function project(
  tx: Transaction<Schema>,
  id: string,
): Promise<BusinessState> {
  const { snapshot } = await tx
    .selectFrom("simulation_workspaces")
    .select("snapshot")
    .where("business_id", "=", id)
    .executeTakeFirstOrThrow();
  const rows = await tx
    .selectFrom("contacts as c")
    .innerJoin("contact_phones as l", (j) =>
      j
        .onRef("l.business_id", "=", "c.business_id")
        .onRef("l.contact_id", "=", "c.contact_id"),
    )
    .innerJoin("phone_numbers as n", (j) =>
      j
        .onRef("n.business_id", "=", "l.business_id")
        .onRef("n.phone_id", "=", "l.phone_id"),
    )
    .innerJoin("enquiries as e", (j) =>
      j
        .onRef("e.business_id", "=", "c.business_id")
        .onRef("e.contact_id", "=", "c.contact_id"),
    )
    .innerJoin("callbacks as b", (j) =>
      j
        .onRef("b.business_id", "=", "c.business_id")
        .onRef("b.contact_id", "=", "c.contact_id"),
    )
    .leftJoin("suppressions as s", (j) =>
      j
        .onRef("s.business_id", "=", "l.business_id")
        .onRef("s.phone_id", "=", "l.phone_id"),
    )
    .selectAll("b")
    .select([
      "c.profile",
      "l.phone_id",
      "n.masked_number",
      "s.phone_id as blocked",
      "e.enquiry_id",
      "e.offer",
      "e.original_owner",
      "e.source",
      "e.details",
    ])
    .where("c.business_id", "=", id)
    .orderBy("c.position")
    .orderBy("c.contact_id")
    .execute();
  const audit = await tx
    .selectFrom("suppressions as s")
    .innerJoin("phone_numbers as n", (j) =>
      j
        .onRef("n.business_id", "=", "s.business_id")
        .onRef("n.phone_id", "=", "s.phone_id"),
    )
    .leftJoin("stop_audit as a", (j) =>
      j
        .onRef("s.business_id", "=", "a.business_id")
        .onRef("s.phone_id", "=", "a.phone_id"),
    )
    .selectAll("a")
    .select(["n.masked_number", "n.phone_id as binding"])
    .where("s.business_id", "=", id)
    .orderBy("occurred_at", "desc")
    .execute();
  const attempts = await tx
    .selectFrom("mock_attempts")
    .selectAll()
    .where("business_id", "=", id)
    .execute();
  return {
    ...snapshot,
    contacts: rows.map((r) => ({
      ...r.profile,
      id: r.contact_id,
      phoneId: r.phone_id,
      number: r.masked_number,
      stopped: !!r.blocked,
      status: r.status,
      time: r.due,
      purposes: r.objectives,
      booking: r.booking,
      slot: r.slot,
      ...(r.review_due ? { reviewDue: r.review_due } : {}),
      ...(r.details
        ? {
            enquiry: StoredEnquiry.parse({
              ...r.details,
              id: r.enquiry_id,
              source: r.source,
              offer: r.offer,
              originalOwner: r.original_owner,
            }),
          }
        : {}),
    })),
    ...(audit.length
      ? {
          stops: audit.map((r) => {
            if (!r.operation_id || !r.source)
              throw new Error("Stop evidence missing");
            return {
              operationId: r.operation_id,
              phoneId: r.binding,
              number: r.masked_number,
              at: r.occurred_at,
              source: r.source,
              ...(r.actor_ref ? { actorRef: r.actor_ref } : {}),
              ...(r.authority ? { authority: r.authority } : {}),
              ...(r.recovered_at ? { recoveredAt: r.recovered_at } : {}),
            };
          }),
        }
      : {}),
    ...(attempts.length
      ? {
          attempts: attempts.map((r) => ({
            id: r.attempt_id,
            contactId: r.contact_id,
            phoneId: r.phone_id,
            generation: r.generation,
            revision: r.revision,
            phase: r.phase,
          })),
        }
      : {}),
  };
}
