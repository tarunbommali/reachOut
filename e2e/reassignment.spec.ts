import { test, expect } from "@playwright/test";

test("a signed-in representative gains and loses an open callback on refresh", async ({
  page: manager,
  context,
}) => {
  await manager.goto("/");
  await manager.getByRole("button", { name: "Scenario" }).click();
  await manager.getByRole("button", { name: "Demo only" }).click();
  await expect(manager.getByRole("status")).toHaveText(
    "Fictional scenario restarted.",
  );
  await manager.getByRole("link", { name: "View customer" }).click();
  await expect(
    manager.getByRole("heading", { name: "Kavya Reddy" }),
  ).toBeVisible();

  const rep = await context.newPage();
  await rep.goto("/sign-in");
  await rep.getByRole("button", { name: /Diya Patel/ }).click();
  await expect(rep.getByText("No callbacks due.")).toBeVisible();

  async function transfer(to: "rep" | "meera", name: string) {
    await manager.getByRole("button", { name: "Reassign task" }).click();
    await manager.getByLabel("New owner").selectOption(to);
    await manager.getByLabel("Reason").selectOption("Shift change");
    await manager.getByRole("button", { name: "Confirm reassignment" }).click();
    await expect(manager.getByText("Task owner · " + name)).toBeVisible();
  }

  // Leave the representative's tab open across both five-second polling cycles.
  await transfer("rep", "Diya Patel");
  const callback = rep.getByRole("button", { name: /Kavya Reddy/ });
  await expect(callback).toBeVisible({ timeout: 10000 });
  await expect(callback).toContainText("5:00 pm");
  await rep.getByRole("link", { name: "View customer" }).click();
  await expect(rep.getByRole("button", { name: "Reschedule" })).toBeVisible();
  await expect(rep.getByRole("button", { name: "Reassign task" })).toHaveCount(
    0,
  );

  await transfer("meera", "Meera Rao");
  await expect(
    rep.getByRole("heading", { name: "Record unavailable" }),
  ).toBeVisible({
    timeout: 10000,
  });
  await expect(rep.getByText("Kavya Reddy")).toHaveCount(0);
  await expect(rep.getByRole("button", { name: "Reschedule" })).toHaveCount(0);
  await expect(manager.getByText("Assignment history (2)")).toBeVisible();
  await expect(manager.getByText("Callback · 5:00 pm")).toBeVisible();
});
