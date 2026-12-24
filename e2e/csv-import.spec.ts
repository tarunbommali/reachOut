import { test, expect, privateFetch, type Page } from "./stop-fixture";

// Import requests contain source files. Do not retain browser network traces.
test.use({ trace: "off" });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const chooser = (page: Page) => page.getByLabel("Choose CSV file");
async function begin(page: Page) {
  await page.goto("/");
  await button(page, "Scenario").click();
  await button(page, "Demo only").click();
  await expect(page.getByRole("status")).toHaveText(
    "Fictional scenario restarted.",
  );
  await page.getByRole("link", { name: "Leads", exact: true }).click();
  await button(page, "Import CSV").click();
}
async function download(page: Page, label: string) {
  const pending = page.waitForEvent("download");
  await button(page, label).click();
  const file = await pending;
  const parts: Buffer[] = [];
  for await (const chunk of await file.createReadStream()) parts.push(chunk);
  await file.delete();
  return Buffer.concat(parts);
}
async function choose(page: Page, buffer: Buffer) {
  await chooser(page).setInputFiles({
    name: "sample.csv",
    mimeType: "text/csv",
    buffer,
  });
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

for (const width of [1440, 360]) {
  test(`C1–C3, C6: review, correct, cancel and retry the ten-row example at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: width === 360 ? 800 : 960 });
    await begin(page);
    await expect(page.getByText(/Fictional data only/)).toContainText(
      /32 KiB.*100 data rows/,
    );
    await expect(page.getByText(/Importing gives no permission/)).toBeVisible();
    const template = await download(page, "Download template");
    const sample = await download(page, "Download 10-row example");
    expect(
      template
        .toString("utf8")
        .trim()
        .startsWith("name,phone,language,objective"),
    ).toBe(true);
    expect(
      sample
        .toString("utf8")
        .trim()
        .startsWith(template.toString("utf8").trim()),
    ).toBe(true);
    await choose(page, sample);
    await expect(
      page.getByRole("heading", { name: "Map fields" }),
    ).toBeVisible();
    await fits(page);
    await button(page, "Preview rows").click();
    await expect(page.getByRole("checkbox")).toHaveCount(8);
    await expect(page.getByText("Stopped 1", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Missing source 1", { exact: true }),
    ).toBeVisible();
    await fits(page);
    await page.getByRole("button", { name: /Review source, row/ }).click();
    const source = page.getByLabel("Source ID", { exact: true });
    await expect(source).toBeFocused();
    await source.fill("centre-form");
    await page
      .locator("form")
      .getByRole("button", { name: "Recheck rows" })
      .click();
    await expect(page.getByRole("checkbox")).toHaveCount(9);
    await page.getByRole("combobox", { name: "Owner" }).selectOption("rep");
    await button(page, "Review import").click();
    await expect(
      page.getByRole("heading", { name: /Save 9 leads for Diya Patel/ }),
    ).toBeVisible();
    await button(page, "Cancel import").click();
    await expect(button(page, "Import CSV")).toBeVisible();
    await expect(page.getByText(/Last CSV import/)).toHaveCount(0);

    await button(page, "Import CSV").click();
    await choose(page, sample);
    await button(page, "Preview rows").click();
    await button(page, "Review import").click();
    await fits(page);
    let attempts = 0;
    let key = "",
      body = "";
    await page.route("**/imports/*/commit", async (route) => {
      const req = route.request();
      const requestKey = req.headers()["idempotency-key"] ?? "";
      const payload = req.postData() ?? "";
      if (++attempts === 1) {
        key = requestKey;
        body = payload;
        const saved = await privateFetch(route);
        expect(saved.status()).toBe(201);
        return route.abort("failed");
      }
      expect(!!key && key === requestKey && !!body && body === payload).toBe(
        true,
      );
      return route.fallback();
    });
    await button(page, "Save 8 leads").click();
    await button(page, "Retry import").click();
    await expect(
      page.getByText(/8 leads saved.*2 left out.*No contact scheduled/),
    ).toBeVisible();
    expect(attempts).toBe(2);
    await fits(page);
    await button(page, "View leads").click();
    await page.reload();
    await expect(
      page.getByText(/Last CSV import.*8 leads saved.*2 left out/),
    ).toBeVisible();
    await expect(page.locator("a.ui-list-row")).toHaveCount(15);
    await fits(page);
  });
}

test("C2: invalid encoding, oversized files and missing columns cannot reach preview", async ({
  page,
}) => {
  await begin(page);
  let uploads = 0;
  page.on("request", (r) => {
    if (r.url().endsWith("/imports") && r.method() === "POST") uploads++;
  });
  await choose(page, Buffer.from([0xc3, 0x28]));
  await expect(page.getByRole("alert")).toContainText("UTF-8");
  await choose(page, Buffer.alloc(32769, 65));
  await expect(page.getByRole("alert")).toContainText("32 KiB");
  await choose(page, Buffer.from("name,phone\nAnu,invalid"));
  await button(page, "Preview rows").click();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(uploads).toBe(0);
});

test("C1: owner and representative can view Leads without an import control", async ({
  page,
}) => {
  for (const account of ["Anil Kumar", "Diya Patel"]) {
    await page.goto("/sign-in");
    await page.getByRole("button", { name: new RegExp(account) }).click();
    await page.getByRole("link", { name: "Leads", exact: true }).click();
    await expect(page.getByRole("searchbox")).toBeVisible();
    await expect(button(page, "Import CSV")).toHaveCount(0);
    await button(page, "Switch demo account").click();
  }
});
