import {
  Account,
  createEmployee,
  type Hire,
  type Employee,
  CreateLead,
  LeadDraft,
  LeadReceipt,
  normalizedPhone,
  type Action,
  type Workspace,
} from "@reachout/contracts";
import type {
  BusinessState,
  CalendarFixture,
  FixturePhones,
  Member,
  Store,
} from "./model.js";
import {
  previewLead,
  recordLead,
  requireManager,
  phoneIdentity,
} from "./leads/manual.js";
import { imports, importOwners } from "./leads/import.js";
import { Reject } from "./model.js";
import { current, roster, membershipStore } from "./identity/membership.js";
import { staff, coverReset } from "./identity/team.js";
import {
  availableOwners,
  businessOf,
  canManage,
  visible,
} from "./identity/index.js";
import { stopSales, restricted } from "./leads/index.js";
import { contactView } from "./leads/contact-view.js";
import { reserve } from "./calendar/index.js";
import { requireOpen, resolveDemo } from "./scheduling/index.js";

export * from "./model.js";
import { pipeline } from "./leads/pipeline.js";
export { stageOrder } from "./leads/pipeline.js";

export function service(
  repository: Store,
  seeds: BusinessState[],
  calendar: CalendarFixture,
  members: Member[],
  aliases?: FixturePhones,
) {
  const store = membershipStore(repository, members);
  const team = staff(store, members);
  const byId = (id: string) => seeds.find((s) => s.company.id === id);
  const batches = imports(store, members, aliases);
  function employees(actor: Member) {
    const businessId = businessOf(actor);
    if (!canManage(actor))
      throw new Reject(403, "Owner or manager access required.");
    const db = repository.employees;
    if (!db) throw new Reject(503, "Employee storage unavailable.");
    const access = {
      businessId,
      actorId: actor.id,
      check(team?: BusinessState["team"]) {
        // The API checks membership on entry. Recheck against the locked workspace
        // before reading or writing to catch a concurrent role change.
        const state = byId(businessId);
        if (!state) throw new Reject(403, "Business access required.");
        if (team) current({ ...state, team }, actor);
        else if (
          !members.some(
            (m) =>
              m.businessId === businessId &&
              m.id === actor.id &&
              m.active &&
              m.role === actor.role &&
              !actor.generation,
          )
        )
          throw new Reject(403, "Business access required.");
      },
    };
    return {
      list: () => db.list(access),
      create: (id: string, hire: Hire) =>
        db.save(access, createEmployee(id, hire), true),
      update: (draft: Employee) => db.save(access, draft, false),
    };
  }
  return {
    employees,
    pipeline: pipeline(store, members),
    batches,
    team,
    async preview(member: Member, draft: LeadDraft) {
      const businessId = businessOf(member);
      requireManager(member, businessId);
      const state = await store.read(businessId);
      current(state, member);
      requireManager(member, state.company.id);
      if (!aliases?.[businessId])
        throw new Reject(503, "Demo phone fixtures unavailable.");
      return previewLead(state, LeadDraft.parse(draft), aliases);
    },

    async createLead(member: Member, key: string, input: CreateLead) {
      const businessId = businessOf(member);
      requireManager(member, businessId);
      if (!aliases?.[businessId])
        throw new Reject(503, "Demo phone fixtures unavailable.");
      const draft = CreateLead.parse(input);
      draft.phone = normalizedPhone(draft.phone);
      const receipt = await store.commit(
        {
          businessId,
          actorId: member.id,
          generation: member.generation,
          key,
          action: { type: "createLead", ...draft },
          phoneIds: [phoneIdentity(businessId, draft.phone, aliases).phoneId],
        },
        (state) => {
          current(state, member);
          requireManager(member, state.company.id);
        },
        (state) => recordLead(state, member, draft, aliases),
      );
      return LeadReceipt.parse(receipt);
    },

    async workspace(member: Member): Promise<Workspace> {
      const { active } = member;
      const account = Account.parse(member);
      if (!active) throw new Reject(403, "Workspace unavailable.");
      const empty = {
        version: 0,
        account,
        company: null,
        contacts: [],
        businesses: [],
        audit: [],
        unavailable: [],
        billing: null,
      };
      if (member.role === "platform") {
        await team.check(member);
        return { ...empty, businesses: seeds.map((s) => s.company) };
      }
      const state = await store.read(businessOf(member));
      current(state, member);
      const list = roster(state, members);
      const contacts = state.contacts.flatMap(
        (person) => contactView(state, member, person, list, "workspace") ?? [],
      );
      return {
        ...empty,
        version: state.version,
        recovery: canManage(member) ? state.recovery : undefined,
        ...(member.role === "manager"
          ? {
              importOwners: importOwners(list, state.company.id),
              lastImport: state.imports?.find((i) => i.actorId === member.id)
                ?.summary,
            }
          : {}),
        // Preserve the stored business key and offer across fixture display-name changes.
        company: {
          ...state.company,
          name: account.business ?? state.company.name,
        },
        contacts,
        unavailable: contacts.flatMap((p) => (p.slot ? [p.slot] : [])),
        audit: canManage(member) ? state.audit : [],
        billing:
          member.role === "owner"
            ? { minutes: 1000, used: 620, reserved: 80, seats: 3 }
            : null,
      };
    },

    async stopStatus(
      member: Member,
      key: string,
      action: Extract<Action, { type: "stop" }>,
    ) {
      const businessId = businessOf(member);
      const state = await store.read(businessId, true);
      current(state, member);
      const person = state.contacts.find(
        (p) => p.id === action.id && visible(member, p),
      );
      if (!person || member.role === "reviewer")
        throw new Reject(404, "Record unavailable.");
      const result = await repository.lookupStop?.(
        {
          businessId,
          actorId: member.id,
          key,
          action,
          generation: member.generation,
        },
        person.phoneId,
      );
      return { state: result ?? "unconfirmed" };
    },
    async execute(member: Member, key: string, action: Action) {
      const businessId = businessOf(member);
      const authorize = (state: BusinessState) => {
        current(state, member);
        if (
          member.role === "reviewer" ||
          ((action.type === "restart" || action.type === "reassign") &&
            !canManage(member))
        )
          throw new Reject(403, "This action is unavailable for your role.");
        if (
          action.type !== "restart" &&
          !state.contacts.some((p) => p.id === action.id && visible(member, p))
        )
          throw new Reject(404, "Record unavailable.");
      };
      // Check assignment under the workspace lock, including on receipt replay.
      const receipt = await store.commit(
        {
          businessId,
          actorId: member.id,
          generation: member.generation,
          authority: member.role,
          key,
          action,
        },
        authorize,
        (state) => {
          if (action.type !== "stop" && action.version !== state.version)
            throw new Reject(
              409,
              "The workspace changed. Review the latest details and try again.",
            );
          const apply = (): string => {
            if (action.type === "restart") {
              const seed = byId(businessId);
              if (!seed) throw new Reject(404, "Unknown scenario.");
              state.contacts = structuredClone(seed.contacts);
              for (const s of state.stops ?? [])
                stopSales(state.contacts, s.phoneId);
              coverReset(state, roster(state, members), member);
              delete state.imports;
              state.audit = [];
              const kavya = state.contacts.find((p) => p.id === "kavya");
              if (kavya && action.scenario === "both")
                kavya.purposes = ["Demo", "Fees"];
              return "Fictional scenario restarted.";
            }
            const person = state.contacts.find((p) => p.id === action.id)!;
            if (
              (action.type === "book" || action.type === "reschedule") &&
              restricted(state, person.phoneId)
            )
              throw new Reject(
                409,
                "Sales activity is on hold. Check stop status.",
              );
            switch (action.type) {
              case "reassign": {
                const list = roster(state, members);
                const next = availableOwners(businessId, person, list).find(
                  (candidate) => candidate.id === action.assigneeId,
                );
                if (!next)
                  throw new Reject(
                    409,
                    "This transfer is unavailable. Review the current task and owner.",
                  );
                const previous = list.find(
                  (m) =>
                    m.businessId === businessId && m.id === person.assignedTo,
                );
                const from = previous?.name ?? person.owner;
                (person.transfers ??= []).push({
                  from,
                  to: next.name,
                  by: member.name,
                  reason: action.reason,
                  at: new Date().toISOString(),
                });
                person.assignedTo = next.id;
                person.owner = next.name;
                return `${person.name} reassigned from ${from} to ${next.name} · ${action.reason}.`;
              }
              case "stop":
                return stopSales(state.contacts, person.phoneId);
              case "review":
                if (person.status !== "help")
                  throw new Reject(
                    409,
                    "The request has already been reviewed.",
                  );
                person.status = "reviewed";
                return "Quote request acknowledged for staff review. No price was promised.";
              case "reconcile":
                if (person.booking !== "pending")
                  throw new Reject(409, "No pending calendar hold.");
                person.booking = "confirmed";
                return resolveDemo(person);
              case "book":
                requireOpen(person);
                if (
                  reserve(state.contacts, person, action, calendar) ===
                  "pending"
                )
                  return "Calendar result pending. Slot held and callback paused.";
                return resolveDemo(person);
              case "reschedule":
                requireOpen(person);
                person.time = action.time;
                return "Simulated callback moved to " + action.time + " IST.";
              case "cancel":
                requireOpen(person);
                person.status = "cancelled";
                return "Callback cancelled. Other enquiries are unchanged.";
            }
          };
          const message = apply();
          state.version++;
          state.audit.unshift(
            action.type === "stop"
              ? "Sales stop · business phone"
              : member.name + " · " + message,
          );
          state.audit = state.audit.slice(0, 15);
          return { version: state.version, message };
        },
      );
      if (action.type === "restart") batches.reset(businessId, receipt.version);
      return receipt;
    },
  };
}
