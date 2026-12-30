import { randomUUID } from "node:crypto";
import { business } from "./business";
import { test, expect } from "./stop-fixture";

test("a signed-in representative gains and loses an open callback on refresh", async ({
  page: manager,
  browser,
  baseURL,
}) => {
  const { members, login, csrf } = await business(manager, "manager");
  const created = await manager.request.post("/v1/tasks", {
    headers: { "x-csrf-token": csrf, "idempotency-key": randomUUID() },
    data: {
      name: "Kavya Reddy",
      purpose: "Visit",
      assigneeId: members.manager,
      dueAt: "2027-04-03T11:30:00.000Z",
    },
  });
  expect(created.status()).toBe(201);
  await manager.goto("/app/dashboard");
  await manager.getByRole("link", { name: "View customer" }).click();
  await expect(
    manager.getByRole("heading", { name: "Kavya Reddy" }),
  ).toBeVisible();
  const rep = await browser.newPage({ baseURL });
  try {
    await login("staff", rep);
    await rep.goto("/app/dashboard");
    await expect(rep.getByText("No callbacks assigned to you.")).toBeVisible();

    async function transfer(to: "rep" | "meera", name: string) {
      await manager.getByRole("button", { name: "Reassign task" }).click();
      await manager
        .getByLabel("New owner")
        .selectOption(to === "rep" ? members.staff : members.manager);
      await manager.getByLabel("Reason").selectOption("Shift change");
      await manager
        .getByRole("button", { name: "Confirm reassignment" })
        .click();
      await expect(manager.getByText("Task owner · " + name)).toBeVisible();
    }

    // Leave the representative's tab open across both five-second polling cycles.
    await transfer("rep", "Diya Patel");
    const callback = rep.getByText("Kavya Reddy");
    await expect(callback).toBeVisible({ timeout: 10000 });
    await expect(rep.getByText(/5:00.*pm/i)).toBeVisible();
    await rep.getByRole("link", { name: "View customer" }).click();
    await expect(rep.getByRole("button", { name: "Reschedule" })).toBeVisible();
    await expect(
      rep.getByRole("button", { name: "Reassign task" }),
    ).toHaveCount(0);

    await transfer("meera", "Meera Rao");
    await expect(
      rep.getByRole("heading", { name: "Record unavailable" }),
    ).toBeVisible({
      timeout: 10000,
    });
    await expect(rep.getByText("Kavya Reddy")).toHaveCount(0);
    await expect(rep.getByRole("button", { name: "Reschedule" })).toHaveCount(
      0,
    );
    await expect(manager.getByText("Assignment history (2)")).toBeVisible();
    await expect(
      manager.getByRole("heading", { name: /5:00.*pm/i }),
    ).toBeVisible();
  } finally {
    await rep.close();
  }
});
