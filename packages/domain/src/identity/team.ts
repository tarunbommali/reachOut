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
  type Person,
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
function owner(state: BusinessState, actor: Member) {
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
  return state.contacts.filter((p) => p.assignedTo === id && openWork(p));
}
function inventory(state: BusinessState, id: string) {
  return items(state, id)
    .map((p) => {
      const hold = p.booking === "pending";
      const due = p.reviewDue ?? p.time;
      return {
        ref: masked(state.company.id, p.id),
        type: hold
          ? "Calendar hold · 26 Dec " + p.slot + " IST"
          : p.status === "new"
            ? p.enquiry?.source === "csv"
              ? "CSV enquiry"
              : "Manual enquiry"
            : p.status === "open"
              ? "Callback"
              : "Staff review",
        due: due ? "23 Dec " + due + " IST" : null,
        // Same simulation clock as the work dashboard.
        overdue: !!due && due < "15:55",
      };
    })
    .sort((a, b) => (a.due ?? "z").localeCompare(b.due ?? "z"));
}
function backup(list: Member[], m: Member) {
  return list.find((b) => b.id !== m.id && b.id === m.backupId && eligible(b));
}
function move(
  work: Person[],
  next: Member | undefined,
  actor: Member,
  at: string,
) {
  for (const p of work) {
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
export function coverReset(
  state: BusinessState,
  list: Member[],
  actor: Member,
) {
  const at = new Date().toISOString();
  for (const p of state.contacts) {
    const m = list.find((m) => m.id === p.assignedTo);
    if (openWork(p) && !(m && eligible(m)))
      move([p], m && backup(list, m), actor, at);
  }
}

export function staff(store: Store, fixtures: Member[]) {
  async function identities(accountId?: string) {
    const result: { member: Member; invitation?: Offer }[] = [];
    const matching = fixtures.filter((f) => !accountId || f.id === accountId);
    for (const id of new Set(matching.map((m) => m.businessId))) {
      if (!id) {
        for (const f of matching)
          if (!f.businessId && f.active && f.role === "platform")
            result.push({ member: f });
        continue;
      }
      const state = await store.read(id);
      const list = roster(state, fixtures);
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
        !fixtures.some(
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
    const list = roster(state, fixtures);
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
        const list = roster(state, fixtures);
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
        if (action.type === "recover") {
          const next = list.find(
            (m) => m.id === action.successorId && eligible(m),
          );
          const work = items(state, queue);
          if (!next || !work.length) throw new Reject(409, conflict);
          move(work, next, actor, at);
          return log(
            next.id,
            "Staff recovery",
            next.role,
            "Coverage restored",
            work.length + " assigned to " + masked(businessId, next.id) + ".",
          );
        }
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
        if (
          !m.active ||
          (action.type === "changeRole" && action.role === m.role)
        )
          throw new Reject(409, conflict);
        const changing = action.type === "changeRole";
        const work =
          changing && action.role !== "reviewer" ? [] : items(state, m.id);
        const next =
          action.type === "emergency"
            ? backup(list, m)
            : list.find(
                (s) =>
                  s.id === action.successorId && s.id !== m.id && eligible(s),
              );
        if (
          action.type !== "emergency" &&
          (work.length ? !next : !!action.successorId)
        )
          throw new Reject(
            409,
            "Choose an eligible teammate for the open work.",
          );
        move(work, next, actor, at);
        row.active = changing;
        if (changing) row.role = action.role;
        row.generation++;
        row.changedAtVersion = state.version + 1;
        const outcome = changing
          ? "Role updated. The member must sign in again."
          : action.type === "emergency"
            ? "Access revoked."
            : "Access removed.";
        return log(
          m.id,
          m.role,
          changing ? row.role : "Revoked",
          action.reason,
          outcome +
            (work.length
              ? " " +
                work.length +
                " moved to " +
                (next ? masked(businessId, next.id) : "staff recovery") +
                "."
              : ""),
        );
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
