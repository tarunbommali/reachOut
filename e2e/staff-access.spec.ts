import { test, expect, type Page } from "@playwright/test";
import { buildServer } from "../apps/api/dist/server.js";
import { memoryStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";

// Team mutations deliberately survive scenario reset. Give each case its own
// loopback Fastify process state, including the invitation and session stores.
test.use({ trace: "off" });
let app: Awaited<ReturnType<typeof buildServer>>;
test.beforeEach(async ({ context }) => {
  app = await buildServer(memoryStore(seeds));
  const base = await app.listen({ host: "127.0.0.1", port: 0 });
  await context.route("**/v1/**", async (route) => {
    const { pathname, search } = new URL(route.request().url());
    const response = await route.fetch({ url: base + pathname + search });
    await route.fulfill({ response });
  });
});
test.afterEach(async ({ context }) => {
  await context.unrouteAll({ behavior: "wait" });
  await app.close();
});
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) =>
  page.getByRole("link", { name, exact: true });
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { name, exact: true });
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function login(page: Page, account: string) {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: new RegExp(account) }).click();
}
async function ownerTeam(page: Page, mobile = false) {
  await login(page, "Anil Kumar");
  if (mobile) await button(page, "More").click();
  await link(page, "Settings").click();
  await link(page, "Team").click();
  await expect(heading(page, "Team")).toBeVisible();
  await fits(page);
}
async function revoke(page: Page, name: string) {
  await button(page, "Manage access for " + name).click();
  await button(page, "Revoke immediately").click();
  await expect(button(page, "Cancel")).toBeFocused();
  await page.getByLabel("Reason").selectOption("Access concern");
  await button(page, "Revoke access now").click();
  await expect(button(page, "Invite staff")).toBeVisible();
  await expect(button(page, "Manage access for " + name)).toHaveCount(0);
}

test("S1–S4: a representative accepts separately, receives only the assigned task and loses the stale view", async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 960 });
  await ownerTeam(page);
  await expect(page.getByText("No pending invitations.")).toBeVisible();
  await button(page, "Invite staff").click();
  const identity = page.getByLabel("Demo identity");
  await expect(identity).toBeFocused();
  await button(page, "Create invitation").click();
  await expect(page.getByRole("alert")).toContainText("Choose a demo identity");
  await identity.selectOption("tara");
  await page
    .getByRole("combobox", { name: "Role", exact: true })
    .selectOption("representative");
  await button(page, "Create invitation").click();
  await expect(button(page, "Withdraw invitation for Tara Sen")).toBeVisible();
  const rep = await context.newPage();
  await login(rep, "Tara Sen");
  await expect(heading(rep, "Review invitation")).toBeVisible();
  await expect(rep.getByText(/Invited by Anil Kumar/)).toBeVisible();
  await button(rep, "Accept invitation").click();
  await expect(
    rep.getByRole("status").filter({ hasText: "Invitation accepted" }),
  ).toBeVisible();
  await rep.getByRole("button", { name: /Tara Sen/ }).click();
  await expect(rep.getByText("No work assigned yet.")).toBeVisible();
  await expect(rep.getByText("Ravi Teja")).toHaveCount(0);
  const manager = await context.newPage();
  await login(manager, "Meera Rao");
  await link(manager, "Review request").click();
  await button(manager, "Reassign task").click();
  await manager.getByLabel("New owner").selectOption("tara");
  await manager.getByLabel("Reason").selectOption("Shift change");
  await button(manager, "Confirm reassignment").click();
  await expect(manager.getByText("Task owner · Tara Sen")).toBeVisible();
  await link(rep, "Review request").click({ timeout: 12000 });
  await expect(heading(rep, "Ravi Teja")).toBeVisible();
  const protectedUrl = rep.url();
  await expect(button(rep, "Acknowledge request")).toBeVisible();
  await expect(rep.getByText("Review due by 4:30 pm IST")).toBeVisible();
  await expect(rep.getByText("Kavya Reddy")).toHaveCount(0);
  await page.reload();
  await revoke(page, "Tara Sen");
  await expect(heading(page, "Work awaiting assignment · 1")).toBeVisible();
  const alert = rep.getByRole("alert");
  await expect(alert).toContainText("Your access changed", { timeout: 12000 });
  await expect(alert).toBeFocused();
  await expect(rep.getByText("Ravi Teja")).toHaveCount(0);
  await expect(button(rep, "Acknowledge request")).toHaveCount(0);
  await rep.goBack();
  await expect(alert).toBeVisible();
  await expect(rep.getByText("Ravi Teja")).toHaveCount(0);
  await rep.reload();
  await expect(heading(rep, "Choose a workspace")).toBeVisible();
  await rep.goto(protectedUrl);
  await expect(heading(rep, "Choose a workspace")).toBeVisible();
  await expect(rep.getByRole("button", { name: /Anil Kumar/ })).toBeVisible();
  await expect(rep.getByText("Tara Sen")).toHaveCount(0);
  await expect(rep.getByText("Ravi Teja")).toHaveCount(0);
  await expect(button(rep, "Acknowledge request")).toHaveCount(0);
  await button(page, "Review work").click();
  await page.getByLabel("New owner").selectOption("meera");
  await button(page, "Assign owner").click();
  await expect(button(page, "Review work")).toHaveCount(0);
  await manager.reload();
  await expect(manager.getByText("Task owner · Meera Rao")).toBeVisible();
  await expect(manager.getByText("Review due by 4:30 pm IST")).toBeVisible();
});

test("S4, S6: mobile protects planned removal, shows recovery and keeps an owner-only roster usable", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 360, height: 800 });
  await ownerTeam(page, true);
  await revoke(page, "Isha Das");
  await revoke(page, "Diya Patel");
  await button(page, "Manage access for Meera Rao").click();
  await button(page, "Remove access").click();
  await expect(
    page.getByText(/No eligible teammate is available/),
  ).toBeVisible();
  await expect(button(page, "Transfer and remove access")).toBeDisabled();
  await fits(page);
  await page.keyboard.press("Escape");
  await revoke(page, "Meera Rao");
  await expect(
    page.getByText("You’re the only active team member."),
  ).toBeVisible();
  await expect(heading(page, "Work awaiting assignment · 4")).toBeVisible();
  await fits(page);
  await button(page, "Invite staff").click();
  await page.getByLabel("Demo identity").selectOption("nikhil");
  await page
    .getByRole("combobox", { name: "Role", exact: true })
    .selectOption("manager");
  await fits(page);
  await button(page, "Create invitation").click();
  await button(page, "Withdraw invitation for Nikhil Roy").click();
  await expect(button(page, "Cancel")).toBeFocused();
  await button(page, "Confirm withdrawal").click();
  await expect(page.getByText("No pending invitations.")).toBeVisible();
  await expect(button(page, "Invite staff")).toBeEnabled();
  await fits(page);
});

test("S1, S6: a denied manager deep link exposes no team and keeps ordinary access", async ({
  page,
}) => {
  await login(page, "Meera Rao");
  await link(page, "Settings").click();
  await expect(link(page, "Team")).toHaveCount(0);
  await page.goto("/app/settings/team");
  await expect(
    heading(page, "Only the business owner can manage this team."),
  ).toBeVisible();
  await expect(button(page, "Invite staff")).toHaveCount(0);
  await link(page, "Back to workspace").click();
  await link(page, "Leads").click();
  await expect(button(page, "Add lead")).toBeVisible();
  await expect(button(page, "Import CSV")).toBeVisible();
});

test("S3, S6: role loss clears an open CSV review and blocks a second manager tab on re-entry", async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
  await ownerTeam(page);
  const manager = await context.newPage();
  await login(manager, "Meera Rao");
  await link(manager, "Leads").click();
  await button(manager, "Import CSV").click();
  await manager.getByLabel("Choose CSV file").setInputFiles({
    name: "synthetic.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "name,phone,language,objective,source_id,date_obtained,offer,purpose,source_record_id,evidence_ref\nMona,9000000819,Telugu,Fees,form,2026-01-15,Weekend Excel,Staff review,legacy-a,EV-A",
    ),
  });
  await button(manager, "Preview rows").click();
  await expect(
    manager.getByRole("checkbox", { name: "Include row 1" }),
  ).toBeChecked();
  await expect(button(manager, "Review import")).toBeEnabled();
  const away = await context.newPage();
  await login(away, "Meera Rao");
  await link(away, "Leads").click();
  await away.reload();
  await expect(button(away, "Add lead")).toBeVisible();
  const leads = away.url();
  // The tab leaves the app before the change, so no polling can sign it out.
  await away.goto("about:blank");
  await button(page, "Manage access for Meera Rao").click();
  await page
    .getByRole("combobox", { name: "New role" })
    .selectOption("representative");
  await page.getByLabel("Reason").selectOption("Responsibilities changed");
  await button(page, "Save role change").click();
  await expect(button(page, "Invite staff")).toBeVisible();
  const reentry = away.waitForResponse(
    (r) =>
      r.url().endsWith("/v1/demo/session") && r.request().method() === "GET",
  );
  await away.goto(leads);
  expect((await reentry).status()).toBe(403);
  for (const stale of [manager, away]) {
    const alert = stale.getByRole("alert");
    await expect(alert).toContainText("Your access changed", {
      timeout: 12000,
    });
    await expect(alert).toBeFocused();
    await expect(stale.getByText(/Mona|Kavya Reddy/)).toHaveCount(0);
    await expect(stale.getByRole("checkbox")).toHaveCount(0);
    await expect(button(stale, "Review import")).toHaveCount(0);
    await expect(button(stale, "Add lead")).toHaveCount(0);
  }
  await button(manager, "Choose account").click();
  await manager
    .getByRole("button", { name: /Meera Rao.*representative/ })
    .click();
  await link(manager, "Leads").click();
  await expect(heading(manager, "Leads")).toBeVisible();
  await expect(button(manager, "Import CSV")).toHaveCount(0);
  await expect(button(manager, "Add lead")).toHaveCount(0);
  await expect(manager.getByText("Mona")).toHaveCount(0);
});
