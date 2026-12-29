import { Ban } from "lucide-react";
import { Button } from "./Button";

export interface StopSalesButtonProps {
  describedBy?: string;
  isStopped: boolean;
  busy: boolean;
  onStop: () => void;
  fullWidth?: boolean;
}

export function StopSalesButton({
  describedBy,
  isStopped,
  busy,
  onStop,
  fullWidth = false,
}: StopSalesButtonProps) {
  return (
    <Button
      variant="stop"
      aria-describedby={describedBy}
      fullWidth={fullWidth}
      disabled={busy || isStopped}
      onClick={onStop}
    >
      <Ban size={16} />
      {isStopped ? "Sales calls stopped" : "Stop sales calls"}
    </Button>
  );
}
