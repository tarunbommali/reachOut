import type { BusinessState, Person } from "@reachout/domain";
import type { SchedulingTx } from "../schema.js";
function schedule(p: Person) {
  return {
    status: p.status,
    due: p.time,
    review_due: p.reviewDue ?? null,
    objectives: p.purposes,
    booking: p.booking,
    slot: p.slot,
  };
}
export async function callbacks(
  tx: SchedulingTx,
  old: BusinessState,
  next: BusinessState,
) {
  const business_id = next.company.id;
  for (const p of next.contacts) {
    const prev = old.contacts.find((c) => p.id === c.id);
    const key = { business_id, contact_id: p.id };
    if (!prev)
      await tx
        .insertInto("callbacks")
        .values({ ...key, ...schedule(p), revision: 1 })
        .execute();
    else if (
      prev.phoneId !== p.phoneId ||
      JSON.stringify(schedule(prev)) !== JSON.stringify(schedule(p))
    )
      await tx
        .updateTable("callbacks")
        .set((eb) => ({ ...schedule(p), revision: eb("revision", "+", 1) }))
        .where((eb) => eb.and(key))
        .execute();
  }
}
export async function attempts(
  tx: SchedulingTx,
  old: BusinessState,
  next: BusinessState,
) {
  const business_id = next.company.id;
  for (const a of next.attempts ?? []) {
    const prev = old.attempts?.find((b) => a.id === b.id);
    if (!prev)
      await tx
        .insertInto("mock_attempts")
        .values({
          business_id,
          attempt_id: a.id,
          contact_id: a.contactId,
          phone_id: a.phoneId,
          revision: a.revision,
          generation: a.generation,
          phase: a.phase,
        })
        .execute();
    else if (a.phase !== prev.phase)
      await tx
        .updateTable("mock_attempts")
        .set({ phase: a.phase })
        .where("business_id", "=", business_id)
        .where("attempt_id", "=", a.id)
        .execute();
  }
}
