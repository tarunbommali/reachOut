import { setup, loginAs, signOut } from "./business";
import { expect, test } from "./stop-fixture";

test("sign-in, loading, navigation and home-screen artwork", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release!: () => void;
  const ready = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/v1/auth/me", async (route) => {
    await ready;
    await route.continue();
  });
  await page.goto("/login");
  const spinner = page.getByRole("status").locator(".ui-spinner");
  await expect(spinner.locator("img")).toHaveAttribute(
    "src",
    "/brand/reachout-icon.svg",
  );
  expect(
    await spinner.evaluate(
      (el) => getComputedStyle(el, "::after").animationName,
    ),
  ).toBe("none");
  release();
  await expect(page.getByRole("img", { name: "reachOut" })).toHaveAttribute(
    "src",
    "/brand/reachout-logo.svg",
  );
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/brand/favicon.svg",
  );
  const manifest = await page
    .locator('link[rel="manifest"]')
    .getAttribute("href");
  const { icons } = await (await page.request.get(manifest!)).json();
  expect(icons).toContainEqual({
    src: "/brand/favicon.svg",
    sizes: "any",
    type: "image/svg+xml",
  });
  for (const { src } of icons)
    expect((await page.request.get(src)).ok()).toBeTruthy();

  const owner = page.locator("#login-email");
  await expect(owner).toBeVisible();
  await page
    .locator("form")
    .screenshot({ path: testInfo.outputPath("signin.png") });
  await setup(page, "owner");
  await signOut(page);
  await loginAs(page, "Anil Kumar");
  await expect(page.locator("aside img")).toHaveAttribute(
    "src",
    "/brand/reachout-logo.svg",
  );
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(page.locator("aside img")).toHaveAttribute(
    "src",
    "/brand/reachout-icon.svg",
  );
  await page.getByRole("link", { name: "Settings" }).click();
  await page
    .locator("aside")
    .screenshot({ path: testInfo.outputPath("sidebar.png") });
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator("header img")).toBeVisible();
  await expect(page.locator("header img")).toHaveAttribute(
    "src",
    "/brand/reachout-icon.svg",
  );
  await expect(page.locator("aside")).toBeHidden();
  await page
    .locator("header.ui-topbar")
    .screenshot({ path: testInfo.outputPath("header.png") });
  await page.getByRole("button", { name: "More" }).click();
  await expect(page.getByRole("link", { name: "Settings" })).toHaveText(
    "Settings",
  );
});

for (const [account, path] of [
  ["Anil Kumar", "/app/settings/billing"],
  ["Neha Roy", "/admin/payments"],
]) {
  test(`only the monochrome sample prints at ${path}`, async ({
    page,
  }, testInfo) => {
    await setup(page, "owner");
    await signOut(page);
    await loginAs(page, account!);
    await expect(page.locator("aside")).toBeVisible();
    await page.goto(path);
    const preview = page.locator(".ui-sample-document");
    await expect(preview.locator("img")).toHaveAttribute(
      "src",
      "/brand/reachout-logo-mono.svg",
    );
    await page.screenshot({
      path: testInfo.outputPath("desktop.png"),
      fullPage: true,
    });
    for (const kind of ["Invoice", "Receipt"]) {
      await preview.getByRole("button", { name: kind }).click();
      await page.emulateMedia({ media: "print" });
      await expect(page.getByRole("heading")).toHaveText(
        "Sample " + kind.toLowerCase(),
      );
      await expect(page.getByRole("img")).toHaveCount(1);
      await expect(
        page.getByText("Sample only. No money was collected."),
      ).toBeVisible();
      await expect(page.getByRole("button")).toHaveCount(0);
      await expect(page.getByRole("navigation")).toHaveCount(0);
      await expect
        .poll(() => preview.locator("img").evaluate((img) => img.naturalWidth))
        .toBeGreaterThan(0);
      await page.emulateMedia({ media: "screen" });
    }
  });
}
