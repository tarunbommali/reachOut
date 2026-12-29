import {
  Account,
  LeadDraft,
  CreateLead,
  LeadReceipt,
  normalizedPhone,
  type Action,
  type Workspace,
} from "@reachout/contracts";
import type { BusinessState, Member, Store } from "./model.js";
import {
  previewLead,
  recordLead,
  requireManager,
  phoneIdentity,
} from "./leads/manual.js";
import { imports, importOwners } from "./leads/import.js";
import { Reject } from "./model.js";
import { current, roster, membershipStore } from "./identity/membership.js";
import { staff } from "./identity/team.js";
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
export * from "./assigned-work.js";
export { owner as requireTeamOwner, recoverWork, transitionMember } from "./identity/team.js";
import { pipeline } from "./leads/pipeline.js";
export type { Batch } from "./leads/import.js";
export { stageOrder } from "./leads/pipeline.js";

export function service(
  repository: Store,
  seeds: BusinessState[],
  members: Member[],
  drafts?: Map<string, import("./leads/import.js").Batch>,
) {
  const store = membershipStore(repository, members);
  const team = staff(store, members);
  const batches = imports(store, members, drafts);
  return {
    pipeline: pipeline(store, members),
    batches,
    team,
    async preview(member: Member, draft: LeadDraft) {
      const businessId = businessOf(member);
      requireManager(member, businessId);
      const state = await store.read(businessId);
      current(state, member);
      requireManager(member, state.company.id);
      return previewLead(state, LeadDraft.parse(draft));
    },

    async createLead(member: Member, key: string, input: CreateLead) {
      const businessId = businessOf(member);
      requireManager(member, businessId);
      const draft = CreateLead.parse(input);
      draft.phone = normalizedPhone(draft.phone);
      const receipt = await store.commit(
        {
          businessId,
          actorId: member.id,
          generation: member.generation,
          key,
          action: { type: "createLead", ...draft },
          phoneIds: [phoneIdentity(businessId, draft.phone).phoneId],
        },
        (state) => {
          current(state, member);
          requireManager(member, state.company.id);
        },
        (state) => recordLead(state, member, draft),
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
        // Preserve the stored business key and offer across display-name changes.
        company: {
          ...state.company,
          name: account.business ?? state.company.name,
        },
        contacts,
        unavailable: contacts.flatMap((p) => (p.slot ? [p.slot] : [])),
        audit: canManage(member) ? state.audit : [],
        billing: member.role === "owner" ? (state.billing ?? null) : null,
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
          (action.type === "reassign" && !canManage(member))
        )
          throw new Reject(403, "This action is unavailable for your role.");
        if (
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
                if (reserve(state.contacts, person, action) === "pending")
                  return "Slot held and callback paused.";
                return resolveDemo(person);
              case "reschedule":
                requireOpen(person);
                person.time = action.time;
                return "Callback moved to " + action.time + " IST.";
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
      return receipt;
    },
  };
}

export { planMembershipChange, type MembershipEdit } from "./identity/membership-change.js";
