import { setup } from "./business";
import { expect, test } from "./stop-fixture";

test.use({ trace: "off" });

test("a stop recorded from Ravi survives reload on Kavya and leaves Asha independent", async ({
  page,
}) => {
  await setup(page);
  await page.getByRole("link", { name: "Review request", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Ravi Teja" })).toBeVisible();
  await page
    .getByRole("button", { name: "Stop sales calls", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Sales calls blocked");
  await page.goto("/app/leads/kavya");
  await expect(
    page.getByRole("heading", { name: "Kavya Reddy" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Sales calls stopped" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Stop history", exact: true }).click();
  const history = page
    .locator("ol li")
    .filter({ hasText: "Sales calls stopped" });
  await expect(history).toHaveCount(1);
  await expect(history).not.toContainText(/90000|phone-|Meera Rao/);
  await page.goto("/app/leads/asha");
  await expect(page.getByRole("heading", { name: "Asha Singh" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Stop sales calls", exact: true }),
  ).toBeEnabled();
});
