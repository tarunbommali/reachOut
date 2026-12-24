import { test, expect, type Page, privateFetch } from "./stop-fixture";

// The active phone field and request bodies contain full fixture values.
test.use({ trace: "off" });

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const add = (page: Page) => button(page, "Add lead");

async function openLeads(page: Page) {
  await page.goto("/");
  await page.getByRole("link", { name: "Leads", exact: true }).click();
  await expect(add(page)).toBeVisible();
}
async function fill(
  page: Page,
  name: string,
  phone: string,
  language = "Telugu",
) {
  await add(page).click();
  const input = page.getByLabel("Name", { exact: true });
  await expect(input).toBeFocused();
  await input.fill(name);
  await page.getByLabel("Phone number").fill(phone);
  await page.getByLabel("Language", { exact: true }).selectOption(language);
  await page.getByLabel("Objective", { exact: true }).selectOption("Fees");
  await button(page, "Check number").click();
}
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    /90000[ -]?0[01]\d{3}/.test(await page.locator("body").innerText()),
  ).toBe(false);
}
async function back(page: Page) {
  await page.getByRole("link", { name: "Back to leads" }).click();
  await expect(add(page)).toBeVisible();
}

for (const width of [1440, 360]) {
  test(`A6: validation, cancel, save, conflict and stopped household at ${width}px`, async ({
    page,
    context,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: width === 360 ? 800 : 960 });
    await page.goto("/");
    await button(page, "Scenario").click();
    await button(page, "Demo only").click();
    await expect(page.getByRole("status")).toHaveText(
      "Fictional scenario restarted.",
    );
    await page.getByRole("link", { name: "Leads", exact: true }).click();

    const name = "మేఘన";
    await fill(page, name, "123");
    await expect(page.getByLabel("Phone number")).toBeFocused();
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "Check the highlighted fields." }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: /valid 10-digit Indian mobile number.*demo set/ }),
    ).toBeVisible();
    await fits(page);
    await page.getByLabel("Phone number").fill("9000000876");
    await button(page, "Check number").click();
    await expect(button(page, "Save lead")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(add(page)).toBeFocused();
    await expect(page.getByText(name)).toHaveCount(0);

    const other = await context.newPage();
    await openLeads(other);
    await fill(other, name, "9000000876");
    await expect(button(other, "Save lead")).toBeVisible();
    await fill(page, name, "+91 90000-00876");
    await expect(button(page, "Save lead")).toBeVisible();
    await fits(page);
    await button(other, "Save lead").click();
    await expect(other.getByRole("heading", { name })).toBeVisible();
    await other.close();
    await button(page, "Save lead").click();
    await expect(page.getByRole("alert")).toContainText("Review matches again");
    await expect(page.locator('input[type="radio"]:checked')).toHaveCount(0);
    await page.getByRole("radio", { name: new RegExp(name) }).check();
    await expect(button(page, "Save lead")).toHaveCount(0);
    await page.getByRole("link", { name: "View existing enquiry" }).click();
    await expect(page.getByRole("heading", { name })).toBeVisible();
    await button(page, "Stop sales calls").click();
    await expect(button(page, "Sales calls stopped")).toBeDisabled();
    await back(page);

    const sibling = "अनया";
    await fill(page, sibling, "9000000876", "Hindi");
    await expect(
      page.getByText(/Sales calls stopped for this number/),
    ).toBeVisible();
    await page.getByRole("radio", { name: /Someone else shares/ }).check();
    await fits(page);
    await button(page, "Save as new lead").click();
    await expect(page.getByRole("heading", { name: sibling })).toBeFocused();
    await expect(
      page.getByText("Enquiry saved. No contact scheduled."),
    ).toBeVisible();
    const saved = page.url();
    await page.reload();
    await back(page);
    await page.getByRole("searchbox").fill(sibling);
    const row = page.getByRole("link", { name: new RegExp(sibling) });
    await expect(row).toContainText("Sales calls stopped");
    await row.click();
    await expect(page).toHaveURL(saved);
    await expect(page.getByText("Next step · Review enquiry")).toBeVisible();
    await expect(page.getByText("Manual", { exact: true })).toBeVisible();
    await expect(
      page.locator("dd").filter({ hasText: "Meera Rao" }),
    ).toBeVisible();
    await expect(button(page, "Sales calls stopped")).toBeDisabled();
    await expect(button(page, "Reschedule")).toHaveCount(0);
    await fits(page);
  });
}

test("A5: a lost response retries the identical save and opens one lead", async ({
  page,
}) => {
  await openLeads(page);
  await button(page, "Scenario").click();
  await button(page, "Demo only").click();
  await expect(page.getByRole("status")).toHaveText(
    "Fictional scenario restarted.",
  );
  await page.getByRole("link", { name: "Leads", exact: true }).click();
  let attempts = 0;
  let firstKey = "";
  let firstBody = "";
  await page.route("**/v1/demo/leads", async (route) => {
    const req = route.request();
    const key = req.headers()["idempotency-key"] ?? "";
    const body = req.postData() ?? "";
    if (++attempts === 1) {
      firstKey = key;
      firstBody = body;
      const response = await privateFetch(route);
      expect(response.status()).toBe(201);
      return route.abort("failed");
    }
    expect(
      !!firstKey && key === firstKey && !!firstBody && firstBody === body,
    ).toBe(true);
    return route.fallback();
  });
  await fill(page, "Lina", "9000001876");
  await button(page, "Save lead").click();
  await button(page, "Retry save").click();
  await expect(page.getByRole("heading", { name: "Lina" })).toBeVisible();
  expect(attempts).toBe(2);
  await back(page);
  await expect(page.getByRole("link", { name: /Lina/ })).toHaveCount(1);
});

test("A1: creation is absent from non-manager workspaces", async ({ page }) => {
  for (const account of ["Anil Kumar", "Diya Patel", "Isha Das", "Neha Roy"]) {
    await page.goto("/sign-in");
    await page.getByRole("button", { name: new RegExp(account) }).click();
    await expect(button(page, "Switch demo account")).toBeVisible();
    if (account === "Anil Kumar" || account === "Diya Patel") {
      await page.getByRole("link", { name: "Leads", exact: true }).click();
      await expect(page.getByRole("searchbox")).toBeVisible();
    } else {
      await expect(
        page.getByRole("link", { name: "Leads", exact: true }),
      ).toHaveCount(0);
    }
    await expect(add(page)).toHaveCount(0);
    await button(page, "Switch demo account").click();
  }
});
