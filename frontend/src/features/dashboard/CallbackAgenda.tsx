import { ChevronRight } from "lucide-react";
import type { Contact } from "@reachout/contracts";
import { formatIstTime } from "../../shared/lib/format";
import { formatPurposes } from "../../shared/lib/contact";
import { Avatar } from "../../shared/ui/Display";
import { Panel, Row } from "../../shared/ui/Layout";

export function CallbackAgenda({
  zoneLabel,
  contacts,
  selectedId,
  onSelect,
}: {
  zoneLabel: string;
  contacts: Contact[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  return (
    <Panel flush>
      <Row className="ui-inset">
        <h2>Callback agenda</h2>
        <span className="ui-quiet">Today · {zoneLabel}</span>
      </Row>
      {contacts.length === 0 && <p className="ui-inset">No callbacks due.</p>}
      {contacts.map((person) => (
        <button
          key={person.id}
          type="button"
          className="ui-list-row"
          aria-pressed={person.id === selectedId}
          onClick={() => onSelect(person.id)}
        >
          <b className="ui-quiet">{formatIstTime(person.time)}</b>
          <Avatar name={person.name} />
          <span className="ui-list-row-body">
            <strong>{person.name}</strong>
            <small>
              {formatPurposes(person)} · {person.owner}
            </small>
          </span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      ))}
    </Panel>
  );
}
