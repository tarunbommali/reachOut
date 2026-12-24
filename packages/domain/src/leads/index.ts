import type { Person, BusinessState, StopRecord } from "../model.js";
import type { Protection } from "@reachout/contracts";

export function restricted(state: BusinessState, id: string) {
  return !!(
    state.stops?.some((s) => s.phoneId === id) ||
    state.holds?.some((s) => s.phoneId === id) ||
    state.contacts.some((p) => p.phoneId === id && p.stopped)
  );
}
export function protection(
  state: BusinessState,
  person: Person,
  manager: boolean,
): Protection | undefined {
  const matches = (s: StopRecord) => s.phoneId === person.phoneId;
  const holds = state.holds?.filter(matches) ?? [];
  const history: NonNullable<Protection["history"]> = [
    ...holds.map(({ at, state }) => ({ at, state })),
    ...(state.stops ?? [])
      .filter(
        (s) =>
          matches(s) && !holds.some((h) => h.operationId === s.operationId),
      )
      .sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""))
      .map(({ at, recoveredAt }) => ({
        state: "confirmed" as const,
        at,
        ...(recoveredAt ? { recoveredAt } : {}),
      })),
  ];
  if (!history.length && person.stopped)
    history.push({ state: "confirmed", at: null });
  if (!history[0]) return;
  const review =
    manager &&
    !!state.attempts?.some(
      (a) => a.phoneId === person.phoneId && a.phase === "unknown",
    );
  return manager
    ? { ...history[0], review, history }
    : { state: history[0].state, at: null, review: false };
}

export function stopSales(contacts: Person[], phoneId: string) {
  for (const person of contacts) {
    if (person.phoneId !== phoneId) continue;
    person.stopped = true;
    if (person.status === "open") person.status = "stopped";
  }
  return "Simulation only. Sales calls blocked for this number across the business.";
}
