import { createHmac, randomBytes } from "node:crypto";
import {
  Account,
  Stage,
  type PipelineQuery,
  type PipelineRow,
  type PipelinePage,
  type Timeline,
  type Workspace,
} from "@reachout/contracts";
import {
  Reject,
  type Person,
  type Store,
  type Member,
  type BusinessState,
  type LeadScope,
} from "../model.js";
import { businessOf, visible, canManage } from "../identity/index.js";
import { contactView } from "./contact-view.js";
import { current, roster } from "../identity/membership.js";
import { importOwners } from "./import.js";
import { protection } from "./index.js";

// Both adapters use this priority. Calendar status and restrictions are
// independent facts, even when the primary stage requires a human review.
export const stageOrder = [
  ["conflict", "unknown"],
  ["held", "pending"],
  ["confirmed", "booked"],
  ["review", "review"],
  ["timed", "callback"],
  ["ended", "cancelled"],
] as const;
function row(state: BusinessState, p: Person): PipelineRow {
  const restriction = protection(state, p, false)?.state;
  const conflict =
    (p.booking === "none" && !!p.slot) ||
    (p.booking === "pending" &&
      (!p.slot || !["open", "stopped"].includes(p.status))) ||
    (p.booking === "confirmed" &&
      ["new", "help", "reviewed"].includes(p.status)) ||
    (p.status === "new" && !!p.time);
  const facts = {
    conflict,
    held: p.booking === "pending",
    confirmed: p.booking === "confirmed",
    review:
      ["help", "reviewed"].includes(p.status) ||
      (p.status === "new" && !!p.enquiry),
    timed:
      p.status === "open" && !!p.time && !restriction && p.purposes.length > 0,
    ended:
      p.status === "cancelled" ||
      (p.status === "stopped" && !!p.time && restriction === "confirmed"),
  };
  const stage = stageOrder.find(([key]) => facts[key])?.[1] ?? "unknown";
  const nextStep = {
    pending: "Review hold",
    booked: "Attendance pending",
    review:
      p.status === "help"
        ? "Review request"
        : p.status === "reviewed"
          ? "In review"
          : "Review enquiry",
    callback: "Review callback",
    cancelled: "No callback scheduled",
    unknown: conflict
      ? "Check conflicting records"
      : restriction
        ? "Do not call"
        : "Stage information missing",
  }[stage];
  return {
    id: p.id,
    name: p.name,
    number: p.number,
    owner: p.owner || "Owner unavailable",
    offer: p.enquiry?.offer ?? state.company.offer,
    objective:
      p.enquiry?.objective ?? (p.purposes.join(" + ") || "Not recorded"),
    stage,
    nextStep,
    restriction,
    due:
      stage === "callback"
        ? p.time
        : stage === "review"
          ? (p.reviewDue ?? null)
          : null,
    booking: p.booking,
    slot: p.slot,
  };
}
const unavailable = () => new Reject(404, "These results are unavailable.");
const signingKey = randomBytes(32);
function seal(value: string) {
  return createHmac("sha256", signingKey).update(value).digest("base64url");
}
function anchor(p: Person) {
  return {
    at: p.enquiry?.createdAt ?? null,
    id: p.enquiry?.id ?? "contact-" + p.id,
  };
}
function compare(a: Person, b: Person) {
  const x = anchor(a),
    y = anchor(b);
  return (
    (x.at && y.at
      ? Date.parse(y.at) - Date.parse(x.at)
      : Number(!!y.at) - Number(!!x.at)) ||
    (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)
  );
}
function timeline(
  state: BusinessState,
  p: Person,
  manage: boolean,
  page: number,
  transferCount?: number,
): Timeline {
  const e = p.enquiry;
  const offset = page * 50;
  const events: Timeline["events"] = [];
  for (const t of p.transfers ?? [])
    events.push({
      at: t.at,
      label: manage ? "Reassigned to " + t.to : "Assignment changed",
    });
  if (e) {
    events.push({
      at: e.createdAt,
      label: e.source === "csv" ? "Enquiry imported" : "Enquiry created",
    });
    if (manage)
      events.push({ at: e.createdAt, label: "Assigned to " + e.originalOwner });
    if (manage && e.source === "csv")
      events.push({
        at: null,
        date: e.acquisition.dateObtained,
        label: "Source obtained",
      });
  }
  const extra = events.length - (p.transfers?.length ?? 0);
  // Transfers are append-only, their stored ordinal breaks equal-time ties.
  const ordered = events
    .map((event, index) => ({ event, index }))
    .sort(
      (a, b) =>
        (a.event.at && b.event.at
          ? Date.parse(b.event.at) - Date.parse(a.event.at)
          : Number(!!b.event.at) - Number(!!a.event.at)) || a.index - b.index,
    );
  const skipped =
    transferCount === undefined
      ? 0
      : Math.min(transferCount, Math.max(0, offset - 3));
  const start = offset - skipped;
  return {
    summary: row(state, p),
    source: e?.source ?? "unknown",
    ...(manage && e
      ? {
          originalOwner: e.originalOwner,
          ...(e.source === "csv"
            ? {
                sourceLabel: e.acquisition.sourceId,
                purpose: e.acquisition.purpose,
              }
            : {}),
        }
      : {}),
    events: ordered.slice(start, start + 50).map((x) => x.event),
    more: (transferCount ?? p.transfers?.length ?? 0) + extra > offset + 50,
  };
}
export function pipeline(store: Store, directory: Member[]) {
  async function load(scope: LeadScope) {
    const id = businessOf(scope.actor);
    const slice = await store.readLeads!(id, scope);
    current(slice.state, scope.actor);
    if (!canManage(scope.actor) && scope.actor.role !== "representative")
      throw new Reject(403, "Enquiries unavailable.");
    return slice;
  }
  async function list(actor: Member, q: PipelineQuery): Promise<PipelinePage> {
    const { cursor, ...filter } = q;
    const binding = JSON.stringify([
      actor.businessId,
      actor.id,
      actor.role,
      actor.generation ?? 0,
      filter,
    ]);
    let after: LeadScope["after"], revision: number | undefined;
    if (cursor) {
      const [body, proof, ...other] = cursor.split(".");
      if (!body || other.length || proof !== seal(binding + body)) {
        // A stale session must lose access even when its old cursor is invalid.
        await load({ actor });
        throw new Reject(409, "Results changed. Refresh the list.");
      }
      const saved = JSON.parse(Buffer.from(body, "base64url").toString());
      after = saved.after;
      revision = saved.version;
    }
    const { state, counts } = await load({ actor, list: q, after });
    const selected =
      q.batchId && actor.role === "manager"
        ? state.imports?.find(
            (b) => b.actorId === actor.id && b.summary.id === q.batchId,
          )?.summary
        : undefined;
    if (q.batchId && !selected) throw unavailable();
    if (revision !== undefined && revision !== state.version)
      throw new Reject(409, "Results changed. Refresh the list.");
    const totals: Partial<Record<Stage, number>> = counts ?? {};
    let page = state.contacts;
    if (!counts) {
      const saved = new Set(selected?.contactIds);
      const text = q.search.toLowerCase();
      const matches = state.contacts
        .filter((p) => {
          if (!visible(actor, p)) return false;
          if (
            selected &&
            (!selected.imported ||
              !saved.has(p.id) ||
              p.enquiry?.source !== "csv" ||
              p.enquiry.batchId !== selected.id)
          )
            return false;
          if (!p.name.toLowerCase().includes(text) && !p.number.includes(text))
            return false;
          const { stage } = row(state, p);
          if (q.stage && stage !== q.stage) return false;
          totals[stage] = (totals[stage] ?? 0) + 1;
          return true;
        })
        .sort(compare);
      const start = after
        ? matches.findIndex((p) => anchor(p).id === after!.id) + 1
        : 0;
      if (after && !start)
        throw new Reject(409, "Results changed. Refresh the list.");
      page = matches.slice(start, start + q.size + 1);
    }
    const groups = Stage.options.flatMap((stage) =>
      totals[stage] ? [{ stage, total: totals[stage]! }] : [],
    );
    const rows = page.slice(0, q.size).map((p) => row(state, p));
    let next: string | undefined;
    if (page.length > q.size) {
      const body = Buffer.from(
        JSON.stringify({
          version: state.version,
          after: anchor(page[q.size - 1]!),
        }),
      ).toString("base64url");
      next = body + "." + seal(binding + body);
    }
    return {
      rows,
      groups,
      total: groups.reduce((n, g) => n + g.total, 0),
      batchAt: selected?.createdAt,
      next,
    };
  }
  async function context(
    actor: Member,
    detail?: string,
    eventPage = 0,
  ): Promise<Workspace> {
    const { state, transferCount } = await load({ actor, detail, eventPage });
    const manage = canManage(actor);
    const staff = roster(state, directory);
    const view: Workspace = {
      version: state.version,
      account: Account.parse(actor),
      company: state.company,
      contacts: [],
      businesses: [],
      audit: [],
      billing: null,
      unavailable: [],
      recovery: manage ? state.recovery : undefined,
    };
    if (!detail) {
      if (actor.role === "manager") {
        view.importOwners = importOwners(staff, state.company.id);
        const summary = state.imports?.find(
          (b) => b.actorId === actor.id,
        )?.summary;
        if (summary) view.lastImport = { ...summary, contactIds: [] };
      }
      return view;
    }
    const p = state.contacts.find((c) => c.id === detail);
    const contact = p && contactView(state, actor, p, staff, "detail");
    if (!p || !contact) throw new Reject(404, "This enquiry is unavailable.");
    view.contacts = [contact];
    view.timeline = timeline(state, p, manage, eventPage, transferCount);
    return view;
  }
  return { list, context };
}
