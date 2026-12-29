import { z } from "zod";
import {
  AccessReason,
  CSV_BYTES,
  CsvError,
  BusinessPhone,
  LeadDraft,
  Slot,
  StaffRole,
  TransferReason,
  type LeadDraft as LeadDraftType,
} from "@reachout/contracts";

export const CALLBACK_SLOTS = ["17:00", "17:30", "18:00", "18:30"] as const;
export const CallbackSlotSchema = z.enum(CALLBACK_SLOTS);
export const BookingSlotSchema = Slot;

/**
 * Normalizes an Indian mobile number by stripping spaces, hyphens, and leading 0 / 91 / +91,
 * then validating the 10-digit Indian mobile format (`^[6-9]\d{9}$`).
 * Returns `+91XXXXXXXXXX` or `null` if invalid.
 */
export function normalizeIndianPhone(input: string): string | null {
  const cleaned = input.trim().replace(/[\s()-]+/g, "");
  let digits = cleaned;
  if (digits.startsWith("+91")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

export function validateLeadDraftInput(raw: {
  name: string;
  phone: string;
  language: string;
  objective: string;
}):
  | { success: true; data: LeadDraftType }
  | {
      success: false;
      fieldErrors: Partial<
        Record<"name" | "phone" | "language" | "objective", string>
      >;
    } {
  const fieldErrors: Partial<
    Record<"name" | "phone" | "language" | "objective", string>
  > = {};
  const trimmedName = raw.name.trim();
  const normalizedPhone = normalizeIndianPhone(raw.phone);

  if (!trimmedName) {
    fieldErrors.name = "Enter a name.";
  } else if (!LeadDraft.shape.name.safeParse(trimmedName).success) {
    fieldErrors.name =
      "Enter a valid name (letters, spaces, hyphens, up to 80 characters).";
  }

  if (!normalizedPhone || !BusinessPhone.safeParse(normalizedPhone).success) {
    fieldErrors.phone = "Enter a valid 10-digit Indian mobile number (+91).";
  }

  if (!LeadDraft.shape.language.safeParse(raw.language).success) {
    fieldErrors.language = "Choose Telugu or Hindi.";
  }

  if (!LeadDraft.shape.objective.safeParse(raw.objective).success) {
    fieldErrors.objective = "Choose an objective.";
  }

  if (Object.keys(fieldErrors).length > 0 || !normalizedPhone) {
    return { success: false, fieldErrors };
  }

  const parsed = LeadDraft.safeParse({
    name: trimmedName,
    phone: normalizedPhone,
    language: raw.language,
    objective: raw.objective,
  });

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        key === "name" ||
        key === "phone" ||
        key === "language" ||
        key === "objective"
      ) {
        fieldErrors[key] = issue.message;
      }
    }
    return { success: false, fieldErrors };
  }

  return { success: true, data: parsed.data };
}

export const TaskReassignSchema = z.strictObject({
  assigneeId: z.string().trim().min(1, "Choose a teammate.").max(50),
  reason: TransferReason,
});

export const TeamInviteSchema = z.strictObject({
  memberId: z.string().trim().min(1, "Choose a staff account.").max(50),
  role: StaffRole,
});

export const TeamManageSchema = z.strictObject({
  role: StaffRole.optional(),
  reason: AccessReason,
  successorId: z.string().trim().min(1).max(50).optional(),
});

export const TeamRecoverSchema = z.strictObject({
  successorId: z.string().trim().min(1, "Choose a teammate.").max(50),
});

const ALLOWED_CSV_MIME_TYPES = new Set([
  "",
  "text/csv",
  "application/csv",
  "application/vnd.ms-excel",
  "text/plain",
]);

export function validateCsvFile(file: File): void {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    throw new CsvError("Choose a .csv file.");
  }
  if (file.type && !ALLOWED_CSV_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new CsvError("Choose a valid CSV file.");
  }
  if (file.size === 0) {
    throw new CsvError("The selected CSV file is empty.");
  }
  if (file.size > CSV_BYTES) {
    throw new CsvError(`Use a CSV file of ${CSV_BYTES / 1024} KiB or less.`);
  }
}

/**
 * Guards non-phone text cells against spreadsheet formula injection and markup characters.
 */
export function sanitizeCsvCell(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "Missing";
  if (/[<>\r\n\t]|^[=+@-]|\d{9}|(?:\d\D*){10}/.test(trimmed)) {
    return "Check value";
  }
  return trimmed;
}

export function isValidIsoDateNotFuture(dateStr: string): boolean {
  if (!z.iso.date().safeParse(dateStr).success) return false;
  const parsed = Date.parse(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed) && parsed <= Date.now();
}

export function isSafeHref(href: string): boolean {
  const trimmed = href.trim().toLowerCase();
  return !trimmed.startsWith("javascript:") && !trimmed.startsWith("data:");
}
