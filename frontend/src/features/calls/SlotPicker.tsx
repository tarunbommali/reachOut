import { Check } from "lucide-react";
import { formatIstTime } from "../../shared/lib/format";
import type { DemoSlot } from "../../shared/lib/use-workspace-actions";
import { Button } from "../../shared/ui/Button";
import { Stack } from "../../shared/ui/Layout";

const DEMO_SLOTS: readonly DemoSlot[] = ["11:00", "15:00"];

export function SlotPicker({
  bookingDate,
  backup,
  selectedSlot,
  unavailable,
  busy,
  onSelectSlot,
  onConfirm,
  onHold,
}: {
  bookingDate: string;
  backup?: string | null;
  selectedSlot: DemoSlot;
  unavailable: readonly string[];
  busy: boolean;
  onSelectSlot: (slot: DemoSlot) => void;
  onConfirm: () => void;
  onHold: () => void;
}) {
  const isBlocked = unavailable.includes(selectedSlot);

  return (
    <Stack gap="sm">
      <p>
        {bookingDate} · IST
        {backup !== undefined && <> · Backup {backup ?? "unassigned"}</>}
      </p>
      <div className="ui-actions">
        {DEMO_SLOTS.map((slot) => (
          <Button
            key={slot}
            aria-pressed={slot === selectedSlot}
            disabled={unavailable.includes(slot)}
            onClick={() => onSelectSlot(slot)}
          >
            {slot === selectedSlot && <Check size={16} />}
            {formatIstTime(slot)} IST
          </Button>
        ))}
      </div>
      <p>
        Confirm the customer agreed to this time. Only the demo request will be
        resolved.
      </p>
      <div className="ui-actions">
        <Button
          variant="primary"
          disabled={busy || isBlocked}
          onClick={onConfirm}
        >
          Confirm demo
        </Button>
        <Button disabled={busy || isBlocked} onClick={onHold}>
          Hold for confirmation
        </Button>
      </div>
    </Stack>
  );
}
