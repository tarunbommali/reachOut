import { createHash, randomUUID } from "node:crypto";
import {
  ACCESS_CHANGED,
  INVITE_CLOSED,
  TeamAction,
  type TeamState,
  type TeamView,
  type Offer,
} from "@reachout/contracts";
import {
  Reject,
  type BusinessState,
  type Member,
  type Store,
} from "../model.js";
import { businessOf, eligible, openWork } from "./index.js";
import { current, roster } from "./membership.js";

type Invitation = TeamState["invitations"][number];
const validityHours = 24;
const queue = "recovery";
const conflict =
  "The team or open work changed. Review the latest details before confirming.";
function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
function masked(business: string, id: string) {
  return "••" + digest(business + "/" + id).slice(0, 8);
}
function pending(i: Invitation, now: number) {
  return i.status === "pending" && Date.parse(i.expiresAt) > now;
}
export function owner(state: BusinessState, actor: Member) {
  current(state, actor);
  if (actor.role !== "owner")
    throw new Reject(403, "Only the business owner can manage this team.");
}
function offer(i: Invitation, list: Member[]): Offer {
  const recipient = list.find((m) => m.id === i.memberId)!;
  return {
    id: i.id,
    recipient: recipient.name,
    issuer: list.find((m) => m.id === i.issuerId)!.name,
    business: recipient.business!,
    role: i.role,
    expiresAt: i.expiresAt,
  };
}
function record(
  state: BusinessState,
  actor: Member,
  subject: string,
  action: string,
  from: string,
  to: string,
  reason: string,
  outcome: string,
  at: string,
) {
  const b = state.company.id;
  state.team!.history.unshift({
    ref: randomUUID(),
    actor: masked(b, actor.id),
    subject: masked(b, subject),
    business: masked(b, b),
    action,
    from,
    to,
    reason,
    outcome,
    at,
  });
  return { version: ++state.version, message: outcome };
}
function items(state: BusinessState, id: string) {
  return [
    ...state.contacts.filter((p) => p.assignedTo === id && openWork(p)),
    ...(state.callbacks ?? []).filter((p) => p.assignedTo === id),
  ];
}
function inventory(state: BusinessState, id: string) {
  const now = new Date();
  const timeZone = state.company.timezone ?? "Asia/Kolkata";
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
  const display = new Intl.DateTimeFormat("en-IN", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  });
  const minutes = (clock: string) =>
    Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3, 5));
  return items(state, id)
    .map((p) => {
      const ref = masked(state.company.id, p.id);
      if ("dueAt" in p)
        return {
          ref,
          type: "Callback",
          deadline: Date.parse(p.dueAt),
          due: display.format(new Date(p.dueAt)) + " " + timeZone,
          overdue: Date.parse(p.dueAt) < now.getTime(),
        };
      const due = p.reviewDue ?? p.time;
      return {
        ref,
        type:
          p.booking === "pending"
            ? ["Calendar hold", state.company.bookingDate, p.slot]
                .filter(Boolean)
                .join(" · ")
            : p.status === "new"
              ? p.enquiry?.source === "csv"
                ? "CSV enquiry"
                : "Manual enquiry"
              : p.status === "open"
                ? "Callback"
                : "Staff review",
        deadline: due
          ? now.getTime() + (minutes(due) - minutes(clock)) * 60000
          : Number.POSITIVE_INFINITY,
        due: due ? due + " " + timeZone : null,
        overdue: !!due && due < clock,
      };
    })
    .sort((a, b) => a.deadline - b.deadline)
    .map(({ ref, type, due, overdue }) => ({ ref, type, due, overdue }));
}
function backup(list: Member[], m: Member) {
  return list.find((b) => b.id !== m.id && b.id === m.backupId && eligible(b));
}
function move(
  work: ReturnType<typeof items>,
  next: Member | undefined,
  actor: Member,
  at: string,
) {
  for (const p of work) {
    if ("dueAt" in p) {
      p.assignedTo = next?.id ?? queue;
      continue;
    }
    const to = next?.name ?? "Staff recovery";
    (p.transfers ??= []).push({
      from: p.owner,
      to,
      by: actor.name,
      at,
      reason: "Staff coverage",
    });
    p.assignedTo = next?.id ?? queue;
    p.owner = to;
  }
}
export function recoverWork(
  state: BusinessState,
  actor: Member,
  list: Member[],
  successorId: string,
) {
  owner(state, actor);
  const next = list.find((m) => m.id === successorId && eligible(m));
  const work = items(state, queue);
  if (!next || !work.length) throw new Reject(409, conflict);
  const at = new Date().toISOString();
  move(work, next, actor, at);
  return record(
    state,
    actor,
    next.id,
    "recover",
    "Staff recovery",
    next.role,
    "Coverage restored",
    work.length + " assigned to " + masked(state.company.id, next.id) + ".",
    at,
  );
}

// Both staff APIs use the same ownership and access transition.
export function transitionMember(
  state: BusinessState,
  actor: Member,
  list: Member[],
  action:
    | Extract<TeamAction, { type: "changeRole" | "remove" | "emergency" }>
    | { type: "reactivate"; memberId: string; reason: string },
) {
  owner(state, actor);
  const m = list.find((v) => v.id === action.memberId);
  const row = state.team!.members.find((v) => v.id === action.memberId);
  if (
    !m ||
    !row ||
    m.role === "owner" ||
    m.role === "platform" ||
    m.id === actor.id
  )
    throw new Reject(403, "Staff change unavailable.");
  const changing = action.type === "changeRole",
    restoring = action.type === "reactivate";
  if (restoring === m.active || (changing && action.role === m.role))
    throw new Reject(409, conflict);
  const work =
    restoring || (changing && action.role !== "reviewer")
      ? []
      : items(state, m.id);
  const emergency = action.type === "emergency";
  const successor = "successorId" in action ? action.successorId : undefined;
  const next = emergency
    ? backup(list, m)
    : list.find((s) => s.id === successor && s.id !== m.id && eligible(s));
  if (!emergency && (work.length ? !next : !!successor))
    throw new Reject(409, "Choose an eligible teammate for the open work.");
  const at = new Date().toISOString();
  move(work, next, actor, at);
  row.active = changing || restoring;
  if (changing) row.role = action.role;
  row.generation++;
  row.changedAtVersion = state.version + 1;
  const outcome = changing
    ? "Role updated. The member must sign in again."
    : restoring
      ? "Access restored. The member must sign in again."
      : emergency
        ? "Access revoked."
        : "Access removed.";
  return record(
    state,
    actor,
    m.id,
    action.type,
    m.active ? m.role : "Revoked",
    row.active ? row.role : "Revoked",
    action.reason,
    outcome +
      (work.length
        ? " " +
          work.length +
          " moved to " +
          (next ? masked(state.company.id, next.id) : "staff recovery") +
          "."
        : ""),
    at,
  );
}
export function staff(store: Store, directory: Member[]) {
  async function identities(accountId?: string) {
    const result: { member: Member; invitation?: Offer }[] = [];
    const matching = directory.filter((f) => !accountId || f.id === accountId);
    for (const id of new Set(matching.map((m) => m.businessId))) {
      if (!id) {
        for (const f of matching)
          if (!f.businessId && f.active && f.role === "platform")
            result.push({ member: f });
        continue;
      }
      const state = await store.read(id);
      const list = roster(state, directory);
      for (const member of list) {
        if (accountId && accountId !== member.id) continue;
        if (member.active) result.push({ member });
        else {
          const invitation = state.team!.invitations.find(
            (i) => i.memberId === member.id && pending(i, Date.now()),
          );
          if (invitation)
            result.push({
              member: { ...member, role: invitation.role, invited: true },
              invitation: offer(invitation, list),
            });
        }
      }
    }
    return result;
  }
  async function check(actor: Member) {
    if (actor.role === "platform") {
      if (
        !actor.active ||
        actor.businessId !== null ||
        !directory.some(
          (m) =>
            m.id === actor.id &&
            m.active &&
            m.role === "platform" &&
            m.businessId === null,
        )
      )
        throw new Reject(403, ACCESS_CHANGED);
    } else
      current(
        (await store.readLeads!(businessOf(actor), { actor })).state,
        actor,
      );
  }
  async function view(actor: Member): Promise<TeamView> {
    const state = await store.read(businessOf(actor));
    owner(state, actor);
    const list = roster(state, directory);
    const team = state.team!;
    const now = Date.now();
    const invitations = team.invitations.filter((i) => pending(i, now));
    const history = team.history.slice();
    for (const i of team.invitations) {
      if (i.status === "pending" && !pending(i, now))
        history.push({
          ref: masked(i.businessId, i.id),
          actor: masked(i.businessId, i.issuerId),
          subject: masked(i.businessId, i.memberId),
          business: masked(i.businessId, i.businessId),
          action: "Expired",
          from: "Pending · " + i.role,
          to: "Expired",
          reason: "Time limit",
          outcome: "No access granted.",
          at: i.expiresAt,
        });
    }
    return {
      business: actor.business!,
      issuer: actor.name,
      validityHours,
      version: state.version,
      active: list.flatMap((m) =>
        !m.active || m.role === "platform"
          ? []
          : [
              {
                id: m.id,
                name: m.name,
                role: m.role,
                work: inventory(state, m.id),
                backup: backup(list, m)?.name,
                covers: list
                  .filter((s) => eligible(s) && backup(list, s)?.id === m.id)
                  .map((s) => s.name),
              },
            ],
      ),
      candidates: list
        .filter(
          (m) =>
            !m.active &&
            m.role !== "owner" &&
            !invitations.some((i) => i.memberId === m.id),
        )
        .map(({ id, name }) => ({ id, name })),
      pending: invitations.map((i) => offer(i, list)),
      recovery: inventory(state, queue),
      history: history.sort((a, b) => b.at.localeCompare(a.at)),
    };
  }
  async function change(actor: Member, key: string, input: TeamAction) {
    const businessId = businessOf(actor);
    const action = TeamAction.parse(input);
    return store.commit(
      {
        businessId,
        actorId: actor.id,
        generation: actor.generation,
        key,
        action,
      },
      (state) => owner(state, actor),
      (state) => {
        const team = state.team!;
        const list = roster(state, directory);
        const now = Date.now(),
          at = new Date(now).toISOString();
        const log = (
          id: string,
          from: string,
          to: string,
          reason: string,
          outcome: string,
        ) =>
          record(state, actor, id, action.type, from, to, reason, outcome, at);
        if (action.version !== state.version && action.type !== "emergency")
          throw new Reject(409, conflict);
        if (action.type === "withdraw") {
          const i = team.invitations.find(
            (i) => i.id === action.invitationId && pending(i, now),
          );
          if (!i) throw new Reject(409, INVITE_CLOSED);
          i.status = "withdrawn";
          return log(
            i.memberId,
            "Pending · " + i.role,
            "Withdrawn",
            "Owner withdrawal",
            "Invitation withdrawn.",
          );
        }
        if (action.type === "recover")
          return recoverWork(state, actor, list, action.successorId);
        const m = list.find((m) => m.id === action.memberId);
        if (
          !m ||
          m.id === actor.id ||
          m.role === "owner" ||
          m.role === "platform"
        )
          throw new Reject(403, "Staff change unavailable.");
        const row = team.members.find((s) => s.id === m.id)!;
        // An emergency absorbs new work, but cannot revoke a replacement grant
        // the owner has never reviewed.
        if (
          action.version > state.version ||
          action.version < (row.changedAtVersion ?? 0)
        )
          throw new Reject(409, conflict);
        if (action.type === "invite") {
          if (
            m.active ||
            team.invitations.some((i) => i.memberId === m.id && pending(i, now))
          )
            throw new Reject(
              409,
              "Check Active and Pending invitations before inviting this person again.",
            );
          team.invitations.push({
            id: randomUUID(),
            businessId,
            memberId: m.id,
            issuerId: actor.id,
            role: action.role,
            issuedAt: at,
            expiresAt: new Date(now + validityHours * 3600000).toISOString(),
            status: "pending",
          });
          return log(
            m.id,
            "Inactive",
            "Pending · " + action.role,
            "Owner invitation",
            "Invitation created. Access starts only after acceptance.",
          );
        }
        return transitionMember(state, actor, list, action);
      },
    );
  }
  async function accept(actor: Member, key: string, invitationId: string) {
    const businessId = actor.businessId;
    if (!businessId || actor.active || !actor.invited)
      throw new Reject(403, INVITE_CLOSED);
    return store.commit(
      {
        businessId,
        actorId: actor.id,
        key,
        action: { type: "accept", invitationId },
      },
      (state) => {
        const team = state.team!;
        const i = team.invitations.find((s) => s.id === invitationId);
        const m = team.members.find((s) => s.id === actor.id);
        if (
          !i ||
          !m ||
          i.memberId !== actor.id ||
          i.businessId !== businessId ||
          i.role !== actor.role ||
          !team.members.some(
            (s) => s.id === i.issuerId && s.role === "owner" && s.active,
          ) ||
          m.role === "owner"
        )
          throw new Reject(403, INVITE_CLOSED);
        // Only the original recipient can recover the exact result of a lost response.
        if (
          i.status === "accepted" &&
          i.acceptedKey === digest(key) &&
          m.active &&
          m.generation === (actor.generation ?? 0) + 1
        )
          return;
        if (
          !pending(i, Date.now()) ||
          m.active ||
          m.generation !== actor.generation
        )
          throw new Reject(403, INVITE_CLOSED);
      },
      (state) => {
        const team = state.team!;
        const i = team.invitations.find((s) => s.id === invitationId)!;
        const m = team.members.find((s) => s.id === actor.id)!;
        const now = Date.now();
        if (!pending(i, now) || m.active) throw new Reject(403, INVITE_CLOSED);
        i.status = "accepted";
        i.acceptedKey = digest(key);
        m.active = true;
        m.role = i.role;
        m.generation++;
        m.changedAtVersion = state.version + 1;
        return record(
          state,
          actor,
          m.id,
          "accept",
          "Pending",
          m.role,
          "Recipient acceptance",
          "Invitation accepted. Sign in to see your assigned work.",
          new Date(now).toISOString(),
        );
      },
    );
  }
  return { identities, check, view, change, accept };
}
