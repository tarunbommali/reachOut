import { z } from "zod";
import { Timeline } from "./pipeline.js";
export * from "./pipeline.js";
export * from "./team.js";
import { CsvSource, ImportSummary } from "./csv.js";
export * from "./csv.js";
export * from "./auth.js";

export const Role = z.enum([
  "owner",
  "manager",
  "representative",
  "reviewer",
  "platform",
]);
export const Account = z.object({
  id: z.string(),
  name: z.string(),
  role: Role,
  business: z.string().nullable(),
  invited: z.boolean().optional(),
});
export type Account = z.infer<typeof Account>;
export const Slot = z.enum(["11:00", "15:00"]);
const Language = z.enum(["Telugu", "Hindi"]);
const Objective = z.enum(["Demo", "Fees"]);
export const LeadName = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^\p{L}[\p{L}\p{M} .'’-]*$/u);
export const BusinessPhone = z
  .string()
  .trim()
  .max(24)
  .regex(/^(?:\+91[ -]?)?[6-9](?:[ -]?\d){9}$/);
export function normalizedPhone(value: string) {
  return "+91" + BusinessPhone.parse(value).replace(/^\+91|[ -]/g, "");
}
export const LeadDraft = z.strictObject({
  name: LeadName,
  phone: BusinessPhone,
  language: Language,
  objective: Objective,
});
export type LeadDraft = z.infer<typeof LeadDraft>;
export const LeadPreview = z.object({
  protectionState: z.enum(["pending", "unconfirmed"]).optional(),
  version: z.number().int().nonnegative(),
  number: z.string(),
  stopped: z.boolean(),
  matches: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      number: z.string(),
      sameName: z.boolean(),
      active: z.boolean(),
    }),
  ),
});
export type LeadPreview = z.infer<typeof LeadPreview>;
export const CreateLead = LeadDraft.extend({
  version: LeadPreview.shape.version,
  decision: z.enum(["new", "distinct"]),
  reviewedIds: z.array(z.string().min(1).max(50)),
});
export type CreateLead = z.infer<typeof CreateLead>;
const ManualEnquiry = z.object({
  id: z.uuid(),
  source: z.literal("manual"),
  createdAt: z.iso.datetime(),
  offer: z.string(),
  objective: Objective,
  originalOwner: z.string(),
  nextStep: z.literal("Review enquiry"),
});
export const TransferReason = z.enum([
  "Shift change",
  "Language support",
  "Specialist review",
  "Workload balance",
]);
const Transfer = z.object({
  from: z.string(),
  to: z.string(),
  by: z.string(),
  reason: TransferReason.or(z.literal("Staff coverage")),
  at: z.iso.datetime(),
});
export const StopState = z.enum(["confirmed", "pending", "unconfirmed"]);
const StopEvent = z.object({
  state: StopState,
  at: z.iso.datetime().nullable(),
  recoveredAt: z.iso.datetime().optional(),
});
export const Protection = StopEvent.extend({
  history: z.array(StopEvent).optional(),
  review: z.boolean(),
});
export type Protection = z.infer<typeof Protection>;
export const StoredEnquiry = z.discriminatedUnion("source", [
  ManualEnquiry,
  ManualEnquiry.extend({
    source: z.literal("csv"),
    acquisition: CsvSource,
    batchId: z.uuid(),
  }),
]);
const AssignedEnquiry = ManualEnquiry.pick({
  offer: true,
  objective: true,
  nextStep: true,
}).extend({
  source: z.enum(["manual", "csv"]),
  scoped: z.literal(true),
  id: z.never().optional(),
  createdAt: z.never().optional(),
  batchId: z.never().optional(),
});
export const Contact = z.object({
  origin: z.enum(["manual", "csv"]).optional(),
  protection: Protection.optional(),
  id: z.string(),
  name: z.string(),
  language: Language,
  enquiry: z.union([StoredEnquiry, AssignedEnquiry]).optional(),
  number: z.string(),
  owner: z.string(),
  backup: z.string().optional(),
  reviewDue: z.string().optional(),
  transfers: z.array(Transfer).optional(),
  assignees: z
    .array(Account.pick({ id: true, name: true, role: true }))
    .optional(),
  note: z.string(),
  time: z.string().nullable(),
  purposes: z.array(Objective),
  status: z.enum([
    "new",
    "open",
    "help",
    "reviewed",
    "cancelled",
    "fulfilled",
    "stopped",
  ]),
  stopped: z.boolean(),
  booking: z.enum(["none", "pending", "confirmed"]),
  slot: Slot.nullable(),
});
export type Contact = z.infer<typeof Contact>;
export const Company = z.object({
  timezone: z.string().optional(),
  bookingDate: z.iso.date().optional(),
  id: z.string(),
  name: z.string(),
  city: z.string(),
  offer: z.string(),
});
export type Company = z.infer<typeof Company>;
export const Workspace = z.object({
  timeline: Timeline.optional(),
  recovery: z
    .object({
      state: z.enum(["checking", "review", "verified"]),
      checkedAt: z.iso.datetime().optional(),
    })
    .optional(),
  importOwners: z.array(Account.pick({ id: true, name: true })).optional(),
  lastImport: ImportSummary.optional(),
  version: z.number().int(),
  account: Account,
  company: Company.nullable(),
  contacts: z.array(Contact),
  businesses: z.array(Company),
  audit: z.array(z.string()),
  unavailable: z.array(Slot),
  billing: z
    .object({
      balancePaise: z.number().int().nonnegative(),
      reservedPaise: z.number().int().nonnegative(),
    })
    .nullable(),
});
export type Workspace = z.infer<typeof Workspace>;
const target = {
  id: z.string().regex(/^(?:[a-z-]{1,32}|lead-[a-f0-9]{32})$/),
  version: z.number().int().nonnegative(),
};
export const TaskParams = z.strictObject({ id: target.id });
export const Reassignment = z.strictObject({
  version: target.version,
  assigneeId: z.string().min(1).max(50),
  reason: TransferReason,
});
export const StopAction = z.strictObject({
  ...target,
  type: z.literal("stop"),
});
const workActions = [
  z.strictObject({
    ...target,
    type: z.literal("book"),
    slot: Slot,
    intent: z.enum(["confirm", "hold"]),
  }),
  z.strictObject({ ...target, type: z.literal("reconcile") }),
  z.strictObject({
    ...target,
    type: z.literal("reschedule"),
    time: z.enum(["17:00", "17:30", "18:00", "18:30"]),
  }),
  z.strictObject({ ...target, type: z.literal("cancel") }),
  StopAction,
  z.strictObject({ ...target, type: z.literal("review") }),
] as const;
const reassign = Reassignment.extend({
  type: z.literal("reassign"),
  id: target.id,
});
export const EnquiryAction = z.discriminatedUnion("type", [
  ...workActions,
  reassign,
]);
export type EnquiryAction = z.infer<typeof EnquiryAction>;
export const Action = EnquiryAction;
export type Action = EnquiryAction;
export const Receipt = z.object({
  stopState: StopState.optional(),
  version: z.number().int(),
  message: z.string(),
  contactId: z.string().optional(),
  summary: ImportSummary.optional(),
});
export const LeadReceipt = Receipt.required({ contactId: true });
export const ImportReceipt = Receipt.required({ summary: true });
export type Receipt = z.infer<typeof Receipt>;
export const Problem = z.object({ message: z.string() });
export * from "./employees.js";

// Signed-in callbacks. A supervisor's private note never belongs in the
// customer summary, timeline or a replayed mutation response.
export const CallbackInput = z.strictObject({
  name: z.string().trim().min(1).max(100),
  phoneLast4: z
    .string()
    .regex(/^[0-9]{4}$/)
    .optional(),
  purpose: z.string().trim().min(1).max(180),
  privateNote: z.string().trim().max(1000).default(""),
  dueAt: z.iso.datetime(),
  assigneeId: z.string().min(1).max(80),
});
export type CallbackInput = z.infer<typeof CallbackInput>;
export const TaskTransfer = z.strictObject({
  assigneeId: CallbackInput.shape.assigneeId,
  expected_version: z.number().int().positive(),
  reason: TransferReason,
});
export type TaskTransfer = z.infer<typeof TaskTransfer>;
export const TaskSummary = z.strictObject({
  timezone: z.string().optional(),
  id: z.uuid(),
  leadId: z.uuid(),
  enquiryId: z.uuid(),
  name: z.string(),
  number: z.string(),
  purpose: z.string(),
  dueAt: z.iso.datetime(),
  owner: z.string(),
  version: z.number().int().positive(),
});
export type TaskSummary = z.infer<typeof TaskSummary>;
export const AssignmentHistory = z.array(Transfer);
export const TaskTimeline = z.array(
  z.strictObject({
    at: z.iso.datetime(),
    label: z.literal("Assignment changed"),
  }),
);
export const TaskDetail = TaskSummary.extend({
  inRecovery: z.boolean().optional(),
  privateNote: z.string().optional(),
  assignees: z
    .array(
      z.strictObject({
        id: z.string(),
        name: z.string(),
        role: z.enum(["manager", "representative"]),
      }),
    )
    .optional(),
  transfers: AssignmentHistory.optional(),
  timeline: TaskTimeline,
});
export type TaskDetail = z.infer<typeof TaskDetail>;
export const TaskReceipt = TaskSummary.pick({ id: true, version: true });
