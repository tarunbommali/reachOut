import type { Contact } from "@reachout/contracts";
import { formatIstTime } from "./format";

export type Tone = "neutral" | "accent" | "warning" | "success" | "danger";

export interface StatusMeta {
  label: string;
  tone: Tone;
}

const PURPOSE_LABELS: Record<Contact["purposes"][number], string> = {
  Demo: "Book a demo",
  Fees: "Discuss fees",
};

const BASE_STATUS_META: Record<Contact["status"], StatusMeta> = {
  new: { label: "Review enquiry", tone: "neutral" },
  open: { label: "Open", tone: "neutral" },
  help: { label: "Needs help", tone: "warning" },
  reviewed: { label: "In review", tone: "accent" },
  cancelled: { label: "Callback cancelled", tone: "neutral" },
  fulfilled: { label: "Complete", tone: "success" },
  stopped: { label: "Stopped", tone: "danger" },
};

export function formatPurpose(purpose: Contact["purposes"][number]): string {
  return PURPOSE_LABELS[purpose] ?? purpose;
}

export function formatPurposes(contact: Contact): string {
  return contact.purposes.map(formatPurpose).join(" + ");
}

export function isCallbackDue(contact: Contact): boolean {
  return (
    contact.status === "open" &&
    Boolean(contact.time) &&
    !contact.stopped &&
    !contact.protection &&
    contact.booking !== "pending"
  );
}

export function getContactStatus(contact: Contact): StatusMeta {
  if (contact.protection?.state === "pending")
    return { label: "Protection pending", tone: "warning" };
  if (contact.protection?.state === "unconfirmed")
    return { label: "Stop unconfirmed", tone: "danger" };
  if (contact.stopped) return { label: "Sales calls stopped", tone: "danger" };
  if (contact.booking === "pending")
    return { label: "Calendar pending", tone: "warning" };
  if (isCallbackDue(contact)) {
    return {
      label: `Callback · ${formatIstTime(contact.time)}`,
      tone: "accent",
    };
  }
  if (contact.booking === "confirmed")
    return { label: "Demo booked", tone: "success" };
  return BASE_STATUS_META[contact.status];
}

export function findContact(
  contacts: Contact[],
  id: string | undefined,
): Contact | undefined {
  return id ? contacts.find((c) => c.id === id) : undefined;
}

/** Callback instants are absolute. Enquiry clocks are local business times. */
export function workCounts(
  contacts: Contact[],
  tasks: ReadonlyArray<{ dueAt: string }>,
  timeZone: string,
  now = new Date(),
) {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = day.format(now);
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
  let due = 0,
    overdue = 0;
  for (const task of tasks) {
    const instant = new Date(task.dueAt);
    if (day.format(instant) === today) due++;
    if (instant < now) overdue++;
  }
  for (const person of contacts) {
    const scheduled = isCallbackDue(person);
    if (scheduled) due++;
    const deadline = scheduled
      ? person.time
      : !person.stopped &&
          !person.protection &&
          (person.status === "help" ||
            person.status === "reviewed" ||
            person.booking === "pending")
        ? person.reviewDue
        : undefined;
    if (deadline && deadline < clock) overdue++;
  }
  return { due, overdue };
}
