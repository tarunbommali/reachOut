import { createHash, randomUUID } from "node:crypto";
import type {
  AuthUser,
  CallbackInput,
  StaffMemberView,
  TaskDetail,
  TaskSummary,
  TaskTransfer,
} from "@reachout/contracts";
import { Reject } from "./model.js";

export type WorkMember = Pick<
  StaffMemberView,
  "membershipId" | "userId" | "name" | "role" | "status" | "reviewOnly"
>;
export type WorkLookup = { field: "id" | "leadId" | "enquiryId"; id: string };
export type WorkRecord = Omit<TaskSummary, "owner" | "number"> & {
  assignedTo: string | null;
  phoneLast4: string | null;
  privateNote: string;
};
export type WorkEvent = {
  id: string;
  version: number;
  by: string;
  actorId: string;
  fromId: string | null;
  from: string | null;
  to: string;
  toId: string;
  reason: TaskTransfer["reason"] | null;
  at: string;
  key: string;
  fingerprint: string;
};
export type WorkHistory = Pick<WorkEvent, "at"> &
  Partial<Pick<WorkEvent, "by" | "from" | "to" | "reason">>;
export interface WorkTransaction {
  members: WorkMember[];
  records(assignedTo?: string, lookup?: WorkLookup): Promise<WorkRecord[]>;
  events(id: string, supervise: boolean): Promise<WorkHistory[]>;
  receipt(
    actorId: string,
    key: string,
  ): Promise<Pick<WorkEvent, "id" | "version" | "fingerprint"> | undefined>;
  save(record: WorkRecord, event: WorkEvent): Promise<void>;
}
export type WorkTransactionRunner = <T>(
  businessId: string,
  write: boolean,
  fn: (tx: WorkTransaction) => Promise<T>,
) => Promise<T>;

function scope(tx: WorkTransaction, user: AuthUser) {
  const actor = tx.members.find(
    (m) => m.userId === user.id && m.status === "active",
  );
  if (!actor || actor.reviewOnly || actor.role !== user.role)
    throw new Reject(403, "Business access required.");
  const supervise = actor.role === "OWNER" || actor.role === "MANAGER";
  const assignedOnly = supervise ? undefined : actor.membershipId;
  if (
    !user.permissions.includes(
      supervise ? "leads:read_all" : "leads:read_assigned",
    )
  )
    throw new Reject(403, "Lead access required.");
  const names = new Map(tx.members.map((m) => [m.membershipId, m.name]));
  const candidates = tx.members.filter(
    (m) =>
      !m.reviewOnly &&
      m.status === "active" &&
      (m.role === "MANAGER" || m.role === "STAFF"),
  );
  const summary = (r: WorkRecord): TaskSummary => ({
    id: r.id,
    leadId: r.leadId,
    enquiryId: r.enquiryId,
    name: r.name,
    number: r.phoneLast4 ? "•••• " + r.phoneLast4 : "",
    purpose: r.purpose,
    dueAt: r.dueAt,
    owner:
      r.assignedTo === null
        ? "Staff recovery"
        : (names.get(r.assignedTo) ?? "Unavailable"),
    timezone: r.timezone,
    version: r.version,
  });
  async function one(lookup: WorkLookup) {
    const [r] = await tx.records(assignedOnly, lookup);
    if (!r || (assignedOnly && r.assignedTo !== assignedOnly))
      throw new Reject(404, "Record unavailable.");
    return r;
  }
  return { actor, supervise, assignedOnly, candidates, summary, one };
}

export function assignedWork(run: WorkTransactionRunner) {
  function transaction<T>(
    user: AuthUser,
    write: boolean,
    fn: (tx: WorkTransaction, s: ReturnType<typeof scope>) => Promise<T>,
  ) {
    if (!user.businessId || user.role === "PLATFORM_ADMIN")
      throw new Reject(403, "Business access required.");
    return run(user.businessId, write, async (tx) => fn(tx, scope(tx, user)));
  }
  return {
    list(user: AuthUser) {
      return transaction(user, false, async (tx, s) => {
        const owner = s.assignedOnly;
        const rows = await tx.records(owner);
        return rows
          .filter((r) => !owner || r.assignedTo === owner)
          .map(s.summary);
      });
    },
    detail(user: AuthUser, lookup: WorkLookup): Promise<TaskDetail> {
      return transaction(user, false, async (tx, s) => {
        const r = await s.one(lookup);
        const events = await tx.events(r.id, s.supervise);
        const detail: TaskDetail = {
          ...s.summary(r),
          timeline: events.map(({ at }) => ({
            at,
            label: "Assignment changed",
          })),
        };
        if (!s.supervise) return detail;
        if (r.assignedTo === null) detail.inRecovery = true;
        detail.privateNote = r.privateNote;
        detail.assignees = s.candidates
          .filter(
            (m) => r.assignedTo !== null && m.membershipId !== r.assignedTo,
          )
          .map((m) => ({
            id: m.membershipId,
            name: m.name,
            role: m.role === "MANAGER" ? "manager" : "representative",
          }));
        detail.transfers = events.map(({ at, from, to, by, reason }) => ({
          at,
          from: from!,
          to: to!,
          by: by!,
          reason: reason!,
        }));
        return detail;
      });
    },
    change(
      user: AuthUser,
      key: string,
      command:
        { create: CallbackInput } | { id: string; transfer: TaskTransfer },
    ) {
      return transaction(user, true, async (tx, s) => {
        // tasks:write also permits staff to work on an assigned task. It never
        // delegates supervisor authority to create or transfer assignments.
        if (!s.supervise)
          throw new Reject(403, "Owner or manager access required.");
        const actorId = s.actor.membershipId;
        const fingerprint = createHash("sha256")
          .update(JSON.stringify(command))
          .digest("hex");
        const current =
          "transfer" in command
            ? await s.one({ field: "id", id: command.id })
            : undefined;
        const prior = await tx.receipt(actorId, key);
        if (prior) {
          if (prior.fingerprint !== fingerprint)
            throw new Reject(409, "This request key has already been used.");
          return { id: prior.id, version: prior.version };
        }
        const input = "create" in command ? command.create : command.transfer;
        const target = s.candidates.find(
          (m) => m.membershipId === input.assigneeId,
        );
        if (
          !target ||
          current?.assignedTo === null ||
          current?.assignedTo === target.membershipId
        )
          throw new Reject(409, "Choose another active teammate.");
        let record: WorkRecord;
        if ("create" in command) {
          const c = command.create;
          record = {
            id: randomUUID(),
            leadId: randomUUID(),
            enquiryId: randomUUID(),
            version: 1,
            name: c.name,
            phoneLast4: c.phoneLast4 ?? null,
            purpose: c.purpose,
            privateNote: c.privateNote,
            assignedTo: target.membershipId,
            dueAt: new Date(c.dueAt).toISOString(),
          };
        } else {
          if (!current || current.version !== command.transfer.expected_version)
            throw new Reject(
              409,
              "Assignment changed. Review the latest task.",
            );
          record = {
            ...current,
            assignedTo: target.membershipId,
            version: current.version + 1,
          };
        }
        const { id, version } = record;
        await tx.save(record, {
          id,
          version,
          actorId,
          by: s.actor.name,
          fromId: current?.assignedTo ?? null,
          from: current ? s.summary(current).owner : null,
          to: target.name,
          toId: target.membershipId,
          reason: "transfer" in command ? command.transfer.reason : null,
          at: new Date().toISOString(),
          key,
          fingerprint,
        });
        return { id, version };
      });
    },
  };
}
export type AssignedWork = ReturnType<typeof assignedWork>;
