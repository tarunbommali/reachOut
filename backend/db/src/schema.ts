import type { Generated, Kysely } from "kysely";

export type Schema = {
  businesses: {
    id: string;
    name: string;
    timezone: Generated<string>;
    status: Generated<"active" | "suspended">;
    created_at: Generated<Date>;
  };
  users: {
    id: string;
    email: string;
    name: string;
    password_hash: string;
    is_platform_admin: Generated<boolean>;
    status: Generated<"active" | "disabled">;
    created_at: Generated<Date>;
  };
  memberships: {
    manage_transfer_reasons: Generated<boolean>;
    review_only?: boolean;
    id: string;
    business_id: string;
    user_id: string;
    role: "OWNER" | "MANAGER" | "STAFF";
    status: Generated<"active" | "deactivated">;
    created_at: Generated<Date>;
  };
  invitations: {
    business_id: string;
    id: string;
    email: string;
    issuer_id: string;
    user_id: string | null;
    member_id: string | null;
    role: "manager" | "representative" | "reviewer";
    policy_revision: string;
    issued_at: Date;
    original_expires_at: Date;
    expires_at: Date;
    status: "pending" | "accepted" | "expired" | "revoked" | "replaced";
    version: Generated<number>;
    accepted_request_key: string | null;
    accepted_generation: number | null;
  };
  staff_reasons: {
    business_id: string;
    id: string;
    category: "access" | "transfer";
    label: string;
    system_code: "staff_coverage" | null;
    author_id: string | null;
    version: Generated<number>;
    created_at: Generated<Date>;
    updated_at: Generated<Date>;
    retired_at: Date | null;
  };
  auth_sessions: {
    id: string;
    user_id: string;
    active_business_id: string | null;
    refresh_token_hash: string;
    family_id: string;
    expires_at: Date;
    revoked_at: Date | null;
    created_at: Generated<Date>;
  };
  wallets: {
    business_id: string;
    credit_balance_paise: Generated<number>;
    reserved_paise: Generated<number>;
    version: Generated<number>;
    updated_at: Generated<Date>;
  };
  subscriptions: {
    id: string;
    business_id: string;
    plan_code: Generated<string>;
    status: Generated<"trialing" | "active" | "past_due" | "cancelled">;
    current_period_start: Generated<Date>;
    current_period_end: Generated<Date>;
    created_at: Generated<Date>;
  };
  auth_audit_logs: {
    id: string;
    business_id: string | null;
    actor_user_id: string | null;
    action: string;
    target_type: string;
    target_id: string;
    metadata_json: Generated<Record<string, unknown>>;
    created_at: Generated<Date>;
  };
};
export type AuthDb = Kysely<Schema>;
