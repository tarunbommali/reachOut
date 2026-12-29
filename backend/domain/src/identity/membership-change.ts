import { ACCESS_CHANGED, type TeamAction } from "@reachout/contracts";
import { Reject, type Member } from "../model.js";
import type { transitionMember } from "./team.js";

export interface MembershipEdit {
  membershipId: string;
  role?: "MANAGER" | "STAFF" | "REVIEWER";
  status?: "active" | "deactivated";
  successorId?: string;
}

// Translate the member editor into the same commands used by the team workflow.
// The caller holds the business lock through transition and publication.
export function planMembershipChange(
  actor: Member,
  members: Member[],
  version: number,
  params: MembershipEdit,
  reason?: Extract<TeamAction, { type: "remove" }>["reason"],
): Parameters<typeof transitionMember>[3] | undefined {
  const memberId = params.membershipId;
  const target = members.find((p) => p.id === memberId);
  if (!actor.active || actor.role !== "owner")
    throw new Reject(403, ACCESS_CHANGED);
  if (!target) throw new Reject(404, "Team member not found.");
  if (target.role === "owner")
    throw new Reject(403, "Owner role cannot be modified here.");
  const active = params.status ? params.status === "active" : target.active;
  const role = params.role
    ? params.role === "MANAGER"
      ? "manager"
      : params.role === "REVIEWER"
        ? "reviewer"
        : "representative"
    : target.role;
  if (target.active === active && role === target.role) return;
  if ((!active || !target.active) && role !== target.role)
    throw new Reject(
      409,
      "Change roles separately while the member is active.",
    );

  const base = {
    memberId,
    version,
    successorId: params.successorId,
  };
  if (!active)
    return {
      ...base,
      type: "remove",
      reason: reason ?? "Staff departure",
    };
  else if (!target.active)
    return {
      type: "reactivate",
      memberId,
      reason: reason ?? "Access restored",
    };
  else
    return {
      ...base,
      type: "changeRole",
      role:
        params.role === "MANAGER"
          ? "manager"
          : params.role === "REVIEWER"
            ? "reviewer"
            : "representative",
      reason: reason ?? "Responsibilities changed",
    };
}
