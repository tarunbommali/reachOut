import { expect, test } from "./stop-fixture";
import { business } from "./business";

for (const width of [1440, 360]) {
  test(`employee draft and tabs at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 960 });
    const account = await business(page, "manager");
    const { root } = account;
    await page.goto("/app/dashboard");
    if (width === 360)
      await page.getByRole("button", { name: "More", exact: true }).click();
    await page.getByRole("link", { name: "Farhan", exact: true }).click();
    await expect(page).toHaveURL(root + "/overview");
    await expect(
      page.getByRole("heading", { name: "Farhan" }).first(),
    ).toBeVisible();
    const tabs = page.getByRole("navigation", {
      name: "Employee configuration",
    });
    await expect(tabs.getByRole("link")).toHaveCount(10);
    await expect(tabs.getByRole("link")).toHaveText([
      "Overview",
      "Instant",
      "Call script",
      "Training",
      "Test chat",
      "Connectors",
      "Actions",
      "Outcomes",
      "Voice",
      "Settings",
    ]);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: info.outputPath("overview.png"),
      fullPage: true,
    });
    const fits = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await fits();
    const tab = async (name: string) => {
      await tabs.getByRole("link", { name, exact: true }).click();
      await fits();
    };
    await tab("Instant");
    await page.getByLabel("Lead source").selectOption("Website form");
    await tab("Call script");
    await page.getByLabel("Opening greeting").fill("Draft opening");
    await page.getByRole("button", { name: "Rehearse" }).click();
    await expect(page.getByRole("dialog")).toContainText("Draft opening");
    await page.keyboard.press("Escape");
    await tab("Training");
    await page
      .getByLabel("Question", { exact: true })
      .fill("What are your hours?");
    await page.getByLabel("Answer", { exact: true }).fill("Weekdays");
    await page.getByRole("button", { name: "Add to training" }).click();
    await expect(page.getByText("Weekdays")).toBeVisible();
    await tab("Actions");
    await page.getByRole("switch", { name: "Transfer to a person" }).click();
    await tab("Outcomes");
    await page.getByLabel("New outcome").fill("Interested");
    await page.getByLabel("New outcome").press("Enter");
    await expect(
      page.getByRole("button", { name: "Remove Interested" }),
    ).toBeVisible();
    await tab("Voice");
    await page.screenshot({
      path: info.outputPath("voice.png"),
      fullPage: true,
    });
    await page.getByLabel("Primary language").selectOption("Hindi");
    await page.getByRole("switch", { name: "Background audio" }).click();
    await page.getByRole("button", { name: "Call centre" }).click();
    await page.getByRole("slider").fill("65");
    await page.getByRole("searchbox").fill("S39");
    await page.getByRole("button", { name: /S39/ }).click();
    await tab("Settings");
    await page.getByLabel("Employee name").fill("Alex");
    await tab("Overview");
    await expect(
      page.getByRole("heading", { name: "Alex", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("S39 voice · Hindi")).toBeVisible();
    await page.getByRole("switch", { name: "Taking calls" }).click();
    await expect(page.getByText("Setup required")).toBeVisible();
    await page.getByRole("button", { name: "Test call" }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Assign a cloud SIM in Settings.");
    await expect(
      dialog.getByRole("button", { name: "Verify cloud SIM" }),
    ).toBeDisabled();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "More employee options" }).click();
    await page.getByRole("button", { name: "Archive employee" }).click();
    await page.getByRole("button", { name: "Confirm archive" }).click();
    await page.getByRole("button", { name: "Restore employee" }).click();
    await tab("Call script");
    await expect(page.getByLabel("Opening greeting")).toHaveValue(
      "Draft opening",
    );
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await page.screenshot({
      path: info.outputPath("script-dark.png"),
      fullPage: true,
    });
  });
}

test("employee deep links require an authorized workspace and known employee", async ({
  page,
}) => {
  const account = await business(page, "owner");
  const { root } = account;
  await page.goto(root + "/voice");
  await expect(page.getByLabel("Primary language")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Primary language")).toBeVisible();
  await page.goto("/app/employees/unknown/voice");
  await expect(page).toHaveURL("/app/dashboard");
  await account.login("staff");
  await page.goto("/app/dashboard");
  await expect(page).toHaveURL("/app/dashboard");
  await page.goto(root + "/overview");
  await expect(page).toHaveURL("/app/dashboard");
  await expect(page.getByRole("link", { name: "Farhan" })).toHaveCount(0);
});
