import { randomUUID } from "node:crypto";
import pg from "pg";
import { hashPassword } from "../../backend/api/dist/auth/password.js";

// Test setup only. Never expose a provisioning endpoint on the application server.
export async function fixtureMember(db, business, person, role) {
  const membershipId = randomUUID();
  await db.query(
    `WITH account AS (
  INSERT INTO users(id,name,email,password_hash) VALUES($1,$2,$3,$4) RETURNING id
 ) INSERT INTO memberships(id,business_id,user_id,role) SELECT $5,$6,id,$7 FROM account`,
    [
      randomUUID(),
      person.name,
      person.email,
      await hashPassword(person.password),
      membershipId,
      business,
      role,
    ],
  );
  return { membershipId };
}
export async function browserMember(business, person, role) {
  if (
    process.env.REACHOUT_DISPOSABLE_DB !== "true" ||
    !process.env.DATABASE_URL
  )
    throw Error("Disposable database required");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    return (await fixtureMember(client, business, person, role)).membershipId;
  } finally {
    await client.end();
  }
}
