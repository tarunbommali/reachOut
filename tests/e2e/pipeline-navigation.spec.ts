import { business, setup } from "./business";
import { test, expect } from "./stop-fixture";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
const fixture = readFileSync("shared/contracts/csv/ten-leads.csv", "utf8");

test("A pinned second page survives stage view, detail, reload and a changed revision", async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const lines = Array.from(
    { length: 26 },
    (_, i) =>
      "Sample " +
      String.fromCharCode(65 + i) +
      "," +
      (9000001200 + i) +
      ",Hindi,Fees,form,2026-01-05,Weekend Excel,Staff review,batch-" +
      i +
      ",",
  );
  await page.setViewportSize({ width: 360, height: 840 });
  await setup(page);
  await page.getByRole("link", { name: "Leads", exact: true }).click();
  await button("Import CSV").click();
  await page.getByLabel("Choose CSV file").setInputFiles({
    name: "large.csv",
    mimeType: "text/csv",
    buffer: Buffer.from([fixture.split(/\r?\n/)[0], ...lines].join("\n")),
  });
  for (const name of [
    "Preview rows",
    "Review import",
    "Save 26 leads",
    "View imported enquiries",
  ])
    await button(name).click();
  const rows = page.locator("a.pipeline-row");
  await expect(rows).toHaveCount(25);
  const ids = await rows.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  await button("Next").press("Enter");
  await expect(rows).toHaveCount(1);
  const last = await rows.getAttribute("href");
  expect(ids).not.toContain(last);
  await button("Stages").click();
  await expect(rows).toHaveAttribute("href", last!);
  await rows.press("Enter");
  await page.getByRole("link", { name: "Back to leads" }).click();
  await expect(rows).toBeFocused();
  await page.reload();
  await expect(rows).toHaveAttribute("href", last!);
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  await page.route(
    "**/v1/leads/search",
    (r) => r.fulfill({ status: 409, json: { message: "Results changed." } }),
    { times: 1 },
  );
  await page.reload();
  await expect(
    page.getByText("Results changed. Showing the first page."),
  ).toBeVisible();
  await expect(button("Stages")).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(25);
  await expect(button("Previous")).toBeDisabled();
});

if (process.env.MEASURE_PIPELINE_IDLE === "true")
  test("Scoped navigation and idle reads", async ({ page }) => {
    test.setTimeout(85000);
    const { members, csrf, login } = await business(page, "manager");
    const created = await page.request.post("/v1/tasks", {
      headers: { "x-csrf-token": csrf, "idempotency-key": randomUUID() },
      data: {
        name: "Kavya Reddy",
        purpose: "Visit",
        assigneeId: members.staff,
        dueAt: "2027-04-03T11:30:00.000Z",
      },
    });
    expect(created.status()).toBe(201);
    await login("staff");
    await page.goto("/app/dashboard");
    const link = page.getByRole("link", { name: "Leads", exact: true });
    await expect(link).toBeVisible();
    const reads: Record<string, number> = {};
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.pathname.startsWith("/v1/"))
        reads[url.pathname] = (reads[url.pathname] ?? 0) + 1;
    });
    const leads = page.waitForResponse("**/v1/leads");
    await link.click();
    expect((await leads).status()).toBe(200);
    await expect(page.getByText("Kavya Reddy")).toBeVisible();
    expect(reads["/v1/leads"]).toBeGreaterThan(0);
    console.log("Navigation", reads);
    expect(reads["/v1/workspace"]).toBeUndefined();
    for (const k in reads) delete reads[k];
    await page.waitForTimeout(30000);
    console.log("Visible 30s", reads);
    expect(reads["/v1/workspace"]).toBeUndefined();
    // Drive the browser visibility event explicitly in headless Chrome.
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        get: () => true,
      });
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "hidden",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    for (const k in reads) delete reads[k];
    await page.waitForTimeout(30000);
    console.log("Hidden tab 30s", reads);
    expect(reads).toEqual({});
  });

for (const width of [360, 390, 430, 1440]) {
  test(
    "Pipeline keyboard, pinned batch and timeline at " + width,
    async ({ page }) => {
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const fit = async () =>
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      await page.setViewportSize({ width, height: 840 });
      await setup(page);
      await page.getByRole("link", { name: "Leads", exact: true }).click();
      await button("Import CSV").click();
      await page.getByLabel("Choose CSV file").setInputFiles({
        name: "sample.csv",
        mimeType: "text/csv",
        buffer: Buffer.from(fixture),
      });
      await button("Preview rows").click();
      await button("Review import").click();
      await button("Save 8 leads").click();
      await button("View imported enquiries").press("Enter");
      const rows = page.locator("a.pipeline-row");
      await expect(rows).toHaveCount(8);
      await fit();
      await button("Stages").press("Space");
      await expect(rows).toHaveCount(8);
      await page
        .getByRole("combobox", { name: "Stage", exact: true })
        .selectOption("review");
      const search = page.getByLabel("Search customers");
      await search.fill("Kiran");
      await expect(rows).toHaveCount(1);
      await fit();
      await rows.press("Enter");
      await expect(
        page.getByRole("heading", { name: "Kiran Bose" }),
      ).toBeFocused();
      await expect(page.getByText("Enquiry imported")).toBeVisible();
      await expect(page.getByText("Time not recorded")).toBeVisible();
      await expect(page.getByText("2026-01-06")).toBeVisible();
      await fit();
      await page.goBack();
      await expect(rows).toBeFocused();
      await page.reload();
      await expect(rows).toHaveCount(1);
      await expect(button("Stages")).toHaveAttribute("aria-pressed", "true");
      await expect(search).toHaveValue("Kiran");
      expect(page.url()).not.toContain("Kiran");
      await rows.click();
      await page.getByRole("link", { name: "Back to leads" }).click();
      await expect(rows).toBeFocused();
      await search.fill("unmatched");
      await expect(
        page.getByText("No enquiries match these filters."),
      ).toBeVisible();
      await button("Clear search and stage").click();
      await expect(rows).toHaveCount(8);
      await button("Clear import filter").click();
      await expect(rows).toHaveCount(15);
      await button("View imported enquiries").click();
      await expect(rows).toHaveCount(8);
    },
  );
}
test("Error retry retains selection, delayed search cannot replace latest results", async ({
  page,
}) => {
  await setup(page);
  await page.getByRole("link", { name: "Leads", exact: true }).click();
  const rows = page.locator("a.pipeline-row");
  await expect(rows).toHaveCount(7);
  const search = page.getByLabel("Search customers");
  await page.route(
    "**/v1/leads/search",
    (r) => r.fulfill({ status: 503, json: { message: "Unavailable" } }),
    { times: 1 },
  );
  await search.fill("Ravi");
  await expect(page.getByText(/couldn’t load these enquiries/)).toBeVisible();
  await expect(rows).toHaveCount(0);
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(rows).toContainText("Ravi");
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  let finished!: () => void;
  const settled = new Promise<void>((resolve) => {
    finished = resolve;
  });
  await page.route(
    "**/v1/leads/search",
    async (r) => {
      try {
        const response = await r.fetch();
        await delayed;
        await r.fulfill({ response });
      } finally {
        finished();
      }
    },
    { times: 1 },
  );
  const requested = page.waitForRequest("**/v1/leads/search");
  await search.fill("Kavya");
  await requested;
  await search.fill("Ravi T");
  await expect(rows).toContainText("Ravi");
  release();
  await settled;
  await expect(rows).toContainText("Ravi");
});
