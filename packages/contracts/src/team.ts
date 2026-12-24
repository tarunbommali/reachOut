import { z } from "zod";

export const StaffRole = z.enum(["manager", "representative", "reviewer"]);
export type StaffRole = z.infer<typeof StaffRole>;
const BusinessRole = StaffRole.or(z.literal("owner"));
export const AccessReason = z.enum([
  "Staff departure",
  "Responsibilities changed",
  "Access concern",
  "Temporary cover",
]);
export const ACCESS_CHANGED = "Your access changed. Sign in again to continue.";
export const INVITE_CLOSED =
  "This invitation isn’t available for this account.";
const id = z.string().min(1).max(50);
const version = z.int().nonnegative();
const change = {
  version,
  memberId: id,
  reason: AccessReason,
  successorId: id.optional(),
};
export const TeamAction = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("invite"),
    version,
    memberId: id,
    role: StaffRole,
  }),
  z.strictObject({
    type: z.literal("withdraw"),
    version,
    invitationId: z.uuid(),
  }),
  z.strictObject({ type: z.literal("changeRole"), ...change, role: StaffRole }),
  z.strictObject({ type: z.literal("remove"), ...change }),
  z.strictObject({
    type: z.literal("emergency"),
    version,
    memberId: id,
    reason: AccessReason,
  }),
  z.strictObject({ type: z.literal("recover"), version, successorId: id }),
]);
export type TeamAction = z.infer<typeof TeamAction>;
export const Acceptance = z.strictObject({ invitationId: z.uuid() });

const stamp = z.iso.datetime();
const label = z.string().min(1);
const identity = z.object({ id, name: label });
export const Offer = z.object({
  id: z.uuid(),
  recipient: label,
  issuer: label,
  business: label,
  role: StaffRole,
  expiresAt: stamp,
});
export type Offer = z.infer<typeof Offer>;
const event = z.strictObject({
  ref: label,
  actor: label,
  subject: label,
  business: label,
  action: label,
  from: label,
  to: label,
  reason: label,
  at: stamp,
  outcome: label,
});
// Complete, business-scoped snapshot. A missing section denotes a legacy workspace.
export const TeamState = z.strictObject({
  schema: z.literal(1),
  members: z.array(
    z.strictObject({
      id,
      role: BusinessRole,
      active: z.boolean(),
      generation: version,
      changedAtVersion: version.optional(),
    }),
  ),
  invitations: z.array(
    z.strictObject({
      id: z.uuid(),
      businessId: id,
      memberId: id,
      issuerId: id,
      role: StaffRole,
      issuedAt: stamp,
      expiresAt: stamp,
      status: z.enum(["pending", "withdrawn", "accepted"]),
      acceptedKey: z.string().optional(),
    }),
  ),
  history: z.array(event),
});
export type TeamState = z.infer<typeof TeamState>;
const work = z.object({
  ref: label,
  type: label,
  due: label.nullable(),
  overdue: z.boolean(),
});
export const TeamView = z.object({
  version,
  business: label,
  issuer: label,
  validityHours: z.int().positive(),
  active: z.array(
    identity.extend({
      role: BusinessRole,
      work: z.array(work),
      backup: label.optional(),
      covers: z.array(label),
    }),
  ),
  candidates: z.array(identity),
  pending: z.array(Offer),
  recovery: z.array(work),
  history: z.array(event),
});
export type TeamView = z.infer<typeof TeamView>;
