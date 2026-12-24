import { ACCESS_CHANGED, TeamState } from "@reachout/contracts";
import {
  Reject,
  type BusinessState,
  type Member,
  type Store,
} from "../model.js";

// Read legacy snapshots without saving until the next successful locked write.
export function membershipStore(store: Store, fixtures: Member[]): Store {
  function load(state: BusinessState, id: string, partial = false) {
    if (state.company.id !== id) throw new Reject(403, ACCESS_CHANGED);
    const local = fixtures.filter((m) => m.businessId === id);
    if (!Object.hasOwn(state, "team")) {
      state.team = {
        schema: 1,
        members: local.map(({ id, role, active }) => {
          if (role === "platform")
            throw new Reject(503, "Invalid business role.");
          return { id, role, active, generation: 0 };
        }),
        invitations: [],
        history: [],
      };
    }
    const team = TeamState.parse(state.team);
    const ids = new Set(team.members.map((m) => m.id));
    if (
      ids.size !== team.members.length ||
      team.members.some(
        (m) =>
          !local.some(
            (f) =>
              f.id === m.id && (f.role === "owner") === (m.role === "owner"),
          ),
      ) ||
      team.invitations.some(
        (i) =>
          i.businessId !== id || !ids.has(i.memberId) || !ids.has(i.issuerId),
      ) ||
      new Set(team.invitations.map((i) => i.id)).size !==
        team.invitations.length
    )
      throw new Reject(503, "Team unavailable.");
    state.team = team;
    store.overlay?.(state, partial);
    return state;
  }
  return {
    async readLeads(id, scope) {
      const result = store.readLeads
        ? await store.readLeads(id, scope)
        : { state: await store.read(id) };
      load(result.state, id, !!store.readLeads);
      return result;
    },
    async read(id, protectedLane) {
      return load(await store.read(id, protectedLane), id);
    },
    commit(command, authorize, update) {
      return store.commit(
        command,
        (state) => authorize(load(state, command.businessId)),
        update,
      );
    },
    close: () => store.close(),
  };
}
export function roster(state: BusinessState, fixtures: Member[]): Member[] {
  return state.team!.members.map((m) => ({
    ...fixtures.find(
      (f) => f.businessId === state.company.id && f.id === m.id,
    )!,
    ...m,
  }));
}
export function current(state: BusinessState, actor: Member) {
  const row = state.team!.members.find((m) => m.id === actor.id);
  if (
    !actor.active ||
    actor.businessId !== state.company.id ||
    !row?.active ||
    row.role !== actor.role ||
    row.generation !== (actor.generation ?? 0)
  )
    throw new Reject(403, ACCESS_CHANGED);
}
