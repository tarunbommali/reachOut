import type { TeamAction } from "@reachout/contracts";
import type { FastifyRequest } from "fastify";
import {
  changeMembership,
  type MembershipCommand,
} from "@reachout/application";
import type { AuthRepo, OperationsStore } from "@reachout/db";
import { signedSession } from "../auth/middleware.js";

// Translate both routes to the same edit before computing a retry fingerprint.
export function teamCommand(
  action: Exclude<TeamAction, { type: "invite" | "withdraw" }>,
  key: string,
): MembershipCommand {
  const base = { key, expectedVersion: action.version };
  if (action.type === "recover")
    return {
      ...base,
      mode: "recover",
      edit: { membershipId: action.successorId },
    };
  const command = { ...base, reason: action.reason };
  const membershipId = action.memberId;
  if (action.type === "emergency")
    return {
      ...command,
      mode: "emergency",
      edit: { membershipId, status: "deactivated" },
    };
  const edit = { membershipId, successorId: action.successorId };
  if (action.type === "remove")
    return { ...command, edit: { ...edit, status: "deactivated" } };
  const roles = {
    manager: "MANAGER",
    representative: "STAFF",
    reviewer: "REVIEWER",
  } as const;
  return { ...command, edit: { ...edit, role: roles[action.role] } };
}

export async function membership(
  req: FastifyRequest,
  secret: string,
  auth: AuthRepo,
  store: OperationsStore | undefined,
  command: MembershipCommand,
) {
  const session = signedSession(req, secret);
  const response = await auth.updateBusinessMember(
    session,
    command.edit.membershipId,
    (actor, run) => changeMembership(run, actor, command),
  );
  // Refresh recovery evidence only after the PostgreSQL commit, including lost replies.
  if (response.result.changed) await store?.rememberAccess(session.businessId!);
  return response;
}
