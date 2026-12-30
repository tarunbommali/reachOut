import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Languages, UserRound } from "lucide-react";
import {
  findContact,
  getContactStatus,
  isCallbackDue,
} from "../../shared/lib/contact";
import { formatIstTime } from "../../shared/lib/format";
import {
  useWorkspaceActions,
  type DemoSlot,
} from "../../shared/lib/use-workspace-actions";
import { Button } from "../../shared/ui/Button";
import {
  BackLink,
  Badge,
  RecordUnavailable,
} from "../../shared/ui/Display";
import { Panel, Row, Stack } from "../../shared/ui/Layout";
import { StopControls } from "../stops/StopControls";
import type { WorkProps } from "../dashboard/DashboardPage";
import { SlotPicker } from "./SlotPicker";

export function Booking({ data, busy, run }: WorkProps) {
  const { id } = useParams();
  const person = findContact(data.contacts, id);
  const date = data.company?.bookingDate;
  const bookingDate = date
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: "UTC",
        weekday: "short",
        day: "numeric",
        month: "short",
      })
        .format(new Date(date))
        .replace(",", "")
    : "";
  const actions = useWorkspaceActions(data.version, run);
  const [verified, setVerified] = useState(false);
  const [slot, setSlot] = useState<DemoSlot>("11:00");

  useEffect(() => {
    setVerified(false);
  }, [id]);

  if (!person || person.enquiry || person.origin) return <RecordUnavailable />;

  const statusMeta = getContactStatus(person);

  return (
    <Stack>
      <BackLink to="/app/dashboard" label="Back to dashboard" />

      <Panel>
        <Stack>
          <Row>
            <h1>Inbound booking</h1>
            <Badge tone="accent">
              <Languages size={15} /> {person.language}
            </Badge>
          </Row>
          <p>{person.number} · Staff booking</p>

          {!verified && person.booking === "none" ? (
            <Stack gap="sm">
              <h2>Previous details hidden until verified</h2>
              <p>
                Confirm only after verifying the customer. This page does not
                place a call.
              </p>
              <div>
                <Button variant="primary" onClick={() => setVerified(true)}>
                  <UserRound size={17} /> Confirm identity
                </Button>
              </div>
            </Stack>
          ) : (
            <Stack gap="sm">
              <h2>
                {person.name} · {data.company?.offer}
              </h2>
              {person.booking === "pending" ? (
                <>
                  <p>
                    Calendar confirmation pending. The slot stays held. No
                    callback will start.
                  </p>
                  <div>
                    <Button
                      variant="primary"
                      disabled={busy}
                      onClick={() => actions.reconcileBooking(person.id)}
                    >
                      Confirm held booking
                    </Button>
                  </div>
                </>
              ) : person.booking === "confirmed" ? (
                <>
                  <p>
                    Demo confirmed · {bookingDate} ·{" "}
                    {formatIstTime(person.slot)} IST
                  </p>
                  <p>{statusMeta.label}</p>
                </>
              ) : bookingDate &&
                isCallbackDue(person) &&
                person.purposes.includes("Demo") ? (
                <SlotPicker
                  bookingDate={bookingDate}
                  backup={
                    data.account.role === "representative"
                      ? undefined
                      : (person.backup ?? null)
                  }
                  selectedSlot={slot}
                  unavailable={data.unavailable}
                  busy={busy}
                  onSelectSlot={setSlot}
                  onConfirm={() => actions.bookDemo(person.id, slot, "confirm")}
                  onHold={() => actions.bookDemo(person.id, slot, "hold")}
                />
              ) : (
                <p>{statusMeta.label}</p>
              )}
            </Stack>
          )}

          <div>
            <StopControls person={person} />
          </div>
        </Stack>
      </Panel>
    </Stack>
  );
}
