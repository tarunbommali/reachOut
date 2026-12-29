import type { Person } from "../model.js";
import { Reject } from "../model.js";

export function requireOpen(person: Person) {
  if (
    person.stopped ||
    person.status !== "open" ||
    !person.time ||
    person.booking === "pending"
  )
    throw new Reject(
      409,
      "This callback is no longer available. Refresh today’s work.",
    );
}
export function resolveDemo(person: Person) {
  person.purposes = person.purposes.filter((p) => p !== "Demo");
  if (person.status !== "open")
    return "Booking confirmed. No callback was reopened.";
  if (person.purposes.length)
    return "Demo booked. The agreed fee callback remains due.";
  person.status = "fulfilled";
  return "Demo booked. The matching callback is no longer due.";
}
