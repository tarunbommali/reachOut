import { describe, expect, it } from "vitest";
import { planMembershipChange, type Member } from "@reachout/domain";

const owner: Member = {
  id: "owner",
  role: "owner",
  active: true,
  name: "Owner",
  business: "Test",
  businessId: "test",
};
const staff: Member = { ...owner, id: "staff", role: "representative" };
const edit = { membershipId: staff.id };

describe("WP02 to WP03 membership handoff", () => {
  it("carries the same version and successor into removal and role changes", () => {
    const members = [owner, staff];
    const request = { ...edit, successorId: "next" };
    const expected = { memberId: staff.id, successorId: "next", version: 7 };
    expect(
      planMembershipChange(owner, members, 7, {
        ...request,
        status: "deactivated",
      }),
    ).toMatchObject({ ...expected, type: "remove" });
    expect(
      planMembershipChange(owner, members, 7, {
        ...request,
        role: "MANAGER",
      }),
    ).toMatchObject({ ...expected, type: "changeRole", role: "manager" });
    expect(staff.active).toBe(true);
  });

  it("rejects non-owners, inactive actors and owner edits", () => {
    for (const actor of [staff, { ...owner, active: false }]) {
      expect(() => planMembershipChange(actor, [staff], 7, edit)).toThrow(
        expect.objectContaining({ status: 403 }),
      );
    }
    expect(() =>
      planMembershipChange(owner, [owner], 7, { membershipId: owner.id }),
    ).toThrow(expect.objectContaining({ status: 403 }));
  });

  it("keeps reactivation separate from role changes and ignores unchanged edits", () => {
    const inactive = { ...staff, active: false };
    expect(planMembershipChange(owner, [staff], 7, edit)).toBeUndefined();
    expect(
      planMembershipChange(owner, [inactive], 7, { ...edit, status: "active" }),
    ).toMatchObject({ type: "reactivate", memberId: staff.id });
    expect(() =>
      planMembershipChange(owner, [inactive], 7, {
        ...edit,
        status: "active",
        role: "MANAGER",
      }),
    ).toThrow(expect.objectContaining({ status: 409 }));
  });
});
