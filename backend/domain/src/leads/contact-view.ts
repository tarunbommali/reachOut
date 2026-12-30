import { Contact, StoredEnquiry } from "@reachout/contracts";
import { availableOwners, canManage, visible } from "../identity/index.js";
import type { BusinessState, Member, Person } from "../model.js";
import { protection } from "./index.js";

// Call after current() in the same read snapshot. Never copy a stored profile
// into a response: both adapters can carry fields outside the public contract.
export function contactView(
  state: BusinessState,
  viewer: Member,
  person: Person,
  staff: Member[],
  surface: "workspace" | "detail",
): Contact | undefined {
  if (viewer.businessId !== state.company.id || !visible(viewer, person))
    return;
  const manage = canManage(viewer);
  const detail = surface === "detail";
  const result: Contact = {
    id: person.id,
    name: person.name,
    language: person.language,
    number: person.number,
    owner: person.owner,
    time: person.time,
    purposes: [...person.purposes],
    status: person.status,
    stopped: person.stopped,
    booking: person.booking,
    slot: person.slot,
    // The existing contact contract requires a string even when withheld.
    note: manage && !detail ? person.note : "",
  };
  if (person.reviewDue) result.reviewDue = person.reviewDue;
  const stop = protection(state, person, manage);
  if (stop) {
    if (detail && stop.history) stop.history = stop.history.slice(0, 50);
    result.protection = stop;
  }

  const e = person.enquiry;
  if (e && detail) result.origin = e.source;
  if (e && !detail) {
    const full =
      manage &&
      (e.source === "manual" ||
        (viewer.role === "manager" &&
          state.imports?.some(
            (b) =>
              b.actorId === viewer.id &&
              b.summary.id === e.batchId &&
              b.summary.contactIds.includes(person.id),
          )));
    result.enquiry = full
      ? StoredEnquiry.parse(e)
      : {
          scoped: true,
          source: e.source,
          offer: e.offer,
          objective: e.objective,
          nextStep: e.nextStep,
        };
  }
  // The assignee can book without receiving a colleague's identity.
  // Restrict coverage labels and transfer controls to supervisors.
  if (!manage) return result;
  const candidates = availableOwners(state.company.id, person, staff);
  if (!detail && candidates.length) {
    const designated = staff.find((m) => m.id === person.assignedTo)?.backupId;
    const backup = candidates.find((m) => m.id === designated);
    if (backup) result.backup = backup.name;
  }
  if (person.transfers) {
    result.transfers = Contact.shape.transfers.parse(
      detail ? person.transfers.slice(-5) : person.transfers,
    );
  }
  if (candidates.length || detail)
    result.assignees = candidates.map(({ id, name, role }) => ({
      id,
      name,
      role,
    }));
  return result;
}
