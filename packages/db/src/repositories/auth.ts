import { updateMembership } from "../operations.js";
import { readSessionUser } from "../session.js";
import { randomUUID } from "node:crypto";
import {
  permissionsForRole,
  type AssignableStaffRole,
  type AuthUser,
  type StaffMemberView,
} from "@reachout/contracts";
import { Reject } from "@reachout/domain";
import type { AuthDb } from "../schema.js";

export interface AuthPool {
  use<T>(priority: boolean, fn: (db: AuthDb) => Promise<T>): Promise<T>;
}

export interface StoredUserRow {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  isPlatformAdmin: boolean;
  status: "active" | "disabled";
}

export interface StoredSessionRow {
  id: string;
  userId: string;
  activeBusinessId: string | null;
  refreshTokenHash: string;
  familyId: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface CreateOwnerParams {
  email: string;
  name: string;
  businessName: string;
  passwordHash: string;
}

export interface CreateStaffParams {
  businessId: string;
  actorUserId: string;
  email: string;
  name: string;
  passwordHash: string;
  role: AssignableStaffRole;
}

export interface UpdateStaffParams {
  successorId?: string;
  businessId: string;
  actorUserId: string;
  membershipId: string;
  role?: AssignableStaffRole;
  status?: "active" | "deactivated";
}

export interface AuditParams {
  businessId: string | null;
  actorUserId: string | null;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
}

export interface AuthRepo {
  createOwnerWithBusiness(params: CreateOwnerParams): Promise<AuthUser>;
  findUserByEmail(email: string): Promise<StoredUserRow | null>;
  getUserContext(
    userId: string,
    businessId?: string | null,
    familyId?: string,
  ): Promise<AuthUser | null>;
  createSession(params: {
    userId: string;
    activeBusinessId: string | null;
    refreshTokenHash: string;
    familyId: string;
    expiresAt: Date;
  }): Promise<StoredSessionRow>;
  findSessionByRefreshHash(
    refreshTokenHash: string,
  ): Promise<StoredSessionRow | null>;
  rotateSession(params: {
    oldSessionId: string;
    familyId: string;
    userId: string;
    activeBusinessId: string | null;
    newRefreshTokenHash: string;
    expiresAt: Date;
  }): Promise<StoredSessionRow>;
  revokeSessionByRefreshHash(refreshTokenHash: string): Promise<void>;
  revokeSessionFamily(familyId: string): Promise<void>;
  listBusinessMembers(businessId: string): Promise<StaffMemberView[]>;
  createStaffMember(params: CreateStaffParams): Promise<StaffMemberView>;
  updateBusinessMember(params: UpdateStaffParams): Promise<StaffMemberView>;
  seedPlatformAdmin(params: {
    email: string;
    name?: string;
    passwordHash: string;
  }): Promise<AuthUser>;
  recordAudit(params: AuditParams): Promise<void>;
}

export function postgresAuth(pool: AuthPool): AuthRepo {
  return {
    async createOwnerWithBusiness(params) {
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          const existing = await tx
            .selectFrom("users")
            .select("id")
            .where("email", "=", params.email)
            .executeTakeFirst();
          if (existing) {
            throw new Reject(409, "An account with this email already exists.");
          }

          const businessId = `biz_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
          const userId = `usr_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
          const membershipId = `mem_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
          const subscriptionId = `sub_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
          const auditId = `aud_${randomUUID().replaceAll("-", "").slice(0, 16)}`;

          await tx
            .insertInto("businesses")
            .values({
              id: businessId,
              name: params.businessName,
            })
            .execute();

          await tx
            .insertInto("users")
            .values({
              id: userId,
              email: params.email,
              name: params.name,
              password_hash: params.passwordHash,
              is_platform_admin: false,
            })
            .execute();

          await tx
            .insertInto("memberships")
            .values({
              id: membershipId,
              business_id: businessId,
              user_id: userId,
              role: "OWNER",
            })
            .execute();

          await tx
            .insertInto("wallets")
            .values({
              business_id: businessId,
              credit_balance_paise: 0,
              reserved_paise: 0,
              version: 1,
            })
            .execute();

          await tx
            .insertInto("subscriptions")
            .values({
              id: subscriptionId,
              business_id: businessId,
              plan_code: "trial",
              status: "trialing",
              current_period_start: new Date(),
              current_period_end: new Date(
                Date.now() + 14 * 24 * 60 * 60 * 1000,
              ),
            })
            .execute();

          await tx
            .insertInto("auth_audit_logs")
            .values({
              id: auditId,
              business_id: businessId,
              actor_user_id: userId,
              action: "auth.signup",
              target_type: "business",
              target_id: businessId,
              metadata_json: { role: "OWNER" },
            })
            .execute();

          return {
            id: userId,
            email: params.email,
            name: params.name,
            role: "OWNER",
            businessId,
            businessName: params.businessName,
            permissions: permissionsForRole("OWNER"),
          };
        }),
      );
    },

    async findUserByEmail(email) {
      return pool.use(false, async (db) => {
        const row = await db
          .selectFrom("users")
          .select([
            "id",
            "email",
            "name",
            "password_hash",
            "is_platform_admin",
            "status",
          ])
          .where("email", "=", email)
          .executeTakeFirst();
        if (!row) return null;
        return {
          id: row.id,
          email: row.email,
          name: row.name,
          passwordHash: row.password_hash,
          isPlatformAdmin: row.is_platform_admin,
          status: row.status,
        };
      });
    },

    async getUserContext(userId, businessId, familyId) {
      return pool.use(false, (db) =>
        readSessionUser(db, userId, businessId, familyId),
      );
    },

    async createSession(params) {
      const id = `ses_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          if (params.activeBusinessId) {
            const membership = await tx
              .selectFrom("memberships")
              .select("id")
              .where("business_id", "=", params.activeBusinessId)
              .where("user_id", "=", params.userId)
              .where("status", "=", "active")
              .forShare()
              .executeTakeFirst();
            if (!membership)
              throw new Reject(403, "No active workspace membership found.");
          }
          await tx
            .insertInto("auth_sessions")
            .values({
              id,
              user_id: params.userId,
              active_business_id: params.activeBusinessId,
              refresh_token_hash: params.refreshTokenHash,
              family_id: params.familyId,
              expires_at: params.expiresAt,
              revoked_at: null,
            })
            .execute();
          return {
            id,
            userId: params.userId,
            activeBusinessId: params.activeBusinessId,
            refreshTokenHash: params.refreshTokenHash,
            familyId: params.familyId,
            expiresAt: params.expiresAt,
            revokedAt: null,
          };
        }),
      );
    },

    async findSessionByRefreshHash(refreshTokenHash) {
      return pool.use(false, async (db) => {
        const row = await db
          .selectFrom("auth_sessions")
          .select([
            "id",
            "user_id",
            "active_business_id",
            "refresh_token_hash",
            "family_id",
            "expires_at",
            "revoked_at",
          ])
          .where("refresh_token_hash", "=", refreshTokenHash)
          .executeTakeFirst();
        if (!row) return null;
        return {
          id: row.id,
          userId: row.user_id,
          activeBusinessId: row.active_business_id,
          refreshTokenHash: row.refresh_token_hash,
          familyId: row.family_id,
          expiresAt: new Date(row.expires_at),
          revokedAt: row.revoked_at ? new Date(row.revoked_at) : null,
        };
      });
    },

    async rotateSession(params) {
      const newId = `ses_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          // Serialize rotation with changes to the membership. A refresh
          // that commits first must also be revoked by the transition.
          if (params.activeBusinessId)
            await tx
              .selectFrom("memberships")
              .select("id")
              .where("business_id", "=", params.activeBusinessId)
              .where("user_id", "=", params.userId)
              .forShare()
              .executeTakeFirst();
          const updated = await tx
            .updateTable("auth_sessions")
            .set({ revoked_at: new Date() })
            .where("id", "=", params.oldSessionId)
            .where("revoked_at", "is", null)
            .executeTakeFirst();
          if (!updated.numUpdatedRows) {
            await tx
              .updateTable("auth_sessions")
              .set({ revoked_at: new Date() })
              .where("family_id", "=", params.familyId)
              .execute();
            throw new Reject(401, "Session expired or reused. Sign in again.");
          }

          await tx
            .insertInto("auth_sessions")
            .values({
              id: newId,
              user_id: params.userId,
              active_business_id: params.activeBusinessId,
              refresh_token_hash: params.newRefreshTokenHash,
              family_id: params.familyId,
              expires_at: params.expiresAt,
              revoked_at: null,
            })
            .execute();

          return {
            id: newId,
            userId: params.userId,
            activeBusinessId: params.activeBusinessId,
            refreshTokenHash: params.newRefreshTokenHash,
            familyId: params.familyId,
            expiresAt: params.expiresAt,
            revokedAt: null,
          };
        }),
      );
    },

    async revokeSessionByRefreshHash(refreshTokenHash) {
      await pool.use(false, (db) =>
        db
          .updateTable("auth_sessions")
          .set({ revoked_at: new Date() })
          .where("refresh_token_hash", "=", refreshTokenHash)
          .where("revoked_at", "is", null)
          .execute(),
      );
    },

    async revokeSessionFamily(familyId) {
      await pool.use(false, (db) =>
        db
          .updateTable("auth_sessions")
          .set({ revoked_at: new Date() })
          .where("family_id", "=", familyId)
          .where("revoked_at", "is", null)
          .execute(),
      );
    },

    async listBusinessMembers(businessId) {
      return pool.use(false, async (db) => {
        const rows = await db
          .selectFrom("memberships")
          .innerJoin("users", "users.id", "memberships.user_id")
          .select([
            "memberships.id as membership_id",
            "memberships.review_only",
            "users.status as user_status",
            "users.is_platform_admin",
            "users.id as user_id",
            "users.name",
            "users.email",
            "memberships.role",
            "memberships.status",
            "memberships.created_at",
          ])
          .where("memberships.business_id", "=", businessId)
          .orderBy("memberships.created_at", "asc")
          .execute();
        return rows.map((r) => ({
          membershipId: r.membership_id,
          reviewOnly: r.review_only || undefined,
          userId: r.user_id,
          name: r.name,
          email: r.email,
          role: r.role,
          status:
            r.user_status === "active" && !r.is_platform_admin
              ? r.status
              : "deactivated",
          createdAt: new Date(r.created_at).toISOString(),
        }));
      });
    },

    async createStaffMember(params) {
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          let user = await tx
            .selectFrom("users")
            .select(["id", "name", "email"])
            .where("email", "=", params.email)
            .executeTakeFirst();

          if (!user) {
            const userId = `usr_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
            await tx
              .insertInto("users")
              .values({
                id: userId,
                email: params.email,
                name: params.name,
                password_hash: params.passwordHash,
                is_platform_admin: false,
              })
              .execute();
            user = { id: userId, name: params.name, email: params.email };
          }

          const existingMembership = await tx
            .selectFrom("memberships")
            .select("id")
            .where("business_id", "=", params.businessId)
            .where("user_id", "=", user.id)
            .executeTakeFirst();
          if (existingMembership) {
            throw new Reject(
              409,
              "This user already belongs to your business.",
            );
          }

          const membershipId = `mem_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
          const now = new Date();
          await tx
            .insertInto("memberships")
            .values({
              id: membershipId,
              business_id: params.businessId,
              user_id: user.id,
              role: params.role,
            })
            .execute();

          await tx
            .insertInto("auth_audit_logs")
            .values({
              id: `aud_${randomUUID().replaceAll("-", "").slice(0, 16)}`,
              business_id: params.businessId,
              actor_user_id: params.actorUserId,
              action: "team.member_added",
              target_type: "membership",
              target_id: membershipId,
              metadata_json: { role: params.role },
            })
            .execute();

          return {
            membershipId,
            userId: user.id,
            name: user.name,
            email: user.email,
            role: params.role,
            status: "active",
            createdAt: now.toISOString(),
          };
        }),
      );
    },

    async updateBusinessMember(params) {
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          await updateMembership(tx, params);
          const current = await tx
            .selectFrom("memberships")
            .innerJoin("users", "users.id", "memberships.user_id")
            .select([
              "memberships.id",
              "memberships.user_id",
              "memberships.role",
              "memberships.status",
              "memberships.created_at",
              "users.name",
              "users.email",
            ])
            .where("memberships.business_id", "=", params.businessId)
            .where("memberships.id", "=", params.membershipId)
            .executeTakeFirst();

          if (!current) {
            throw new Reject(404, "Team member not found.");
          }
          const nextRole = current.role,
            nextStatus = current.status;
          await tx
            .insertInto("auth_audit_logs")
            .values({
              id: `aud_${randomUUID().replaceAll("-", "").slice(0, 16)}`,
              business_id: params.businessId,
              actor_user_id: params.actorUserId,
              action: "team.member_updated",
              target_type: "membership",
              target_id: params.membershipId,
              metadata_json: { role: nextRole, status: nextStatus },
            })
            .execute();

          return {
            membershipId: current.id,
            userId: current.user_id,
            name: current.name,
            email: current.email,
            role: nextRole,
            status: nextStatus,
            createdAt: new Date(current.created_at).toISOString(),
          };
        }),
      );
    },

    async seedPlatformAdmin(params) {
      const email = params.email.trim().toLowerCase();
      const name = params.name?.trim() || "Platform Admin";
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          const existing = await tx
            .selectFrom("users")
            .select(["id"])
            .where("email", "=", email)
            .executeTakeFirst();

          const userId =
            existing?.id ??
            `usr_${randomUUID().replaceAll("-", "").slice(0, 16)}`;

          if (existing) {
            await tx
              .updateTable("users")
              .set({
                name,
                password_hash: params.passwordHash,
                is_platform_admin: true,
                status: "active",
              })
              .where("id", "=", userId)
              .execute();
          } else {
            await tx
              .insertInto("users")
              .values({
                id: userId,
                email,
                name,
                password_hash: params.passwordHash,
                is_platform_admin: true,
                status: "active",
              })
              .execute();
          }

          await tx
            .insertInto("auth_audit_logs")
            .values({
              id: `aud_${randomUUID().replaceAll("-", "").slice(0, 16)}`,
              business_id: null,
              actor_user_id: userId,
              action: "auth.seed_platform_admin",
              target_type: "user",
              target_id: userId,
              metadata_json: { email },
            })
            .execute();

          return {
            id: userId,
            email,
            name,
            role: "PLATFORM_ADMIN",
            businessId: null,
            businessName: null,
            permissions: permissionsForRole("PLATFORM_ADMIN"),
          };
        }),
      );
    },

    async recordAudit(params) {
      await pool.use(false, (db) =>
        db
          .insertInto("auth_audit_logs")
          .values({
            id: `aud_${randomUUID().replaceAll("-", "").slice(0, 16)}`,
            business_id: params.businessId,
            actor_user_id: params.actorUserId,
            action: params.action,
            target_type: params.targetType,
            target_id: params.targetId,
            metadata_json: params.metadata ?? {},
          })
          .execute(),
      );
    },
  };
}
