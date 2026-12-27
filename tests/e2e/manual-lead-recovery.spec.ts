import { setup } from "./business";
import { test, expect } from "./stop-fixture";

// Request bodies contain synthetic input. Keep them out of failure traces.
test.use({ trace: "off" });
for (const width of [1440, 360, 390, 430]) {
  test(
    "manual enquiry review, conflict and lost response at " + width,
    async ({ page, context }) => {
      await page.setViewportSize({ width, height: width === 1440 ? 960 : 800 });
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const leads = () =>
        page.getByRole("link", { name: "Leads", exact: true }).click();
      const fits = async () =>
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      const name = width === 1440 ? "अंजलि शर्मा" : "శ్రీలక్ష్మి రెడ్డి";
      const add = async (
        who: string,
        phone: string,
        listReady?: () => Promise<void>,
      ) => {
        await button("Add lead").click();
        await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
        if (listReady) {
          await listReady();
          await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
        }
        await page.getByLabel("Name", { exact: true }).fill(who);
        await page.getByLabel("Phone number", { exact: true }).fill(phone);
        await page
          .getByLabel("Language", { exact: true })
          .selectOption(width === 1440 ? "Hindi" : "Telugu");
        await page
          .getByLabel("Objective", { exact: true })
          .selectOption("Fees");
        await fits();
        await button("Check number").click();
        await expect(
          page.getByRole("heading", { name: "Review enquiry", exact: true }),
        ).toBeVisible();
        await fits();
      };
      await setup(page);
      await leads();
      await button("Add lead").click();
      await button("Check number").click();
      await expect(
        page
          .getByRole("alert")
          .filter({ hasText: /valid 10-digit Indian mobile number.*91/ }),
      ).toBeVisible();
      await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(button("Add lead")).toBeFocused();

      await add("Nisha", "9000000482");
      await expect(page.getByRole("radio")).toHaveCount(3);
      await button("Save lead").click();
      await expect(page.getByRole("alert")).toContainText("Choose a person");
      await page.getByRole("radio", { name: /Kavya Reddy/ }).check();
      await expect(
        page.getByRole("link", { name: "View existing enquiry" }),
      ).toBeVisible();
      await button("Cancel").click();
      await expect(page.getByText("Nisha")).toHaveCount(0);

      await add(name, "+91 90000-00023");
      await page.getByRole("radio", { name: /Someone else/ }).check();
      await expect(
        page.getByText(/Sales calls stopped for this number/),
      ).toBeVisible();
      await fits();
      const other = await context.newPage();
      await other.goto("/");
      await other
        .getByRole("button", { name: "Stop sales calls", exact: true })
        .click();
      await expect(other.getByRole("status")).toContainText(
        "Sales calls blocked",
      );
      await other.close();
      await button("Save as new lead").click();
      await expect(page.getByRole("alert")).toContainText(
        "Review matches again",
      );
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
      await page.getByRole("radio", { name: /Someone else/ }).check();
      const keys: string[] = [];
      await page.route("**/v1/leads", async (route) => {
        if (route.request().method() !== "POST") return route.fallback();
        keys.push(route.request().headers()["idempotency-key"]!);
        if (keys.length === 1) {
          const result = await route.fetch();
          expect(result.status()).toBe(201);
          await route.abort();
        } else await route.fallback();
      });
      await button("Save as new lead").click();
      await expect(page.getByRole("alert")).toContainText("couldn’t confirm");
      await button("Retry save").click();
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeFocused();
      expect(keys.length).toBe(2);
      expect(keys[0] === keys[1] && !!keys[0]).toBe(true);
      await expect(page.getByText("Next step · Review enquiry")).toBeVisible();
      await expect(button("Sales calls stopped")).toBeDisabled();
      await fits();
      await page.reload();
      await expect(page.getByText("Manual", { exact: true })).toBeVisible();
      await page.getByRole("link", { name: "Back to leads" }).click();
      await page.getByLabel("Search customers").fill(name);
      await expect(page.locator("a.ui-list-row")).toHaveCount(1);
      await page.locator("a.ui-list-row").click();
      await expect(
        page.getByText("Discuss fees", { exact: true }),
      ).toBeVisible();
      // Deliver the real list only after the new form owns keyboard focus.
      let release!: () => void;
      const delayed = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route(
        "**/v1/leads/search",
        async (route) => {
          await delayed;
          await route.continue();
        },
        { times: 1 },
      );
      try {
        await leads();
        await expect(page.getByText("Loading enquiries…")).toBeVisible();
        await add(name, "9000000023", async () => {
          release();
          await expect(page.locator("a.pipeline-row")).toHaveCount(1);
        });
      } finally {
        release();
      }

      await page.getByRole("radio", { name: /Someone else/ }).check();
      await expect(page.getByRole("alert")).toContainText("same name");
      await expect(button("Save as new lead")).toHaveCount(0);
      await button("Cancel").click();
      await add("Nisha", "9000001482");
      await expect(page.getByText(/No matching number found/)).toBeVisible();
      await button("Save lead").click();
      await expect(
        page.getByRole("heading", { name: "Nisha", exact: true }),
      ).toBeVisible();
      await expect(button("Stop sales calls")).toBeEnabled();
      await expect(button("Reschedule")).toHaveCount(0);
    },
  );
}
