// External dispatch stays closed until a provider is connected.
export const dispatchGate = Object.freeze({
  state: "CLOSED",
  canClaimCalls: false,
  provider: null,
} as const);
export { verifyStaffSim, callStaff } from "./staff-call.js";
