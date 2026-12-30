import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildServer } from "../../backend/api/src/server.js";
import { hashPassword } from "../../backend/api/src/auth/password.js";
import { postgresWork } from "../../backend/db/src/assigned-work.js";
import { operations } from "../../backend/db/src/operations.js";
import { parseSettings } from "@reachout/config";
import { members, invitees, seeds } from "../fixtures/businesses.js";
import { type BusinessState } from "@reachout/domain";
import { createPostgresTestAuth } from "./postgres-test-db.js";

const password = randomUUID();
const hash = hashPassword(password);
const credentials = (id: string) => ({ email: id + "@example.test", password });

// Each test owns its PostgreSQL schema, login credentials and stop evidence.
export async function businessServer(
  states: BusinessState[] = seeds,
  evidence?: { directory: string; environment: string; clock: () => number },
) {
  const db = await createPostgresTestAuth();
  const dir =
    evidence?.directory ??
    (await mkdtemp(join(tmpdir(), "reachout-business-")));
  const repo = operations(
    db.pool,
    parseSettings({ STOP_EVIDENCE_DIR: dir }),
    evidence?.environment ?? randomUUID(),
    evidence?.clock,
  );
  const close = async () => {
    try {
      await repo.close();
    } finally {
      await db.close();
      if (!evidence) await rm(dir, { recursive: true, force: true });
    }
  };
  try {
    const query = db.pg.query.bind(db.pg);
    for (const { company } of states) {
      await query("INSERT INTO businesses(id,name) VALUES ($1,$2)", [
        company.id,
        company.name,
      ]);
    }
    const directory = [...members, ...invitees];
    for (const m of directory) {
      await query(
        "INSERT INTO users(id,email,name,password_hash,is_platform_admin) VALUES ($1,$2,$3,$4,$5)",
        [
          m.id,
          credentials(m.id).email,
          m.name,
          await hash,
          m.role === "platform",
        ],
      );
      if (!m.businessId) continue;
      const data = states.find((s) => s.company.id === m.businessId);
      if (!data) continue;
      const row = data.team?.members.find((x) => x.id === m.id) ?? m;
      await query(
        "INSERT INTO memberships(id,business_id,user_id,role,status,review_only,access_generation,changed_version) VALUES ($1,$2,$1,$3,$4,$5,$6,$7)",
        [
          m.id,
          m.businessId,
          row.role === "owner"
            ? "OWNER"
            : row.role === "manager"
              ? "MANAGER"
              : "STAFF",
          row.active ? "active" : "deactivated",
          row.role === "reviewer",
          row.generation ?? 0,
          "changedAtVersion" in row ? row.changedAtVersion : null,
        ],
      );
    }
    for (const s of states) {
      const b = s.company.id;
      for (const m of directory.filter((m) => m.businessId === b && m.backupId))
        await query("UPDATE memberships SET backup_id=$1 WHERE id=$2", [
          m.backupId,
          m.id,
        ]);
      const json = (v: unknown) => JSON.stringify(v ?? []);
      await query(
        "INSERT INTO business_operations(business_id,version,offer,city,booking_date,invitations,changes,imports,audit,stops) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
        [
          b,
          s.version,
          s.company.offer,
          s.company.city,
          s.company.bookingDate ?? "2026-12-24",
          json(s.team?.invitations),
          json(s.team?.history),
          json(s.imports),
          json(s.audit),
          json(s.stops),
        ],
      );
      await query(
        "INSERT INTO wallets(business_id,credit_balance_paise,reserved_paise) VALUES ($1,1000,80)",
        [b],
      );
      const records = s.contacts.map(
        ({ id, name, note, assignedTo, ...details }, i) => {
          return {
            id,
            name,
            note,
            assignedTo: assignedTo === "recovery" ? null : assignedTo,
            details,
            lead: randomUUID(),
            ref: randomUUID(),
            ordinal: i,
          };
        },
      );
      await query(
        `WITH src AS (SELECT * FROM jsonb_to_recordset($2::jsonb) AS r(id text,name text,note text,"assignedTo" text,details jsonb,lead uuid,ref uuid,ordinal int)),
        leads AS (INSERT INTO business_leads(business_id,id,name) SELECT $1,lead,name FROM src RETURNING id)
        INSERT INTO business_enquiries(business_id,id,lead_id,purpose,reference,private_note,assigned_member,details,created_at)
        SELECT $1,ref,lead,'Review',src.id,coalesce(note,''),"assignedTo",details,now()-interval '1 day'-ordinal*interval '1 ms' FROM src JOIN leads ON leads.id=src.lead`,
        [b, json(records)],
      );
    }
    const app = await buildServer(
      { auth: db.auth, operations: repo, work: postgresWork(db.pool), close },
      { tokenSecret: randomUUID(), cookieSecure: false },
    );
    const login = (id: string) =>
      app.inject({
        method: "POST",
        url: "/v1/auth/login",
        payload: credentials(id),
      });
    async function signIn(id: string) {
      const result = await login(id);
      if (result.statusCode !== 200)
        throw new Error(
          "Login failed for " + id + " (" + result.statusCode + ")",
        );
      const cookie = result.cookies
        .map((c) => c.name + "=" + c.value)
        .join("; ");
      return { cookie, "x-csrf-token": result.json().csrfToken as string };
    }
    return Object.assign(app, {
      login,
      signIn,
      credentials,
      storage: repo.storage,
      pg: db.pg,
    });
  } catch (error) {
    await close();
    throw error;
  }
}
