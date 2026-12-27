import {
  ACCESS_CHANGED,
  permissionsForRole,
  type AuthUser,
  type AuthRole,
} from "@reachout/contracts";
import { Reject } from "@reachout/domain";
import type { AuthDb } from "./schema.js";

// Login resolves a current membership. Signed reads also require a live session family.
export async function readSessionUser(
  db: AuthDb,
  userId: string,
  businessId?: string | null,
  familyId?: string,
): Promise<AuthUser | null> {
  const row = await db
    .selectFrom("users as u")
    .leftJoin("memberships as m", (join) => {
      let active = join
        .onRef("m.user_id", "=", "u.id")
        .on("m.status", "=", "active");
      if (businessId) active = active.on("m.business_id", "=", businessId);
      return active;
    })
    .leftJoin("businesses as b", (join) =>
      join.onRef("b.id", "=", "m.business_id").on("b.status", "=", "active"),
    )
    .select([
      "u.id",
      "u.email",
      "u.name",
      "u.is_platform_admin",
      "m.role",
      "m.review_only",
      "b.id as business_id",
      "b.name as business_name",
    ])
    .select((eb) =>
      eb
        .exists(
          eb
            .selectFrom("auth_sessions as s")
            .select("s.id")
            .whereRef("s.user_id", "=", "u.id")
            .where("s.family_id", "=", familyId ?? "")
            .where("s.revoked_at", "is", null)
            .where("s.expires_at", ">", new Date())
            .where(
              "s.active_business_id",
              businessId ? "=" : "is",
              businessId ?? null,
            ),
        )
        .as("session_active"),
    )
    .where("u.id", "=", userId)
    .where("u.status", "=", "active")
    .orderBy("b.id", "asc")
    .executeTakeFirst();
  if (!row) return null;
  if (familyId && !row.session_active) throw new Reject(403, ACCESS_CHANGED);
  if (!row.is_platform_admin && !row.business_id) return null;
  const role: AuthRole = row.is_platform_admin
    ? "PLATFORM_ADMIN"
    : (row.role ?? "STAFF");
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role,
    businessId: row.is_platform_admin ? null : row.business_id,
    businessName: row.is_platform_admin ? null : row.business_name,
    permissions:
      !row.is_platform_admin && row.review_only
        ? ["dashboard:view"]
        : permissionsForRole(role),
  };
}
