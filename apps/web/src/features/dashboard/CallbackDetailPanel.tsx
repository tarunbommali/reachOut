import { ArrowRight } from "lucide-react";
import type { Contact } from "@reachout/contracts";
import { formatIstTime } from "../../shared/lib/format";
import { formatPurposes } from "../../shared/lib/contact";
import { ButtonLink } from "../../shared/ui/Button";
import {
  Avatar,
  Badge,
  DescriptionList,
  QuoteBlock,
} from "../../shared/ui/Display";
import { Panel, Row, Stack } from "../../shared/ui/Layout";
import { StopControls } from "../stops/StopControls";

export function CallbackDetailPanel({
  contact,
  offerName,
}: {
  contact: Contact;
  offerName?: string;
}) {
  return (
    <Panel>
      <Stack>
        <Row>
          <span className="ui-kicker">Callback details</span>
          <Badge tone="accent">{formatIstTime(contact.time)} IST</Badge>
        </Row>
        <Row justify="start">
          <Avatar name={contact.name} />
          <div>
            <h2>{contact.name}</h2>
            <small>{contact.number}</small>
          </div>
        </Row>
        <DescriptionList
          items={[
            { label: "Enquiry", value: offerName ?? "—" },
            { label: "Purpose", value: formatPurposes(contact) },
            { label: "Owner", value: contact.owner },
          ]}
        />
        <QuoteBlock
          label={`Last request · ${contact.language}`}
          language={contact.language}
          text={contact.note}
          translation={
            contact.id === "kavya"
              ? "“Please call me tomorrow at five in the evening.”"
              : undefined
          }
        />
        <ButtonLink
          variant="primary"
          fullWidth
          to={`/app/leads/${encodeURIComponent(contact.id)}`}
        >
          View customer <ArrowRight size={17} />
        </ButtonLink>
        <StopControls person={contact} />
      </Stack>
    </Panel>
  );
}
