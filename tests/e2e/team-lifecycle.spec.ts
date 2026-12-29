import { setup, loginAs, otherPage, ids } from "./business";
import { test, expect, type Page } from "./stop-fixture";

const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
async function owner(page: Page) {
  await setup(page, "owner");
  await page.goto("/app/settings/team");
  await expect(page.getByText("Owner · You")).toBeVisible();
}
async function revoke(page: Page, name: string) {
  await button(page, "Manage access for " + name).click();
  await button(page, "Revoke immediately").click();
  await expect(button(page, "Cancel")).toBeFocused();
  await page.getByLabel("Reason").selectOption("Access concern");
  await button(page, "Revoke access now").click();
  await expect(page.getByRole("status")).toContainText("Access revoked");
}
test("local acceptance, assignment, stale record and owner recovery", async ({
  page,
  context,
}) => {
  await owner(page);
  const invite = button(page, "Invite staff");
  await invite.press("Enter");
  await expect(page.getByLabel("Staff account")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(invite).toBeFocused();
  await invite.click();
  await button(page, "Create invitation").click();
  await expect(page.getByRole("alert")).toContainText(
    "Choose a staff account.",
  );
  await page.getByLabel("Staff account").selectOption(ids.tara!);
  await page
    .getByRole("combobox", { name: "Role", exact: true })
    .selectOption("representative");
  await button(page, "Create invitation").click();
  await expect(button(page, "Withdraw invitation for Tara Sen")).toBeVisible();
  const recipient = await otherPage(page);
  await loginAs(recipient, "Tara Sen");
  await expect(recipient.getByText(/invited to join reachOut/)).toBeVisible();
  await button(recipient, "Accept invitation").click();
  await expect(recipient.getByText(/Invitation accepted/)).toBeVisible();
  await loginAs(recipient, "Tara Sen");
  await expect(recipient.getByText("No work assigned yet.")).toBeVisible();
  const manager = await otherPage(page);
  await loginAs(manager, "Meera Rao");
  await manager.getByRole("link", { name: "View customer" }).click();
  await button(manager, "Reassign task").click();
  await manager.getByLabel("New owner").selectOption(ids.tara!);
  await manager.getByLabel("Reason").selectOption("Shift change");
  await button(manager, "Confirm reassignment").click();
  await expect(manager.getByText("Task owner · Tara Sen")).toBeVisible();
  await recipient.goto("/app/leads/kavya");
  await expect(
    recipient.getByRole("heading", { name: "Kavya Reddy" }),
  ).toBeVisible();
  await page.reload();
  await revoke(page, "Tara Sen");
  await expect(recipient.getByText(/Your access changed/)).toBeVisible({
    timeout: 10000,
  });
  await expect(recipient.getByText(/Kavya Reddy/)).toHaveCount(0);
  await recipient.goBack();
  await expect(recipient.getByText(/Kavya Reddy/)).toHaveCount(0);
  await button(page, "Review work").click();
  await page.getByLabel("New owner").selectOption(ids.rep!);
  await button(page, "Assign owner").click();
  await expect(page.getByText(/New owner · Diya Patel/)).toBeVisible();
  await expect(button(page, "Review work")).toHaveCount(0);
});
test("narrow screens, retry lost invitation response, withdraw and reach owner-only recovery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await owner(page);
  const keys: string[] = [];
  await page.route("**/v1/team/invitations", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    keys.push(route.request().headers()["idempotency-key"]!);
    if (keys.length === 1)
      return route.fulfill({ status: 503, json: { message: "Unavailable" } });
    await route.fallback();
  });
  await button(page, "Invite staff").click();
  await page.getByLabel("Staff account").selectOption(ids.nikhil!);
  await page
    .getByRole("combobox", { name: "Role", exact: true })
    .selectOption("reviewer");
  await button(page, "Create invitation").click();
  await button(page, "Retry").click();
  await button(page, "Withdraw invitation for Nikhil Roy").click();
  expect(keys).toHaveLength(2);
  expect(keys[0] === keys[1]).toBe(true);
  await button(page, "Confirm withdrawal").click();
  await expect(page.getByText("No pending invitations.")).toBeVisible();
  for (const name of ["Isha Das", "Diya Patel", "Meera Rao"])
    await revoke(page, name);
  await expect(page.getByText(/only active team member/)).toBeVisible();
  await button(page, "Review work").click();
  await expect(button(page, "Assign owner")).toBeDisabled();
  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 740 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
  await button(page, "Cancel").click();
  await expect(button(page, "Invite staff")).toBeEnabled();
});
test("a manager's denied deep link preserves their workspace", async ({
  page,
}) => {
  await setup(page);
  await expect(
    page.getByRole("heading", { name: "Today’s work" }),
  ).toBeVisible();
  await page.goto("/app/settings/team");
  await expect(page.getByText(/Only the business owner/)).toBeVisible();
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await expect(page.getByText("Kavya Reddy").first()).toBeVisible();
});
