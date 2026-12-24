import { test, expect } from "./stop-fixture";

test("Meera can book a demo, preserve a fee callback and switch accounts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  const due = page.locator(".ui-summary-grid a").first().locator("strong");
  await expect(due).toHaveText("3");
  await page.screenshot({ path: "test-results/dashboard.png" });
  async function book() {
    await page.getByText("View customer", { exact: true }).click();
    await page.getByText("Simulate inbound call").click();
    await page.getByText("Use verified fixture").click();
    await page.getByText("Confirm demo", { exact: true }).click();
    await expect(page.getByText(/Demo confirmed · Sat/)).toBeVisible();
    await page.getByText("Back to dashboard").click();
  }
  await book();
  await expect(due).toHaveText("2");
  await page.getByRole("button", { name: "Scenario" }).click();
  await page.getByText("Demo + fees", { exact: true }).click();
  await expect(due).toHaveText("3");
  await book();
  await expect(due).toHaveText("3");
  await expect(
    page.locator("dd").filter({ hasText: "Discuss fees" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Stop sales calls" }).click();
  await expect(due).toHaveText("2");
  await page.getByRole("button", { name: "Switch demo account" }).click();
  await page.getByRole("button", { name: /Neha Roy/ }).click();
  await expect(page.getByText("Platform overview")).toBeVisible();
  await expect(page.getByText("Kavya Reddy")).toHaveCount(0);
});
test("mobile workspace wraps and More gives access to Settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("button.ui-list-row").first()).toBeVisible();
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
  for (const width of [360, 390, 430, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByText("Phone setup")).toBeVisible();
});

test("a held booking survives navigation until calendar reconciliation", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Scenario" }).click();
  await page.getByText("Demo only", { exact: true }).click();
  await page.getByText("View customer", { exact: true }).click();
  await page.getByText("Simulate inbound call").click();
  await page.getByText("Use verified fixture").click();
  await page.getByText("Simulate calendar timeout").click();
  await expect(page.getByText(/Calendar confirmation pending/)).toBeVisible();
  await page.getByText("Back to dashboard").click();
  await expect(page.getByText(/Review hold/)).toBeVisible();
  await page.getByRole("link", { name: "Open call", exact: true }).click();
  await page
    .getByRole("button", { name: "Simulate calendar confirmation" })
    .click();
  await expect(page.getByText(/Demo confirmed · Sat/)).toBeVisible();
  await page.getByRole("button", { name: "Switch demo account" }).click();
  await page.getByRole("button", { name: /Anil Kumar/ }).click();
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("link", { name: "Billing and usage" }).click();
  await expect(page.getByText("300 min", { exact: true })).toBeVisible();
});

test("a manager hands off Ravi's review once and the assignee can acknowledge it", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Scenario" }).click();
  await page.getByText("Demo only", { exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Fictional scenario restarted.",
  );
  await page.getByRole("link", { name: "Today’s work" }).click();
  await page.getByRole("link", { name: /Ravi Teja/ }).click();
  await expect(page.getByText("Review due by 4:30 pm IST")).toBeVisible();
  await page.getByRole("button", { name: "Reassign task" }).click();
  await page.getByLabel("New owner").selectOption("rep");
  await page.getByLabel("Reason").selectOption("Specialist review");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page
    .locator("form:has(#reassign-assignee)")
    .evaluate((section) => section.scrollIntoView({ block: "center" }));
  await page
    .locator("form:has(#reassign-assignee)")
    .screenshot({ path: "test-results/reassign.png" });

  const stale = await context.newPage();
  await stale.goto("/sign-in");
  await stale.getByRole("button", { name: /Anil Kumar/ }).click();
  await stale
    .getByRole("link", { name: "Review request", exact: true })
    .click();
  await stale.getByRole("button", { name: "Reassign task" }).click();
  await stale.getByLabel("New owner").selectOption("rep");
  await stale.getByLabel("Reason").selectOption("Shift change");

  await page.getByRole("button", { name: "Confirm reassignment" }).click();
  await expect(page.getByText("Task owner · Diya Patel")).toBeVisible();
  await page.getByText("Assignment history (1)").click();
  await expect(page.getByText("Meera Rao → Diya Patel")).toBeVisible();
  await expect(page.getByText("Review due by 4:30 pm IST")).toBeVisible();
  await stale.getByRole("button", { name: "Confirm reassignment" }).click();
  await expect(stale.getByText(/The workspace changed/)).toBeVisible();
  await expect(stale.getByText("Task owner · Diya Patel")).toBeVisible();
  await expect(stale.getByText("Confirm reassignment")).toHaveCount(0);
  await stale.close();

  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("button", { name: "Switch demo account" }).click();
  await page.getByRole("button", { name: /Diya Patel/ }).click();
  await page.getByRole("link", { name: "Review request", exact: true }).click();
  await expect(page.getByText("Reassign task")).toHaveCount(0);
  await page.getByRole("button", { name: "Acknowledge request" }).click();
  await expect(page.getByText("In review", { exact: true })).toBeVisible();
  await expect(page.getByText("Review due by 4:30 pm IST")).toBeVisible();
});
