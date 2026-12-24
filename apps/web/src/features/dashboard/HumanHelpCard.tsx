import { Link } from "react-router-dom";
import { ArrowRight, Headphones } from "lucide-react";
import type { Contact } from "@reachout/contracts";
import { formatIstTime } from "../../shared/lib/format";
import { Badge } from "../../shared/ui/Display";
import { Panel, Row, Stack } from "../../shared/ui/Layout";

export function HumanHelpCard({ contact }: { contact: Contact }) {
  return (
    <Panel>
      <Stack gap="sm">
        <Row>
          <Row justify="start">
            <Headphones size={18} aria-hidden="true" />
            <h2>Human help requested</h2>
          </Row>
          <Badge tone="warning">Needs review</Badge>
        </Row>
        <h3>{contact.name}</h3>
        <p>{contact.note}</p>
        <Row>
          <small>
            Owner · {contact.owner}
            {contact.reviewDue && ` · Due ${formatIstTime(contact.reviewDue)} IST`}
          </small>
          <Link className="ui-link" to={`/app/leads/${encodeURIComponent(contact.id)}`}>
            Review request <ArrowRight size={15} />
          </Link>
        </Row>
      </Stack>
    </Panel>
  );
}
