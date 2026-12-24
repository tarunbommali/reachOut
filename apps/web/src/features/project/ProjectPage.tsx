import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  UsersRound,
  LockKeyhole,
  Code2,
  Server,
  PanelsTopLeft,
  ListChecks,
  ScanSearch,
} from "lucide-react";
import { PageHeader, Panel } from "../../shared/ui/Layout";
import delivery from "./delivery.json";
import { progress } from "./progress";
import "./project.css";

type Role = keyof typeof delivery.status;
const icons = {
  "UI/UX Designer": PanelsTopLeft,
  "Legal Compliance": LockKeyhole,
  SWE: Code2,
  "DevOps Engineer": Server,
  "QA testing": ListChecks,
  REVIEWER: ScanSearch,
};
const roles = Object.keys(icons) as Role[];
const active = delivery.items.find((item) => item.id === delivery.active)!;
const tracks = {
  Correction: "Corrections",
  Conditional: "Conditional work",
  Roadmap: "Future features",
};
const approved = new Set<string>(delivery.approved);

function Status({ value }: { value: string }) {
  const tone =
    value === "Delivered" || value === "Approved"
      ? "done"
      : ["Working", "Testing", "In review", "Active"].includes(value)
        ? "active"
        : ["Blocked", "Manual test"].includes(value)
          ? "hold"
          : "neutral";
  return (
    <span className="delivery-badge" data-tone={tone}>
      {value}
    </span>
  );
}

const shortStatus = {
  "Privacy retest first": "Retest",
  "Local session checks only": "Sessions only",
  "Correction needed": "Needs fix",
  "Pending verification": "Unverified",
  Planned: "Planned",
  Local: "Local",
  Incomplete: "Incomplete",
};

function Progress() {
  return (
    <ul className="progress-grid" aria-label="Feature progress">
      {progress.map(([id, name, feature, status]) => (
        <li key={id} title={`${id} · ${feature} — ${status}`}>
          <strong>{name}</strong>
          <span data-status={shortStatus[status]}>{shortStatus[status]}</span>
        </li>
      ))}
    </ul>
  );
}

function Assignments() {
  const [params, setParams] = useSearchParams();
  const feature =
    delivery.items.find((item) => item.id === params.get("feature")) ?? active;
  const current = feature === active;
  const state = approved.has(feature.id)
    ? "Approved"
    : feature.track === "Conditional"
      ? "Planned"
      : "Queued";
  const counts = new Map<string, number>();
  for (const role of roles) {
    const status = current ? delivery.status[role] : state;
    counts.set(status, (counts.get(status) ?? 0) + 1);
  }
  return (
    <>
      <Panel className="delivery-current">
        <div className="delivery-line">
          <label className="delivery-select">
            Feature
            <select
              value={feature.id}
              onChange={(e) => setParams({ feature: e.target.value })}
            >
              {Object.entries(tracks).map(([key, label]) => (
                <optgroup label={label} key={key}>
                  {delivery.items
                    .filter((item) => item.track === key)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.id} · {item.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <Link className="delivery-link" to="/app/progress">
            View progress <ArrowRight size={16} />
          </Link>
        </div>
        <div aria-live="polite">
          <h2>
            {feature.id} · {feature.title}
          </h2>
          <p>{feature.goal}</p>
          <div className="delivery-next">
            {current
              ? delivery.next
              : approved.has(feature.id)
                ? "Manual approval recorded."
                : "Planned responsibilities only. Work begins after approval and a new assignment."}
          </div>
        </div>
      </Panel>
      <Panel>
        <div className="delivery-line">
          <h2>
            <UsersRound size={20} /> Team status
          </h2>
          <div className="delivery-counts">
            {[...counts].map(([status, n]) => (
              <span key={status}>
                <b>{n}</b> {status}
              </span>
            ))}
          </div>
        </div>
        <ul className="delivery-list">
          {roles.map((role) => {
            const Icon = icons[role];
            return (
              <li className="delivery-role" key={role}>
                <span className="delivery-icon">
                  <Icon size={20} />
                </span>
                <strong>{role}</strong>
                <Status value={current ? delivery.status[role] : state} />
                <p>{feature.work[role]}</p>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}

export default function Project({
  view,
}: {
  view: "progress" | "assignments";
}) {
  return (
    <div className="delivery">
      <PageHeader
        title={view === "progress" ? "Progress" : "Team assignments"}
        subtitle={
          view === "assignments"
            ? `Stage A · Project snapshot updated ${delivery.updated} · Read only`
            : undefined
        }
      />
      {view === "progress" ? <Progress /> : <Assignments />}
    </div>
  );
}
