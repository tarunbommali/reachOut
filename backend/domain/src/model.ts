import type {
  Account,
  AuthUser,
  Employee,
  Company,
  Contact,
  Receipt,
  Action,
  CreateLead,
  CommitImport,
  ImportSummary,
  TeamAction,
  TeamState,
  Workspace,
} from "@reachout/contracts";

export interface Member extends Account {
  businessId: string | null;
  active: boolean;
  backupId?: string;
  generation?: number;
}
export interface Person extends Omit<
  Contact,
  "assignees" | "backup" | "enquiry"
> {
  enquiry?: Exclude<Contact["enquiry"], { scoped: true }>;
  // The customer endpoint is independent of the person. Never return this internal key.
  phoneId: string;
  assignedTo: string;
}
export interface StopRecord {
  phoneId: string;
  operationId: string;
  number: string;
  source: "existing" | "staff" | "emergency";
  at: string | null;
  actorRef?: string;
  authority?: string;
  recoveredAt?: string;
}
export interface ContactAuthorization {
  id: string;
  phoneId: string;
  contactId: string;
  revision: number;
  generation: number;
  phase: "authorized" | "unknown" | "cancelled";
}
export interface CallbackObligation {
  id: string;
  dueAt: string;
  version: number;
  assignedTo: string;
}
export interface BusinessState {
  // Team handoff inventory only. Never expose task data on a workspace response.
  callbacks?: CallbackObligation[];
  billing?: Workspace["billing"];
  stops?: StopRecord[];
  attempts?: ContactAuthorization[];
  // Transient independent evidence. Never persisted as part of the primary.
  holds?: (StopRecord & { state: "pending" | "unconfirmed" })[];
  recovery?: Workspace["recovery"];
  company: Company;
  version: number;
  contacts: Person[];
  audit: string[];
  team?: TeamState;
  imports?: { actorId: string; summary: ImportSummary }[];
}
export interface Command {
  businessId: string;
  actorId: string;
  key: string;
  generation?: number;
  authority?: string;
  phoneIds?: string[];
  action:
    | { type: "authorizeContact" | "link"; id: string; nonce: string }
    | Action
    | TeamAction
    | { type: "accept"; invitationId: string }
    | (CreateLead & { type: "createLead" })
    | (CommitImport & { type: "importLeads"; id: string });
}
export type EmployeeAccess = {
  businessId: string;
  actorId: string;
} & Pick<AuthUser, "businessName" | "role">;
export interface EmployeeStore {
  list(access: EmployeeAccess): Promise<Employee[]>;
  save(
    access: EmployeeAccess,
    draft: Employee,
    create: boolean,
  ): Promise<Employee>;
}
export interface Store {
  employees?: EmployeeStore;
  readLeads?(businessId: string, scope: LeadScope): Promise<LeadSlice>;
  read(businessId: string, protectedLane?: boolean): Promise<BusinessState>;
  overlay?(state: BusinessState, partial?: boolean): void;
  lookupStop?(
    command: Command,
    phoneId: string,
  ): Promise<"pending" | "confirmed" | "unconfirmed" | "absent">;
  commit(
    command: Command,
    authorize: (current: BusinessState) => void,
    update: (current: BusinessState) => Receipt,
  ): Promise<Receipt>;
  close(): Promise<void>;
}
export type LeadScope = {
  actor: Member;
  detail?: string;
  list?: import("@reachout/contracts").PipelineQuery;
  after?: { at: string | null; id: string };
  eventPage?: number;
};
export type LeadSlice = {
  state: BusinessState;
  counts?: Partial<Record<import("@reachout/contracts").Stage, number>>;
  transferCount?: number;
};
export class Reject extends Error {
  constructor(
    public readonly status: 401 | 403 | 404 | 409 | 413 | 422 | 429 | 503,
    message: string,
  ) {
    super(message);
  }
}
