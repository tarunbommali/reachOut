import { test, expect, type Page } from "./stop-fixture";

async function enter(page: Page, name: string) {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await page.getByRole("link", { name: "Leads", exact: true }).click();
}

test("P5 removing a manager clears an open timeline and its history", async ({
  page,
  context,
}) => {
  await enter(page, "Meera Rao");
  await page.locator("a.pipeline-row").filter({ hasText: "Ravi Teja" }).click();
  await expect(page.getByRole("heading", { name: "Ravi Teja" })).toBeVisible();
  const url = page.url();
  const owner = await context.newPage();
  await owner.setViewportSize({ width: 1440, height: 960 });
  await owner.goto("/sign-in");
  await owner.getByRole("button", { name: /Anil Kumar/ }).click();
  for (const name of ["Settings", "Team"])
    await owner.getByRole("link", { name, exact: true }).click();
  const click = (name: string) =>
    owner.getByRole("button", { name, exact: true }).click();
  await click("Manage access for Meera Rao");
  await click("Revoke immediately");
  await owner.getByLabel("Reason").selectOption("Access concern");
  await click("Revoke access now");
  await expect(page.getByRole("alert")).toContainText("Your access changed", {
    timeout: 12000,
  });
  await expect(page.locator("body")).not.toContainText(/Ravi Teja|Kavya Reddy/);
  await page.goBack();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator("a.pipeline-row")).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Choose a workspace" }),
  ).toBeVisible();
  await page.goto(url);
  await expect(
    page.getByRole("heading", { name: "Choose a workspace" }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Ravi Teja");
});

test("P1–P6 partial household import, keyboard return and denied direct link", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await enter(page, "Meera Rao");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Import CSV").click();
  await page
    .getByLabel("Choose CSV file")
    .setInputFiles("tests/fixtures/lead-pipeline-demo.csv");
  for (const name of [
    "Preview rows",
    "Review match, row 1",
    "Different household member",
  ])
    await button(name).click();
  await page.getByLabel("Include row 3").uncheck();
  for (const name of [
    "Review import",
    "Save 2 leads",
    "View imported enquiries",
  ])
    await button(name).click();
  const rows = page.locator("a.pipeline-row");
  await expect(rows).toHaveCount(2);
  const ids = () =>
    rows.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")));
  const batch = await ids();
  expect(new Set(batch).size).toBe(2);
  for (const name of ["Leela", "Uma"])
    await expect(rows.filter({ hasText: name })).toContainText(
      "Review enquiry",
    );
  await button("Stages").press("Enter");
  await expect(button("Stages")).toHaveAttribute("aria-pressed", "true");
  expect(await ids()).toEqual(batch);
  const search = page.getByLabel("Search customers");
  await search.fill("Leela");
  await expect(rows).toHaveCount(1);
  await rows.press("Enter");
  await expect(page.getByRole("heading", { name: "Leela" })).toBeFocused();
  await expect(page.getByText("Enquiry imported")).toBeVisible();
  await expect(
    page.getByText("Assigned to Meera Rao", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/Kavya|Ravi Teja/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const url = page.url();
  await page.getByRole("link", { name: "Back to leads" }).click();
  await expect(rows).toBeFocused();
  await expect(search).toHaveValue("Leela");
  await button("Clear search and stage").click();
  await expect(rows).toHaveCount(2);
  await button("Clear import filter").click();
  await expect(rows).toHaveCount(9);
  const rep = await context.newPage();
  await enter(rep, "Diya Patel");
  await expect(rep.locator("a.pipeline-row").first()).toBeVisible();
  await rep.goto(url);
  await expect(
    rep.getByRole("heading", { name: "Record unavailable" }),
  ).toBeVisible();
  await expect(rep.locator("body")).not.toContainText(
    /Leela|Enquiry imported|View imported enquiries/,
  );
});
