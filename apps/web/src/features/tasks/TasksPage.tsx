import { Link } from "react-router-dom";
import type { Workspace } from "@reachout/contracts";
import { formatIstTime } from "../../shared/lib/format";
import { isCallbackDue } from "../../shared/lib/contact";
import { PageHeader, Panel, Row, Stack } from "../../shared/ui/Layout";
import { PersonRow } from "../../shared/ui/PersonRow";

export function Work({ data }: { data: Workspace }) {
  const attention = data.contacts.filter(
    (p) =>
      p.status === "help" || p.status === "reviewed" || p.booking === "pending",
  );
  const callbacks = data.contacts
    .filter(isCallbackDue)
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const calendar = data.contacts.filter((p) => p.booking === "confirmed");

  return (
    <Stack>
      <PageHeader title="Today’s work" />

      <Panel flush>
        <h2 className="ui-inset">Staff review</h2>
        {attention.map((person) => (
          <PersonRow key={person.id} contact={person} />
        ))}
        {!attention.length && (
          <p className="ui-inset">Nothing waiting for review.</p>
        )}
      </Panel>

      <Panel flush>
        <h2 className="ui-inset">Scheduled callbacks · IST</h2>
        {callbacks.map((person) => (
          <PersonRow key={person.id} contact={person} />
        ))}
        {!callbacks.length && <p className="ui-inset">No callbacks due.</p>}
      </Panel>

      <Panel id="calendar">
        <Stack gap="sm">
          <h2>Demo calendar</h2>
          {calendar.map((person) => (
            <Row className="ui-divider-row" key={person.id}>
              <Link
                className="ui-link"
                to={`/app/leads/${encodeURIComponent(person.id)}`}
              >
                {person.name}
              </Link>
              <span>
                {person.slot
                  ? `${data.company?.bookingDate ?? "Date unavailable"} · ${formatIstTime(person.slot)} IST`
                  : person.note}
              </span>
            </Row>
          ))}
          {!calendar.length && <p>No confirmed bookings.</p>}
        </Stack>
      </Panel>
    </Stack>
  );
}
