import type { Action } from "@reachout/contracts";
import type { CalendarFixture, Person } from "../model.js";
import { Reject } from "../model.js";

export function reserve(
  people: Person[],
  person: Person,
  action: Extract<Action, { type: "book" }>,
  calendar: CalendarFixture,
) {
  if (!person.purposes.includes("Demo") || person.booking !== "none")
    throw new Reject(409, "This enquiry has no open demo request.");
  if (people.some((p) => p.slot === action.slot))
    throw new Reject(409, "That time is held or booked. Choose another time.");
  person.slot = action.slot;
  person.booking = calendar.observe(action.result);
  return person.booking;
}
