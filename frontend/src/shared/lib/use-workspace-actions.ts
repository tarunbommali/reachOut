import { useMemo } from "react";
import type { EnquiryAction } from "@reachout/contracts";
import {
  BookingSlotSchema,
  CallbackSlotSchema,
  TaskReassignSchema,
} from "./validation";

export type CallbackTimeSlot = "17:00" | "17:30" | "18:00" | "18:30";
export type DemoSlot = "11:00" | "15:00";
export type TransferReasonValue = Extract<
  EnquiryAction,
  { type: "reassign" }
>["reason"];

export interface WorkspaceActions {
  stopSalesCalls: (id: string) => void;
  acknowledgeHelp: (id: string) => void;
  cancelCallback: (id: string) => void;
  rescheduleCallback: (id: string, time: CallbackTimeSlot) => void;
  reassignTask: (
    id: string,
    assigneeId: string,
    reason: TransferReasonValue,
  ) => void;
  bookDemo: (id: string, slot: DemoSlot, intent: "confirm" | "hold") => void;
  reconcileBooking: (id: string) => void;
}

export function useWorkspaceActions(
  version: number,
  run: (command: EnquiryAction) => void,
): WorkspaceActions {
  return useMemo(
    () => ({
      stopSalesCalls: (id) => run({ type: "stop", version, id }),
      acknowledgeHelp: (id) => run({ type: "review", version, id }),
      cancelCallback: (id) => run({ type: "cancel", version, id }),
      rescheduleCallback: (id, time) => {
        const parsed = CallbackSlotSchema.safeParse(time);
        if (!parsed.success) return;
        run({ type: "reschedule", version, id, time: parsed.data });
      },
      reassignTask: (id, assigneeId, reason) => {
        const parsed = TaskReassignSchema.safeParse({ assigneeId, reason });
        if (!parsed.success) return;
        run({
          type: "reassign",
          version,
          id,
          assigneeId: parsed.data.assigneeId,
          reason: parsed.data.reason,
        });
      },
      bookDemo: (id, slot, intent) => {
        const parsedSlot = BookingSlotSchema.safeParse(slot);
        if (!parsedSlot.success) return;
        run({ type: "book", version, id, slot: parsedSlot.data, intent });
      },
      reconcileBooking: (id) => run({ type: "reconcile", version, id }),
    }),
    [version, run],
  );
}
