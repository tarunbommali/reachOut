import { expect, test } from "@playwright/test";

test("the built application uses password login and guards private routes", async ({
  page,
}) => {
  const app = "http://127.0.0.1:5318";
  await page.goto(app);
  await page.getByRole("banner").getByRole("link", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(app + "/login");
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await page.goto(app + "/app/employees");
  await expect(page).toHaveURL(app + "/login");
  await expect(page.locator("#login-password")).toHaveAttribute(
    "type",
    "password",
  );
  await expect(page.getByRole("button", { name: /Meera Rao/ })).toHaveCount(0);
});
