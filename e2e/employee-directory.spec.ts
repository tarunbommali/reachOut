import { expect, test } from "./stop-fixture";

test("employee IDs isolate matching names and reset only the selected draft", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 800, height: 960 });
  await page.goto(root + "/new");
  await page.getByRole("button", { name: /Anil Kumar/ }).click();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  const main = page.getByRole("main");
  await main.getByRole("button", { name: /Coaching/ }).click();
  await main.getByRole("radio", { name: "Inbound" }).check();
  await expect(main.getByLabel("What should your AI employee do?")).toHaveValue(
    /^Answer incoming calls/,
  );
  await page.screenshot({
    path: info.outputPath("tablet-dark.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await main.getByRole("button", { name: "Continue" }).click();
  await main.getByLabel("Employee name").fill("Farhan");
  await main.getByRole("button", { name: "Edit setup" }).click();
  await main.getByRole("button", { name: "Continue" }).click();
  await main.getByRole("button", { name: "Create employee" }).click();
  await expect(main.getByRole("link", { name: "Inbound" })).toBeVisible();
  const url = page.url();
  await main
    .getByRole("link", { name: "Settings", exact: true })
    .first()
    .click();
  await main.getByLabel("Employee name").fill("Pat");
  await main.getByRole("button", { name: "More employee options" }).click();
  await page.getByRole("button", { name: "Reset to original setup" }).click();
  await expect(main.getByLabel("Employee name")).toHaveValue("Farhan");
  await page.getByRole("link", { name: "All employees", exact: true }).click();
  await expect(main.getByRole("link", { name: /Farhan/ })).toHaveCount(2);
  await main.getByRole("searchbox").fill("admissions");
  await main.getByRole("link", { name: /Farhan/ }).click();
  await expect(page).toHaveURL(url);
  await page.getByRole("button", { name: "Switch demo account" }).click();
  await page.getByRole("button", { name: /Anil Kumar/ }).click();
  await expect(
    page.getByRole("link", { name: "Farhan", exact: true }),
  ).toHaveCount(2);
  await page.goto(url);
  await expect(
    page.getByRole("link", { name: "Inbound", exact: true }),
  ).toBeVisible();
});

const root = "/app/employees";
for (const width of [1440, 360]) {
  test(`hire and revisit three independent employees at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 960 });
    await page.goto(root);
    await page.getByRole("button", { name: /Meera Rao/ }).click();
    const main = page.getByRole("main");
    const sidebar = page.getByRole("group", { name: "AI employees" });
    const openMenu = async () => {
      if (width === 360)
        await page.getByRole("button", { name: "More", exact: true }).click();
    };
    const fits = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    const tabs = page.getByRole("navigation", {
      name: "Employee configuration",
    });
    const addresses = new Set<string>();
    for (const [mode, name] of [
      ["Instant", "Uma"],
      ["Bulk", "Nisha"],
      ["Inbound", "Arun"],
    ] as const) {
      if (mode === "Instant") {
        await main.getByRole("link", { name: "Hire an employee" }).click();
        await page.getByRole("radio", { name: "Instant" }).waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: info.outputPath("hire.png"),
          fullPage: true,
        });
      } else {
        await openMenu();
        await sidebar
          .getByRole("button", { name: "Employee shortcuts" })
          .click();
        await sidebar.getByRole("link", { name: "Hire an employee" }).click();
      }
      await expect(page).toHaveURL(root + "/new");
      await fits();
      const next = main.getByRole("button", { name: "Continue" });
      await expect(next).toBeDisabled();
      await main.getByRole("radio", { name: mode }).check();
      await expect(main.getByRole("radio", { checked: true })).toHaveCount(1);
      await main.getByLabel("Language", { exact: true }).selectOption("Telugu");
      await main.getByLabel("Natural spoken").uncheck();
      await main.getByRole("button", { name: /Real estate/ }).click();
      const prompt = main.getByLabel("What should your AI employee do?");
      if (mode === "Bulk") await prompt.fill("Confirm requested visits.");
      const brief = await prompt.inputValue();
      await next.click();
      await main.getByLabel("Employee name").fill("   ");
      const create = main.getByRole("button", { name: "Create employee" });
      await expect(create).toBeDisabled();
      await main.getByLabel("Employee name").fill(name);
      await fits();
      await create.click();
      await expect(page).toHaveURL(/\/app\/employees\/[\da-f-]+\/overview$/);
      addresses.add(page.url());
      await expect(
        main.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
      await expect(main.getByText("P12 voice · Telugu")).toBeVisible();
      await fits();
      await tabs.getByRole("link", { name: mode }).click();
      if (mode === "Bulk")
        await main.getByLabel("Audience").fill("Requested visits");
      if (mode === "Inbound")
        await main.getByLabel("After hours").selectOption("Offer a callback");
      await tabs.getByRole("link", { name: "Call script" }).click();
      await expect(main.getByLabel("Core instructions")).toHaveValue(brief);
      await tabs.getByRole("link", { name: "Voice" }).click();
      await expect(
        main.getByRole("switch", { name: "Natural spoken" }),
      ).not.toBeChecked();
      await openMenu();
      await sidebar.getByRole("link", { name, exact: true }).click();
      await expect(
        main.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    }
    expect(addresses.size).toBe(3);
    await expect(main.getByText("Saved to this business")).toBeVisible();
    await page.reload();
    await expect(
      main.getByRole("heading", { name: "Arun", exact: true }),
    ).toBeVisible();
    await openMenu();
    await sidebar.getByRole("link", { name: "All employees" }).click();
    const directory = main.getByRole("region", { name: "Employee directory" });
    await expect(directory.getByRole("link")).toHaveCount(4);
    await fits();
    await page.screenshot({
      path: info.outputPath("directory.png"),
      fullPage: true,
    });
    await main.getByLabel("Calling mode").selectOption("Bulk");
    await expect(directory.getByRole("link")).toHaveCount(1);
    await directory.getByRole("link", { name: /Nisha/ }).click();
    await tabs.getByRole("link", { name: "Bulk" }).click();
    await expect(main.getByLabel("Audience")).toHaveValue("Requested visits");
    await main.getByLabel("Audience").fill("Updated requests");
    await expect(main.getByText("Saved to this business")).toBeVisible();
    await page.reload();
    await expect(main.getByLabel("Audience")).toHaveValue("Updated requests");
    await main.getByRole("button", { name: "More employee options" }).click();
    await page.getByRole("button", { name: "Archive employee" }).click();
    await page.getByRole("button", { name: "Confirm archive" }).click();
    await openMenu();
    await expect(sidebar.getByRole("link", { name: "Nisha" })).toHaveCount(0);
    await sidebar.getByRole("link", { name: "All employees" }).click();
    await main.getByLabel("Employee status").selectOption("Archived");
    await directory.getByRole("link", { name: /Nisha/ }).click();
    await main.getByRole("button", { name: "Restore employee" }).click();
    await expect(tabs.getByRole("link", { name: "Bulk" })).toBeVisible();
  });
}
test("hiring requires manager or owner access", async ({ page }) => {
  await page.goto(root + "/new");
  await page.getByRole("button", { name: /Anil Kumar/ }).click();
  await expect(page.getByRole("radio", { name: "Instant" })).toBeVisible();
  await page.getByRole("button", { name: "Switch demo account" }).click();
  await page.getByRole("button", { name: /Diya Patel/ }).click();
  await expect(page).toHaveURL("/app/dashboard");
  for (const url of [root, root + "/new"]) {
    await page.goto(url);
    await expect(page).toHaveURL("/app/dashboard");
  }
});
