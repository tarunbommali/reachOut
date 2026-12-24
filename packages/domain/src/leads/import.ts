import { randomUUID } from "node:crypto";
import { restricted } from "./index.js";
import { z } from "zod";
import {
  CSV_BYTES,
  CSV_PREVIEW_MS,
  CsvError,
  LeadDraft,
  ImportReceipt,
  mapCsv,
  parseCsv,
  type CommitImport,
  type CsvRecord,
  type CsvSource,
  type ImportDraft,
  type ImportPreview,
  type ImportSummary,
  type RecheckImport,
} from "@reachout/contracts";
import {
  Reject,
  type BusinessState,
  type FixturePhones,
  type Member,
  type Person,
  type Store,
} from "../model.js";
import { businessOf } from "../identity/index.js";
import { current as checkCurrent, roster } from "../identity/membership.js";
import { nameKey, phoneIdentity, requireManager } from "./manual.js";

export function importOwners(members: Member[], businessId: string) {
  return members
    .filter(
      (m) =>
        m.active &&
        m.businessId === businessId &&
        (m.role === "manager" || m.role === "representative"),
    )
    .map(({ id, name }) => ({ id, name }));
}
type Checked = {
  row: number;
  name: string;
  number: string;
  phoneId?: string;
  language?: Person["language"];
  objective?: "Demo" | "Fees";
  source: CsvSource;
  offer: string;
  problems: string[];
  missing: boolean;
};
type Batch = {
  generation: number;
  businessId: string;
  actorId: string;
  ownerId: string;
  expires: number;
  checked: Checked[];
  distinct: number[];
  preview: ImportPreview;
};
const idPattern = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/;
const reference = (s: string) =>
  idPattern.test(s) && s.replace(/\D/g, "").length < 9;
function checkRow(
  r: CsvRecord,
  row: number,
  draft: ImportDraft,
  state: BusinessState,
  aliases: FixturePhones,
): Checked {
  const problems: string[] = [];
  const check = LeadDraft.shape;
  const name = check.name.safeParse(r.name).data;
  const language = check.language.safeParse(r.language).data;
  const objective = check.objective.safeParse(r.objective).data;
  const phone = check.phone.safeParse(r.phone).data;
  const identity = phone
    ? phoneIdentity(state.company.id, phone, aliases)
    : undefined;
  if (!name) problems.push("Enter a fictional name.");
  if (!phone) problems.push("Enter a supported demo number.");
  if (!language) problems.push("Choose Telugu or Hindi.");
  if (!objective) problems.push("Choose Demo or Fees.");
  if (
    r.source_id &&
    (!reference(r.source_id) ||
      /^(csv|unknown|none|n\/a|null)$/i.test(r.source_id))
  )
    problems.push("Check the original source ID.");
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  if (
    !z.iso.date().safeParse(r.date_obtained).success ||
    r.date_obtained > today ||
    r.date_obtained.startsWith("0000")
  )
    problems.push(
      "Enter the date obtained as YYYY-MM-DD, no later than today.",
    );
  if (!r.offer || r.offer !== state.company.offer)
    problems.push("Use the current offer.");
  if (r.purpose !== "Staff review")
    problems.push("Only Staff review is supported.");
  if (r.source_record_id && !reference(r.source_record_id))
    problems.push("Check the source record ID.");
  if (
    r.evidence_ref &&
    (!reference(r.evidence_ref) ||
      !/^EV-[A-Za-z0-9]+$/i.test(r.evidence_ref) ||
      /disput|conflict|revok|denied/i.test(r.evidence_ref))
  )
    problems.push(
      "Check the fictional evidence reference. Use EV- followed by letters or digits.",
    );
  const source: CsvSource = {
    sourceId: reference(r.source_id) ? r.source_id : "",
    sourceAccount: draft.sourceAccount,
    objectType: draft.objectType,
    dateObtained: z.iso.date().safeParse(r.date_obtained).data ?? "",
    purpose: r.purpose === "Staff review" ? r.purpose : "",
    ...(reference(r.source_record_id) ? { recordId: r.source_record_id } : {}),
    ...(reference(r.evidence_ref) ? { evidenceRef: r.evidence_ref } : {}),
  };
  return {
    row,
    name: name ?? "",
    number: identity?.number ?? "Invalid number",
    phoneId: identity?.phoneId,
    language,
    objective,
    offer: r.offer === state.company.offer ? r.offer : "",
    source,
    problems,
    missing: !r.source_id,
  };
}

function readRows(
  input: ImportDraft,
  state: BusinessState,
  aliases: FixturePhones,
) {
  if (Buffer.byteLength(input.csv) > CSV_BYTES)
    throw new Reject(413, "Use a CSV file of 32 KiB or less.");
  try {
    return mapCsv(parseCsv(input.csv)).map((row, i) =>
      checkRow(row, i + 1, input, state, aliases),
    );
  } catch (error) {
    if (error instanceof CsvError) throw new Reject(422, error.message);
    throw error;
  }
}
function sourceKey(s: CsvSource) {
  return s.recordId
    ? JSON.stringify([s.sourceAccount, s.objectType, s.recordId])
    : undefined;
}
function facts(
  r: Pick<
    Checked,
    "name" | "phoneId" | "language" | "objective" | "offer" | "source"
  >,
) {
  const s = r.source;
  return JSON.stringify([
    nameKey(r.name),
    r.phoneId,
    r.language,
    r.objective,
    r.offer,
    s.sourceId,
    s.dateObtained,
    s.purpose,
    s.evidenceRef,
  ]);
}
function evaluate(
  state: BusinessState,
  checked: Checked[],
  distinct: number[],
  owner: string,
  id: string,
  revision: string,
): ImportPreview {
  const prior = new Map<string, string>();
  for (const p of state.contacts) {
    const e = p.enquiry;
    if (e?.source !== "csv") continue;
    const key = sourceKey(e.acquisition);
    if (key)
      prior.set(
        key,
        facts({
          ...p,
          objective: e.objective,
          offer: e.offer,
          source: e.acquisition,
        }),
      );
  }
  const counts = {
    ready: 0,
    stopped: 0,
    missingSource: 0,
    invalid: 0,
    duplicate: 0,
    review: 0,
  };
  const rows = checked.map((r): ImportPreview["rows"][number] => {
    const key = sourceKey(r.source);
    const repeats = key
      ? checked.filter((t) => sourceKey(t.source) === key)
      : [];
    const conflicting =
      key &&
      ((prior.has(key) && prior.get(key) !== facts(r)) ||
        repeats.some((t) => facts(t) !== facts(r)));
    const repeated = key && (prior.has(key) || repeats[0] !== r);
    const samePhone = (p: { phoneId?: string }) =>
      !!r.phoneId && p.phoneId === r.phoneId;
    const sameName = (p: { name: string }) =>
      !!r.name && nameKey(p.name) === nameKey(r.name);
    const existing = state.contacts.filter((p) => samePhone(p) || sameName(p));
    const peers = checked.filter(
      (p) =>
        p !== r &&
        (samePhone(p) || sameName(p)) &&
        !(key && key === sourceKey(p.source) && facts(r) === facts(p)),
    );
    const candidates = [...existing, ...peers];
    const stopped = !!r.phoneId && restricted(state, r.phoneId);
    const matches = stopped
      ? []
      : [
          ...existing.map(({ id, name, number }) => ({ id, name, number })),
          ...peers.map(({ row, name, number }) => ({
            name: name || "Row " + row,
            number,
          })),
        ];
    let status: ImportPreview["rows"][number]["status"] = "ready";
    const reasons: string[] = [];
    function hold(next: typeof status, reason: string) {
      if (!reasons.length) status = next;
      reasons.push(reason);
    }
    if (stopped)
      hold(
        "stopped",
        state.holds?.some((h) => h.phoneId === r.phoneId)
          ? "Check stop status. Do not call. This row won’t be imported."
          : "Sales calls stopped for this number. This row won’t be imported. The stop applies to everyone sharing this number.",
      );
    if (r.missing)
      hold(
        "missingSource",
        "Source missing. Add the original source ID and recheck this row, or leave it out of the import.",
      );
    for (const issue of r.problems) hold("invalid", issue);
    if (conflicting)
      hold("review", "Source details conflict. Check the original record.");
    else if (repeated)
      hold(
        "duplicate",
        prior.has(key!)
          ? "This source record is already in Leads."
          : "Repeated source record in this file.",
      );
    const canSeparate =
      !reasons.length &&
      !!matches.length &&
      candidates.every((p) => p.name && !sameName(p) && samePhone(p));
    if (!stopped && !repeated && !conflicting && candidates.length) {
      if (candidates.some((p) => sameName(p) && samePhone(p)))
        hold(
          "review",
          "This name and number already appear together. We can’t distinguish these people in this demo.",
        );
      else if (!canSeparate || !distinct.includes(r.row))
        hold("review", "Check the possible match or leave this row out.");
    }
    counts[status]++;
    return {
      row: r.row,
      status,
      reason: reasons.join(" ") || "Ready to import.",
      name: r.name || "Check name",
      number: r.number,
      matches,
      canSeparate,
    };
  });
  return { id, revision, version: state.version, owner, counts, rows };
}

export function imports(
  store: Store,
  members: Member[],
  aliases?: FixturePhones,
) {
  const drafts = new Map<string, Batch>();
  function sweep() {
    for (const [id, b] of drafts)
      if (b.expires <= Date.now()) drafts.delete(id);
  }
  function discard(member: Member) {
    for (const [id, b] of drafts)
      if (
        b.actorId === member.id &&
        b.businessId === member.businessId &&
        b.generation === (member.generation ?? 0)
      )
        drafts.delete(id);
  }
  function guard(member: Member) {
    const businessId = businessOf(member);
    requireManager(member, businessId);
    return businessId;
  }
  function get(member: Member, id: string) {
    const businessId = guard(member);
    sweep();
    const b = drafts.get(id);
    if (
      !b ||
      b.businessId !== businessId ||
      b.actorId !== member.id ||
      b.generation !== (member.generation ?? 0)
    )
      throw new Reject(404, "Import unavailable. Choose the file again.");
    return b;
  }
  function owner(state: BusinessState, ownerId: string) {
    const match = importOwners(roster(state, members), state.company.id).find(
      (m) => m.id === ownerId,
    );
    if (!match)
      throw new Reject(
        409,
        "Choose an active manager or representative in this business.",
      );
    return match;
  }
  async function preview(
    member: Member,
    input: ImportDraft,
    prior?: { id: string; change: RecheckImport },
  ) {
    const businessId = guard(member);
    const state = await store.read(businessId);
    checkCurrent(state, member);
    requireManager(member, state.company.id);
    if (!aliases?.[businessId])
      throw new Reject(503, "Phone fixtures unavailable.");
    if (!state.company.offer.trim())
      throw new Reject(409, "No current offer is available.");
    const staff = owner(state, input.ownerId);
    const checked = readRows(input, state, aliases);
    sweep();
    const id = prior?.id ?? randomUUID();
    const distinct = prior?.change.distinct ?? [];
    if (prior) {
      const previous = get(member, id);
      if (previous.preview.revision !== prior.change.revision)
        throw new Reject(409, "This preview changed. Check the file again.");
      if (
        distinct.length &&
        (previous.preview.version !== state.version ||
          JSON.stringify(previous.checked) !== JSON.stringify(checked) ||
          distinct.some((n) => !previous.preview.rows[n - 1]?.canSeparate))
      )
        throw new Reject(
          409,
          "Review household matches again before confirming.",
        );
    } else if (drafts.size >= 16)
      throw new Reject(
        503,
        "Too many open previews. Cancel an unused import or try later.",
      );
    const preview = evaluate(
      state,
      checked,
      distinct,
      staff.name,
      id,
      randomUUID(),
    );
    drafts.set(id, {
      generation: member.generation ?? 0,
      businessId,
      actorId: member.id,
      ownerId: staff.id,
      expires: Date.now() + CSV_PREVIEW_MS,
      checked,
      distinct,
      preview,
    });
    return preview;
  }
  return {
    guard,
    preview,
    sweep,
    discard,
    clear: () => drafts.clear(),
    reset(businessId: string, version: number, actorId?: string) {
      for (const [id, draft] of drafts) {
        if (
          draft.businessId === businessId &&
          draft.preview.version < version &&
          (!actorId || actorId === draft.actorId)
        )
          drafts.delete(id);
      }
    },
    async cancel(member: Member, id: string) {
      checkCurrent(await store.read(guard(member)), member);
      get(member, id);
      drafts.delete(id);
    },
    async inspect(member: Member, id: string) {
      const state = await store.read(guard(member));
      checkCurrent(state, member);
      requireManager(member, state.company.id);
      const saved = state.imports?.find(
        (s) => s.summary.id === id && s.actorId === member.id,
      );
      return saved?.summary ?? get(member, id).preview;
    },
    async commit(member: Member, key: string, id: string, input: CommitImport) {
      const businessId = guard(member);
      const result = await store.commit(
        {
          businessId,
          actorId: member.id,
          generation: member.generation,
          key,
          action: { type: "importLeads", id, ...input },
          phoneIds: drafts
            .get(id)
            ?.checked.flatMap((r) => (r.phoneId ? [r.phoneId] : [])),
        },
        (state) => {
          checkCurrent(state, member);
          requireManager(member, state.company.id);
        },
        (state) => {
          if (state.imports?.some((b) => b.summary.id === id))
            throw new Reject(409, "This import was already saved.");
          const batch = get(member, id);
          const staff = owner(state, input.ownerId);
          if (
            input.revision !== batch.preview.revision ||
            batch.ownerId !== staff.id ||
            input.version !== state.version ||
            batch.preview.version !== state.version
          )
            throw new Reject(
              409,
              "The workspace changed. Recheck the rows before saving.",
            );
          const current = evaluate(
            state,
            batch.checked,
            batch.distinct,
            staff.name,
            id,
            input.revision,
          );
          const chosen = new Set(input.selected);
          if (
            !input.confirm ||
            !chosen.size ||
            chosen.size !== input.selected.length ||
            batch.checked.some(
              (r) =>
                chosen.has(r.row) &&
                (!state.company.offer ||
                  r.offer !== state.company.offer ||
                  r.source.purpose !== "Staff review"),
            ) ||
            input.selected.some(
              (n) =>
                current.rows[n - 1]?.status !== "ready" ||
                batch.preview.rows[n - 1]?.status !== "ready",
            )
          )
            throw new Reject(409, "Only reviewed, ready rows can be saved.");
          const createdAt = new Date().toISOString();
          const added: Person[] = batch.checked
            .filter((r) => chosen.has(r.row))
            .map((r) => ({
              id: "lead-" + randomUUID().replaceAll("-", ""),
              name: r.name,
              phoneId: r.phoneId!,
              number: r.number,
              language: r.language!,
              owner: staff.name,
              assignedTo: staff.id,
              stopped: false,
              status: "new",
              note: "",
              time: null,
              purposes: [],
              booking: "none",
              slot: null,
              enquiry: {
                id: randomUUID(),
                source: "csv",
                batchId: id,
                acquisition: r.source,
                createdAt,
                offer: r.offer,
                originalOwner: staff.name,
                objective: r.objective!,
                nextStep: "Review enquiry",
              },
            }));
          const total = current.rows.length;
          const summary: ImportSummary = {
            id,
            createdAt,
            ownerId: staff.id,
            counts: current.counts,
            total,
            imported: added.length,
            skipped: total - added.length,
            contactIds: added.map((p) => p.id),
          };
          state.contacts.unshift(...added);
          (state.imports ??= []).unshift({ actorId: member.id, summary });
          state.version++;
          state.audit.unshift(
            "CSV import · manager " +
              member.id +
              " · " +
              added.length +
              " saved · " +
              id +
              " · " +
              createdAt,
          );
          state.audit = state.audit.slice(0, 15);
          return {
            summary,
            version: state.version,
            message: "Import saved. No contact scheduled.",
          };
        },
      );
      drafts.delete(id);
      return ImportReceipt.parse(result);
    },
  };
}
