import type { Generated, Kysely, Transaction } from "kysely";
import type {
  BusinessState,
  Person,
  MockAttempt,
  StopRecord,
} from "@reachout/domain";
import type { Receipt } from "@reachout/contracts";

export type Identity = {
  business_id: string;
  actor_id: string;
  request_key: string;
};
export type RecordResult = { fingerprint: string; receipt: Receipt };
type Scope = { business_id: string };
type ContactKey = Scope & { contact_id: string };
export type Header = Omit<
  BusinessState,
  "contacts" | "stops" | "attempts" | "holds" | "recovery"
>;
type Profile = Pick<
  Person,
  "name" | "language" | "owner" | "assignedTo" | "note" | "transfers"
>;
type Details = Omit<
  NonNullable<Person["enquiry"]>,
  "source" | "id" | "originalOwner" | "offer"
>;
export type Schema = {
  simulation_control: { id: number; environment: string };
  simulation_workspaces: Scope & { snapshot: Header };
  phone_numbers: Scope & { phone_id: string; masked_number: string };
  contacts: ContactKey & { position: number; profile: Profile };
  contact_phones: ContactKey & { phone_id: string };
  enquiries: ContactKey & {
    enquiry_id: string;
    source: "manual" | "csv" | "fixture";
    original_owner: string;
    offer: string;
    details: Details | null;
  };
  callbacks: ContactKey & {
    revision: number;
    status: Person["status"];
    due: string | null;
    review_due: string | null;
    objectives: Person["purposes"];
    booking: Person["booking"];
    slot: Person["slot"];
  };
  suppressions: Scope & { phone_id: string };
  stop_audit: Scope & {
    phone_id: string;
    operation_id: string;
    source: StopRecord["source"];
    actor_ref: string | null;
    authority: string | null;
    occurred_at: string | null;
    recovered_at: string | null;
  };
  mock_attempts: ContactKey & {
    attempt_id: string;
    phone_id: string;
    revision: number;
    generation: number;
    phase: MockAttempt["phase"];
  };
  simulation_receipts: Identity & RecordResult;
  simulation_outbox: Identity & {
    id: Generated<number>;
    kind: "simulation.recorded";
    processed_at: Generated<Date | null>;
  };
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
    id: string;
    business_id: string;
    user_id: string;
    role: "OWNER" | "MANAGER" | "STAFF";
    status: Generated<"active" | "deactivated">;
    created_at: Generated<Date>;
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
type View<
  T extends keyof Schema,
  Methods extends keyof Transaction<Schema>,
> = Pick<Transaction<Pick<Schema, T>>, Methods>;
export type LeadsTx = View<
  | "phone_numbers"
  | "contacts"
  | "contact_phones"
  | "enquiries"
  | "suppressions",
  "insertInto" | "updateTable"
> & { removeContacts: (business: string, ids: string[]) => Promise<void> };
export type SchedulingTx = View<
  "callbacks" | "mock_attempts",
  "insertInto" | "updateTable"
>;
export type EvidenceTx = View<"stop_audit" | "simulation_outbox", "insertInto">;
export type AuthDb = Kysely<Schema>;
