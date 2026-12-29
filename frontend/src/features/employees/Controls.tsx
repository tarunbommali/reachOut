import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "../../shared/ui/Button";

export function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="emp-card">
      <div className="emp-row">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Switch({
  label,
  checked,
  change,
}: {
  label: string;
  checked: boolean;
  change: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="emp-switch"
      role="switch"
      aria-checked={checked}
      onClick={() => change(!checked)}
    >
      <span aria-hidden />
      {label}
    </button>
  );
}

export function Choice({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: string;
  options: readonly string[];
  change: (s: string) => void;
}) {
  return (
    <label className="ui-field">
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  change: (n: number) => void;
}) {
  return (
    <label className="ui-field">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const n = e.target.valueAsNumber;
          change(
            Number.isFinite(n)
              ? Math.min(max, Math.max(min, Math.round(n)))
              : min,
          );
        }}
      />
    </label>
  );
}

export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="emp-dialog"
      ref={ref}
      aria-labelledby="emp-modal-title"
      onCancel={close}
    >
      <div className="emp-row">
        <h2 id="emp-modal-title">{title}</h2>
        <Button variant="ghost" onClick={close} aria-label="Close">
          <X size={18} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
