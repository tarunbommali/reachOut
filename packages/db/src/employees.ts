import { migrations, migrationSql } from "./migrations.js";
import { existsSync } from "node:fs";
import { mkdtemp, rename } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { CompiledQuery } from "kysely";
import {
  EmployeeRecord,
  initialEmployee,
  type Employee,
} from "@reachout/contracts";
import {
  Reject,
  type BusinessState,
  type EmployeeStore,
  type EmployeeAccess,
} from "@reachout/domain";
import type { processPool } from "./pool.js";

type Query = (
  statement: string,
  bindings: unknown[],
) => Promise<Record<string, unknown>[]>;
type Transaction = <T>(
  access: EmployeeAccess,
  work: (query: Query) => Promise<T>,
) => Promise<T>;

const actionCodes = {
  "Transfer to a person": "TRANSFER",
  "Book appointment": "BOOKING",
  "API request": "API_REQUEST",
  Webhook: "WEBHOOK",
  WhatsApp: "WHATSAPP",
  SMS: "SMS",
  "Update CRM": "CRM_UPDATE",
};
const presetCodes: Record<string, string> = {
  Office: "OFFICE",
  "Call centre": "CALL_CENTRE",
  "Restaurant / café": "RESTAURANT",
  "Quiet room": "QUIET_ROOM",
  "Retail store": "RETAIL_STORE",
};

// One immutable snapshot for reopening, conflict detection and future call attribution.
// Maintain the queryable current configuration in the very same transaction.
async function write(q: Query, business: string, actor: string, e: Employee) {
  const key = [business, e.id];
  await q("INSERT INTO workspace_users VALUES ($1,$2) ON CONFLICT DO NOTHING", [
    business,
    actor,
  ]);
  const params = [
    ...key,
    e.name,
    e.role,
    e.archived ? "ARCHIVED" : "PAUSED",
    e.language,
    JSON.stringify(e.languages),
    e.revision,
  ];
  if (e.revision === 1) {
    await q(
      `INSERT INTO ai_employees (business_id,employee_id,name,role,status,primary_language,secondary_languages,revision,created_by,trigger_mode)
  VALUES ($1,$2,$3,$4,$5,$6,ARRAY(SELECT jsonb_array_elements_text($7::jsonb)),$8,$9,$10)`,
      [...params, actor, e.mode.toUpperCase()],
    );
  } else {
    await q(
      `UPDATE ai_employees SET name=$3,role=$4,status=$5,primary_language=$6,
   secondary_languages=ARRAY(SELECT jsonb_array_elements_text($7::jsonb)), revision=$8,is_taking_calls=false
   WHERE business_id=$1 AND employee_id=$2`,
      params,
    );
    for (const table of [
      "employee_training_sources",
      "employee_actions",
      "employee_outcome_rules",
    ])
      await q(
        "DELETE FROM " + table + " WHERE business_id=$1 AND employee_id=$2",
        key,
      );
  }
  await q(
    "INSERT INTO employee_revisions(business_id,employee_id,revision,author_id,configuration) VALUES ($1,$2,$3,$4,$5::jsonb)",
    [...key, e.revision, actor, JSON.stringify(e)],
  );
  await q(
    `INSERT INTO employee_voice_config VALUES ($1,$2,$3,$4,$5,$6)
  ON CONFLICT (business_id,employee_id) DO UPDATE SET voice_code=$3,ambient_sound_enabled=$4,ambient_preset=$5,ambient_volume=$6`,
    [...key, e.voice, e.ambient, presetCodes[e.preset], e.volume],
  );
  await q(
    `INSERT INTO employee_scripts VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
  ON CONFLICT (business_id,employee_id) DO UPDATE SET opening_line=$3,system_prompt=$4,discovery_questions=$5,objection_handling=$6,closing_line=$7,natural_spoken=$8`,
    [
      ...key,
      e.script.opening,
      e.script.instructions,
      e.script.questions,
      e.script.objections,
      e.script.closing,
      e.natural,
    ],
  );
  await q(
    `INSERT INTO employee_training_sources(business_id,employee_id,position,type,title,content)
  SELECT $1,$2,ord,CASE item->>'kind' WHEN 'PDF' THEN 'DOCUMENT' WHEN 'Note' THEN 'TEXT' ELSE upper(item->>'kind') END,
  item->>'title', item->>'content' FROM jsonb_array_elements($3::jsonb) WITH ORDINALITY t(item,ord)`,
    [...key, JSON.stringify(e.knowledge)],
  );
  await q(
    `INSERT INTO employee_actions(business_id,employee_id,action_type,is_enabled)
  SELECT $1,$2,jsonb_array_elements_text($3::jsonb),true`,
    [...key, JSON.stringify(e.actions.map((a) => actionCodes[a]))],
  );
  await q(
    `INSERT INTO employee_outcome_rules
  SELECT $1,$2,kind,position,label,field_name,data_type,kind='HOT'
  FROM jsonb_to_recordset($3::jsonb) r(kind text,position int,label text,field_name text,data_type text)`,
    [
      ...key,
      JSON.stringify([
        ...e.outcomes.map((label, position) => ({
          kind: "OUTCOME",
          position,
          label,
        })),
        ...e.fields.map((field_name, position) => ({
          kind: "FIELD",
          position,
          field_name,
          data_type: "text",
        })),
        ...(e.hotRule ? [{ kind: "HOT", position: 0, label: e.hotRule }] : []),
      ]),
    ],
  );
}

const readCurrent = `SELECT r.configuration FROM ai_employees e JOIN employee_revisions r
 USING (business_id,employee_id,revision) WHERE e.business_id=$1`;

function repository(transaction: Transaction): EmployeeStore {
  return {
    list: (access) =>
      transaction(access, async (q) => {
        const rows = await q(
          readCurrent + " ORDER BY e.created_at DESC,e.employee_id",
          [access.businessId],
        );
        return rows.map((row) => EmployeeRecord.parse(row.configuration));
      }),
    save: (access, draft, create) =>
      transaction(access, async (q) => {
        const [row] = await q(readCurrent + " AND e.employee_id=$2", [
          access.businessId,
          draft.id,
        ]);
        const prior = row && EmployeeRecord.parse(row.configuration);
        if (!create && !prior) throw new Reject(404, "Employee unavailable.");
        if (prior) {
          if (
            !isDeepStrictEqual(prior.original, draft.original) ||
            prior.mode !== draft.mode
          )
            throw new Reject(
              409,
              "The original hire and calling mode cannot change.",
            );
          if (
            create ||
            isDeepStrictEqual({ ...draft, revision: prior.revision }, prior)
          )
            return prior;
          if (prior.revision !== draft.revision)
            throw new Reject(
              409,
              "Another user saved this employee. Reload the saved version before editing.",
            );
        }
        const next = EmployeeRecord.parse({
          ...draft,
          revision: (prior?.revision ?? 0) + 1,
        });
        await write(q, access.businessId, access.actorId, next);
        return next;
      }),
  };
}

async function authorized<T>(
  access: EmployeeAccess,
  q: Query,
  work: (q: Query) => Promise<T>,
  local?: () => BusinessState,
) {
  const [row] = await q(
    "SELECT snapshot FROM simulation_workspaces WHERE business_id=$1 FOR UPDATE",
    [access.businessId],
  );
  if (!row) throw new Reject(404, "Workspace unavailable.");
  const team = local
    ? (() => {
        try {
          return local().team;
        } catch {
          return undefined;
        }
      })()
    : (row.snapshot as BusinessState).team;
  access.check(team);
  // Keep the original sample scoped to the existing demonstration business.
  if (
    access.businessId === "sahaja" &&
    !(
      await q(
        "SELECT 1 FROM ai_employees WHERE business_id=$1 AND employee_id='farhan'",
        [access.businessId],
      )
    ).length
  )
    await write(q, access.businessId, access.actorId, initialEmployee);
  return work(q);
}

export function postgresEmployees(pool: ReturnType<typeof processPool>) {
  return repository((access, work) =>
    pool.use(false, (db) =>
      db
        .transaction()
        .execute((tx) =>
          authorized(
            access,
            async (statement, params) =>
              (
                await tx.executeQuery<Record<string, unknown>>(
                  CompiledQuery.raw(statement, params),
                )
              ).rows,
            work,
          ),
        ),
    ),
  );
}

async function openEmbedded(path?: string) {
  const { PGlite } = await import("@electric-sql/pglite");
  // Publish a fresh cluster only after initialization has finished. A dev
  // server restart during initdb must not leave a partially created PGDATA.
  if (path && !existsSync(path)) {
    const staging = await mkdtemp(path + "-init-");
    const fresh = new PGlite(staging);
    await fresh.waitReady;
    await fresh.close();
    await rename(staging, path);
  }
  const db = new PGlite(path);
  try {
    await db.transaction(async (tx) => {
      await tx.exec(
        "CREATE TABLE IF NOT EXISTS reachout_migrations (name text PRIMARY KEY,applied_at timestamptz DEFAULT now())",
      );
      for (const name of migrations) {
        if (
          (
            await tx.query(
              "SELECT name FROM reachout_migrations WHERE name=$1",
              [name],
            )
          ).rows.length
        )
          continue;
        await tx.exec(await migrationSql(name));
        await tx.query("INSERT INTO reachout_migrations(name) VALUES ($1)", [
          name,
        ]);
      }
    });
    return db;
  } catch (error) {
    await db.close();
    throw error;
  }
}

export function embeddedEmployees(
  read: (id: string) => BusinessState,
  path?: string,
) {
  let pending: ReturnType<typeof openEmbedded> | undefined;
  const employees = repository(async (access, work) => {
    const db = await (pending ??= openEmbedded(path).catch((error) => {
      pending = undefined;
      throw error;
    }));
    return db.transaction(async (tx) => {
      const id = access.businessId;
      await tx.query(
        "INSERT INTO simulation_workspaces VALUES ($1,$2::jsonb) ON CONFLICT DO NOTHING",
        [id, JSON.stringify({ company: { id } })],
      );
      return authorized(
        access,
        async (statement, params) =>
          (await tx.query<Record<string, unknown>>(statement, params)).rows,
        work,
        () => read(id),
      );
    });
  });
  return {
    employees,
    async close() {
      if (pending) await (await pending).close();
    },
  };
}
