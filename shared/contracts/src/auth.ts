import { AccessReason } from "./team.js";
import { z } from "zod";

export const AuthRole = z.enum(["PLATFORM_ADMIN", "OWNER", "MANAGER", "STAFF"]);
export type AuthRole = z.infer<typeof AuthRole>;

export const Permission = z.enum([
  "dashboard:view",
  "tasks:read",
  "tasks:write",
  "leads:read_all",
  "leads:read_assigned",
  "leads:write",
  "employees:read",
  "employees:write",
  "campaigns:read",
  "campaigns:write",
  "calls:read",
  "calls:write",
  "reports:read",
  "team:read",
  "team:write",
  "team:invitations:manage",
  "billing:manage",
  "settings:read",
  "settings:write",
  "admin:platform",
]);
export type Permission = z.infer<typeof Permission>;

export const ROLE_PERMISSIONS: Record<AuthRole, readonly Permission[]> = {
  PLATFORM_ADMIN: ["admin:platform"],
  OWNER: [
    "dashboard:view",
    "tasks:read",
    "tasks:write",
    "leads:read_all",
    "leads:write",
    "employees:read",
    "employees:write",
    "campaigns:read",
    "campaigns:write",
    "calls:read",
    "calls:write",
    "reports:read",
    "team:read",
    "team:write",
    "team:invitations:manage",
    "billing:manage",
    "settings:read",
    "settings:write",
  ],
  MANAGER: [
    "dashboard:view",
    "tasks:read",
    "tasks:write",
    "leads:read_all",
    "leads:write",
    "employees:read",
    "employees:write",
    "campaigns:read",
    "campaigns:write",
    "calls:read",
    "calls:write",
    "reports:read",
    "team:read",
    "settings:read",
    "settings:write",
  ],
  STAFF: [
    "dashboard:view",
    "tasks:read",
    "tasks:write",
    "leads:read_assigned",
    "calls:read",
    "settings:read",
  ],
};

export function permissionsForRole(role: AuthRole): Permission[] {
  return [...ROLE_PERMISSIONS[role]];
}

export const BusinessMemberRole = z.enum(["OWNER", "MANAGER", "STAFF"]);
export type BusinessMemberRole = z.infer<typeof BusinessMemberRole>;

export const AssignableStaffRole = z.enum(["MANAGER", "STAFF"]);
export type AssignableStaffRole = z.infer<typeof AssignableStaffRole>;

export const SignupInput = z.strictObject({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
  businessName: z.string().trim().min(1, "Enter your business name.").max(100),
});
export type SignupInput = z.infer<typeof SignupInput>;

export const LoginInput = z.strictObject({
  businessId: z.string().min(1).max(100).optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(120),
  password: z.string().min(1, "Enter your password.").max(128),
});
export type LoginInput = z.infer<typeof LoginInput>;

export const AuthUser = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  role: AuthRole,
  businessId: z.string().nullable(),
  businessName: z.string().nullable(),
  permissions: z.array(Permission),
});
export type AuthUser = z.infer<typeof AuthUser>;

export const AuthResponse = z.object({
  user: AuthUser,
  csrfToken: z.string(),
});
export type AuthResponse = z.infer<typeof AuthResponse>;

export const StaffUpdateInput = z.strictObject({
  version: z.int().nonnegative(),
  reason: AccessReason,
  successorId: z.string().min(1).max(80).optional(),
  role: AssignableStaffRole.optional(),
  status: z.enum(["active", "deactivated"]).optional(),
});
export const MembershipEditInput = StaffUpdateInput.omit({
  reason: true,
  version: true,
}).extend({
  membershipId: z.string().min(1).max(80),
  role: z.enum(["STAFF", "MANAGER", "REVIEWER"]).optional(),
});
export type StaffUpdateInput = z.infer<typeof StaffUpdateInput>;

export const StaffMemberView = z.object({
  membershipId: z.string(),
  reviewOnly: z.boolean().optional(),
  userId: z.string(),
  name: z.string(),
  email: z.string(),
  role: BusinessMemberRole,
  status: z.enum(["active", "deactivated"]),
  createdAt: z.string(),
});
export type StaffMemberView = z.infer<typeof StaffMemberView>;
