import { readFileSync } from "node:fs";
import { expect, test } from "./stop-fixture";
import { progress } from "../apps/web/src/features/project/progress";

test("feature labels cover the current roadmap in order", () => {
  const plan = readFileSync("PROGRESS.md", "utf8").split(
    "## Assignments by feature",
  )[0]!;
  const rows = [
    ...plan.matchAll(
      /^\| (F\d+[A-Z]?)(?: · ([^|]+?))? \| `[^\x60]+` · ([^|]+?) \|/gm,
    ),
  ];
  expect(progress.map(([id, , title, status]) => [id, title, status])).toEqual(
    rows.map(([, id, status, title]) => [id, title, status ?? "Planned"]),
  );
  const names = progress.map(([, name]) => name);
  expect(new Set(names).size).toBe(names.length);
  for (const name of names) expect(name).toMatch(/^\S+$/);
});

for (const width of [360, 800, 1440]) {
  test(`read-only progress and AI employee menu at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/app/progress");
    await page.getByRole("button", { name: /Meera Rao/ }).click();
    await expect(
      page.getByRole("heading", { name: "Progress", exact: true }),
    ).toBeVisible();
    const items = page
      .getByRole("list", { name: "Feature progress" })
      .getByRole("listitem");
    await expect(items).toHaveCount(progress.length);
    await expect(items.locator("strong")).toHaveText(
      progress.map(([, name]) => name),
    );
    await expect(items.first().locator("span")).toHaveText("Retest");
    await expect(page.locator("main").getByRole("link")).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    expect(
      await items.evaluateAll((entries) =>
        entries.every((entry) => {
          const [label, status] = Array.from(entry.children);
          return (
            [label, status].every(
              (el) =>
                el &&
                el.clientHeight <=
                  Math.ceil(parseFloat(getComputedStyle(el).lineHeight)),
            ) &&
            label!.getBoundingClientRect().bottom <=
              status!.getBoundingClientRect().top
          );
        }),
      ),
    ).toBe(true);
    if (width === 360)
      await page.getByRole("button", { name: "More", exact: true }).click();
    const employees = page.getByRole("group", { name: "AI employees" });
    await expect(employees.getByText("Farhan")).toBeVisible();
    await expect(
      employees.getByRole("link", { name: /All employees/ }),
    ).toHaveAttribute("href", "/app/employees");
    await expect(
      employees.getByRole("link", { name: "Hire an employee" }),
    ).toHaveAttribute("href", "/app/employees/new");
    await expect(
      page.getByRole("link", { name: "Team assignments" }),
    ).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({ path: info.outputPath("progress.png") });
    if (width !== 360) {
      await page.getByRole("button", { name: "Collapse sidebar" }).click();
      await expect(employees).toBeHidden();
      await page.getByRole("button", { name: "Expand sidebar" }).click();
      await expect(employees).toBeVisible();
      await page.getByRole("button", { name: "Switch to dark theme" }).click();
      await page.screenshot({ path: info.outputPath("dark.png") });
    }
  });
}
test("owner can open a queued assignment directly in dark mode", async ({
  page,
}) => {
  await page.goto("/app/assignments?feature=F05");
  await page.getByRole("button", { name: /Anil Kumar/ }).click();
  await expect(page.getByRole("combobox", { name: "Feature" })).toHaveValue(
    "F05",
  );
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(
    page.getByRole("button", { name: "Switch to light theme" }),
  ).toBeVisible();
  await expect(page.locator(".delivery-role")).toHaveCount(6);
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Team", exact: true }),
  ).toBeVisible();
});

test("project routes redirect representatives and hide project navigation", async ({
  page,
}) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: /Diya Patel/ }).click();
  await expect(page).toHaveURL(/app\/dashboard/);
  await expect(page.getByRole("group", { name: "AI employees" })).toHaveCount(
    0,
  );
  for (const path of ["progress", "assignments"]) {
    await page.goto("/app/" + path);
    await expect(page).toHaveURL(/app\/dashboard/);
    await expect(
      page.getByRole("link", { name: /Progress|Team assignments/ }),
    ).toHaveCount(0);
  }
});
