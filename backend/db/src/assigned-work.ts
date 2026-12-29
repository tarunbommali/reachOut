import { acquire } from "./locks.js";
import { sql } from "kysely";
import {
  assignedWork,
  Reject,
  type WorkRecord,
  type WorkEvent,
  type WorkHistory,
  type WorkMember,
} from "@reachout/domain";
import type { processPool } from "./pool.js";

export function postgresWork(
  pool: Pick<ReturnType<typeof processPool>, "use">,
) {
  return assignedWork((business, write, fn) =>
    pool.use(false, (db) =>
      db.transaction().execute(async (tx) => {
        // Hold the assignment and membership snapshot until the read or receipt
        // completes. Independent businesses and concurrent readers do not block.
        await acquire(tx, [
          { table: "access", business, id: business, exclusive: write },
        ]);
        const active = await sql<{
          timezone: string;
        }>`SELECT id,timezone FROM businesses WHERE id=${business} AND status='active' FOR SHARE`.execute(
          tx,
        );
        if (!active.rows.length)
          throw new Reject(403, "Business access required.");
        const members = await sql<WorkMember>`
      SELECT m.id AS "membershipId", m.user_id AS "userId", u.name, m.role,m.review_only as "reviewOnly",
        CASE WHEN u.status='active' AND NOT u.is_platform_admin THEN m.status ELSE 'deactivated' END AS status
      FROM memberships m JOIN users u ON u.id=m.user_id
      WHERE m.business_id=${business} ORDER BY m.id FOR SHARE OF m,u`.execute(
          tx,
        );
        return fn({
          members: members.rows,
          async records(owner, lookup) {
            const fields = {
              id: sql`t.id`,
              leadId: sql`e.lead_id`,
              enquiryId: sql`t.enquiry_id`,
            };
            const result = await sql<Omit<WorkRecord, "dueAt"> & { due: Date }>`
          SELECT t.id,t.enquiry_id AS "enquiryId",e.lead_id AS "leadId",t.assigned_to AS "assignedTo",
            t.version,t.due_at AS due,l.name,l.phone_last4 AS "phoneLast4",e.purpose,
            ${owner || !lookup ? sql`''` : sql`e.private_note`} AS "privateNote"
          FROM business_tasks t JOIN business_enquiries e ON (e.business_id,e.id)=(t.business_id,t.enquiry_id)
          JOIN business_leads l ON (l.business_id,l.id)=(e.business_id,e.lead_id)
          WHERE t.business_id=${business}
          ${owner ? sql`AND t.assigned_to=${owner}` : sql``}
          ${lookup ? sql`AND ${fields[lookup.field]}=${lookup.id}` : sql``}
          ORDER BY t.due_at,t.id`.execute(tx);
            return result.rows.map(({ due, ...r }) => ({
              ...r,
              timezone: active.rows[0]!.timezone,
              dueAt: new Date(due).toISOString(),
            }));
          },
          async events(id, supervise) {
            const result = await sql<
              Omit<WorkHistory, "at"> & { instant: Date }
            >`
          SELECT occurred_at AS instant
            ${supervise ? sql`,from_name AS "from",to_name AS "to",actor_name AS "by",reason` : sql``}
          FROM task_assignment_events WHERE business_id=${business} AND task_id=${id} AND version>1 ORDER BY version`.execute(
              tx,
            );
            return result.rows.map(({ instant, ...e }) => ({
              ...e,
              at: new Date(instant).toISOString(),
            }));
          },
          async receipt(actor, key) {
            return (
              await sql<Pick<WorkEvent, "id" | "version" | "fingerprint">>`
          SELECT task_id AS id,version,fingerprint FROM task_assignment_events
          WHERE business_id=${business} AND actor_id=${actor} AND request_key=${key}`.execute(
                tx,
              )
            ).rows[0];
          },
          async save(r, e) {
            if (r.version === 1) {
              await sql`INSERT INTO business_leads(business_id,id,name,phone_last4)
            VALUES (${business},${r.leadId},${r.name},${r.phoneLast4})`.execute(
                tx,
              );
              await sql`INSERT INTO business_enquiries(business_id,id,lead_id,purpose,private_note)
            VALUES (${business},${r.enquiryId},${r.leadId},${r.purpose},${r.privateNote})`.execute(
                tx,
              );
              await sql`INSERT INTO business_tasks(business_id,id,enquiry_id,assigned_to,due_at,version)
            VALUES (${business},${r.id},${r.enquiryId},${r.assignedTo},${r.dueAt},1)`.execute(
                tx,
              );
            } else {
              const changed =
                await sql`UPDATE business_tasks SET assigned_to=${r.assignedTo},version=${r.version}
            WHERE business_id=${business} AND id=${r.id} AND version=${r.version - 1} RETURNING id`.execute(
                  tx,
                );
              if (!changed.rows.length)
                throw new Reject(
                  409,
                  "Assignment changed. Review the latest task.",
                );
            }
            // Invalidate previously previewed team handoffs when obligations change.
            await sql`insert into business_operations(business_id,version) values(${business},2)
            on conflict(business_id) do update set version=business_operations.version+1`.execute(
              tx,
            );
            await sql`INSERT INTO task_assignment_events
          (business_id,task_id,version,actor_id,from_id,to_id,actor_name,from_name,to_name,reason,occurred_at,request_key,fingerprint)
          VALUES (${business},${e.id},${e.version},${e.actorId},${e.fromId},${e.toId},${e.by},${e.from},${e.to},${e.reason},${e.at},${e.key},${e.fingerprint})`.execute(
              tx,
            );
          },
        });
      }),
    ),
  );
}
