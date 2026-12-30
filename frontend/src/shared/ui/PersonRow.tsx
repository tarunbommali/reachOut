import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { Contact } from "@reachout/contracts";
import { formatIstTime } from "../lib/format";
import { getContactStatus } from "../lib/contact";
import { Avatar, Badge } from "./Display";

export function PersonRow({ contact }: { contact: Contact }) {
  const status = getContactStatus(contact);
  return (
    <Link className="ui-list-row" to={`/app/leads/${encodeURIComponent(contact.id)}`}>
      <Avatar name={contact.name} />
      <span className="ui-list-row-body">
        <b>{contact.name}</b>
        <small>
          {contact.number} · {contact.owner}
          {contact.reviewDue && ` · Due ${formatIstTime(contact.reviewDue)} IST`}
        </small>
      </span>
      <Badge tone={status.tone}>{status.label}</Badge>
      <ChevronRight size={16} aria-hidden="true" />
    </Link>
  );
}
