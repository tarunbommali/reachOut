import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, it } from "vitest";
import { buildServer } from "../../../backend/api/src/server.js";
import { hashPassword } from "../../../backend/api/src/auth/password.js";
import { createPostgresTestAuth } from "../../helpers/postgres-test-db.js";
import type { InvitationPolicy } from "@reachout/application";

let db: Awaited<ReturnType<typeof createPostgresTestAuth>>;
let app: Awaited<ReturnType<typeof buildServer>>;
type Headers = Record<string, string>;
let owner: Headers;
const root = "/v1/team/invitations";
const identity = { email: "new@example.test", password: "new-password" };
let policy: InvitationPolicy;
function start() {
  return buildServer(
    { auth: db.auth, close: async () => {} },
    { invitationPolicy: () => policy },
  );
}
async function request(
  url: string,
  method: "GET" | "POST" | "DELETE" | "PATCH",
  payload?: object,
  headers: Headers = owner,
  key: string = randomUUID(),
) {
  return app.inject({
    url,
    method,
    payload,
    headers: { ...headers, "idempotency-key": key },
  });
}
async function signup(name: string) {
  const res = await request(
    "/v1/auth/signup",
    "POST",
    {
      name,
      email: name + "@example.test",
      password: "Owner-pass-123",
      businessName: name,
    },
    {},
  );
  expect(res.statusCode).toBe(201);
  return {
    cookie: res.cookies.map((c) => c.name + "=" + c.value).join("; "),
    "x-csrf-token": res.json().csrfToken,
  };
}
const issue = (
  email = identity.email,
  version = 1,
  headers = owner,
  key: string = randomUUID(),
) => request(root, "POST", { email, role: "reviewer", version }, headers, key);
const list = async (headers = owner) =>
  (await request(root, "GET", undefined, headers)).json();
const accept = (
  invitationId: string,
  key: string = randomUUID(),
  credentials = identity,
) =>
  request(root + "/accept", "POST", { ...credentials, invitationId }, {}, key);
async function provision() {
  await db.pg.query(
    "INSERT INTO users(id,email,name,password_hash) VALUES('new',$1,'New Staff',$2)",
    [identity.email, await hashPassword(identity.password)],
  );
}
beforeEach(async () => {
  policy = { hours: 24, revision: "local-24h-v1" };
  db = await createPostgresTestAuth();
  app = await start();
  owner = await signup("First");
});
afterEach(async () => {
  await app.close();
  await db.close();
});

it("issues before identity exists, normalizes email and preserves the exact acceptance over restart", async () => {
  const key = randomUUID();
  const first = await issue(" NEW@EXAMPLE.TEST ", 1, owner, key);
  expect(first.statusCode, first.body).toBe(201);
  const id = first.json().invitationId;
  expect((await issue(identity.email, 1, owner, key)).json()).toEqual(
    first.json(),
  );
  expect((await issue("other@example.test", 1, owner, key)).statusCode).toBe(
    409,
  );
  expect((await issue(identity.email, 2)).statusCode).toBe(409);
  expect(
    (await db.pg.query("SELECT id FROM users WHERE email=$1", [identity.email]))
      .rowCount,
  ).toBe(0);
  expect((await accept(id)).statusCode).toBe(401);
  await provision();
  expect(
    (await db.pg.query("SELECT id FROM memberships WHERE user_id='new'"))
      .rowCount,
  ).toBe(0);
  const reviewed = await request(
    root + "/review",
    "POST",
    { ...identity, invitationId: id },
    {},
  );
  expect(reviewed.statusCode).toBe(200);
  expect(reviewed.json()).toMatchObject([
    { id, role: "reviewer", business: "First" },
  ]);
  expect(reviewed.body).not.toMatch(/acceptedKey|password|userId|memberId/);
  const keys = [randomUUID(), randomUUID()];
  const results = await Promise.all(keys.map((k) => accept(id, k)));
  expect(results.map((r) => r.statusCode).sort()).toEqual([200, 403]);
  const winner = results.findIndex((r) => r.statusCode === 200);
  await app.close();
  app = await start();
  expect((await accept(id, keys[winner])).json()).toEqual(
    results[winner]!.json(),
  );
  expect(
    (
      await db.pg.query(
        "SELECT role,review_only FROM memberships WHERE user_id='new'",
      )
    ).rows,
  ).toEqual([{ role: "STAFF", review_only: true }]);
  expect((await list())[0]).toMatchObject({ status: "accepted", version: 2 });
  expect((await issue(identity.email, 3)).statusCode).toBe(409);
  expect(
    (
      await db.pg.query(
        "SELECT id FROM auth_audit_logs WHERE action='team.invitation.accept'",
      )
    ).rowCount,
  ).toBe(1);
});

it("replaces once, rejects stale and foreign commands, and closes both IDs after revocation", async () => {
  await provision();
  const id = (await issue()).json().invitationId;
  const other = await signup("Second");
  expect(await list(other)).toEqual([]);
  expect(
    (await request(root + "/" + id, "DELETE", { version: 1 }, other))
      .statusCode,
  ).toBe(404);
  const path = root + "/" + id + "/resend";
  const key = randomUUID();
  const res = await request(path, "POST", { version: 1 }, owner, key);
  expect(res.statusCode, res.body).toBe(200);
  expect(
    (await request(path, "POST", { version: 1 }, owner, key)).json(),
  ).toEqual(res.json());
  expect((await request(path, "POST", { version: 1 })).statusCode).toBe(409);
  const next = res.json().invitationId;
  expect(next).not.toBe(id);
  expect((await accept(id)).statusCode).toBe(403);
  expect(
    (await request(root + "/" + next, "DELETE", { version: 2 })).statusCode,
  ).toBe(409);
  expect(
    (await request(root + "/" + next, "DELETE", { version: 1 })).statusCode,
  ).toBe(200);
  expect((await accept(next)).statusCode).toBe(403);
  expect(
    (await list()).map((i: { status: string }) => i.status).sort(),
  ).toEqual(["replaced", "revoked"]);
});

it("lets a proven account active elsewhere select exactly one of two businesses", async () => {
  const second = await signup("Second");
  await signup("Recipient");
  const credentials = {
    email: "recipient@example.test",
    password: "Owner-pass-123",
  };
  const a = (await issue(credentials.email)).json().invitationId;
  const b = (await issue(credentials.email, 1, second)).json().invitationId;
  const offers = await request(root + "/review", "POST", credentials, {});
  expect(offers.json()).toHaveLength(2);
  expect(
    (
      await accept(a, randomUUID(), {
        ...credentials,
        email: "second@example.test",
      })
    ).statusCode,
  ).toBe(403);
  expect((await accept(b, randomUUID(), credentials)).statusCode).toBe(200);
  expect((await list())[0].status).toBe("pending");
  expect((await list(second))[0].status).toBe("accepted");
  expect(
    (
      await db.pg.query(
        "SELECT m.id FROM memberships m JOIN users u ON m.user_id=u.id WHERE u.email=$1 AND m.status='active'",
        [credentials.email],
      )
    ).rowCount,
  ).toBe(2);
});

it("persists a shortened expiry and never revives a closed offer", async () => {
  await provision();
  const id = (await issue()).json().invitationId;
  policy = { hours: 1, revision: "short" };
  const shortened = (await list())[0];
  expect(Date.parse(shortened.expiresAt) - Date.parse(shortened.issuedAt)).toBe(
    3600000,
  );
  policy = { hours: 48, revision: "long" };
  expect((await list())[0].expiresAt).toBe(shortened.expiresAt);
  await db.pg.query(
    "UPDATE invitations SET expires_at=now()-interval '1 minute',version=version+1 WHERE id=$1",
    [id],
  );
  expect((await accept(id)).statusCode).toBe(403);
  expect((await list())[0].status).toBe("expired");
  expect((await issue(identity.email, 2)).statusCode).toBe(201);
});

it("checks current capacity, issuer authority, disabled identities and old bypasses", async () => {
  await provision();
  const id = (await issue()).json().invitationId;
  for (const body of [
    { type: "invite", version: 2, memberId: "new", role: "manager" },
    { type: "withdraw", version: 2, invitationId: id },
  ])
    expect((await request("/v1/team/access", "POST", body)).statusCode).toBe(
      422,
    );
  expect(
    (
      await request("/v1/team/members", "POST", {
        ...identity,
        role: "STAFF",
        name: "New Staff",
      })
    ).statusCode,
  ).toBe(404);
  policy = { ...policy, seats: 0 };
  expect((await accept(id)).statusCode).toBe(403);
  policy = { hours: 24, revision: "fixture" };
  await db.pg.query("UPDATE users SET status='disabled' WHERE id='new'");
  expect((await accept(id)).statusCode).toBe(401);
  await db.pg.query(
    "UPDATE users SET status='active' WHERE id='new';UPDATE memberships SET status='deactivated' WHERE role='OWNER'",
  );
  expect((await accept(id)).statusCode).toBe(403);
  expect(
    (await db.pg.query("SELECT id FROM memberships WHERE user_id='new'"))
      .rowCount,
  ).toBe(0);
});

it("rolls back a failed acceptance and permits a clean retry without a placeholder grant", async () => {
  await provision();
  const id = (await issue()).json().invitationId;
  const key = randomUUID();
  await db.pg
    .query(`CREATE FUNCTION reject_activation() RETURNS trigger LANGUAGE plpgsql AS $$
 BEGIN RAISE EXCEPTION 'Synthetic failure'; END $$;
 CREATE TRIGGER reject_activation BEFORE UPDATE ON invitations
 FOR EACH ROW WHEN (NEW.status='accepted') EXECUTE FUNCTION reject_activation();`);
  expect((await accept(id, key)).statusCode).toBe(503);
  const counts = async () =>
    (
      await db.pg.query(
        `SELECT
   (SELECT count(*)::int FROM memberships WHERE user_id='new') grants,
   (SELECT count(*)::int FROM business_receipts WHERE request_key=$1) receipts,
   (SELECT count(*)::int FROM auth_audit_logs WHERE action='team.invitation.accept') audits`,
        [key],
      )
    ).rows[0];
  expect(await counts()).toEqual({ grants: 0, receipts: 0, audits: 0 });
  expect((await list())[0].status).toBe("pending");
  await db.pg.query("DROP TRIGGER reject_activation ON invitations");
  expect((await accept(id, key)).statusCode).toBe(200);
  expect(await counts()).toEqual({ grants: 1, receipts: 1, audits: 1 });
});

it("keeps policy shortening on a rejected stale resend and protects a pending inactive membership", async () => {
  await provision();
  await db.pg.query(
    "INSERT INTO memberships(id,business_id,user_id,role,status) SELECT 'former',id,'new','STAFF','deactivated' FROM businesses",
  );
  const id = (await issue()).json().invitationId;
  expect(
    (
      await request("/v1/team/members/former", "PATCH", {
        version: 2,
        status: "active",
        reason: "Temporary cover",
      })
    ).statusCode,
  ).toBe(409);
  policy = { hours: 1, revision: "short" };
  expect(
    (await request(root + "/" + id + "/resend", "POST", { version: 1 }))
      .statusCode,
  ).toBe(409);
  policy = { hours: 48, revision: "long" };
  const row = (await list())[0];
  expect(Date.parse(row.expiresAt) - Date.parse(row.issuedAt)).toBe(3600000);
  expect((await accept(id)).statusCode).toBe(200);
  expect(
    (await db.pg.query("SELECT id,status FROM memberships WHERE user_id='new'"))
      .rows,
  ).toEqual([{ id: "former", status: "active" }]);
});
