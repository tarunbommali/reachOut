import { test, expect, privateFetch } from "./stop-fixture";
test.use({ trace: "off" });
for (const width of [360, 390, 430, 1440]) {
  test("Stop history and keyboard at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    const stop = page.getByRole("button", {
      name: "Stop sales calls",
      exact: true,
    });
    await stop.focus();
    await stop.press("Space");
    await expect(page.getByRole("status")).toContainText("Sales calls blocked");
    await expect(page.getByRole("status").getByRole("heading")).toBeFocused();
    await page.getByRole("link", { name: "View stop history" }).click();
    const history = page.getByRole("button", {
      name: "Stop history",
      exact: true,
    });
    await expect(history).toHaveAttribute("aria-expanded", "true");
    const row = page
      .locator("ol li")
      .filter({ hasText: "Sales calls stopped" });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("IST");
    await expect(row).not.toContainText(/Ravi|Kavya|Meera|phone-|9000000/);
    await expect(
      page.getByRole("button", { name: "Sales calls stopped" }),
    ).toBeDisabled();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}
test("pending survives refresh and replay", async ({ page, stops }) => {
  await page.goto("/");
  stops.ledger.faults.add("beforePublish");
  await page.getByRole("button", { name: "Stop sales calls" }).click();
  await expect(page.getByRole("status")).toContainText("Protection pending");
  await page.reload();
  await expect(page.getByText(/Checking stop records/)).toBeVisible();
  stops.ledger.faults.clear();
  await stops.drain();
  await page.getByRole("button", { name: "Check status" }).click();
  await expect(page.getByText(/Checking stop records/)).toBeVisible();
  const leader = stops.ledger.lead();
  for (let i = 0; i < 7; i++) {
    if (i) stops.advance();
    expect(await stops.sample(leader)).toBe(i === 6);
  }
  await page.getByRole("button", { name: "Check status" }).click();
  await expect(
    page.getByText(/Stop records verified. Live calls remain off/),
  ).toBeVisible();
  await expect(page.getByText(/Checking stop records/)).toHaveCount(0);
});
test("lost reply resolves by a read with the same operation", async ({
  page,
}) => {
  await page.goto("/");
  let posts = 0;
  await page.route("**/v1/demo/actions", async (route) => {
    posts++;
    expect((await privateFetch(route)).status()).toBe(200);
    await route.abort();
  });
  await page.getByRole("button", { name: "Stop sales calls" }).click();
  await expect(page.getByRole("alert")).toContainText("Result unknown");
  await page.getByRole("button", { name: "Check status" }).click();
  await expect(page.getByRole("status")).toContainText("Sales calls blocked");
  expect(posts).toBe(1);
});
test("inbound stop before verification and unverified evidence", async ({
  page,
  stops,
}) => {
  await page.goto("/");
  await page.getByText("View customer", { exact: true }).click();
  await page.getByText("Simulate inbound call").click();
  stops.ledger.faults.add("journal");
  await page.getByRole("button", { name: "Stop sales calls" }).click();
  await expect(page.getByRole("alert")).toContainText("Stop unconfirmed");
  await expect(
    page.getByText("Previous details hidden until verified"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sales calls stopped" }),
  ).toHaveCount(0);
});
