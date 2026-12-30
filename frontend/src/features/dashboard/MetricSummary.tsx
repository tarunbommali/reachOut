import { Link } from "react-router-dom";
import { ChevronRight, type LucideIcon } from "lucide-react";
import type { Tone } from "../../shared/lib/contact";

export interface MetricItem {
  title: string;
  count: number | "—";
  icon: LucideIcon;
  href: string;
  actionLabel: string;
  tone?: Exclude<Tone, "danger">;
}

export function MetricSummary({ items }: { items: MetricItem[] }) {
  return (
    <section className="ui-summary-grid" aria-label="Today's summary">
      {items.map(({ title, count, icon: Icon, href, actionLabel, tone = "neutral" }) => (
        <Link className="ui-metric-card" to={href} key={title}>
          <span className="ui-metric-icon" data-tone={tone} aria-hidden="true">
            <Icon size={20} />
          </span>
          <span>
            <small>{title}</small>
            <strong>{count}</strong>
            <span className="ui-link">
              {actionLabel} <ChevronRight size={14} />
            </span>
          </span>
        </Link>
      ))}
    </section>
  );
}
