import {
  ACCESS_CHANGED,
  AccessReason,
  MembershipEditInput,
} from "@reachout/contracts";
import {
  planMembershipChange,
  Reject,
  recoverWork,
  requireTeamOwner,
  transitionMember,
  type Member,
  type MembershipEdit,
} from "@reachout/domain";
import type { MembershipResult, RunMembershipTransaction } from "./ports.js";

export interface MembershipCommand {
  key: string;
  expectedVersion: number;
  edit: MembershipEdit;
  mode?: "emergency" | "recover";
  reason?: string;
}

// The actor comes from authentication, never from the submitted member edit.
export async function changeMembership(
  run: RunMembershipTransaction,
  actor: Member,
  command: MembershipCommand,
): Promise<MembershipResult> {
  const { businessId } = actor;
  if (!businessId) throw new Reject(403, ACCESS_CHANGED);
  const key = typeof command.key === "string" ? command.key.trim() : "";
  const { expectedVersion } = command;
  const parsed = MembershipEditInput.safeParse(command.edit);
  const { mode } = command;
  const reason = AccessReason.safeParse(command.reason);
  if (
    key.length < 8 ||
    key.length > 100 ||
    !Number.isSafeInteger(expectedVersion) ||
    expectedVersion < 0 ||
    !parsed.success ||
    (mode !== undefined && mode !== "recover" && mode !== "emergency") ||
    (mode === "recover"
      ? !!(
          parsed.data.role ||
          parsed.data.status ||
          parsed.data.successorId ||
          command.reason
        )
      : !parsed.data.role && !parsed.data.status) ||
    (mode === "emergency" &&
      (parsed.data.status !== "deactivated" ||
        parsed.data.role ||
        parsed.data.successorId)) ||
    (parsed.data.successorId &&
      parsed.data.status !== "deactivated" &&
      parsed.data.role !== "REVIEWER")
  )
    throw new Reject(422, "Invalid membership change.");
  const edit = parsed.data;

  // Fixed field order makes equivalent validated inputs independent of JSON key order.
  const fingerprint = JSON.stringify([
    "membership.edit",
    actor.generation ?? 0,
    expectedVersion,
    edit.membershipId,
    edit.role,
    edit.status,
    edit.successorId,
    mode,
    reason.data,
  ]);
  return run(businessId, actor.id, async (tx) => {
    const { state } = tx;
    if (!state.team || !Array.isArray(state.callbacks))
      throw new Reject(503, "Team unavailable.");
    requireTeamOwner(state, actor);
    const prior = await tx.previous(key, fingerprint);
    if (prior) {
      if (!prior.matches) throw new Reject(409, "Request key already used.");
      return prior.result;
    }
    const target = state.team.members.find((m) => m.id === edit.membershipId);
    if (
      mode === "emergency"
        ? expectedVersion > state.version ||
          expectedVersion < (target?.changedAtVersion ?? 0)
        : state.version !== expectedVersion
    )
      throw new Reject(409, "The team changed. Review the current team.");

    const directory = new Map(
      tx.directory
        .filter((entry) => entry.businessId === businessId)
        .map((entry) => [entry.id, entry]),
    );
    const members: Member[] = state.team.members.map((row) => {
      const person = directory.get(row.id);
      if (!person) throw new Reject(503, "Team unavailable.");
      return { ...person, ...row, business: state.company.name };
    });
    let result: MembershipResult = {
      changed: false,
      version: state.version,
      message: "No change.",
    };
    if (mode === "recover") {
      const next = structuredClone(state);
      const receipt = recoverWork(next, actor, members, edit.membershipId);
      await tx.publish(next);
      result = { changed: true, ...receipt };
    } else {
      if (!reason.success) throw new Reject(422, "Choose an access reason.");
      const reasonId = await tx.requireReason(reason.data);
      const action =
        mode === "emergency"
          ? {
              type: "emergency" as const,
              memberId: edit.membershipId,
              version: expectedVersion,
              reason: reason.data,
            }
          : planMembershipChange(
              actor,
              members,
              state.version,
              edit,
              reason.data,
            );
      if (action) {
        const next = structuredClone(state);
        const receipt = transitionMember(next, actor, members, action);
        await tx.publish(next, reasonId);
        result = { changed: true, ...receipt };
      } else if (edit.successorId)
        throw new Reject(409, "No handoff is needed.");
    }
    await tx.remember(key, fingerprint, result);
    return result;
  });
}
