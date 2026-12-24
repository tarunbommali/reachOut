import { createHash, randomUUID } from "node:crypto";
import { restricted } from "./index.js";
import {
  normalizedPhone,
  type CreateLead,
  type LeadDraft,
  type LeadPreview,
} from "@reachout/contracts";
import {
  Reject,
  type BusinessState,
  type FixturePhones,
  type Member,
} from "../model.js";

export function requireManager(member: Member, businessId: string) {
  if (
    !member.active ||
    member.role !== "manager" ||
    !member.businessId ||
    member.businessId !== businessId
  )
    throw new Reject(403, "Only active business managers can add leads.");
}

export function nameKey(name: string) {
  return name
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s.'’-]/gu, "");
}

export function phoneIdentity(
  business: string,
  value: string,
  aliases: FixturePhones,
) {
  const phone = normalizedPhone(value);
  const phoneId =
    aliases[business]?.[phone] ??
    "manual-" +
      createHash("sha256")
        .update(JSON.stringify([business, phone]))
        .digest("hex");
  return { phoneId, number: "+91 ••••• ••" + phone.slice(-3) };
}
function inspect(
  state: BusinessState,
  draft: LeadDraft,
  aliases: FixturePhones,
) {
  const { phoneId, number } = phoneIdentity(
    state.company.id,
    draft.phone,
    aliases,
  );
  const name = nameKey(draft.name);
  const hold = state.holds?.find((s) => s.phoneId === phoneId);
  const preview: LeadPreview = {
    ...(hold ? { protectionState: hold.state } : {}),
    version: state.version,
    number,
    stopped: restricted(state, phoneId),
    matches: state.contacts.flatMap((p) => {
      // Neither a completed booking nor a stop closes an enquiry. The
      // current fixtures have no terminal enquiry closure evidence.
      return p.phoneId === phoneId
        ? [
            {
              id: p.id,
              name: p.name,
              number: p.number,
              sameName: nameKey(p.name) === name,
              active: true,
            },
          ]
        : [];
    }),
  };
  return { phoneId, preview };
}

export function previewLead(
  state: BusinessState,
  draft: LeadDraft,
  aliases: FixturePhones,
) {
  if (!state.company.offer.trim())
    throw new Reject(409, "No current offer is available.");
  return inspect(state, draft, aliases).preview;
}

export function recordLead(
  state: BusinessState,
  member: Member,
  input: CreateLead,
  aliases: FixturePhones,
) {
  if (!state.company.offer.trim())
    throw new Reject(409, "No current offer is available.");
  // Recompute candidates and the number-wide stop inside the same lock as the insert.
  const { phoneId, preview } = inspect(state, input, aliases);
  const { matches, stopped, number } = preview;
  if (
    input.version !== state.version ||
    input.decision !== (matches.length ? "distinct" : "new") ||
    input.reviewedIds.length !== matches.length ||
    matches.some((match, i) => match.id !== input.reviewedIds[i])
  )
    throw new Reject(
      409,
      "The workspace changed. Check for matches again before saving.",
    );
  if (matches.some((m) => m.sameName))
    throw new Reject(
      409,
      "This name and number already appear together. Open the existing lead to review it.",
    );

  const contactId = "lead-" + randomUUID().replaceAll("-", "");
  const createdAt = new Date().toISOString();
  state.contacts.unshift({
    id: contactId,
    name: input.name,
    number,
    phoneId,
    language: input.language,
    owner: member.name,
    assignedTo: member.id,
    stopped:
      !!state.stops?.some((s) => s.phoneId === phoneId) ||
      state.contacts.some((p) => p.phoneId === phoneId && p.stopped),
    status: "new",
    note: "",
    time: null,
    purposes: [],
    booking: "none",
    slot: null,
    enquiry: {
      id: randomUUID(),
      source: "manual",
      createdAt,
      originalOwner: member.name,
      offer: state.company.offer,
      objective: input.objective,
      nextStep: "Review enquiry",
    },
  });
  state.version++;
  const message = preview.protectionState
    ? "Lead saved. Check stop status. Do not call."
    : stopped
      ? "Lead saved. Sales calls remain stopped."
      : "Lead saved. No contact scheduled.";
  state.audit.unshift(
    "Manual enquiry added · " +
      state.company.id +
      " · manager " +
      member.id +
      " · " +
      contactId +
      " · " +
      createdAt +
      (matches.length ? " · Separate contact confirmed" : "") +
      (preview.protectionState
        ? " · Check stop status"
        : stopped
          ? " · Sales calls stopped"
          : ""),
  );
  state.audit = state.audit.slice(0, 15);
  return { version: state.version, contactId, message };
}
