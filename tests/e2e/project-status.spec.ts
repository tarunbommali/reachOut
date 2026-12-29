import { readFileSync } from "node:fs";
import { expect, test } from "./stop-fixture";
import { business } from "./business";
import { progress } from "../../frontend/src/features/project/progress";

test("feature labels cover the current roadmap in order", () => {
  const groups = readFileSync("PROGRESS.md", "utf8")
    .split("## Work packages in build order")[1]!
    .split("## Phases")[0]!
    .split("\n")
    .filter((line) => /^\| (WP\d+|Deferred · |Backlog · )/.test(line))
    .map((line) => line.split("|").map((cell) => cell.trim()));
  expect(groups.slice(0, 8).map((row) => row[1])).toEqual([
    "WP01",
    "WP02",
    "WP07",
    "WP03",
    "WP04",
    "WP05",
    "WP06",
    "WP08",
  ]);
  expect(groups[0]![3]).toBe("—");
  const assignments = groups
    .slice(1)
    .flatMap((row) => row[3]!.split(" → ").map((id) => [id, row[1]!] as const));
  const order = assignments.map(([id]) => id);
  expect(order).toHaveLength(122);
  const packages = new Map(assignments);
  expect(packages.size).toBe(122);
  const rows = readFileSync("FEATURE_LIST.md", "utf8")
    .split("\n")
    .filter((line) => /^\| \*\*F\d+\.\d+\*\* \|/.test(line))
    .map((line) =>
      line.split("|").map((cell) => cell.trim().replaceAll("*", "")),
    );
  expect(rows).toHaveLength(122);
  expect(new Set(rows.map((row) => row[1])).size).toBe(122);
  expect(new Set(order.filter((id) => id.startsWith("F18.")))).toEqual(
    new Set(Array.from({ length: 32 }, (_, index) => "F18." + (index + 1))),
  );
  expect(order).toHaveLength(rows.length);
  expect(progress.map(([id]) => id)).toEqual(order);
  for (const [, id, title, , group, status] of rows) {
    expect(packages.get(id!)).toBe(group);
    expect(progress.find((row) => row[0] === id)).toEqual([
      id,
      expect.any(String),
      title,
      status,
    ]);
  }
  const names = progress.map(([, name]) => name);
  expect(new Set(names).size).toBe(names.length);
  for (const name of names) expect(name).toMatch(/^\S+$/);
});

for (const width of [360, 800, 1440]) {
  test(`read-only progress and AI employee menu at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const account = await business(page, "manager");
    await page.goto("/app/progress");
    await expect(
      page.getByRole("heading", { name: "Progress", exact: true }),
    ).toBeVisible();
    const items = page
      .getByRole("list", { name: "Feature progress" })
      .getByRole("listitem");
    async function verifySnapshot() {
      await expect(items).toHaveCount(progress.length);
      await expect(items.locator("strong")).toHaveText(
        progress.map(([, name]) => name),
      );
      await expect(items.locator("span")).toHaveText(
        progress.map(([, , , status]) => status.split(" · ")[0]!),
      );
      expect(
        await items.evaluateAll((entries) =>
          entries.map((entry) => entry.getAttribute("title")),
        ),
      ).toEqual(
        progress.map(([id, , title, status]) => `${id} · ${title} — ${status}`),
      );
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
      await expect(
        items.locator(
          "button, input, select, textarea, [contenteditable=true]",
        ),
      ).toHaveCount(0);
    }
    await verifySnapshot();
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
    await page.reload();
    await verifySnapshot();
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
  const account = await business(page, "owner");
  await page.goto("/app/assignments?feature=F05");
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
  await business(page, "staff");
  async function expectStaffDashboard(path: string) {
    // Wait for the destination's scoped data before checking absence or
    // navigating away. A redirect alone can leave an empty loading screen.
    const loaded = page.waitForResponse(
      (response) => new URL(response.url()).pathname === "/v1/dashboard",
    );
    await page.goto("/app/" + path);
    await expect(page).toHaveURL(/app\/dashboard/);
    expect((await loaded).status()).toBe(200);
    await expect(
      page.getByRole("list", { name: "Feature progress" }),
    ).toHaveCount(0);
  }
  await expectStaffDashboard("dashboard");
  await expect(page.getByRole("group", { name: "AI employees" })).toHaveCount(
    0,
  );
  for (const path of ["progress", "assignments"]) {
    await expectStaffDashboard(path);
    await expect(
      page.getByRole("link", { name: /Progress|Team assignments/ }),
    ).toHaveCount(0);
  }
});
