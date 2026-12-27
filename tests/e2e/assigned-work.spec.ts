import { randomUUID } from "node:crypto";
import { test, expect, type Page } from "./stop-fixture";
import { business, signOut } from "./business";

if (process.env.F04_WEB_ORIGIN)
  test.use({ baseURL: process.env.F04_WEB_ORIGIN });

test("TC-F01.3-02 demotion clears both Manager tabs and denies a saved callback retry", async ({
  page,
  context,
  request,
  playwright,
  baseURL,
}) => {
  const account = await business(page, "manager");
  const owner = await request.post("/v1/auth/login", {
    data: {
      email: account.people.owner.email,
      password: account.people.owner.password,
    },
  });
  expect(owner.status()).toBe(200);
  const create = {
    headers: { "x-csrf-token": account.csrf, "idempotency-key": randomUUID() },
    data: {
      name: "Synthetic callback",
      purpose: "Course enquiry",
      assigneeId: account.members.manager,
      dueAt: "2027-04-03T11:30:00.000Z",
    },
  };
  expect((await page.request.post("/v1/tasks", create)).status()).toBe(201);
  const tabs = [page, await context.newPage()];
  for (const tab of tabs) {
    await tab.goto("/app/dashboard");
    await tab.getByRole("button", { name: "Add callback" }).click();
    await tab.getByLabel("Customer name").fill("Unsaved private draft");
  }
  // Keep a copy of the original session even if a tab clears shared cookies.
  const old = await playwright.request.newContext({
    baseURL,
    storageState: await context.storageState(),
  });
  try {
    const demotion = await request.patch(
      "/v1/team/members/" + account.members.manager,
      {
        headers: { "x-csrf-token": (await owner.json()).csrfToken },
        data: { role: "STAFF" },
      },
    );
    expect(demotion.status()).toBe(200);
    expect((await old.post("/v1/tasks", create)).status()).toBe(403);
    for (const tab of tabs) {
      await tab.bringToFront();
      await expect(tab.getByRole("alert")).toContainText(
        "Your access changed",
        { timeout: 10000 },
      );
      await expect(tab.getByLabel("Customer name")).toHaveCount(0);
      await tab.reload();
      await expect(
        tab
          .locator("#login-email")
          .or(tab.getByText("Your access changed. Sign in again to continue.")),
      ).toBeVisible();
      await expect(
        tab.getByRole("button", { name: "Add callback" }),
      ).toHaveCount(0);
    }
    const tasks = await request.get("/v1/tasks");
    expect(await tasks.json()).toMatchObject([
      { name: create.data.name, version: 1 },
    ]);
  } finally {
    await old.dispose();
  }
});

test("a stale Manager tab cannot sign out the replacement Staff session", async ({
  page,
  context,
}) => {
  const account = await business(page, "manager");
  await page.goto("/app/dashboard");
  await page.getByRole("button", { name: "Add callback" }).click();
  const replacement = await context.newPage();
  await account.login("staff", replacement);
  await replacement.goto("/app/dashboard");
  await page.bringToFront();
  await expect(page.getByRole("alert")).toContainText("Your access changed", {
    timeout: 10000,
  });
  await expect(page.getByLabel("Customer name")).toHaveCount(0);
  await replacement.reload();
  await expect(
    replacement.getByRole("heading", { name: "Welcome, Diya Patel" }),
  ).toBeVisible();
});

test("signed-in staff gain and lose a callback without seeing manager history", async ({
  browser,
  page: manager,
  request,
  baseURL,
}) => {
  test.setTimeout(90000);
  const account = (name: string) => ({
    name,
    email: randomUUID() + "@example.com",
    password: randomUUID(),
  });
  const meera = account("Meera Rao"),
    diya = account("Diya Patel");
  const owner = await request.post("/v1/auth/signup", {
    data: { ...account("Test Owner"), businessName: "Callback Academy" },
  });
  expect(owner.status()).toBe(201);
  const headers = { "x-csrf-token": (await owner.json()).csrfToken };
  async function member(person: typeof meera, role: string) {
    const response = await request.post("/v1/team/members", {
      headers,
      data: { ...person, role },
    });
    expect(response.status()).toBe(201);
    return (await response.json()).membershipId;
  }
  const managerId = await member(meera, "MANAGER");
  const staffId = await member(diya, "STAFF");
  const staff = await browser.newPage({ baseURL });
  const login = async (page: Page, person: typeof meera) => {
    await page.goto("/login");
    await page.locator("#login-email").fill(person.email);
    await page.locator("#login-password").fill(person.password);
    await page.locator('button[type="submit"]').click();
    await expect(
      page.getByRole("heading", { name: "Welcome, " + person.name }),
    ).toBeVisible({ timeout: 15000 });
  };
  try {
    await login(manager, meera);
    await login(staff, diya);
    await manager.getByRole("button", { name: "Add callback" }).click();
    await manager.getByLabel("Customer name").fill("Kavya Reddy");
    await manager.getByLabel("Callback time (IST)").fill("2027-04-03T17:00");
    await manager
      .getByLabel("Assign to", { exact: true })
      .selectOption(managerId);
    await manager.getByLabel("Purpose").fill("Weekend course");
    await manager
      .getByLabel("Private note (optional)")
      .fill("Manager only note");
    await manager.getByRole("button", { name: "Save callback" }).click();
    const history = manager.getByText("Assignment history (2)");
    const transfer = async (to: string) => {
      await manager.getByRole("button", { name: "Reassign task" }).click();
      await manager.getByLabel("New owner").selectOption(to);
      await manager
        .getByLabel("Reason", { exact: true })
        .selectOption("Shift change");
      await manager
        .getByRole("button", { name: "Confirm reassignment" })
        .click();
    };
    await expect(manager.getByText("Manager only note")).toBeVisible();
    await expect(
      staff.getByText("No callbacks assigned to you."),
    ).toBeVisible();
    await expect(staff.getByText("Kavya Reddy")).toHaveCount(0);
    await transfer(staffId);
    await expect(staff.getByText("Kavya Reddy")).toBeVisible({
      timeout: 12000,
    });
    await staff.getByRole("link", { name: "View customer" }).click();
    await expect(staff.getByText("Assignment changed")).toBeVisible();
    await staff.reload();
    await expect(
      staff.getByRole("heading", { name: "Kavya Reddy" }),
    ).toBeVisible();
    await expect(
      staff.getByRole("heading", { name: /5:00.*pm/i }),
    ).toBeVisible();
    await expect(staff.locator("body")).not.toContainText(
      /Manager only note|Meera Rao|Shift change|Backup|unassigned|reassign task|assignment history/i,
    );
    await staff
      .getByRole("link", { name: "Leads", exact: true })
      .first()
      .click();
    await staff.getByRole("link", { name: "View customer" }).click();
    await expect(
      staff.getByRole("heading", { name: "Kavya Reddy" }),
    ).toBeVisible();
    await transfer(managerId);
    await expect(history).toBeVisible();
    await history.click();
    await expect(manager.getByText(/Shift change/)).toHaveCount(2);
    await expect(
      staff.getByRole("heading", { name: "Record unavailable" }),
    ).toBeVisible({ timeout: 12000 });
    await expect(staff.getByText("Kavya Reddy")).toHaveCount(0);
    await staff.reload();
    await expect(
      staff.getByRole("heading", { name: "Record unavailable" }),
    ).toBeVisible();
    await staff.getByRole("link", { name: "Today’s work" }).first().click();
    await expect(
      staff.getByText("No callbacks assigned to you."),
    ).toBeVisible();
  } finally {
    await staff.close();
  }
});

test("TC-F06.1-01 and TC-F13.4-02 overdue work follows the assignee and Back cannot restore it", async ({
  page,
  browser,
  baseURL,
}) => {
  const { csrf, login, members } = await business(page, "owner");
  const newRep = {
    name: "Second Representative",
    email: randomUUID() + "@example.com",
    password: randomUUID(),
  };
  const headers = { "x-csrf-token": csrf };
  const member = await page.request.post("/v1/team/members", {
    headers,
    data: { ...newRep, role: "STAFF" },
  });
  expect(member.status()).toBe(201);
  const dueAt = "2024-01-02T00:30:00.000Z";
  const added = await page.request.post("/v1/tasks", {
    headers: { ...headers, "idempotency-key": randomUUID() },
    data: {
      name: "Overdue customer",
      assigneeId: members.staff,
      purpose: "Follow up",
      dueAt,
      privateNote: "Never copied",
    },
  });
  expect(added.status()).toBe(201);
  const path = "/tasks/" + (await added.json()).id;
  const first = await browser.newPage({ baseURL });
  const second = await browser.newPage({ baseURL });
  try {
    await login("staff", first);
    const signed = await second.request.post("/v1/auth/login", {
      data: { email: newRep.email, password: newRep.password },
    });
    expect(signed.status()).toBe(200);
    const overdue = (tab: Page) =>
      tab.getByText(/^Overdue tasks/).locator("strong");
    await first.goto("/app/dashboard");
    await second.goto("/app/dashboard");
    await expect(overdue(first)).toHaveText("1");
    await expect(overdue(second)).toHaveText("0");
    await first.getByRole("link", { name: "View customer" }).click();
    await expect(
      first.getByRole("heading", { name: "Overdue customer" }),
    ).toBeVisible();
    await first.getByRole("button", { name: "Reschedule" }).click();
    await first.getByRole("link", { name: /Back to tasks/i }).click();
    const transfer = await page.request.patch("/v1" + path, {
      headers: { ...headers, "idempotency-key": randomUUID() },
      data: {
        assigneeId: (await member.json()).membershipId,
        reason: "Shift change",
        expected_version: 1,
      },
    });
    expect(transfer.status()).toBe(200);
    await first.goBack();
    await expect(
      first.getByRole("heading", { name: "Record unavailable" }),
    ).toBeVisible();
    await expect(first.locator("body")).not.toContainText("Overdue customer");
    await expect(first.getByRole("button", { name: "Reschedule" })).toHaveCount(
      0,
    );
    await first.reload();
    await expect(
      first.getByRole("heading", { name: "Record unavailable" }),
    ).toBeVisible();
    await first.goto("/app/dashboard");
    await expect(overdue(first)).toHaveText("0");
    await expect(overdue(second)).toHaveText("1", { timeout: 10000 });
    await expect(second.getByText("Overdue customer")).toBeVisible();
    const detail = await second.request.get("/v1" + path);
    expect(await detail.json()).toMatchObject({ dueAt, version: 2 });
    await expect(second.locator("body")).not.toContainText("Never copied");
  } finally {
    await first.close();
    await second.close();
  }
});

test("TC-WP01-01 logout, Back and a saved Progress link cannot restore a Manager session", async ({
  page,
}) => {
  await business(page, "manager");
  await page.goto("/app/progress");
  const progress = page.getByRole("list", { name: "Feature progress" });
  await expect(progress).toBeVisible();
  await page.getByRole("link", { name: "Dashboard", exact: true }).click();
  await signOut(page);
  await page.goBack();
  await expect(page.locator("#login-email")).toBeVisible();
  await expect(progress).toHaveCount(0);
  await page.goto("/app/progress");
  await expect(page.locator("#login-email")).toBeVisible();
  await expect(progress).toHaveCount(0);
});
