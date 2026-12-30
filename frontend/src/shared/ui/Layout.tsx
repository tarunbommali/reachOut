import type { ReactNode } from "react";
import type { Tone } from "../lib/contact";

export function Stack({
  children,
  gap = "md",
  id,
  className,
}: {
  children: ReactNode;
  gap?: "sm" | "md" | "lg";
  id?: string;
  className?: string;
}) {
  return (
    <div
      id={id}
      className={className ? `ui-stack ${className}` : "ui-stack"}
      data-gap={gap}
    >
      {children}
    </div>
  );
}

export function Row({
  children,
  justify = "between",
  className,
}: {
  children: ReactNode;
  justify?: "between" | "start";
  className?: string;
}) {
  return (
    <div
      className={className ? `ui-row ${className}` : "ui-row"}
      data-justify={justify}
    >
      {children}
    </div>
  );
}

export function Panel({
  children,
  flush = false,
  subtle = false,
  tone,
  id,
  className,
}: {
  children: ReactNode;
  flush?: boolean;
  subtle?: boolean;
  tone?: "recovery";
  id?: string;
  className?: string;
}) {
  return (
    <section
      id={id}
      data-flush={flush || undefined}
      data-surface={subtle ? "subtle" : undefined}
      data-tone={tone}
      className={className ? `ui-panel ${className}` : "ui-panel"}
    >
      {children}
    </section>
  );
}

export function PageHeader({
  title,
  subtitle,
  aside,
  children,
}: {
  title: string;
  subtitle?: string;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="ui-page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
      {aside}
    </header>
  );
}

export function Notice({
  children,
  tone = "neutral",
  role,
}: {
  children: ReactNode;
  tone?: Tone;
  role?: "status" | "alert";
}) {
  return (
    <div className="ui-notice" data-tone={tone} role={role}>
      {children}
    </div>
  );
}
