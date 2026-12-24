import type { BusinessState } from "@reachout/domain";
import type { LeadsTx } from "../schema.js";
export async function writeLeads(
  tx: LeadsTx,
  old: BusinessState,
  next: BusinessState,
) {
  const business_id = next.company.id;
  const before = new Map(old.contacts.map((p) => [p.id, p]));
  const newStops =
    next.stops?.filter(
      (s) => !old.stops?.some((t) => t.operationId === s.operationId),
    ) ?? [];
  const numbers = new Map<string, string>();
  for (const p of next.contacts)
    if (before.get(p.id)?.phoneId !== p.phoneId)
      numbers.set(p.phoneId, p.number);
  for (const s of newStops) numbers.set(s.phoneId, s.number);
  if (numbers.size)
    await tx
      .insertInto("phone_numbers")
      .values(
        [...numbers]
          .sort()
          .map(([phone_id, masked_number]) => ({
            business_id,
            phone_id,
            masked_number,
          })),
      )
      .onConflict((c) => c.doNothing())
      .execute();
  const removed = old.contacts.filter(
    (p) => !next.contacts.some((n) => n.id === p.id),
  );
  if (removed.length)
    await tx.removeContacts(
      business_id,
      removed.map((p) => p.id),
    );
  for (const [position, p] of next.contacts.entries()) {
    const prev = before.get(p.id);
    const key = { business_id, contact_id: p.id };
    const {
      id,
      phoneId,
      number,
      stopped,
      enquiry,
      status,
      time,
      purposes,
      reviewDue,
      slot,
      booking,
      protection,
      ...profile
    } = p;
    if (!prev) {
      await tx
        .insertInto("contacts")
        .values({ ...key, position: position - next.version * 101, profile })
        .execute();
    } else if (JSON.stringify(p) !== JSON.stringify(prev)) {
      await tx
        .updateTable("contacts")
        .set({ profile })
        .where((eb) => eb.and(key))
        .execute();
    }
    if (!prev)
      await tx
        .insertInto("contact_phones")
        .values({ ...key, phone_id: phoneId })
        .execute();
    else if (prev.phoneId !== phoneId)
      await tx
        .updateTable("contact_phones")
        .set({ phone_id: phoneId })
        .where((eb) => eb.and(key))
        .execute();
    if (!prev) {
      if (enquiry) {
        const {
          id: enquiry_id,
          source,
          originalOwner,
          offer,
          ...details
        } = enquiry;
        await tx
          .insertInto("enquiries")
          .values({
            ...key,
            enquiry_id,
            source,
            original_owner: originalOwner,
            offer,
            details,
          })
          .execute();
      } else
        await tx
          .insertInto("enquiries")
          .values({
            ...key,
            enquiry_id: "fixture-" + p.id,
            source: "fixture",
            original_owner: p.transfers?.[0]?.from ?? p.owner,
            offer: next.company.offer,
            details: null,
          })
          .execute();
    }
  }
  return newStops;
}
export async function restrict(
  tx: LeadsTx,
  business_id: string,
  phone_id: string,
) {
  await tx
    .insertInto("suppressions")
    .values({ business_id, phone_id })
    .onConflict((c) => c.doNothing())
    .execute();
}
