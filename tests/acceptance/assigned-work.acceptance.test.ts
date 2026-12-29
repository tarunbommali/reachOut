import { fixtureMember } from "../helpers/fixture-member.mjs";
import { postgresWork } from "../../backend/db/src/assigned-work.js";
import { randomUUID } from "node:crypto";
import { it, expect } from "vitest";
import { buildServer } from "../../backend/api/src/server.js";
import { createPostgresTestAuth } from "../helpers/postgres-test-db.js";

it("F13.4 protects every signed-in callback view, including retries and open sessions", async () => {
  const { auth, close, pool, pg } = await createPostgresTestAuth();
  const app = await buildServer(
    { auth, work: postgresWork(pool), close },
    {
      tokenSecret: randomUUID(),
      cookieSecure: false,
    },
  );
  type Headers = Record<string, string>;
  async function send(
    headers: Headers,
    path: string,
    status = 200,
    method: "GET" | "POST" | "PATCH" = "GET",
    payload?: object,
    key: string = randomUUID(),
  ) {
    const result = await app.inject({
      method,
      url: "/v1/" + path,
      headers: { ...headers, "idempotency-key": key },
      payload,
    });
    expect(result.statusCode, path).toBe(status);
    return result;
  }
  let businessId: string;
  async function session(
    name: string,
    owner?: Headers,
    role?: "MANAGER" | "STAFF",
  ) {
    const login = {
      email: randomUUID() + "@example.com",
      password: randomUUID(),
    };
    const member = owner
      ? await fixtureMember(pg, businessId, { ...login, name }, role!)
      : null;
    const response = owner
      ? await send({}, "auth/login", 200, "POST", login)
      : await send({}, "auth/signup", 201, "POST", {
          ...login,
          name,
          businessName: "Callback business",
        });
    if (!owner && name === "Owner")
      businessId = response.json().user.businessId;
    return {
      login,
      id: member?.membershipId,
      headers: {
        cookie: response.cookies.map((c) => c.name + "=" + c.value).join("; "),
        "x-csrf-token": response.json().csrfToken,
      },
    };
  }
  try {
    const { headers: owner } = await session("Owner");
    const manager = await session("Meera Rao", owner, "MANAGER");
    const staff = await session("Diya Patel", owner, "STAFF");
    const { headers: other } = await session("Other Owner");
    const data = {
      assigneeId: manager.id,
      name: "Kavya Reddy",
      privateNote: "Private marker",
      phoneLast4: "1642",
      purpose: "Course enquiry",
      dueAt: "2027-04-03T11:30:00.000Z",
    };
    const createKey = randomUUID();
    const create = () =>
      send(manager.headers, "tasks", 201, "POST", data, createKey);
    const { id } = (await create()).json();
    expect((await create()).json()).toEqual({ id, version: 1 });
    const task = "tasks/" + id;
    const first = (await send(manager.headers, task)).json();
    expect(first.privateNote).toBe(data.privateNote);
    expect(first.number).toBe("•••• 1642");
    const details = [
      task,
      "leads/" + first.leadId,
      "enquiries/" + first.enquiryId,
      "enquiries/" + first.enquiryId + "/timeline",
    ];
    const lists = ["dashboard", "tasks", "leads"];
    async function denied(headers: Headers) {
      for (const view of details) {
        const result = await send(headers, view, 404);
        expect(result.body).not.toMatch(/Kavya|marker|Shift change/);
      }
      for (const view of lists)
        expect((await send(headers, view)).json()).toEqual([]);
    }
    await denied(other);
    await denied(staff.headers);
    const transfer = {
      assigneeId: staff.id,
      expected_version: 1,
      reason: "Shift change",
    };
    await send(staff.headers, task, 403, "PATCH", transfer);
    await send(
      { cookie: manager.headers.cookie },
      task,
      403,
      "PATCH",
      transfer,
    );
    await send(other, task, 404, "PATCH", transfer);
    const key = randomUUID();
    const assign = () =>
      send(manager.headers, task, 200, "PATCH", transfer, key);
    const [a, b] = await Promise.all([assign(), assign()]);
    expect(a.json()).toEqual({ id, version: 2 });
    expect(b.json()).toEqual(a.json());
    const back = {
      assigneeId: manager.id,
      expected_version: 2,
      reason: "Language support",
    };
    await send(manager.headers, task, 409, "PATCH", back, key);
    await send(manager.headers, task, 409, "PATCH", {
      ...back,
      expected_version: 1,
    });
    for (const view of [...lists, ...details]) {
      const result = await send(staff.headers, view);
      expect(result.body).not.toMatch(
        /Meera|Shift change|marker|privateNote|backup|transfers|assignees|fromId|actorId|request_key/,
      );
      if (view.endsWith("timeline"))
        expect(result.json()[0].label).toBe("Assignment changed");
      else expect(result.body).toContain(data.dueAt);
    }
    await send(staff.headers, task + "/history", 403);
    await send(manager.headers, task, 200, "PATCH", back);
    await denied(staff.headers);
    expect(
      (await send(manager.headers, task + "/history")).json(),
    ).toHaveLength(2);
    await send(manager.headers, task, 200, "PATCH", {
      ...transfer,
      expected_version: 3,
    });
    // TC-F01.3-01 Revocation must outlive reactivation.
    const prior = (await send(owner, task + "/history")).json();
    expect(prior).toHaveLength(3);
    await send(owner, "team/members/" + staff.id, 409, "PATCH", {
      version: 5,
      reason: "Staff departure",
      status: "deactivated",
    });
    expect((await send(staff.headers, task)).json().version).toBe(4);
    const successor = await session("Next Agent", owner, "STAFF");
    await send(owner, "team/members/" + staff.id, 200, "PATCH", {
      version: 5,
      reason: "Staff departure",
      successorId: successor.id,
      status: "deactivated",
    });
    await send({}, task, 401);
    await send(staff.headers, task, 403);
    expect((await send(successor.headers, task)).json()).toMatchObject({
      version: 5,
      dueAt: data.dueAt,
      owner: "Next Agent",
    });
    await send(owner, "team/members/" + staff.id, 200, "PATCH", {
      version: 6,
      reason: "Temporary cover",
      status: "active",
    });
    await send(staff.headers, task, 403);
    await send(staff.headers, "auth/refresh", 401, "POST");
    async function fresh(credentials: typeof staff.login) {
      const login = await send({}, "auth/login", 200, "POST", credentials);
      return {
        cookie: login.cookies.map((c) => c.name + "=" + c.value).join("; "),
        "x-csrf-token": login.json().csrfToken,
      };
    }
    await denied(await fresh(staff.login));
    await send(owner, "team/members/" + manager.id, 200, "PATCH", {
      version: 7,
      reason: "Responsibilities changed",
      role: "STAFF",
    });
    await send(manager.headers, task, 403, "PATCH", transfer, key);
    await send(manager.headers, task, 403);
    await denied(await fresh(manager.login));
    const after = (await send(owner, task + "/history")).json();
    expect(after).toHaveLength(4);
    expect(after.slice(0, 3)).toEqual(prior);
    expect(after[3]).toMatchObject({
      from: "Diya Patel",
      to: "Next Agent",
      reason: "Staff coverage",
    });
  } finally {
    await app.close();
  }
}, 60000);
