import type { Member, Person } from "../model.js";
import { Reject } from "../model.js";

export function businessOf(member: Member) {
  if (!member.active || !member.businessId || member.role === "platform")
    throw new Reject(403, "Business access required.");
  return member.businessId;
}

export function openWork(person: Person) {
  return (
    ["new", "open", "help", "reviewed"].includes(person.status) ||
    person.booking === "pending"
  );
}
export function eligible(member: Member) {
  return (
    member.active &&
    (member.role === "manager" || member.role === "representative")
  );
}
export function availableOwners(
  businessId: string,
  person: Person,
  members: Member[],
) {
  if (!openWork(person) || person.assignedTo === "recovery") return [];
  return members.filter(
    (candidate) =>
      eligible(candidate) &&
      candidate.businessId === businessId &&
      candidate.id !== person.assignedTo,
  );
}
export function canManage(member: Member) {
  return member.role === "owner" || member.role === "manager";
}
export function visible(member: Member, person: Person) {
  return (
    canManage(member) ||
    (member.role === "representative" && person.assignedTo === member.id)
  );
}
