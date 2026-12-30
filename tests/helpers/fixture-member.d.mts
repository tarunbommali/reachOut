import type pg from "pg";
type Person = { name: string; email: string; password: string };
export function fixtureMember(
  db: pg.Pool | pg.Client,
  business: string,
  person: Person,
  role: "MANAGER" | "STAFF",
): Promise<{ membershipId: string }>;
export function browserMember(
  business: string,
  person: Person,
  role: "MANAGER" | "STAFF",
): Promise<string>;
