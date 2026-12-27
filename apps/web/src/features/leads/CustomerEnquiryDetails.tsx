import type { Contact } from "@reachout/contracts";
import { formatIstDateTime } from "../../shared/lib/format";
import { formatPurpose } from "../../shared/lib/contact";
import { DescriptionList } from "../../shared/ui/Display";
import { Notice, Stack } from "../../shared/ui/Layout";

export function CustomerEnquiryDetails({
  contact,
  justSaved,
}: {
  contact: Contact;
  justSaved: boolean;
}) {
  const enquiry = contact.enquiry;
  if (!enquiry || "scoped" in enquiry) return null;

  const items = [
    { label: "Objective", value: formatPurpose(enquiry.objective) },
    { label: "Owner", value: contact.owner },
    {
      label: "Source",
      value:
        enquiry.source === "csv"
          ? `CSV · ${enquiry.acquisition.sourceId}`
          : "Manual",
    },
    ...(enquiry.source === "csv"
      ? [
          { label: "Date obtained", value: enquiry.acquisition.dateObtained },
          { label: "Purpose", value: enquiry.acquisition.purpose },
          {
            label: "Source account",
            value: `${enquiry.acquisition.sourceAccount} · ${enquiry.acquisition.objectType}`,
          },
          {
            label: "Source record",
            value: enquiry.acquisition.recordId ? "On file" : "None supplied",
          },
          {
            label: "Evidence reference",
            value: enquiry.acquisition.evidenceRef
              ? "On file · no permission granted"
              : "None supplied",
          },
        ]
      : []),
    { label: "Created", value: formatIstDateTime(enquiry.createdAt) },
  ];

  return (
    <Stack gap="sm">
      {justSaved && (
        <Notice tone="success" role="status">
          Enquiry saved. No contact scheduled.
        </Notice>
      )}
      <DescriptionList items={items} />
      <p>Next step · {enquiry.nextStep}</p>
    </Stack>
  );
}
