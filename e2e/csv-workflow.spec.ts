import { test, expect, privateFetch } from "./stop-fixture";
import { readFileSync } from "node:fs";
import { encodeRows, mapCsv, parseCsv } from "@reachout/contracts";

test.use({ trace: "off" });
const fixture = readFileSync("packages/fixtures/csv/ten-leads.csv", "utf8");
for (const width of [1440, 360, 390, 430]) {
  test(
    "CSV correction, household and recovery at " + width,
    async ({ page }) => {
      test.setTimeout(60000);
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const fit = async () =>
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      await page.setViewportSize({ width, height: width === 1440 ? 960 : 800 });
      await page.goto("/");
      await button("Scenario").click();
      await button("Demo only").click();
      await expect(page.getByRole("status")).toHaveText(
        "Fictional scenario restarted.",
      );
      await page.getByRole("link", { name: "Leads", exact: true }).click();
      const upload = async (csv: string) => {
        await button("Import CSV").click();
        await fit();
        await page.getByLabel("Choose CSV file").setInputFiles({
          name: "synthetic.csv",
          mimeType: "text/csv",
          buffer: Buffer.from(csv),
        });
        await expect(button("Preview rows")).toBeVisible();
        await fit();
        await button("Preview rows").click();
        await expect(button("Review import")).toBeVisible();
        await fit();
      };
      await upload(fixture);
      await expect(page.locator(".ui-csv-counts")).toContainText("Ready 8");
      await button("Review source, row 10").click();
      await expect(page.getByLabel("Source ID", { exact: true })).toBeFocused();
      await page.getByLabel("Source ID", { exact: true }).fill("walkin");
      await page
        .locator(".ui-csv-edit")
        .getByRole("button", { name: "Recheck rows" })
        .click();
      await expect(page.locator(".ui-csv-counts")).toContainText("Ready 9");
      await button("Cancel import").click();
      await expect(button("Import CSV")).toBeFocused();
      await expect(page.locator("a.ui-list-row")).toHaveCount(7);
      const sample = mapCsv(parseCsv(fixture));
      const household = { ...sample[0]!, phone: "9000000482" };
      await upload(encodeRows([household, sample[1]!]));
      await button("Review match, row 1").click();
      await button("Different household member").click();
      await expect(page.locator(".ui-csv-counts")).toContainText("Ready 2");
      await page.getByLabel("Include row 2").uncheck();
      await button("Review import").click();
      await fit();
      const keys: string[] = [];
      await page.route("**/imports/*/commit", async (route) => {
        keys.push(route.request().headers()["idempotency-key"]!);
        if (keys.length === 1) {
          const response = await privateFetch(route);
          expect(response.status()).toBe(201);
          await route.abort();
        } else await route.fallback();
      });
      await button("Save 1 lead").click();
      await button("Retry import").click();
      await expect(
        page.getByText("1 lead saved. 1 left out. No contact scheduled."),
      ).toBeVisible();
      expect(!!keys[0] && keys[0] === keys[1]).toBe(true);
      await button("View leads").click();
      await page.reload();
      await expect(page.getByText(/Last CSV import/)).toBeVisible();
      await expect(page.locator("a.ui-list-row")).toHaveCount(8);
      await page
        .getByRole("link", { name: new RegExp(household.name) })
        .click();
      await expect(page.getByText("CSV · form")).toBeVisible();
      await expect(page.getByText("Next step · Review enquiry")).toBeVisible();
      await expect(button("Reschedule")).toHaveCount(0);
      await fit();
    },
  );
}
