import { randomUUID } from "node:crypto";
import pg from "pg";
import { afterEach, beforeEach, expect, it } from "vitest";
import { initializePostgres, readSchema } from "@reachout/db";
import { DEFAULT_TEST_DB_URL } from "../../helpers/postgres-test-db.js";

let db: pg.Client;
let namespace: string;
beforeEach(async () => {
  namespace = "test_" + randomUUID().replaceAll("-", "");
  db = new pg.Client({
    connectionString: process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DB_URL,
  });
  await db.connect();
  await db.query(`CREATE SCHEMA "${namespace}"`);
  await db.query(`SET search_path TO "${namespace}"`);
});
afterEach(async () => {
  try {
    await db.query(`DROP SCHEMA IF EXISTS "${namespace}" CASCADE`);
  } finally {
    await db.end();
  }
});

it("scopes receipts to members and rejects duplicates and cross-business authors", async () => {
  await initializePostgres(db);
  await db.query(`
    INSERT INTO businesses(id,name) VALUES ('a','West'), ('b','East');
    INSERT INTO users(id,email,name,password_hash) VALUES ('u','u@example.com','U','unused');
    INSERT INTO memberships(id,business_id,user_id,role) VALUES ('m','a','u','OWNER');
  `);
  const receipt =
    "INSERT INTO business_receipts VALUES ($1,'m','key','fp','{}')";
  await db.query(receipt, ["a"]);
  await expect(db.query(receipt, ["a"])).rejects.toMatchObject({
    code: "23505",
  });
  await expect(db.query(receipt, ["b"])).rejects.toMatchObject({
    code: "23503",
  });
  await expect(
    db.query(
      "INSERT INTO memberships(id,business_id,user_id,role) VALUES ('bad','missing','u','OWNER')",
    ),
  ).rejects.toMatchObject({ code: "23503" });
  await expect(
    db.query(
      "INSERT INTO workspace_billing(business_id,owner_id) VALUES ('b','u')",
    ),
  ).rejects.toMatchObject({ code: "23503" });
  await expect(
    db.query(`INSERT INTO ai_employees
      (business_id,employee_id,created_by,name,role,status,trigger_mode,primary_language,revision)
      VALUES ('b','assistant','u','Asha','Advisor','PAUSED','INSTANT','English',1)`),
  ).rejects.toMatchObject({
    code: "23503",
    constraint: "ai_employees_business_id_created_by_fkey",
  });
  await expect(
    db.query(
      "INSERT INTO memberships(id,business_id,user_id,role) VALUES ('bad','a','missing','OWNER')",
    ),
  ).rejects.toMatchObject({ code: "23503" });
});

it("retains employee revisions, author and business status without granting access", async () => {
  await initializePostgres(db);
  await db.query(`
    INSERT INTO businesses(id,name,status) VALUES ('a','West','active'),('b','East','suspended');
    INSERT INTO users(id,email,name,password_hash) VALUES ('author','author@example.com','Author','unused');
  `);
  await initializePostgres(db);
  expect((await db.query("SELECT 1 FROM memberships")).rows).toEqual([]);
  await db.query(`
    BEGIN;
    INSERT INTO memberships(id,business_id,user_id,role) VALUES ('manager','a','author','MANAGER');
    INSERT INTO ai_employees
      (business_id,employee_id,created_by,name,role,status,trigger_mode,primary_language,revision)
      VALUES ('a','assistant','author','Asha','Advisor','PAUSED','INSTANT','English',1);
    INSERT INTO employee_revisions (business_id,employee_id,revision,author_id,configuration)
      VALUES ('a','assistant',1,'author','{"id":"assistant","revision":1}');
    UPDATE memberships SET status='deactivated' WHERE id='manager';
    COMMIT;
  `);
  await initializePostgres(db);
  expect(
    (await db.query("SELECT id,name,status FROM businesses ORDER BY id")).rows,
  ).toEqual([
    { id: "a", name: "West", status: "active" },
    { id: "b", name: "East", status: "suspended" },
  ]);
  expect(
    (await db.query("SELECT id,business_id,user_id,status FROM memberships"))
      .rows,
  ).toEqual([
    {
      id: "manager",
      business_id: "a",
      user_id: "author",
      status: "deactivated",
    },
  ]);
  expect(
    (await db.query("SELECT 1 FROM memberships WHERE status='active'")).rows,
  ).toEqual([]);
  await expect(
    db.query("DELETE FROM memberships WHERE id='manager'"),
  ).rejects.toMatchObject({ code: "23503" });
  expect(
    (
      await db.query(`SELECT e.name,r.author_id,r.configuration FROM ai_employees e
    JOIN employee_revisions r USING(business_id,employee_id,revision)`)
    ).rows,
  ).toEqual([
    {
      name: "Asha",
      author_id: "author",
      configuration: { id: "assistant", revision: 1 },
    },
  ]);
});

it("preserves the database identity and rejects checksum drift without rewriting it", async () => {
  await initializePostgres(db);
  const initial = (await db.query("SELECT * FROM operations_instance")).rows;
  expect(initial).toHaveLength(1);
  expect(initial[0].schema_checksum).toBe((await readSchema()).checksum);
  await initializePostgres(db);
  expect((await db.query("SELECT * FROM operations_instance")).rows).toEqual(
    initial,
  );
  await db.query(
    "UPDATE operations_instance SET schema_checksum=repeat('0',64)",
  );
  await expect(initializePostgres(db)).rejects.toThrow("schema.sql differs");
  expect(
    (await db.query("SELECT schema_checksum FROM operations_instance")).rows,
  ).toEqual([{ schema_checksum: "0".repeat(64) }]);
});

it("refuses to overwrite populated namespaces or stamp them as current", async () => {
  await db.query(
    "CREATE TABLE existing(id int); INSERT INTO existing VALUES (7)",
  );
  await expect(initializePostgres(db)).rejects.toThrow("schema.sql differs");
  expect((await db.query("SELECT id FROM existing")).rows).toEqual([{ id: 7 }]);
  expect(
    (await db.query("SELECT to_regclass('businesses') AS relation")).rows,
  ).toEqual([{ relation: null }]);
});

it("refuses an incomplete installation even if a database identity exists", async () => {
  await db.query(
    "CREATE TABLE operations_instance(instance_id uuid); INSERT INTO operations_instance VALUES(gen_random_uuid())",
  );
  await expect(initializePostgres(db)).rejects.toThrow("schema.sql differs");
  expect(
    (await db.query("SELECT to_regclass('businesses') AS relation")).rows,
  ).toEqual([{ relation: null }]);
});
