import type {
  MembershipResult,
  RunMembershipTransaction,
} from "@reachout/application";
import type { StaffMemberView } from "@reachout/contracts";
import { readSessionUser } from "./session.js";
import { acquire } from "./locks.js";
import { sql, type Transaction } from "kysely";
import { createHash, randomUUID } from "node:crypto";
import { resolve } from "node:path";
import {
  Reject,
  service,
  type Member,
  type BusinessState,
  type Person,
  type Command,
  type Batch,
} from "@reachout/domain";
import {
  ACCESS_CHANGED,
  type Receipt,
  type AuthUser,
  type TeamState,
} from "@reachout/contracts";
import type { Schema } from "./schema.js";
import type { processPool, Settings } from "./pool.js";
import { protectedStore, inherit, publishable, type Primary } from "./stops.js";
import { journal } from "./journal.js";

type Tx = Transaction<Schema>;
type Operator = {
  id: string;
  user_id: string;
  name: string;
  status: string;
  role: string;
  backup_id: string | null;
  access_generation: number;
  changed_version: number | null;
  review_only: boolean;
};
type Operations = {
  timezone: string;
  booking_date: string | null;
  version: number;
  name: string;
  balance: string | null;
  reserved: string | null;
  offer: string | null;
  city: string | null;

  changes: TeamState["history"];
  imports: BusinessState["imports"];
  audit: string[];
  stops: BusinessState["stops"];
};
function fingerprint(c: Command) {
  return createHash("sha256")
    .update(JSON.stringify([c.generation ?? 0, c.action]))
    .digest("hex");
}
async function load(tx: Tx, b: string, write = false, includeTasks = false) {
  // The revision, audit and stops form one aggregate, even before its first
  // row exists. Wait in a separate statement so the join sees the winner's
  // committed revision under READ COMMITTED.
  if (write)
    await acquire(tx, [
      { table: "access", business: b, id: b, exclusive: true },
    ]);
  const info = (
    await sql<Operations>`select o.booking_date::text,o.version,b.name,b.timezone,w.credit_balance_paise as balance,w.reserved_paise as reserved,o.offer,o.city,o.changes,o.imports,o.audit,o.stops
 from businesses b left join business_operations o on o.business_id=b.id left join wallets w on w.business_id=b.id
 where b.id=${b} and b.status='active'`.execute(tx)
  ).rows[0];
  if (!info) throw new Reject(403, ACCESS_CHANGED);
  const people = (
    await sql<Operator>`select m.*,u.name from memberships m join users u on u.id=m.user_id
 where m.business_id=${b} and u.status='active' and not u.is_platform_admin order by m.created_at,m.id ${write ? sql`FOR SHARE OF m,u` : sql``}`.execute(
      tx,
    )
  ).rows;
  const members: Member[] = people.map((m) => ({
    id: m.id,
    name: m.name,
    businessId: b,
    business: info.name,
    role:
      m.role === "OWNER"
        ? "owner"
        : m.role === "MANAGER"
          ? "manager"
          : m.review_only
            ? "reviewer"
            : "representative",
    active: m.status === "active",
    generation: m.access_generation,
    backupId: m.backup_id ?? undefined,
  }));
  const rows = (
    await sql<{
      reference: string;
      name: string;
      private_note: string;
      assigned_member: string | null;
      details: Person;
    }>`
 select e.reference,l.name,e.private_note,e.assigned_member,e.details from business_enquiries e
 join business_leads l on (l.business_id,l.id)=(e.business_id,e.lead_id)
 where e.business_id=${b} and e.reference is not null order by e.created_at desc,e.id`.execute(
      tx,
    )
  ).rows;
  const state: BusinessState = {
    company: {
      id: b,
      name: info.name,
      timezone: info.timezone,
      bookingDate: info.booking_date ?? undefined,
      offer: info.offer ?? info.name,
      city: info.city ?? "",
    },
    billing:
      info.balance == null
        ? null
        : {
            balancePaise: Number(info.balance),
            reservedPaise: Number(info.reserved),
          },
    version: info.version ?? 1,
    contacts: rows.map((r) => ({
      ...r.details,
      id: r.reference,
      name: r.name,
      note: r.private_note,
      assignedTo: r.assigned_member ?? "recovery",
    })),
    imports: info.imports ?? [],
    audit: info.audit ?? [],
    stops: info.stops ?? [],
    team: {
      schema: 1,
      members: members.map((m, i) => ({
        id: m.id,
        role: m.role as TeamState["members"][number]["role"],
        active: m.active,
        generation: m.generation!,
        changedAtVersion: people[i]!.changed_version ?? undefined,
      })),
      invitations: [],
      history: info.changes ?? [],
    },
  };
  if (includeTasks) {
    const open = await sql<{
      id: string;
      due_at: Date;
      assigned_to: string | null;
      version: number;
    }>`
      select id,due_at,assigned_to,version from business_tasks where business_id=${b} order by due_at,id`.execute(
      tx,
    );
    state.callbacks = open.rows.map((t) => ({
      id: t.id,
      dueAt: new Date(t.due_at).toISOString(),
      assignedTo: t.assigned_to ?? "recovery",
      version: t.version,
    }));
  }
  inherit(state);
  return { state, members, people };
}

async function previous(tx: Tx, c: Command) {
  const row =
    c.actorId === "recovery"
      ? (
          await sql<{
            fingerprint: string;
            receipt: Receipt;
          }>`SELECT fingerprint,receipt FROM stop_recovery_receipts
      WHERE business_id=${c.businessId} AND request_key=${c.key}`.execute(tx)
        ).rows[0]
      : (
          await sql<{
            fingerprint: string;
            receipt: Receipt;
          }>`select fingerprint,receipt from business_receipts
 where business_id=${c.businessId} and actor_id=${c.actorId} and request_key=${c.key}`.execute(
            tx,
          )
        ).rows[0];
  if (row && row.fingerprint !== fingerprint(c))
    throw new Reject(409, "Request key already used.");
  return row?.receipt;
}

async function publishChanges(
  tx: Tx,
  b: string,
  actorId: string,
  state: BusinessState,
  original: BusinessState,
) {
  const t = state.team!;
  const json = (value: unknown) => sql`${JSON.stringify(value)}::jsonb`;
  await sql`insert into business_operations(business_id,version,offer,city,changes,imports,audit,stops)
 values(${b},${state.version},${state.company.offer},${state.company.city},${json(t.history)},${json(state.imports)},${json(state.audit)},${json(state.stops)})
 on conflict(business_id) do update set version=excluded.version,changes=excluded.changes,imports=excluded.imports,audit=excluded.audit,stops=excluded.stops`.execute(
    tx,
  );
  for (const m of t.members) {
    const old = original.team!.members.find((x) => x.id === m.id);
    if (old?.generation === m.generation) continue;
    const role = m.role === "manager" ? "MANAGER" : "STAFF";
    if (!old || old.role === "owner" || m.role === "owner")
      throw new Reject(403, ACCESS_CHANGED);
    await sql`update memberships set role=${role},review_only=${m.role === "reviewer"},status=${m.active ? "active" : "deactivated"},
    access_generation=${m.generation},changed_version=${m.changedAtVersion ?? null}
    where business_id=${b} and id=${m.id}`.execute(tx);
    await sql`update auth_sessions set revoked_at=now() where active_business_id=${b}
     and user_id=(select user_id from memberships where business_id=${b} and id=${m.id}) and revoked_at is null`.execute(
      tx,
    );
    await sql`delete from import_reviews where business_id=${b} and actor_id=${m.id}`.execute(
      tx,
    );
  }
  const before = new Map(
    original.contacts.map((x) => [x.id, JSON.stringify(x)]),
  );
  for (const p of state.contacts) {
    if (before.get(p.id) === JSON.stringify(p)) continue;
    const member = p.assignedTo === "recovery" ? null : p.assignedTo;
    const { id, name, note, assignedTo: _, ...detail } = p;
    if (before.has(id)) {
      await sql`update business_enquiries set details=${json(detail)},assigned_member=${member},private_note=${note}
       where business_id=${b} and reference=${id}`.execute(tx);
    } else {
      const lead = randomUUID();
      await sql`insert into business_leads(business_id,id,name) values(${b},${lead},${name})`.execute(
        tx,
      );
      await sql`insert into business_enquiries(business_id,id,lead_id,purpose,reference,private_note,assigned_member,details)
       values(${b},${randomUUID()},${lead},${p.purposes.join(", ") || "Review"},${id},${note},${member},${json(detail)})`.execute(
        tx,
      );
    }
  }
  // Version and assignment event commit together, including entry to and
  // exit from owner-supervised recovery. Only team owners see this inventory.
  const priorTasks = new Map(original.callbacks?.map((t) => [t.id, t]));
  const names = new Map<string, string>();
  const moved = (state.callbacks ?? []).filter(
    (task) => task.assignedTo !== priorTasks.get(task.id)?.assignedTo,
  );
  if (moved.length) {
    const rows = await sql<{
      id: string;
      name: string;
    }>`select m.id,u.name from memberships m join users u on u.id=m.user_id where m.business_id=${b}`.execute(
      tx,
    );
    for (const r of rows.rows) names.set(r.id, r.name);
    names.set("recovery", "Staff recovery");
    for (const task of moved) {
      const old = priorTasks.get(task.id)!;
      const to = task.assignedTo === "recovery" ? null : task.assignedTo;
      const from = old.assignedTo === "recovery" ? null : old.assignedTo;
      const updated =
        await sql`update business_tasks set assigned_to=${to},version=version+1
        where business_id=${b} and id=${task.id} and version=${old.version}
        and assigned_to is not distinct from ${from} returning id`.execute(tx);
      if (!updated.rows.length)
        throw new Reject(409, "Assignment changed. Review the latest task.");
      await sql`insert into task_assignment_events
        (business_id,task_id,version,actor_id,from_id,to_id,actor_name,from_name,to_name,reason,request_key,fingerprint)
        values (${b},${task.id},${old.version + 1},${actorId},${from},${to},${names.get(actorId)},
        ${names.get(old.assignedTo)},${names.get(task.assignedTo)},'Staff coverage',
        ${"coverage:" + task.id + ":" + old.version},${"coverage:" + task.assignedTo})`.execute(
        tx,
      );
    }
  }
}
// Both HTTP projections share the same locked snapshot and durable receipt.
export async function updateMembership(
  tx: Tx,
  session: { sub: string; businessId: string | null; familyId: string },
  target: string,
  execute: (
    actor: Member,
    run: RunMembershipTransaction,
  ) => Promise<MembershipResult>,
) {
  const b = session.businessId;
  if (!b || !session.familyId) throw new Reject(403, ACCESS_CHANGED);
  const { state, members, people } = await load(tx, b, true, true);
  const activeBusiness = await tx
    .selectFrom("businesses")
    .select("id")
    .where("id", "=", b)
    .where("status", "=", "active")
    .forShare()
    .executeTakeFirst();
  if (!activeBusiness) throw new Reject(403, ACCESS_CHANGED);
  const actor = members[people.findIndex((p) => p.user_id === session.sub)];
  const live =
    await sql`SELECT id FROM auth_sessions WHERE user_id=${session.sub}
    AND active_business_id=${b} AND family_id=${session.familyId} AND revoked_at IS NULL
    AND expires_at>clock_timestamp() FOR SHARE`.execute(tx);
  if (!live.rows.length || !actor || actor.role !== "owner" || !actor.active)
    throw new Reject(403, ACCESS_CHANGED);
  if (!state.team || !state.callbacks)
    throw new Reject(503, "Team unavailable.");
  const snapshot = { ...state, team: state.team, callbacks: state.callbacks };
  type Projection = Pick<StaffMemberView, "role" | "status" | "reviewOnly">;
  let projection: Projection | undefined;
  const digest = (value: string) =>
    createHash("sha256").update(value).digest("hex");
  const result = await execute(actor, async (business, id, work) => {
    if (business !== b || actor.id !== id)
      throw new Reject(403, ACCESS_CHANGED);
    return work({
      state: snapshot,
      directory: members,
      async requireReason(label) {
        const reason = await sql<{
          id: string;
        }>`SELECT id FROM staff_reasons WHERE business_id=${b}
          AND category='access' AND label=${label} AND retired_at IS NULL FOR SHARE`.execute(
          tx,
        );
        if (!reason.rows[0])
          throw new Reject(409, "Review the current access reasons.");
        return reason.rows[0].id;
      },
      async previous(key, fingerprint) {
        const prior = (
          await sql<{
            fingerprint: string;
            receipt: MembershipResult & { projection: Projection };
          }>`
          SELECT fingerprint,receipt FROM business_receipts WHERE business_id=${b}
          AND actor_id=${id} AND request_key=${key}`.execute(tx)
        ).rows[0];
        if (!prior) return;
        projection = prior.receipt.projection;
        const { version, message, changed } = prior.receipt;
        return {
          matches: prior.fingerprint === digest(fingerprint),
          result: { version, message, changed },
        };
      },
      async publish(next, reasonId) {
        for (const a of next.attempts ?? [])
          if (a.phase === "authorized") a.phase = "cancelled";
        if (next.team.history[0]?.action === "reactivate") {
          const pending =
            await sql`SELECT 1 FROM invitations WHERE business_id=${b} AND member_id=${target} AND status='pending' AND expires_at>clock_timestamp()`.execute(
              tx,
            );
          if (pending.rows.length)
            throw new Reject(
              409,
              "Resolve the pending invitation before restoring access.",
            );
        }
        publishable(next);
        await publishChanges(tx, b, id, next, state);
        const event = next.team.history[0]!;
        await tx
          .insertInto("auth_audit_logs")
          .values({
            id: "aud_" + randomUUID(),
            business_id: b,
            actor_user_id: session.sub,
            action: "team.member_updated",
            target_type: "membership",
            target_id: target,
            metadata_json: {
              operation: event.action,
              reasonId,
              reason: event.reason,
              from: event.from,
              to: event.to,
              version: next.version,
            },
          })
          .execute();
      },
      async remember(key, fingerprint, receipt) {
        const member = await tx
          .selectFrom("memberships")
          .select(["role", "status", "review_only"])
          .where("business_id", "=", b)
          .where("id", "=", target)
          .executeTakeFirstOrThrow();
        projection = {
          role: member.role,
          status: member.status,
          reviewOnly: member.review_only,
        };
        await sql`INSERT INTO business_receipts(business_id,actor_id,request_key,fingerprint,receipt)
          VALUES(${b},${id},${key},${digest(fingerprint)},${JSON.stringify({ ...receipt, projection })}::jsonb)`.execute(
          tx,
        );
      },
    });
  });
  if (!projection) throw new Reject(409, "Membership receipt unavailable.");
  const user = await tx
    .selectFrom("memberships as m")
    .innerJoin("users as u", "u.id", "m.user_id")
    .select(["m.created_at", "u.id", "u.email", "u.name"])
    .where("m.business_id", "=", b)
    .where("m.id", "=", target)
    .executeTakeFirstOrThrow();
  return {
    result,
    member: {
      membershipId: target,
      userId: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.created_at.toISOString(),
      ...projection,
    },
  };
}
async function publish(
  tx: Tx,
  c: Command,
  state: BusinessState,
  original: BusinessState,
  receipt: Receipt,
) {
  const b = c.businessId;
  const json = (value: unknown) => sql`${JSON.stringify(value)}::jsonb`;
  await publishChanges(tx, b, c.actorId, state, original);
  if (c.actorId === "recovery") {
    if (c.action.type !== "stop") throw new Reject(403, ACCESS_CHANGED);
    await sql`INSERT INTO stop_recovery_receipts VALUES (${b},${c.key},${fingerprint(c)},${json(receipt)})`.execute(
      tx,
    );
    return;
  }
  await sql`insert into business_receipts values(${b},${c.actorId},${c.key},${fingerprint(c)},${json(receipt)})`.execute(
    tx,
  );
}
export function operations(
  pool: ReturnType<typeof processPool>,
  cfg: Settings,
  instance: string,
  clock?: () => number,
  attach = false,
) {
  const transact = <T>(fn: (tx: Tx) => Promise<T>, priority = false) =>
    pool.use(priority, (db) => db.transaction().execute(fn));
  // All read-only loads see one version of the operation, team and contacts
  // without waiting for a writer or taking an extra query on the pipeline.
  const snapshotRead = <T>(fn: (tx: Tx) => Promise<T>, priority = false) =>
    pool.use(priority, (db) =>
      db.transaction().setIsolationLevel("repeatable read").execute(fn),
    );
  const raw: Primary = {
    read: (id, priority) =>
      snapshotRead(
        async (tx) => (await load(tx, id, false, true)).state,
        priority,
      ),
    previous: (c) => transact((tx) => previous(tx, c), true),
    commit: (c, authorize, update) =>
      transact(async (tx) => {
        if (["invite", "withdraw", "accept"].includes(c.action.type))
          throw new Reject(422, "Use the invitation workflow.");
        const { state } = await load(
          tx,
          c.businessId,
          true,
          ["changeRole", "remove", "emergency", "recover"].includes(
            c.action.type,
          ),
        );
        authorize(state);
        const prior = await previous(tx, c);
        if (prior) return prior;
        if (c.action.type === "book" && !state.company.bookingDate)
          throw new Reject(409, "No booking date is available.");
        const before = structuredClone(state);
        const result = update(state);
        publishable(state);
        await publish(tx, c, state, before, result);
        return result;
      }, c.action.type === "stop"),
    async close() {},
  };
  const ledger = journal({
    environment: instance,
    directory: resolve(cfg.STOP_EVIDENCE_DIR ?? ".local-stops", instance),
    initialize: !attach,
    attach,
    clock,
  });
  const storage = protectedStore(raw, ledger);
  // Resolve the signed session, membership and visible leads in one transaction.
  async function pipeline(session: {
    sub: string;
    businessId: string | null;
    familyId: string;
  }) {
    return snapshotRead(async (tx) => {
      const user = await readSessionUser(
        tx,
        session.sub,
        session.businessId,
        session.familyId,
      );
      if (!user) throw new Reject(401, ACCESS_CHANGED);
      if (!user.businessId || user.businessId !== session.businessId)
        throw new Reject(403, ACCESS_CHANGED);
      const snapshot = await load(tx, user.businessId);
      const { actor, domain } = await using(user, snapshot);
      return { actor, pipeline: domain.pipeline };
    });
  }
  async function using(
    user: AuthUser,
    snapshot?: Awaited<ReturnType<typeof load>>,
  ) {
    const b = user.businessId;
    if (!b) throw new Reject(403, ACCESS_CHANGED);
    const { state, members, people } =
      snapshot ?? (await snapshotRead((tx) => load(tx, b)));
    const actor = members[people.findIndex((m) => m.user_id === user.id)];
    if (
      !actor?.active ||
      actor.role === "reviewer" ||
      (actor.role === "manager") !== (user.role === "MANAGER") ||
      (actor.role === "owner") !== (user.role === "OWNER")
    )
      throw new Reject(403, ACCESS_CHANGED);
    if (!ledger.read().baseline[b]) ledger.checkpoint([state]);
    const drafts = new Map<string, Batch>();
    const domain = service(
      snapshot
        ? {
            ...storage,
            read: async (id: string) => {
              if (id !== b) throw new Reject(403, ACCESS_CHANGED);
              return state;
            },
          }
        : storage,
      [],
      members,
      drafts,
    );
    const reviews = async <T>(operation: () => Promise<T>) => {
      // The domain works on a request-local set of drafts. PostgreSQL owns the records.
      const rows = await transact((tx) =>
        sql<{
          id: string;
          review: Batch;
        }>`select id,review from import_reviews where business_id=${b} and actor_id=${actor.id} and expires_at>now()`.execute(
          tx,
        ),
      );
      for (const r of rows.rows) drafts.set(r.id, r.review);
      const original = new Map(
        [...drafts].map(([id, d]) => [id, d.preview.revision]),
      );
      const result = await operation();
      await transact(async (tx) => {
        await sql`delete from import_reviews where business_id=${b} and actor_id=${actor.id} and expires_at<=now()`.execute(
          tx,
        );
        for (const [id, revision] of original)
          if (!drafts.has(id))
            await sql`delete from import_reviews where business_id=${b} and actor_id=${actor.id} and id=${id} and review->'preview'->>'revision'=${revision}`.execute(
              tx,
            );
        for (const [id, v] of drafts)
          if (original.get(id) !== v.preview.revision) {
            const saved =
              await sql`insert into import_reviews values(${b},${actor.id},${id},${new Date(v.expires)},${JSON.stringify(v)}::jsonb)
           on conflict(business_id,actor_id,id) do update set review=excluded.review,expires_at=excluded.expires_at where import_reviews.review->'preview'->>'revision'=${original.get(id) ?? null} returning id`.execute(
                tx,
              );
            if (!saved.rows.length) throw new Reject(409, "Review changed.");
          }
      });
      return result;
    };
    return { actor, domain, reviews };
  }
  async function reschedule(
    user: AuthUser,
    id: string,
    key: string,
    oldDue: string,
    newDue: string,
  ) {
    const b = user.businessId;
    if (!b) throw new Reject(403, ACCESS_CHANGED);
    return transact(async (tx) => {
      await acquire(tx, [
        { table: "access", business: b, id: b, exclusive: true },
      ]);
      const business =
        await sql`select id from businesses where id=${b} and status='active' for share`.execute(
          tx,
        );
      if (!business.rows.length) throw new Reject(403, ACCESS_CHANGED);
      const t = (
        await sql<{
          id: string;
          due_at: Date;
        }>`select m.id,t.due_at from memberships m join business_tasks t on t.business_id=m.business_id
       where m.business_id=${b} and m.user_id=${user.id} and m.status='active' and not m.review_only and t.id=${id} and t.assigned_to is not null
       and (m.role in ('MANAGER','OWNER') or t.assigned_to=m.id) for update of t,m`.execute(
          tx,
        )
      ).rows[0];
      if (!t) throw new Reject(404, "Record unavailable");
      const prior = (
        await sql<{
          matches: boolean;
        }>`select task_id=${id} and old_due=${oldDue} and new_due=${newDue} as matches from callback_reschedules where business_id=${b} and actor_id=${t.id} and request_key=${key}`.execute(
          tx,
        )
      ).rows[0];
      if (prior?.matches) return { dueAt: newDue };
      if (prior || new Date(t.due_at).toISOString() !== oldDue)
        throw new Reject(409, "The callback changed. Refresh and try again.");
      await sql`insert into callback_reschedules(business_id,task_id,actor_id,request_key,old_due,new_due) values(${b},${id},${t.id},${key},${oldDue},${newDue})`.execute(
        tx,
      );
      await sql`update business_tasks set due_at=${newDue} where business_id=${b} and id=${id}`.execute(
        tx,
      );
      await sql`update business_operations set version=version+1 where business_id=${b}`.execute(
        tx,
      );
      return { dueAt: newDue };
    });
  }
  return {
    async rememberAccess(business: string) {
      ledger.remember(await raw.read(business, true));
    },
    using,
    pipeline,

    reschedule,
    storage,
    recovery: storage.recovery,
    close: () => storage.close(),
  };
}
export type OperationsStore = ReturnType<typeof operations>;
