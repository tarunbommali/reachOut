import { sql, type Transaction } from "kysely";
import {
  stageOrder,
  type LeadScope,
  type LeadSlice,
  type Person,
  type StopRecord,
} from "@reachout/domain";
import type { Schema, Header } from "./schema.js";
import type { Journal } from "./journal.js";

// Called within one repeatable-read checkout. Never fan out by contact, phone or event.
export async function leadSlice(
  tx: Transaction<Schema>,
  business: string,
  scope: LeadScope,
  ledger: Journal,
): Promise<LeadSlice> {
  const { actor, list: q, detail, after } = scope;
  const meta = await sql<{ header: Header }>`
 select (snapshot - 'imports' - 'audit') ||
  case when snapshot ? 'team' then jsonb_build_object('team',(snapshot->'team') || '{"history":[],"invitations":[]}'::jsonb) else '{}'::jsonb end ||
  jsonb_build_object('imports',coalesce((
  select jsonb_build_array(jsonb_set(i,'{summary,contactIds}','[]'))
  from jsonb_array_elements(snapshot->'imports') with ordinality as items(i,pos)
  where ${actor.role === "manager" && !detail} and i->>'actorId'=${actor.id}
   ${q?.batchId ? sql`and i->'summary'->>'id'=${q.batchId}` : sql``}
  order by pos limit 1),'[]'::jsonb)) as header
 from simulation_workspaces where business_id=${business}`.execute(tx);
  const result: LeadSlice = {
    state: { ...meta.rows[0]!.header, audit: [], contacts: [] },
  };
  if (!detail && !q) return result;
  // Stops may exist only in independent evidence after a restore. A pending
  // or missing receipt cannot count as a completed cancellation.
  const control = ledger.read();
  const evidence = ledger
    .all(control)
    .filter((i) => i.command.businessId === business)
    .map(({ record: r }) => {
      const entry = control.registry[r.operationId]!;
      return {
        phone: r.phoneId,
        op: r.operationId,
        pending: entry.pending || !entry.receipt,
      };
    });
  const seek = !after
    ? sql`true`
    : after.at
      ? sql`(created is null or created<${after.at}::timestamptz or (created=${after.at}::timestamptz and eid>${after.id}))`
      : sql`created is null and eid>${after.id}`;
  const batch = q?.batchId
    ? sql`and e.source='csv' and e.details->>'batchId'=${q.batchId}
 and e.contact_id in (select saved from simulation_workspaces w,
 jsonb_array_elements(w.snapshot->'imports') i,
 jsonb_array_elements_text(i->'summary'->'contactIds') saved
 where w.business_id=${business} and i->>'actorId'=${actor.id} and i->'summary'->>'id'=${q.batchId}
 and (i->'summary'->>'imported')::int>0)`
    : sql``;
  const history = detail
    ? sql`
 jsonb_array_length(coalesce(c.profile->'transfers','[]')) as n,
 (select jsonb_agg(item order by pos) from (
 select item,pos from jsonb_array_elements(c.profile->'transfers') with ordinality t(item,pos)
 order by (item->>'at')::timestamptz desc nulls last,pos
 offset ${Math.max(0, 50 * (scope.eventPage ?? 0) - 3)} limit 53) t) as transfers,`
    : sql`0 as n,null::jsonb as transfers,`;
  // Filter before counting. For the normal directory, defer both the profile
  // and masked number lookups until the page is fixed. Skewed household
  // fixtures can have thousands of enquiries on a single phone.
  const manage = actor.role === "owner" || actor.role === "manager";
  const access = manage
    ? sql``
    : actor.role === "representative"
      ? sql`and e.contact_id in (select contact_id from contacts where business_id=${business} and profile->>'assignedTo'=${actor.id})`
      : sql`and false`;
  const search = q?.search
    ? sql`and (
   e.contact_id in (select contact_id from contacts where business_id=${business} and strpos(lower(profile->>'name'),lower(${q.search}))>0)
   or l.phone_id in (select phone_id from phone_numbers where business_id=${business} and strpos(masked_number,${q.search})>0))`
    : sql``;
  const page = await sql<{
    counts: LeadSlice["counts"];
    people: (Person & { n: number })[] | null;
  }>`
 with journal as materialized (select * from jsonb_to_recordset(${JSON.stringify(evidence)}::jsonb) j(phone text,op text,pending bool)),
 held_phones as (select j.phone from journal j left join stop_audit a
 on a.operation_id=j.op and a.business_id=${business} and a.phone_id=j.phone where j.pending or a.operation_id is null
 union select phone_id from stop_audit where business_id=${business} and source<>'legacy' and operation_id not in (select op from journal)),
 base as (select e.business_id,e.contact_id,l.phone_id,e.details,e.offer,e.original_owner,e.source,
 e.enquiry_id collate "C" as eid,(e.details->>'createdAt')::timestamptz as created,
 b.due,b.review_due,b.objectives,b.status,b.booking,b.slot,s.phone_id is not null as stopped,
 ((b.booking='none' and b.slot is not null) or (b.booking='pending' and (b.slot is null or b.status not in ('open','stopped')))
 or (b.booking='confirmed' and b.status in ('new','help','reviewed')) or (b.status='new' and b.due is not null)) as conflict,
 b.booking='pending' as held,b.booking='confirmed' as confirmed,
 b.status in ('help','reviewed') or (b.status='new' and e.details is not null) as review,
 b.status='open' and b.due is not null and s.phone_id is null and h.phone is null and cardinality(b.objectives)>0 as timed,
 b.status='cancelled' or (b.status='stopped' and b.due is not null and s.phone_id is not null and h.phone is null) as ended
 from enquiries e join contact_phones l using(business_id,contact_id)
 join callbacks b using(business_id,contact_id) left join suppressions s using(business_id,phone_id)
 left join held_phones h on h.phone=l.phone_id
 where e.business_id=${business} ${access} ${search}
 ${detail ? sql`and e.contact_id=${detail}` : sql``} ${batch}),
 staged as (select *,case ${sql.join(
   stageOrder.map(
     ([key, stage]) => sql`when ${sql.ref(key)} then ${stage}::text`,
   ),
   sql` `,
 )} else 'unknown' end as stage from base),
 filtered as materialized (select * from staged ${q?.stage ? sql`where stage=${q.stage}` : sql``}),
 windowed as materialized (select * from filtered where ${seek} order by created desc nulls last,eid limit ${q ? q.size + 1 : 1}),
 displayed as (
 select w.*,c.profile-'transfers'-'note' as profile,
 -- Unique composite key. Avoid a repeated tenant-wide scan when the planner
 -- underestimates the size of a newly seeded business.
 (select n.masked_number from phone_numbers n
  where n.business_id=w.business_id and n.phone_id=w.phone_id) as masked_number,${history}
 case when details is not null then jsonb_build_object('id',eid,'offer',offer,'originalOwner',original_owner,'source',source,
 'createdAt',details->>'createdAt','objective',details->>'objective',
 'acquisition',jsonb_build_object('sourceId',details->'acquisition'->>'sourceId','dateObtained',details->'acquisition'->>'dateObtained','purpose',details->'acquisition'->>'purpose')) end as enquiry
 from windowed w join contacts c using(business_id,contact_id))
 select (select jsonb_object_agg(stage,total) from (select stage,count(*) total from filtered group by stage) totals) counts,
 jsonb_agg(profile || jsonb_build_object('n',n,'id',contact_id,'phoneId',phone_id,'number',masked_number,'stopped',stopped,
 'status',status,'time',due,'purposes',objectives,'booking',booking,'slot',slot) ||
 jsonb_strip_nulls(jsonb_build_object('reviewDue',review_due,'transfers',transfers,'enquiry',enquiry))
 order by created desc nulls last,eid) people from displayed`.execute(tx);
  const { counts, people } = page.rows[0]!;
  result.counts = counts ?? {};
  result.state.contacts = people ?? [];
  if (!people?.length) return result;
  result.transferCount = people[0]!.n;
  const phones = [...new Set(people.map((p) => p.phoneId))];
  if (!detail && !people.some((p) => p.stopped)) return result;
  const stops =
    await sql<StopRecord>`select a.operation_id "operationId",a.phone_id "phoneId",a.source,a.occurred_at "at",a.recovered_at "recoveredAt",n.masked_number "number"
 from stop_audit a join phone_numbers n using(business_id,phone_id)
 where a.business_id=${business} and a.phone_id=any(${phones}::text[])
 order by a.occurred_at desc nulls last,a.operation_id`.execute(tx);
  result.state.stops = stops.rows;
  if (detail)
    result.state.attempts = await tx
      .selectFrom("mock_attempts")
      .select([
        "attempt_id as id",
        "phone_id as phoneId",
        "contact_id as contactId",
        "phase",
        "generation",
        "revision",
      ])
      .where("business_id", "=", business)
      .where("phone_id", "=", phones[0]!)
      .where("phase", "=", "unknown")
      .limit(1)
      .execute();
  return result;
}
