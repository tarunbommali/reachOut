import { describe, expect, it } from "vitest";
import type { Contact } from "@reachout/contracts";
import {
  isValidIsoDateNotFuture,
  normalizeIndianPhone,
  sanitizeCsvCell,
  TeamInviteSchema,
  TeamManageSchema,
  TeamRecoverSchema,
  validateLeadDraftInput,
} from "../../apps/web/src/shared/lib/validation.js";
import {
  isSafeHref,
  TaskReassignSchema,
} from "../../apps/web/src/shared/lib/validation.js";
import {
  formatIstTime,
  getInitials,
  getSpeechLangCode,
} from "../../apps/web/src/shared/lib/format.js";
import { getContactStatus, isCallbackDue } from "../../apps/web/src/shared/lib/contact.js";

describe("web validation & security utilities", () => {
  it("normalizes Indian mobile numbers to +91XXXXXXXXXX and rejects invalid formats", () => {
    expect(normalizeIndianPhone("9000000123")).toBe("+919000000123");
    expect(normalizeIndianPhone("+91 90000-00123")).toBe("+919000000123");
    expect(normalizeIndianPhone("09000000123")).toBe("+919000000123");
    expect(normalizeIndianPhone("919000000123")).toBe("+919000000123");

    expect(normalizeIndianPhone("5000000123")).toBeNull();
    expect(normalizeIndianPhone("900000012")).toBeNull();
    expect(normalizeIndianPhone("90000001234")).toBeNull();
    expect(normalizeIndianPhone("abc")).toBeNull();
  });

  it("validates lead draft inputs with normalized phones and rejects blank fields", () => {
    const valid = validateLeadDraftInput({
      name: "  Kavya Rao  ",
      phone: "090000 00123",
      language: "Telugu",
      objective: "Demo",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.name).toBe("Kavya Rao");
      expect(valid.data.phone).toBe("+919000000123");
    }

    expect(normalizeIndianPhone("9876543210")).toBe("+919876543210");
    const invalid = validateLeadDraftInput({
      name: "   ",
      phone: "5876543210",
      language: "English",
      objective: "",
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.fieldErrors.name).toBeDefined();
      expect(invalid.fieldErrors.phone).toBeDefined();
      expect(invalid.fieldErrors.language).toBeDefined();
      expect(invalid.fieldErrors.objective).toBeDefined();
    }
  });

  it("validates task reassignment and team schemas against contract enums", () => {
    expect(
      TaskReassignSchema.safeParse({
        assigneeId: "ravi",
        reason: "Workload balance",
      }).success,
    ).toBe(true);
    expect(
      TaskReassignSchema.safeParse({ assigneeId: "", reason: "Invalid" })
        .success,
    ).toBe(false);

    expect(
      TeamInviteSchema.safeParse({ memberId: "anita", role: "representative" })
        .success,
    ).toBe(true);
    expect(
      TeamInviteSchema.safeParse({ memberId: "anita", role: "owner" }).success,
    ).toBe(false);

    expect(
      TeamManageSchema.safeParse({
        reason: "Staff departure",
        successorId: "meera",
      }).success,
    ).toBe(true);
    expect(TeamRecoverSchema.safeParse({ successorId: "meera" }).success).toBe(
      true,
    );
    expect(TeamRecoverSchema.safeParse({ successorId: "" }).success).toBe(
      false,
    );
  });

  it("neutralizes spreadsheet formula injection and markup in CSV cells", () => {
    expect(sanitizeCsvCell("")).toBe("Missing");
    expect(sanitizeCsvCell("=CMD|'/C calc'!A0")).toBe("Check value");
    expect(sanitizeCsvCell("+1+1")).toBe("Check value");
    expect(sanitizeCsvCell("-1+1")).toBe("Check value");
    expect(sanitizeCsvCell("@SUM(1,1)")).toBe("Check value");
    expect(sanitizeCsvCell("<script>alert(1)</script>")).toBe("Check value");
    expect(sanitizeCsvCell("9000000123")).toBe("Check value");
    expect(sanitizeCsvCell("Weekend Excel")).toBe("Weekend Excel");
  });

  it("blocks unsafe href protocols and future ISO dates", () => {
    expect(isSafeHref("/app/leads/kavya")).toBe(true);
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("  DATA:text/html,<script>")).toBe(false);

    expect(isValidIsoDateNotFuture("2026-12-01")).toBe(true);
    expect(isValidIsoDateNotFuture("2099-01-01")).toBe(false);
    expect(isValidIsoDateNotFuture("not-a-date")).toBe(false);
  });
});

describe("web formatting & contact domain helpers", () => {
  it("formats IST times, initials, and speech language codes", () => {
    expect(formatIstTime("17:00")).toBe("5:00 pm");
    expect(formatIstTime("11:30")).toBe("11:30 am");
    expect(formatIstTime(null)).toBe("");
    expect(getInitials("Kavya Reddy")).toBe("KR");
    expect(getSpeechLangCode("Telugu")).toBe("te");
    expect(getSpeechLangCode("Hindi")).toBe("hi");
  });

  it("computes callback due status and stop-calls priority", () => {
    const base: Contact = {
      id: "kavya",
      name: "Kavya",
      language: "Telugu",
      number: "+91 ••••• ••123",
      owner: "Meera",
      note: "Call at 5 pm",
      time: "17:00",
      purposes: ["Demo"],
      status: "open",
      stopped: false,
      booking: "none",
      slot: null,
    };
    expect(isCallbackDue(base)).toBe(true);
    expect(getContactStatus(base)).toEqual({
      label: "Callback · 5:00 pm",
      tone: "accent",
    });

    const stopped: Contact = { ...base, stopped: true };
    expect(isCallbackDue(stopped)).toBe(false);
    expect(getContactStatus(stopped)).toEqual({
      label: "Sales calls stopped",
      tone: "danger",
    });
  });
});
