import { test, expect, type Page } from "@playwright/test";
import { memoryStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";
import { buildServer } from "../apps/api/dist/server.js";

// Each test uses its own API and snapshots. A scenario reset deliberately cannot reset staff.
test.beforeEach(async ({ context }) => {
  const app = await buildServer(memoryStore(seeds));
  await context.route("**/v1/**", async (route) => {
    const req = route.request();
    const res = await app.inject({
      method: req.method() as "GET" | "POST" | "PATCH" | "DELETE",
      url: new URL(req.url()).pathname,
      headers: Object.fromEntries(
        Object.entries(await req.allHeaders()).filter(([name]) =>
          ["authorization", "idempotency-key", "cookie", "x-demo-tab"].includes(
            name,
          ),
        ),
      ),
      payload: req.postDataJSON() ?? undefined,
    });
    await route.fulfill({
      status: res.statusCode,
      headers: res.headers["set-cookie"]
        ? { "set-cookie": String(res.headers["set-cookie"]) }
        : {},
      contentType: "application/json",
      body: res.body,
    });
  });
  context.once("close", () => void app.close());
});
const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
async function owner(page: Page) {
  await page.goto("/sign-in");
  await button(page, /Anil Kumar/).click();
  if (page.viewportSize()!.width <= 780) await button(page, "More").click();
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("link", { name: "Team", exact: true }).click();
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
  await expect(page.getByLabel("Demo identity")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(invite).toBeFocused();
  await invite.click();
  await button(page, "Create invitation").click();
  await expect(page.getByRole("alert")).toContainText(
    "Choose a demo identity.",
  );
  await page.getByLabel("Demo identity").selectOption("tara");
  await page.getByLabel("Role").selectOption("representative");
  await button(page, "Create invitation").click();
  await expect(button(page, "Withdraw invitation for Tara Sen")).toBeVisible();
  const recipient = await context.newPage();
  await recipient.goto("/sign-in");
  await button(recipient, /Tara Sen/).click();
  await expect(recipient.getByText(/invited to join reachOut/)).toBeVisible();
  await button(recipient, "Accept invitation").click();
  await expect(recipient.getByText(/Invitation accepted/)).toBeVisible();
  await button(recipient, /Tara Sen/).click();
  await expect(recipient.getByText("No work assigned yet.")).toBeVisible();
  const manager = await context.newPage();
  await manager.goto("/");
  await manager.getByRole("link", { name: "View customer" }).click();
  await button(manager, "Reassign task").click();
  await manager.getByLabel("New owner").selectOption("tara");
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
  await page.getByLabel("New owner").selectOption("rep");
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
  await page.route("**/v1/demo/team", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    keys.push(route.request().headers()["idempotency-key"]!);
    if (keys.length === 1)
      return route.fulfill({ status: 503, json: { message: "Unavailable" } });
    await route.fallback();
  });
  await button(page, "Invite staff").click();
  await page.getByLabel("Demo identity").selectOption("nikhil");
  await page.getByLabel("Role").selectOption("reviewer");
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
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Today’s work" }),
  ).toBeVisible();
  await page.goto("/app/settings/team");
  await expect(page.getByText(/Only the business owner/)).toBeVisible();
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await expect(page.getByText("Kavya Reddy").first()).toBeVisible();
});
