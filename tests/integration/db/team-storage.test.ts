import { createHash, randomUUID } from "node:crypto";
import pg from "pg";
import { afterEach, beforeEach, expect, it } from "vitest";
import {
  initializePostgres,
  readSchema,
  upgradeTeamStorage,
} from "@reachout/db";
import { DEFAULT_TEST_DB_URL } from "../../helpers/postgres-test-db.js";

let db: pg.Client;
let namespace: string;
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
async function connect() {
  const client = new pg.Client({
    connectionString: process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DB_URL,
  });
  await client.connect();
  return client;
}
beforeEach(async () => {
  namespace = "test_" + randomUUID().replaceAll("-", "");
  db = await connect();
  await db.query(
    `CREATE SCHEMA "${namespace}"; SET search_path TO "${namespace}"`,
  );
});
afterEach(async () => {
  try {
    await db.query(`DROP SCHEMA "${namespace}" CASCADE`);
  } finally {
    await db.end();
  }
});
const accounts = `
 INSERT INTO businesses(id,name) VALUES ('a','West'),('b','East');
 INSERT INTO users(id,email,name,password_hash) VALUES ('u','Owner@example.com','Owner','x'),('v','Staff@example.com','Staff','x');
 INSERT INTO memberships(id,business_id,user_id,role,access_generation,changed_version)
 VALUES ('owner','a','u','OWNER',0,NULL),('staff','a','v','MANAGER',3,5),('other','b','u','OWNER',0,NULL);`;
const id = randomUUID();
const key = "original-acceptance";
const offer = {
  id,
  businessId: "a",
  memberId: "staff",
  issuerId: "owner",
  role: "manager",
  issuedAt: "2025-01-01T00:00:00.000Z",
  expiresAt: "2025-01-02T00:00:00.000Z",
  status: "accepted",
  acceptedKey: hash(key),
};
const pending = {
  ...offer,
  id: randomUUID(),
  status: "pending",
  acceptedKey: undefined,
  expiresAt: "2099-01-01T00:00:00.000Z",
};
async function legacy(offers: unknown[]) {
  const base = (await readSchema()).sql.split("-- WP03.2:")[0]!;
  await db.query(base);
  await db.query(
    "INSERT INTO operations_instance(schema_checksum) VALUES($1)",
    [hash(base)],
  );
  await db.query(accounts);
  await db.query(
    "INSERT INTO business_operations(business_id,version,invitations,changes) VALUES('a',5,$1,$2)",
    [
      JSON.stringify(offers),
      JSON.stringify([{ reason: "Retained legacy text" }]),
    ],
  );
  await db.query("INSERT INTO business_receipts VALUES('a','staff',$1,$2,$3)", [
    key,
    hash(JSON.stringify([0, { type: "accept", invitationId: id }])),
    { version: 5, message: "Accepted" },
  ]);
  await db.query(`
    BEGIN;
    INSERT INTO business_leads(business_id,id,name) VALUES('a','${id}','Lead');
    INSERT INTO business_enquiries(business_id,id,lead_id,purpose) VALUES('a','${id}','${id}','Review');
    INSERT INTO business_tasks VALUES('a','${id}','${id}','staff','2030-02-01T12:00Z',2);
    INSERT INTO task_assignment_events(business_id,task_id,version,actor_id,from_id,to_id,actor_name,from_name,to_name,reason,request_key,fingerprint)
    VALUES ('a','${id}',1,'owner',NULL,'owner','O',NULL,'O',NULL,'first','fp'),
    ('a','${id}',2,'owner','owner','staff','O','O','S','Shift change','second','fp');
    COMMIT;`);
  return hash(base);
}
async function retained() {
  return (
    await db.query(`SELECT instance_id, (SELECT jsonb_agg(m ORDER BY id) FROM
   (SELECT id,business_id,user_id,access_generation,changed_version FROM memberships) m) grants,
   (SELECT jsonb_agg(t) FROM business_tasks t) tasks,
   (SELECT jsonb_agg(r) FROM business_receipts r) receipts,
   (SELECT jsonb_agg(o) FROM business_operations o) operations,
   (SELECT jsonb_agg(to_jsonb(e)-'reason_id' ORDER BY version) FROM task_assignment_events e) events
   FROM operations_instance`)
  ).rows;
}

it("upgrades and reconnects without losing grants, obligations, event text or receipts", async () => {
  await legacy([
    offer,
    { ...pending, status: "withdrawn" },
    { ...pending, id: randomUUID(), expiresAt: offer.expiresAt },
  ]);
  const before = await retained();
  await expect(initializePostgres(db)).rejects.toThrow("schema.sql differs");
  await upgradeTeamStorage(db);
  await db.end();
  db = await connect();
  await db.query(`SET search_path TO "${namespace}"`);
  await upgradeTeamStorage(db);
  await initializePostgres(db);
  expect(await retained()).toEqual(before);
  expect(
    (await db.query("SELECT status FROM invitations ORDER BY status")).rows.map(
      (r) => r.status,
    ),
  ).toEqual(["accepted", "expired", "revoked"]);
  expect(
    (await db.query("SELECT * FROM invitations WHERE status='accepted'"))
      .rows[0],
  ).toMatchObject({
    id,
    email: "staff@example.com",
    issuer_id: "owner",
    member_id: "staff",
    user_id: "v",
    role: "manager",
    accepted_request_key: key,
    accepted_generation: 3,
    original_expires_at: new Date(offer.expiresAt),
  });
  expect(
    (
      await db.query(
        "SELECT reason_id FROM task_assignment_events WHERE version=2",
      )
    ).rows[0].reason_id,
  ).toBe("shift");
  await expect(
    db.query("UPDATE business_operations SET invitations='[]'"),
  ).rejects.toThrow("read only");
});

it("keeps superseded receipts historical and migrates an inactive pending recipient", async () => {
  await legacy([offer, pending]);
  await db.query(
    "UPDATE memberships SET status='deactivated',access_generation=4,changed_version=6 WHERE id='staff'",
  );
  await upgradeTeamStorage(db);
  expect(
    (
      await db.query(
        "SELECT status,accepted_generation FROM invitations ORDER BY status",
      )
    ).rows,
  ).toEqual([
    { status: "accepted", accepted_generation: null },
    { status: "pending", accepted_generation: null },
  ]);
});

it.each([
  ["duplicate pending", [pending, { ...pending, id: randomUUID() }]],
  ["foreign recipient", [{ ...pending, memberId: "other" }]],
  ["missing receipt", [{ ...offer, acceptedKey: hash("missing") }]],
  ["wrong invitation", [{ ...offer, id: randomUUID() }]],
] as const)("rolls back the entire upgrade for %s", async (_, offers) => {
  const checksum = await legacy([...offers]);
  await db.query(
    "UPDATE memberships SET status='deactivated' WHERE id='staff'",
  );
  const before = await retained();
  await expect(upgradeTeamStorage(db)).rejects.toThrow();
  expect(await retained()).toEqual(before);
  expect(
    (
      await db.query(
        "SELECT schema_checksum,to_regclass('invitations') AS installed FROM operations_instance",
      )
    ).rows,
  ).toEqual([{ schema_checksum: checksum, installed: null }]);
});

it("scopes offers and reasons, protects coverage and clears delegation permanently on demotion", async () => {
  await initializePostgres(db);
  await initializePostgres(db);
  await db.query(accounts);
  expect(
    (await db.query("SELECT count(*)::int n FROM staff_reasons")).rows[0].n,
  ).toBe(18);
  await expect(
    db.query(
      "UPDATE staff_reasons SET retired_at=now() WHERE id='staff_coverage'",
    ),
  ).rejects.toThrow("Protected");
  await expect(
    db.query(
      "UPDATE staff_reasons SET author_id='other' WHERE business_id='a' AND id='shift'",
    ),
  ).rejects.toMatchObject({ code: "23503" });
  await db.query(
    "UPDATE memberships SET manage_transfer_reasons=true WHERE id='staff'; UPDATE memberships SET role='STAFF' WHERE id='staff'; UPDATE memberships SET role='MANAGER' WHERE id='staff'",
  );
  expect(
    (
      await db.query(
        "SELECT manage_transfer_reasons FROM memberships WHERE id='staff'",
      )
    ).rows[0].manage_transfer_reasons,
  ).toBe(false);
  const issue = (business: string, issuer: string, email = "new@example.com") =>
    db.query(
      `INSERT INTO invitations(business_id,id,email,issuer_id,role,policy_revision,issued_at,original_expires_at,expires_at,status)
    VALUES ($1,gen_random_uuid(),$2,$3,'reviewer','local-24h-v1',now(),now()+interval '1 day',now()+interval '1 day','pending')`,
      [business, email, issuer],
    );
  await issue("a", "owner");
  await issue("b", "other");
  await expect(issue("a", "owner")).rejects.toMatchObject({ code: "23505" });
  await expect(issue("a", "other", "third@example.com")).rejects.toMatchObject({
    code: "23503",
  });
  await expect(issue("a", "owner", "staff@example.com")).rejects.toThrow(
    "Already active",
  );
  await db.query(
    "UPDATE invitations SET version=2,expires_at=now()+interval '1 hour'",
  );
  await expect(
    db.query("UPDATE invitations SET version=3,expires_at=original_expires_at"),
  ).rejects.toThrow("invalid invitation");
  await db.query("UPDATE invitations SET version=3,status='revoked'");
  await expect(
    db.query("UPDATE invitations SET version=4,status='pending'"),
  ).rejects.toThrow("Closed");
});

it("refuses unknown checksums even on the explicit upgrade path", async () => {
  await legacy([]);
  await db.query(
    "UPDATE operations_instance SET schema_checksum=repeat('0',64)",
  );
  await expect(upgradeTeamStorage(db)).rejects.toThrow("schema.sql differs");
  expect(
    (await db.query("SELECT to_regclass('invitations') AS installed")).rows[0]
      .installed,
  ).toBeNull();
});

it("resolves transfer IDs and keeps historical labels after retirement", async () => {
  await legacy([]);
  await upgradeTeamStorage(db);
  await db.query(
    "UPDATE staff_reasons SET retired_at=now() WHERE business_id='a' AND id='shift'",
  );
  const transfer = (reason: string, to: string | null) =>
    db.query(
      `INSERT INTO task_assignment_events
     (business_id,task_id,version,actor_id,from_id,to_id,actor_name,from_name,to_name,reason,request_key,fingerprint)
     VALUES ('a',$1,3,'owner','staff',$2,'O','S','O',$3,'third','fp') RETURNING reason_id`,
      [id, to, reason],
    );
  await expect(transfer("Shift change", "owner")).rejects.toThrow();
  await expect(transfer("Staff departure", "owner")).rejects.toThrow();
  await expect(transfer("Language support", null)).rejects.toMatchObject({
    code: "23514",
  });
  expect((await transfer("Staff coverage", null)).rows[0].reason_id).toBe(
    "staff_coverage",
  );
  expect(
    (
      await db.query(
        "SELECT reason FROM task_assignment_events WHERE version=2",
      )
    ).rows[0].reason,
  ).toBe("Shift change");
});
