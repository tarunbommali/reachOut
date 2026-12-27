import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";

// Every scenario owns its business. Use the same cookies as the browser.
export async function business(
  page: Page,
  role: "owner" | "manager" | "staff",
) {
  const person = (name: string) => ({
    name,
    email: randomUUID() + "@example.com",
    password: randomUUID(),
  });
  const accounts = {
    owner: person("Anil Kumar"),
    manager: person("Meera Rao"),
    staff: person("Diya Patel"),
  };
  const signup = await page.request.post("/v1/auth/signup", {
    data: { ...accounts.owner, businessName: "reachOut" },
  });
  expect(signup.status()).toBe(201);
  const headers = { "x-csrf-token": (await signup.json()).csrfToken };
  const members = { manager: "", staff: "" };
  for (const key of ["manager", "staff"] as const) {
    const created = await page.request.post("/v1/team/members", {
      headers,
      data: { ...accounts[key], role: key.toUpperCase() },
    });
    expect(created.status()).toBe(201);
    members[key] = (await created.json()).membershipId;
  }
  const id = randomUUID();
  const employee = await page.request.post("/v1/employees", {
    headers,
    data: {
      id,
      hire: {
        name: "Farhan",
        role: "Accounts Recovery Agent",
        mode: "Instant",
        language: "English",
        natural: true,
        brief: "Help customers with account recovery.",
      },
    },
  });
  expect(employee.status()).toBe(200);
  async function login(key: keyof typeof accounts, target = page) {
    const { email, password } = accounts[key];
    const result = await target.request.post("/v1/auth/login", {
      data: { email, password },
    });
    expect(result.status()).toBe(200);
    return (await result.json()).csrfToken as string;
  }
  const csrf = await login(role);
  return {
    people: accounts,
    businessId: (await signup.json()).user.businessId,
    root: "/app/employees/" + id,
    login,
    members,
    csrf,
  };
}
import { phoneIdentity } from "../../packages/domain/src/leads/manual.js";
import { Client } from "pg";
import { seeds, testPhones } from "../fixtures/businesses.js";
type Credentials = { name: string; email: string; password: string };
let accounts = new Map<string, Credentials>();
export let ids: Record<string, string> = {};
export async function setup(
  page: Page,
  role: "owner" | "manager" | "staff" = "manager",
  both = false,
) {
  if (
    process.env.REACHOUT_DISPOSABLE_DB !== "true" ||
    !process.env.DATABASE_URL
  )
    throw Error("A disposable database is required.");
  const account = await business(page, role);
  accounts = new Map(Object.values(account.people).map((a) => [a.name, a]));
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const b = account.businessId;
    ids = { meera: account.members.manager, rep: account.members.staff };
    await db.query(
      "update memberships set backup_id=case when id=$2 then $3::text else $2::text end where business_id=$1 and id in ($2,$3)",
      [b, ids.meera, ids.rep],
    );
    for (const [k, name] of Object.entries({
      qa: "Isha Das",
      tara: "Tara Sen",
      nikhil: "Nikhil Roy",
      admin: "Neha Roy",
    })) {
      const id = randomUUID(),
        email = randomUUID() + "@example.com";
      // Use the same test password hash for this business's provisioned accounts.
      accounts.set(name, {
        name,
        email,
        password: account.people.staff.password,
      });
      await db.query(
        "insert into users(id,name,email,password_hash,is_platform_admin) select $1,$2,$3,password_hash,$4 from users where email=$5",
        [id, name, email, k === "admin", account.people.staff.email],
      );
      if (k === "admin") continue;
      ids[k] = randomUUID();
      await db.query(
        "insert into memberships(id,business_id,user_id,role,status,review_only) values ($1,$2,$3,'STAFF',$4,$5)",
        [ids[k], b, id, k === "qa" ? "active" : "deactivated", k === "qa"],
      );
    }
    await db.query(
      "insert into business_operations(business_id,offer,city,booking_date) values($1,'Weekend Excel','Hyderabad','2026-12-26')",
      [b],
    );
    for (const { id, name, note, assignedTo, ...detail } of structuredClone(
      seeds[0]!.contacts,
    )) {
      const phone = testPhones[id]!;
      detail.phoneId = phoneIdentity(b, phone).phoneId;
      if (id === "kavya" && both) detail.purposes = ["Demo", "Fees"];
      const lead = randomUUID();
      await db.query(
        "insert into business_leads(business_id,id,name,phone_last4) values($1,$2,$3,$4)",
        [b, lead, name, phone.slice(-4)],
      );
      await db.query(
        "insert into business_enquiries(business_id,id,lead_id,purpose,private_note,reference,assigned_member,details) values($1,$2,$3,$4,$5,$6,$7,$8)",
        [
          b,
          randomUUID(),
          lead,
          detail.purposes.join(", ") || "Enquiry",
          note,
          id,
          ids[assignedTo],
          detail,
        ],
      );
    }
  } finally {
    await db.end();
  }
  await page.goto("/app/dashboard");
  await expect(page.locator("aside strong")).toHaveText(
    account.people[role].name,
  );
  if (role === "manager")
    await expect(
      page.locator(".ui-summary-grid a").first().locator("strong"),
    ).toHaveText("3");
  return account;
}
export async function loginAs(page: Page, name: string) {
  const user = accounts.get(name)!;
  await page.goto("/login");
  await page.locator("#login-email").fill(user.email);
  await page.locator("#login-password").fill(user.password);
  const login = page.waitForResponse(
    (r) =>
      r.url().endsWith("/v1/auth/login") && r.request().method() === "POST",
  );
  await page.locator('button[type="submit"]').click();
  const response = await login;
  if (response.status() === 403) {
    await expect(
      page.getByRole("heading", { name: "Review invitation" }),
    ).toBeVisible();
    return;
  }
  expect(response.status()).toBe(200);
  await expect(page.locator("#sidebar strong")).toHaveText(name);
}
const secondaryPages = new WeakMap<Page, Page[]>();
export async function closeOtherPages(page: Page) {
  const pages = secondaryPages.get(page) ?? [];
  secondaryPages.delete(page);
  await Promise.all(pages.map((p) => p.close()));
}
export async function otherPage(page: Page) {
  const next = await page
    .context()
    .browser()!
    .newPage({ baseURL: new URL(page.url()).origin });
  secondaryPages.set(page, [...(secondaryPages.get(page) ?? []), next]);
  return next;
}
export async function signOut(page: Page) {
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.locator("#login-email")).toBeVisible();
}
