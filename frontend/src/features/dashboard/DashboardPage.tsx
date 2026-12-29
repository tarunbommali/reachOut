import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Clock3,
  Headphones,
  PhoneOutgoing,
} from "lucide-react";
import type {
  EnquiryAction,
  Workspace,
  TaskSummary,
} from "@reachout/contracts";
import { isCallbackDue, workCounts } from "../../shared/lib/contact";
import { Badge } from "../../shared/ui/Display";
import { Notice, PageHeader, Panel, Stack } from "../../shared/ui/Layout";
import { CallbackAgenda } from "./CallbackAgenda";
import { CallbackDetailPanel } from "./CallbackDetailPanel";
import { HumanHelpCard } from "./HumanHelpCard";
import { MetricSummary, type MetricItem } from "./MetricSummary";

export type WorkProps = {
  data: Workspace;
  run: (command: EnquiryAction) => void;
  busy: boolean;
};

export function Dashboard({
  data,
  tasks,
}: {
  data: Workspace;
  tasks?: TaskSummary[];
}) {
  const [chosenId, setChosenId] = useState<string>();
  const timeZone = data.company?.timezone ?? "Asia/Kolkata";
  const now = new Date();
  const counts = tasks && workCounts(data.contacts, tasks, timeZone, now);

  const dueCallbacks = data.contacts
    .filter(isCallbackDue)
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const selected =
    dueCallbacks.find((p) => p.id === chosenId) ?? dueCallbacks[0];
  const helpRequests = data.contacts.filter((p) => p.status === "help");
  const pendingBookings = data.contacts.filter((p) => p.booking === "pending");
  const confirmedBookings = data.contacts.filter(
    (p) => p.booking === "confirmed",
  );

  const metrics: MetricItem[] = [
    {
      title: "Callbacks due",
      count: counts?.due ?? "—",
      icon: PhoneOutgoing,
      href: "/app/tasks",
      actionLabel: "View schedule",
      tone: "accent",
    },
    {
      title: "Human help",
      count: helpRequests.length,
      icon: Headphones,
      href: "/app/tasks",
      actionLabel: "Review requests",
      tone: "warning",
    },
    {
      title: "Demos booked",
      count: confirmedBookings.length,
      icon: CalendarCheck,
      href: "/app/tasks#calendar",
      actionLabel: "Open calendar",
      tone: "success",
    },
    {
      title: "Overdue tasks",
      count: counts?.overdue ?? "—",
      icon: Clock3,
      href: "/app/tasks",
      actionLabel: "Review tasks",
      tone: "neutral",
    },
  ];

  return (
    <Stack>
      <PageHeader
        title="Today’s work"
        subtitle={new Intl.DateTimeFormat("en-IN", {
          timeZone,
          dateStyle: "full",
        }).format(now)}
        aside={
          <Badge>
            <Clock3 size={14} />{" "}
            {new Intl.DateTimeFormat("en-IN", {
              timeZone,
              hour: "numeric",
              minute: "2-digit",
              timeZoneName: "short",
            }).format(now)}
          </Badge>
        }
      >
        {data.account.role === "representative" && !data.contacts.length && (
          <p>No work assigned yet.</p>
        )}
      </PageHeader>

      <MetricSummary items={metrics} />

      {pendingBookings.map((person) => (
        <Notice key={person.id} tone="warning">
          <span>Calendar pending for {person.name} · Review hold</span>
          <Link
            className="ui-link"
            to={`/app/calls/${encodeURIComponent(person.id)}`}
          >
            Open call <ArrowRight size={15} />
          </Link>
        </Notice>
      ))}

      <div className="ui-split-grid">
        <Stack>
          <CallbackAgenda
            zoneLabel={timeZone === "Asia/Kolkata" ? "IST" : timeZone}
            contacts={dueCallbacks}
            selectedId={selected?.id}
            onSelect={setChosenId}
          />
          {helpRequests.map((person) => (
            <HumanHelpCard key={person.id} contact={person} />
          ))}
        </Stack>

        {selected ? (
          <CallbackDetailPanel
            zoneLabel={timeZone === "Asia/Kolkata" ? "IST" : timeZone}
            contact={selected}
            offerName={data.company?.offer}
          />
        ) : (
          <Panel>
            <Stack gap="sm">
              <CalendarDays aria-hidden="true" />
              <h2>{confirmedBookings.length} demos booked</h2>
              <Link className="ui-link" to="/app/tasks#calendar">
                Open calendar <ArrowRight size={15} />
              </Link>
            </Stack>
          </Panel>
        )}
      </div>

      {data.audit.length > 0 && (
        <Panel>
          <Stack gap="sm">
            <h2>Recent activity</h2>
            {data.audit.slice(0, 3).map((entry, idx) => (
              <p key={idx}>{entry}</p>
            ))}
          </Stack>
        </Panel>
      )}
    </Stack>
  );
}
