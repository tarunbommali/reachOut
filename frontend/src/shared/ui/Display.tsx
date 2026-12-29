import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getAvatarTone, getInitials, getSpeechLangCode } from "../lib/format";
import type { Tone } from "../lib/contact";
import { isSafeHref } from "../lib/validation";
import { Stack } from "./Layout";

export function Avatar({ name }: { name: string }) {
  return (
    <span className="ui-avatar" data-tone={getAvatarTone(name)} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <span className="ui-badge" data-tone={tone}>
      {children}
    </span>
  );
}

export function DescriptionList({
  items,
}: {
  items: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <dl className="ui-dl">
      {items.map((item) => (
        <div key={item.label} className="ui-dl-row">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function QuoteBlock({
  label,
  language,
  text,
  translation,
}: {
  label?: string;
  language: string;
  text: string;
  translation?: string;
}) {
  return (
    <blockquote className="ui-quote">
      {label && <small>{label}</small>}
      <span lang={getSpeechLangCode(language)}>{text}</span>
      {translation && <small>{translation}</small>}
    </blockquote>
  );
}

export function BackLink({ to, label }: { to: string; label: string }) {
  const safeTo = isSafeHref(to) ? to : "/app/dashboard";
  return (
    <Link className="ui-link" to={safeTo}>
      <ArrowLeft size={16} /> {label}
    </Link>
  );
}

export function RecordUnavailable() {
  return (
    <Stack gap="sm">
      <h1>Record unavailable</h1>
      <Link className="ui-link" to="/app/dashboard">
        Back to dashboard
      </Link>
    </Stack>
  );
}

export function Shimmer({ size = "md" }: { size?: "md" | "lg" }) {
  return <span className="ui-shimmer" data-size={size} aria-hidden="true" />;
}
