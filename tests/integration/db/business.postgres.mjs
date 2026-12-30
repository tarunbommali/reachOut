import { fixtureMember } from "../../helpers/fixture-member.mjs";
import { randomUUID } from "node:crypto";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { parseSettings } from "@reachout/config";
import { openWorker, openApplicationStore } from "@reachout/db";
import { buildServer } from "../../../backend/api/dist/server.js";
import pg from "pg";

const cfg = parseSettings(process.env);
assert.equal(
  process.env.REACHOUT_DISPOSABLE_DB,
  "true",
  "Use a disposable database",
);
assert.ok(cfg.DATABASE_URL);
cfg.STOP_EVIDENCE_DIR = await mkdtemp(join(tmpdir(), "reachout-business-"));
const db = new pg.Client({ connectionString: cfg.DATABASE_URL });
await db.connect();
let app, urlBase;
const tokenSecret = randomUUID();
async function start() {
  app = await buildServer(await openApplicationStore(cfg), {
    tokenSecret,
    cookieSecure: false,
  });
  urlBase = (await app.listen({ host: "127.0.0.1", port: 0 })) + "/v1/";
}
async function stop() {
  await app?.close();
  app = undefined;
}

try {
  await start();
  const request = async (
    who,
    path,
    method = "GET",
    body,
    code = 200,
    key = randomUUID(),
  ) => {
    const r = await fetch(urlBase + path, {
      method,
      headers: {
        origin: "http://127.0.0.1:5173",
        ...(who.cookie ? { cookie: who.cookie, "x-csrf-token": who.csrf } : {}),
        ...(body
          ? { "content-type": "application/json", "idempotency-key": key }
          : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    const v = await r.json();
    if (r.status !== code)
      throw Error(
        method +
          " " +
          path +
          " wanted " +
          code +
          " got " +
          r.status +
          " " +
          v.message,
      );
    if (v.csrfToken) {
      who.cookie = r.headers
        .getSetCookie()
        .map((c) => c.split(";")[0])
        .join("; ");
      who.csrf = v.csrfToken;
    }
    return v;
  };
  const make = (name) => ({
    name,
    email: randomUUID() + "@example.com",
    password: randomUUID(),
  });
  const a = make("Primary Owner"),
    m = make("Meera Rao"),
    s = make("Diya Patel"),
    b = make("Other Owner");
  const signup = async (w) =>
    request(
      w,
      "auth/signup",
      "POST",
      {
        name: w.name,
        email: w.email,
        password: w.password,
        businessName: "Private " + w.name,
      },
      201,
    );
  const login = async (w) => {
    delete w.cookie;
    await request(w, "auth/login", "POST", {
      email: w.email,
      password: w.password,
    });
  };
  const add = (w, role) => fixtureMember(db, biz, w, role);
  const biz = (await signup(a)).user.businessId;
  const manager = await add(m, "MANAGER"),
    staff = await add(s, "STAFF");
  await login(m);
  await login(s);
  await signup(b);
  const employeeId = randomUUID();
  const draft = await request(m, "employees", "POST", {
    id: employeeId,
    hire: {
      name: "Aruna",
      role: "Advisor",
      mode: "Instant",
      language: "Telugu",
      natural: true,
      brief: "Confirm requested visits.",
    },
  });
  assert.equal(draft.id, employeeId);
  assert.deepEqual(await request(b, "employees"), []);
  await request(s, "employees", "GET", undefined, 403);
  console.log("PASS owner signup, manager and staff login, separate business");
  // Exercise the signed-in product routes under the concurrent reads a new tab
  // makes. There is deliberately no retry in this test or its HTTP client.
  const paths = [
    "auth/me",
    "leads",
    "tasks",
    "dashboard",
    "enquiries",
    "leads/context",
    "team/members",
    "employees",
  ];
  for (let repeat = 0; repeat < 5; repeat++) {
    await Promise.all(paths.map((path) => request(m, path)));
  }
  console.log("PASS 40 parallel dashboard, lead, employee and team reads");
  const leadData = {
    name: "Private Enquiry",
    phone: "+919845678912",
    language: "Hindi",
    objective: "Fees",
  };
  const review = await request(m, "leads/preview", "POST", leadData);
  assert.equal(review.matches.length, 0);
  const newLead = {
    ...leadData,
    version: review.version,
    decision: "new",
    reviewedIds: [],
  };
  const leadKey = randomUUID();
  const createdLead = await request(m, "leads", "POST", newLead, 201, leadKey);
  assert.deepEqual(
    await request(m, "leads", "POST", newLead, 201, leadKey),
    createdLead,
  );
  const detailPath = "leads/records/" + createdLead.contactId;
  await request(s, detailPath, "GET", undefined, 404);
  await request(b, detailPath, "GET", undefined, 404);
  await request(s, "leads/preview", "POST", leadData, 403);
  assert.equal((await request(m, detailPath)).contacts[0].name, leadData.name);
  console.log(
    "PASS authenticated lead preview, create, replay, privacy and business scope",
  );
  const seed = {
    name: "Kavya Reddy",
    phoneLast4: "1642",
    privateNote: "Restricted note",
    purpose: "Course enquiry",
    dueAt: "2027-04-03T11:30:00.000Z",
    assigneeId: manager.membershipId,
  };
  const k = randomUUID();
  const t = await request(m, "tasks", "POST", seed, 201, k);
  assert.deepEqual(await request(m, "tasks", "POST", seed, 201, k), t);
  const path = "tasks/" + t.id;
  const old = await request(m, path);
  assert.equal(old.privateNote, seed.privateNote);
  const lead = "leads/" + old.leadId,
    enquiry = "enquiries/" + old.enquiryId;
  const details = [path, lead, enquiry, enquiry + "/timeline"];
  const noAccess = async (w) => {
    for (const p of details) await request(w, p, "GET", undefined, 404);
    for (const p of ["dashboard", "leads", "tasks"])
      assert.deepEqual(await request(w, p), []);
  };
  await noAccess(s);
  await noAccess(b);
  const transfer = {
    assigneeId: staff.membershipId,
    reason: "Shift change",
    expected_version: 1,
  };
  const key = randomUUID();
  const patch = (who, data, code, k) =>
    request(who, path, "PATCH", data, code, k);
  await patch(b, transfer, 404);
  await patch(m, { ...transfer, assigneeId: "inactive" }, 409);
  await patch(s, transfer, 403);
  const receipts = await Promise.all([
    patch(m, transfer, 200, key),
    patch(m, transfer, 200, key),
  ]);
  assert.deepEqual(receipts[0], receipts[1]);
  assert.equal(receipts[0].version, 2);
  await patch(m, { ...transfer, assigneeId: manager.membershipId }, 409);
  const checkStaff = async () => {
    for (const p of ["dashboard", "tasks", "leads", ...details]) {
      const data = await request(s, p);
      assert(
        !/Meera|Shift change|Restricted note|privateNote|backup|transfers|assignees|fromId|actorId/.test(
          JSON.stringify(data),
        ),
        p + " private data",
      );
      if (!p.endsWith("timeline"))
        assert.equal((Array.isArray(data) ? data[0] : data).dueAt, seed.dueAt);
      else assert.equal(data[0].label, "Assignment changed");
    }
    await request(s, path + "/history", "GET", undefined, 403);
    await patch(
      s,
      { ...transfer, expected_version: 2, assigneeId: manager.membershipId },
      403,
    );
  };
  await checkStaff();
  await noAccess(b);
  console.log(
    "PASS creation, concurrent retry, stale version, staff views, change denial and tenant isolation",
  );
  await stop();
  await start();
  await login(m);
  await login(s);
  await login(a);
  await checkStaff();
  assert.equal((await request(m, detailPath)).contacts[0].name, leadData.name);
  assert.deepEqual(await request(a, "employees"), [draft]);
  assert.equal((await request(m, path)).privateNote, seed.privateNote);
  assert.equal((await request(m, path + "/history")).length, 1);
  await patch(m, transfer, 200, key);
  const back = {
    assigneeId: manager.membershipId,
    expected_version: 2,
    reason: "Specialist review",
  };
  await patch(m, back, 200);
  await noAccess(s);
  await login(s);
  await noAccess(s);
  assert.equal((await request(m, path + "/history")).length, 2);
  console.log(
    "PASS restart, fresh login, reassignment back, revoked detail/list after login, both audit events",
  );
  await patch(m, { ...transfer, expected_version: 3 }, 200);
  const eventCount = async () =>
    (
      await db.query(
        "SELECT count(*)::int AS n FROM task_assignment_events WHERE business_id=$1",
        [biz],
      )
    ).rows[0].n;
  assert.equal(await eventCount(), 4);
  const next = make("Backup Rep");
  const backup = await add(next, "STAFF");
  const accessVersion = async () => (await request(a, "team/access")).version;
  await login(next);
  await request(
    a,
    "team/members/" + staff.membershipId,
    "PATCH",
    {
      version: await accessVersion(),
      reason: "Staff departure",
      status: "deactivated",
    },
    409,
  );
  await checkStaff();
  await request(a, "team/members/" + staff.membershipId, "PATCH", {
    version: await accessVersion(),
    reason: "Staff departure",
    successorId: backup.membershipId,
    status: "deactivated",
  });
  await request({}, path, "GET", undefined, 401);
  await request(s, path, "GET", undefined, 403);
  assert.equal((await request(next, path)).dueAt, seed.dueAt);
  await request(a, "team/members/" + manager.membershipId, "PATCH", {
    version: await accessVersion(),
    reason: "Responsibilities changed",
    role: "STAFF",
  });
  await patch(m, transfer, 403, key);
  await request(m, path, "GET", undefined, 403);
  await login(m);
  await request(m, path, "GET", undefined, 404);
  const reviewIds = Array.from({ length: 102 }, () => randomUUID());
  let now = Date.now();
  const worker = openWorker(cfg, () => now);
  try {
    const api = await openApplicationStore(cfg);
    const standby = openWorker(cfg, () => now);
    try {
      const { recovery, storage } = api.operations;
      const before = await storage.read(biz);
      recovery.ledger.checkpoint([before]);
      const key = randomUUID();
      const target = before.contacts.find(
        (c) => c.id === createdLead.contactId,
      );
      assert.ok(target);
      assert.equal(target.stopped, false);
      const enqueue = () =>
        recovery.emergency(biz, target.phoneId, target.number, key);
      enqueue();
      // Independent readers can keep the business row locked for share.
      await db.query("BEGIN");
      try {
        await db.query("SELECT id FROM businesses WHERE id=$1 FOR SHARE", [
          biz,
        ]);
        assert.equal(await worker.recover(), "checking");
      } finally {
        await db.query("ROLLBACK");
      }
      assert.equal(await standby.recover(), "standby");
      enqueue();
      assert.equal(await worker.recover(), "checking");
      const after = await storage.read(biz);
      assert.equal(after.version, before.version + 1);
      assert.equal(
        after.contacts.find((c) => c.id === target.id).stopped,
        true,
      );
      assert.equal(
        after.stops.filter((s) => s.phoneId === target.phoneId).length,
        1,
      );
      assert.equal(recovery.ledger.read().queue.length, 0);
      for (let i = 1; i <= 12; i++) {
        now += 15001;
        assert.equal(
          await worker.recover(),
          i === 12 ? "verified" : "checking",
        );
      }
      assert.equal(
        recovery.ledger.permit(recovery.ledger.read().generation),
        false,
      );
      console.log(
        "PASS emergency stop replay, standby, quiet window and independent pause",
      );
    } finally {
      await standby.close();
      await api.close();
    }
    await db.query(
      `INSERT INTO import_reviews (business_id,actor_id,id,expires_at,review)
      SELECT m.business_id,m.id,review.id,now() + CASE WHEN review.pos=102 THEN interval '1 hour' ELSE interval '-1 hour' END,'{}'
      FROM memberships m CROSS JOIN unnest($2::uuid[]) WITH ORDINALITY AS review(id,pos)
      WHERE m.business_id=$1 AND m.role='OWNER'`,
      [biz, reviewIds],
    );
    assert.equal(await worker.tick(), 100);
    assert.equal(await worker.tick(), 1);
    assert.equal(await worker.tick(), 0);
    const remaining = await db.query(
      "SELECT id FROM import_reviews WHERE business_id=$1 AND id=ANY($2::uuid[])",
      [biz, reviewIds],
    );
    assert.deepEqual(remaining.rows, [{ id: reviewIds.at(-1) }]);
    console.log(
      "PASS bounded import review cleanup preserves the active review",
    );
  } finally {
    await worker.close();
  }
  const counts = (
    await db.query(
      "SELECT (select count(*)::int from business_tasks where business_id=$1) as tasks,(select count(*)::int from task_assignment_events where business_id=$1) as events, (select count(*)::int from pg_tables where schemaname=current_schema() and (tablename like 'simulation_%' or tablename in ('mock_attempts','workspace_users','reachout_migrations'))) as demo",
      [biz],
    )
  ).rows[0];
  assert.deepEqual(counts, { tasks: 1, events: 5, demo: 0 });
  assert.equal((await request(a, path + "/history")).length, 4);
  // TC-F06.3-01
  const rolling = await request(
    a,
    "tasks",
    "POST",
    { ...seed, name: "Seven handoffs" },
    201,
  );
  const p = "tasks/" + rolling.id;
  const changes = Array.from({ length: 7 }, (_, i) => ({
    data: {
      ...transfer,
      expected_version: i + 1,
      assigneeId: i % 2 ? manager.membershipId : backup.membershipId,
    },
    key: randomUUID(),
  }));
  for (const { data, key } of changes) {
    assert.deepEqual(await request(a, p, "PATCH", data, 200, key), {
      id: rolling.id,
      version: data.expected_version + 1,
    });
  }
  // Two distinct requests compete for one version, independently of retry deduplication.
  const third = await add(make("Third Representative"), "STAFF");
  const rival = await request(
    a,
    "tasks",
    "POST",
    { ...seed, name: "Competing transfers" },
    201,
  );
  const racePath = "tasks/" + rival.id;
  const results = await Promise.all(
    [backup.membershipId, third.membershipId].map(async (assigneeId) => {
      const key = randomUUID();
      const data = { ...transfer, assigneeId };
      const response = await fetch(urlBase + racePath, {
        method: "PATCH",
        headers: {
          origin: "http://127.0.0.1:5173",
          cookie: a.cookie,
          "x-csrf-token": a.csrf,
          "content-type": "application/json",
          "idempotency-key": key,
        },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(10000),
      });
      return {
        data,
        key,
        status: response.status,
        body: await response.json(),
      };
    }),
  );
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  const winner = results.find((r) => r.status === 200);
  assert.deepEqual(winner.body, { id: rival.id, version: 2 });
  const winningHistory = await request(a, racePath + "/history");
  assert.equal(winningHistory.length, 1);
  assert.equal(
    winningHistory[0].to,
    winner.data.assigneeId === backup.membershipId
      ? next.name
      : "Third Representative",
  );
  const history = await request(a, p + "/history");
  assert.equal(history.length, 7);
  await stop();
  await start();
  await login(a);
  await login(m);
  await login(next);
  for (const { data, key } of changes)
    assert.deepEqual(await request(a, p, "PATCH", data, 200, key), {
      id: rolling.id,
      version: data.expected_version + 1,
    });
  assert.deepEqual(
    await request(a, racePath, "PATCH", winner.data, 200, winner.key),
    winner.body,
  );
  assert.deepEqual(await request(a, racePath + "/history"), winningHistory);
  assert.equal((await request(a, racePath)).dueAt, seed.dueAt);
  console.log(
    "PASS two concurrent transfers, one winner, one conflict, one event after restart",
  );
  assert.deepEqual(await request(a, p + "/history"), history);
  assert.equal((await request(next, p)).dueAt, seed.dueAt);
  assert.equal((await request(next, p)).version, 8);
  await request(m, p, "GET", undefined, 404);
  await request(s, path, "GET", undefined, 403);
  assert.equal(
    (await request(a, path + "/history")).at(-1).reason,
    "Staff coverage",
  );
  console.log(
    "PASS seven transfers, restart, replay, coverage and former assignee denial",
  );
  console.log(
    "PASS deactivation, downgrade, replay denied and event count",
    counts,
  );
} finally {
  await stop();
  await db.end();
}
