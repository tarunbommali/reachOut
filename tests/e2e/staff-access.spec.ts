import { business, setup, loginAs, otherPage, ids } from "./business";
import { test, expect, type Page } from "./stop-fixture";

test.use({ trace: "off" });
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
  await loginAs(page, account);
}
async function ownerTeam(page: Page, mobile = false) {
  await setup(page, "owner");
  await page.goto("/app/settings/team");
  await expect(heading(page, "Team & Roles")).toBeVisible();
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
  const identity = page.getByLabel("Staff account");
  await expect(identity).toBeFocused();
  await button(page, "Create invitation").click();
  await expect(page.getByRole("alert")).toContainText("Choose a staff account");
  await identity.selectOption(ids.tara!);
  await page
    .getByRole("combobox", { name: "Role", exact: true })
    .selectOption("representative");
  await button(page, "Create invitation").click();
  await expect(button(page, "Withdraw invitation for Tara Sen")).toBeVisible();
  const rep = await otherPage(page);
  await login(rep, "Tara Sen");
  await expect(heading(rep, "Review invitation")).toBeVisible();
  await expect(rep.getByText(/Invited by Anil Kumar/)).toBeVisible();
  await button(rep, "Accept invitation").click();
  await expect(
    rep.getByRole("status").filter({ hasText: "Invitation accepted" }),
  ).toBeVisible();
  await loginAs(rep, "Tara Sen");
  await expect(rep.getByText("No work assigned yet.")).toBeVisible();
  await expect(rep.getByText("Ravi Teja")).toHaveCount(0);
  const manager = await otherPage(page);
  await login(manager, "Meera Rao");
  await link(manager, "Review request").click();
  await button(manager, "Reassign task").click();
  await manager.getByLabel("New owner").selectOption(ids.tara!);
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
  await expect(heading(rep, "Welcome back")).toBeVisible();
  await rep.goto(protectedUrl);
  await expect(heading(rep, "Welcome back")).toBeVisible();
  await expect(rep.locator("#login-email")).toBeVisible();
  await expect(rep.getByText("Tara Sen")).toHaveCount(0);
  await expect(rep.getByText("Ravi Teja")).toHaveCount(0);
  await expect(button(rep, "Acknowledge request")).toHaveCount(0);
  await button(page, "Review work").click();
  await page.getByLabel("New owner").selectOption(ids.meera!);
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
  await page.getByLabel("Staff account").selectOption(ids.nikhil!);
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
  await setup(page);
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
  const manager = await otherPage(page);
  await login(manager, "Meera Rao");
  await link(manager, "Leads").click();
  await button(manager, "Import CSV").click();
  await manager.getByLabel("Choose CSV file").setInputFiles({
    name: "synthetic.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "name,phone,language,objective,source_id,date_obtained,offer,purpose,source_record_id,evidence_ref\nMona,9000000819,Telugu,Fees,form,2026-01-15,Weekend Excel,Staff review,source-a,EV-A",
    ),
  });
  await button(manager, "Preview rows").click();
  await expect(
    manager.getByRole("checkbox", { name: "Include row 1" }),
  ).toBeChecked();
  await expect(button(manager, "Review import")).toBeEnabled();
  const away = await otherPage(page);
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
    (r) => r.url().endsWith("/v1/auth/me") && r.request().method() === "GET",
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
  await loginAs(manager, "Meera Rao");
  await link(manager, "Leads").click();
  await expect(heading(manager, "Leads")).toBeVisible();
  await expect(button(manager, "Import CSV")).toHaveCount(0);
  await expect(button(manager, "Add lead")).toHaveCount(0);
  await expect(manager.getByText("Mona")).toHaveCount(0);
});

test("WP03 member editor requires a reason and retries a lost PATCH reply with the same key", async ({
  page,
}) => {
  const account = await business(page, "owner");
  await page.goto("/app/settings/members");
  const row = page.locator(".ui-staff-row").filter({
    has: page.locator("strong", { hasText: account.people.staff.name }),
  });
  const promote = row.getByRole("button", { name: "Make Manager" });
  await expect(promote).toBeDisabled();
  await row
    .getByLabel("Access reason for Diya Patel")
    .selectOption("Temporary cover");
  const keys: string[] = [];
  await page.route(
    "**/v1/team/members/" + account.members.staff,
    async (route) => {
      const request = route.request();
      keys.push(request.headers()["idempotency-key"]!);
      expect(request.postDataJSON()).toMatchObject({
        role: "MANAGER",
        reason: "Temporary cover",
        version: expect.any(Number),
      });
      const response = await route.fetch();
      expect(response.status()).toBe(200);
      if (keys.length === 1) await route.abort();
      else await route.fulfill({ response });
    },
  );
  await promote.click();
  await expect(row.getByRole("button", { name: "Make Staff" })).toBeVisible({
    timeout: 10000,
  });
  await expect.poll(() => keys.length).toBe(2);
  expect(keys[0]).toBeTruthy();
  expect(keys[0]).toBe(keys[1]);
  const view = await (await page.request.get("/v1/team/access")).json();
  expect(view.history).toHaveLength(1);
  expect(view.history[0].reason).toBe("Temporary cover");
});

test("WP03 an Owner issues by email, resends and revokes without a temporary password", async ({
  page,
}) => {
  await business(page, "owner");
  await page.goto("/app/settings/members");
  await button(page, "Invite staff").click();
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.getByLabel("Recipient email").fill("local@example.test");
  await page.getByLabel("Role", { exact: true }).selectOption("reviewer");
  await button(page, "Create invitation").click();
  await expect(page.getByText("Pending", { exact: true })).toBeVisible();
  await button(page, "Resend").click();
  await expect(page.getByText("Replaced", { exact: true })).toBeVisible();
  await button(page, "Revoke").click();
  await expect(page.getByText("Revoked", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Replaced", { exact: true })).toBeVisible();
  await expect(page.getByText("Revoked", { exact: true })).toBeVisible();
  await expect(button(page, "Resend")).toHaveCount(0);
});

test("an existing Owner chooses a specific invitation without changing the other offer", async ({
  page,
  playwright,
  baseURL,
}) => {
  const clients = await Promise.all(
    ["First", "Second", "Recipient"].map(async (name) => {
      const api = await playwright.request.newContext({ baseURL });
      const credentials = {
        email: crypto.randomUUID() + "@example.test",
        password: crypto.randomUUID(),
      };
      const res = await api.post("/v1/auth/signup", {
        data: { ...credentials, name, businessName: name + " Academy" },
      });
      expect(res.status()).toBe(201);
      return { api, credentials, csrf: (await res.json()).csrfToken };
    }),
  );
  try {
    const recipient = clients[2]!.credentials;
    for (const owner of clients.slice(0, 2)) {
      const res = await owner.api.post("/v1/team/invitations", {
        headers: {
          "x-csrf-token": owner.csrf,
          "idempotency-key": crypto.randomUUID(),
        },
        data: { version: 1, email: recipient.email, role: "manager" },
      });
      expect(res.status()).toBe(201);
    }
    await page.goto("/login");
    await page.locator("#login-email").fill(recipient.email);
    await page.locator("#login-password").fill(recipient.password);
    await button(page, "Review invitations").click();
    await expect(heading(page, "Choose an invitation")).toBeVisible();
    await page.getByRole("button", { name: /Second Academy/ }).click();
    await expect(
      page.getByText(/invited to join Second Academy/),
    ).toBeVisible();
    await button(page, "Accept invitation").click();
    await expect(page.getByText(/Invitation accepted/)).toBeVisible();
    const states = await Promise.all(
      clients
        .slice(0, 2)
        .map(
          async (owner) =>
            (await (await owner.api.get("/v1/team/invitations")).json())[0]
              .status,
        ),
    );
    expect(states).toEqual(["pending", "accepted"]);
  } finally {
    await Promise.all(clients.map((c) => c.api.dispose()));
  }
});
