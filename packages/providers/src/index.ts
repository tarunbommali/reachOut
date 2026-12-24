import type { CalendarFixture } from "@reachout/domain";

// There are deliberately no dial, payment, messaging or rental transports in this build.
export const simulatedCalendar: CalendarFixture = {
  observe(result) {
    return result === "confirmed" ? "confirmed" : "pending";
  },
};
export const dispatchGate = Object.freeze({
  state: "CLOSED",
  canClaimCalls: false,
  provider: "mock",
} as const);
