import { DatabaseSync } from "node:sqlite";
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import {
  Reject,
  type Command,
  type StopRecord,
  type BusinessState,
} from "@reachout/domain";

export type Intake = { record: StopRecord; command: Command; producer: string };
type Delivery = {
  id: string;
  lane: "source" | "dead";
  state: "visible" | "delayed" | "inflight";
};
type Entry = {
  position: number;
  digest: string;
  pending: boolean;
  receipt?: string;
  at: string | null;
  business: string;
  phone: string;
};
type Control = {
  environment: string;
  generation: number;
  high: number;
  registry: Record<string, Entry>;
  queue: Delivery[];
  baseline: Record<string, string[]>;
  uncertain: Record<string, string>;
  access: Record<string, number>;
  accessBusiness: Record<string, string>;
  leader?: string;
  until: number;
  sampled?: number;
  windowStart?: number;
  samples: number;
  ready: boolean;
  checking?: boolean;
  verified?: number;
};
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export const scope = (business: string, phone: string) =>
  digest(JSON.stringify([business, phone]));
export const operation = (c: Command) =>
  digest(JSON.stringify([c.businessId, c.actorId, c.key]));
const fail = () => {
  throw new Error("Independent evidence unavailable");
};
function close(c: Control) {
  c.generation++;
  c.samples = 0;
  delete c.sampled;
  delete c.windowStart;
  delete c.verified;
  c.ready = false;
}
export type Fault =
  | "journal"
  | "gate"
  | "queueRead"
  | "queueWrite"
  | "delete"
  | "producer"
  | "switch"
  | "primary"
  | "beforePublish"
  | "afterCommit";
export interface JournalOptions {
  directory?: string;
  environment?: string;
  initialize?: boolean;
  attach?: boolean;
  clock?: () => number;
}
export function journal(options: JournalOptions = {}) {
  const {
    directory,
    environment = randomUUID(),
    initialize = true,
    clock = Date.now,
  } = options;
  const faults = new Set<Fault>();
  const missing = new Set<number>();
  const location = (name: string) =>
    directory ? join(directory, name + ".sqlite") : ":memory:";
  if (directory && initialize)
    mkdirSync(directory, { recursive: true, mode: 0o700 });
  const available = (name: string) => !directory || existsSync(location(name));
  function open(name: string) {
    if (!initialize && !available(name)) fail();
    const db = new DatabaseSync(location(name));
    db.exec("pragma busy_timeout=150; pragma synchronous=FULL");
    return db;
  }
  // Local substitutes on distinct files. No handles are shared with PostgreSQL.
  if (
    !initialize &&
    ["control", "journal", "switch"].some((name) => !available(name))
  )
    fail();
  const witness = open("control"),
    log = open("journal"),
    external = open("switch");
  if (initialize) {
    witness.exec(
      "CREATE TABLE IF NOT EXISTS control(id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL)",
    );
    log.exec(
      "CREATE TABLE IF NOT EXISTS intake(position INTEGER PRIMARY KEY, environment TEXT NOT NULL, data TEXT NOT NULL); CREATE TRIGGER IF NOT EXISTS permanent BEFORE DELETE ON intake BEGIN SELECT RAISE(ABORT,'append only'); END; CREATE TRIGGER IF NOT EXISTS immutable BEFORE UPDATE ON intake BEGIN SELECT RAISE(ABORT,'append only'); END",
    );
    external.exec(
      "CREATE TABLE IF NOT EXISTS pause(id INTEGER PRIMARY KEY CHECK(id=1),engaged INTEGER NOT NULL); INSERT OR IGNORE INTO pause VALUES(1,1)",
    );
    witness.prepare("INSERT OR IGNORE INTO control VALUES(1,?)").run(
      JSON.stringify({
        environment,
        generation: 1,
        high: 0,
        registry: {},
        access: {},
        accessBusiness: {},
        baseline: {},
        uncertain: {},
        queue: [],
        until: 0,
        samples: 0,
        ready: false,
      }),
    );
  }
  function read(authorityOnly = false): Control {
    if ((!authorityOnly && faults.has("gate")) || !available("control")) fail();
    const c: Control = JSON.parse(
      String(
        witness.prepare("SELECT data FROM control WHERE id=1").get()?.data,
      ),
    );
    if (
      c.environment !== environment ||
      !c.baseline ||
      !c.access ||
      !c.accessBusiness ||
      !c.uncertain ||
      !Number.isSafeInteger(c.high) ||
      Object.keys(c.registry).length !== c.high ||
      !Number.isSafeInteger(c.generation) ||
      !Array.isArray(c.queue)
    )
      fail();
    return c;
  }
  function change<T>(fn: (c: Control) => T) {
    witness.exec("BEGIN IMMEDIATE");
    try {
      const c = read(),
        v = fn(c);
      witness
        .prepare("UPDATE control SET data=? WHERE id=1")
        .run(JSON.stringify(c));
      witness.exec("COMMIT");
      return v;
    } catch (error) {
      witness.exec("ROLLBACK");
      throw error;
    }
  }
  function pause(engaged = true) {
    if (faults.has("switch") || !available("switch")) fail();
    external
      .prepare("UPDATE pause SET engaged=? WHERE id=1")
      .run(Number(engaged));
  }
  function contain() {
    try {
      pause();
    } catch {
      /* Outbound work requires a working safety switch. */
    }
    try {
      change((c) => {
        close(c);
        c.checking = true;
      });
    } catch {
      /* Missing control itself prevents authorization. */
    }
  }
  function intake(entry: Entry): Intake {
    if (
      faults.has("journal") ||
      missing.has(entry.position) ||
      !available("journal")
    )
      fail();
    const row = log
      .prepare("SELECT * FROM intake WHERE position=?")
      .get(entry.position);
    if (
      !row ||
      row.environment !== environment ||
      digest(String(row.data)) !== entry.digest
    )
      fail();
    const value: Intake = JSON.parse(String(row?.data));
    if (
      operation(value.command) !== value.record.operationId ||
      scope(value.command.businessId, value.record.phoneId) !== entry.phone ||
      !value.producer
    )
      fail();
    return value;
  }
  function all(c = read()) {
    if (
      faults.has("journal") ||
      !available("journal") ||
      log.prepare("SELECT count(*) AS n FROM intake").get()?.n !== c.high
    )
      fail();
    return Object.entries(c.registry)
      .sort((a, b) => a[1].position - b[1].position)
      .map(([id, e], index) => {
        if (e.position !== index + 1) fail();
        const item = intake(e);
        if (item.record.operationId !== id) fail();
        return item;
      });
  }
  function capture(value: Intake) {
    const { record, command } = value;
    const id = record.operationId;
    // Register the barrier and ordered expectation before attempting the append.
    const entry = change((c) => {
      const existing = c.registry[id];
      if (existing) return existing;
      close(c);
      return (c.registry[id] = {
        position: ++c.high,
        digest: digest(JSON.stringify(value)),
        at: record.at,
        pending: true,
        business: command.businessId,
        phone: scope(command.businessId, record.phoneId),
      });
    });
    if (entry.phone !== scope(command.businessId, record.phoneId))
      throw new Reject(409, "Stop binding changed. Manager review required.");
    if (faults.has("journal") || !available("journal")) fail();
    value.record.at = entry.at;
    const encoded = JSON.stringify(value);
    if (entry.digest === digest(encoded))
      log
        .prepare("INSERT OR IGNORE INTO intake VALUES(?,?,?)")
        .run(entry.position, environment, encoded);
    const saved = intake(entry);
    if (
      JSON.stringify(saved.command.action) !== JSON.stringify(command.action) ||
      (saved.command.generation ?? 0) !== (command.generation ?? 0)
    )
      throw new Reject(
        409,
        "This request key already identifies a different change.",
      );
    return saved;
  }
  function enqueue(id: string) {
    return change((c) => {
      close(c);
      const entry = c.registry[id];
      if (!entry || faults.has("queueWrite") || faults.has("producer")) fail();
      intake(entry!);
      entry!.pending = true;
      if (!c.queue.some((d) => d.id === id))
        c.queue.push({ id, lane: "source", state: "visible" });
    });
  }
  function finish(id: string, receipt: string) {
    change((c) => {
      const e = c.registry[id]!;
      intake(e);
      if (e.receipt && e.receipt !== receipt) fail();
      if (c.queue.some((d) => d.id === id)) {
        if (
          faults.has("queueRead") ||
          faults.has("delete") ||
          c.queue.some(
            (d) => d.id === id && (d.state !== "visible" || d.lane === "dead"),
          )
        )
          fail();
        c.queue = c.queue.filter((d) => d.id !== id);
      }
      e.receipt = receipt;
      e.pending = false;
    });
  }
  function remember(state: BusinessState) {
    if (!state.team) return;
    change((c) => {
      for (const m of state.team!.members) {
        const key = scope(state.company.id, m.id);
        if (m.generation > (c.access[key] ?? 0)) {
          c.access[key] = m.generation;
          c.accessBusiness[key] = state.company.id;
          close(c);
        }
      }
    });
  }
  function healthy(c: Control) {
    if (
      faults.size ||
      missing.size ||
      !available("journal") ||
      !available("switch") ||
      c.queue.length ||
      Object.values(c.registry).some((e) => e.pending || !e.receipt)
    )
      return false;
    all(c);
    return true;
  }
  function overlay(state: BusinessState, partial = false) {
    const c = read(true);
    const b = state.company.id;
    let issue = faults.has("gate");
    for (const m of state.team?.members ?? []) {
      if (m.generation < (c.access[scope(b, m.id)] ?? 0)) {
        m.active = false;
        issue = true;
      }
    }
    const holds: NonNullable<BusinessState["holds"]> = [];
    for (const s of state.stops ?? []) {
      if (s.source !== "existing" && !c.registry[s.operationId]) {
        holds.push({ ...s, state: "unconfirmed" });
        issue = true;
      }
    }
    for (const [id, e] of Object.entries(c.registry)) {
      if (e.business !== b) continue;
      if (
        partial &&
        !state.contacts.some((p) => scope(b, p.phoneId) === e.phone)
      )
        continue;
      const saved = state.stops?.find((s) => s.operationId === id);
      try {
        const { record } = intake(e);
        if (
          e.pending ||
          !saved ||
          saved.phoneId !== record.phoneId ||
          !e.receipt
        ) {
          const uncertain =
            !c.queue.some((d) => d.id === id) &&
            (!e.receipt || (!!saved && saved.phoneId !== record.phoneId));
          issue ||= uncertain;
          holds.push({
            ...record,
            state: uncertain ? "unconfirmed" : "pending",
          });
        }
      } catch {
        issue = true;
        const p = state.contacts.find((p) => scope(b, p.phoneId) === e.phone);
        if (saved || p)
          holds.push({
            ...(saved ?? {
              operationId: id,
              phoneId: p!.phoneId,
              number: p!.number,
              source: "staff",
              at: null,
            }),
            state: "unconfirmed",
          });
      }
    }
    if (holds.length) state.holds = holds;
    if (issue || holds.length || c.leader || c.checking)
      state.recovery = {
        state:
          issue || c.queue.some((d) => d.lane === "dead")
            ? "review"
            : holds.length ||
                !c.ready ||
                c.until <= clock() ||
                clock() - (c.sampled ?? 0) > 30000
              ? "checking"
              : "verified",
        ...(c.verified
          ? { checkedAt: new Date(c.verified).toISOString() }
          : {}),
      };
  }
  function lead() {
    return change((c) => {
      if (c.leader && c.until > clock()) throw new Error("Coordinator busy");
      close(c);
      c.leader = randomUUID();
      c.until = clock() + 60000;
      return c.leader;
    });
  }
  function sample(leader: string, generation: number) {
    const now = clock();
    return change((c) => {
      if (
        !leader ||
        c.leader !== leader ||
        c.until <= now ||
        generation !== c.generation ||
        !healthy(c)
      ) {
        close(c);
        return false;
      }
      c.until = now + 60000;
      if (
        c.sampled !== undefined &&
        (now < c.sampled || now - c.sampled > 30000)
      )
        close(c);
      // Track freshness independently of elapsed quiet time. Faster polls
      // tolerate timer jitter but cannot shorten the three-minute window.
      c.windowStart ??= now;
      c.sampled = now;
      c.samples++;
      c.ready = c.samples >= 7 && now - c.windowStart >= 180000;
      if (c.ready) c.checking = false;
      if (c.ready) c.verified = now;
      return c.ready;
    });
  }
  function allowed(c: Control, generation: number) {
    return (
      healthy(c) &&
      c.ready &&
      c.generation === generation &&
      c.until > clock() &&
      c.sampled !== undefined &&
      clock() >= c.sampled &&
      clock() - c.sampled <= 30000 &&
      external.prepare("select engaged from pause where id=1").get()
        ?.engaged === 0
    );
  }
  function reserveAttempt(generation: number, phone: string, attempt: string) {
    return change((c) => {
      if (!allowed(c, generation) || c.uncertain[phone]) return false;
      // Reserve an uncertain attempt once, serialized with stop registration.
      c.uncertain[phone] = attempt;
      return true;
    });
  }
  function permit(generation: number) {
    try {
      const c = read();
      if (
        !healthy(c) ||
        (c.ready &&
          (c.until <= clock() ||
            c.sampled === undefined ||
            clock() < c.sampled ||
            clock() - c.sampled > 30000))
      ) {
        contain();
        return false;
      }
      return allowed(c, generation);
    } catch {
      contain();
      return false;
    }
  }
  function checkpoint(states: BusinessState[]) {
    change((c) => {
      for (const state of states) {
        const b = state.company.id;
        c.baseline[b] ??=
          state.stops
            ?.filter((s) => s.source === "existing")
            .map((s) => scope(b, s.phoneId)) ?? [];
        for (const m of state.team?.members ?? []) {
          const key = scope(b, m.id);
          c.access[key] ??= m.generation;
          c.accessBusiness[key] = b;
        }
      }
    });
  }
  // An attached primary may have been restored behind our last verification.
  // Revoke the shared lease and pause before exposing any worker or reader.
  // Keep all pending positions, deliveries and access floors intact.
  try {
    if (options.attach) {
      // A worker joining an existing API must respect its active lease.
      read();
    } else {
      change((c) => {
        close(c);
        if (c.high > 0) c.checking = true;
        delete c.leader;
        c.until = 0;
      });
      pause();
    }
  } catch (error) {
    log.close();
    external.close();
    witness.close();
    throw error;
  }
  return {
    environment,
    clock,
    read,
    all,
    change,
    capture,
    finish,
    enqueue,
    remember,
    overlay,
    lead,
    sample,
    permit,
    pause,
    contain,
    faults,
    missing,
    checkpoint,
    reserveAttempt,
    close() {
      log.close();
      external.close();
      witness.close();
    },
  };
}
export type Journal = ReturnType<typeof journal>;
