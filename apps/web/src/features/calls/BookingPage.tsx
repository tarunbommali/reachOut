import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Languages, UserRound } from "lucide-react";
import { findContact, getContactStatus, isCallbackDue } from "../../shared/lib/contact";
import { formatIstTime } from "../../shared/lib/format";
import {
  useWorkspaceActions,
  type DemoSlot,
} from "../../shared/lib/use-workspace-actions";
import { Button } from "../../shared/ui/Button";
import {
  BackLink,
  Badge,
  QuoteBlock,
  RecordUnavailable,
} from "../../shared/ui/Display";
import { Panel, Row, Stack } from "../../shared/ui/Layout";
import { StopControls } from "../stops/StopControls";
import type { WorkProps } from "../dashboard/DashboardPage";
import { SlotPicker } from "./SlotPicker";

export function Booking({ data, busy, run }: WorkProps) {
  const { id } = useParams();
  const person = findContact(data.contacts, id);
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
            <h1>Inbound simulation</h1>
            <Badge tone="accent">
              <Languages size={15} /> Hindi
            </Badge>
          </Row>
          <p>{person.number} · 4 pm IST · Scripted staff rehearsal</p>
          <QuoteBlock language="Hindi" text="हिंदी में बताइए। क्या शनिवार को डेमो है?" />

          {!verified && person.booking === "none" ? (
            <Stack gap="sm">
              <h2>Previous details hidden until verified</h2>
              <p>
                This example uses a fictional staff verification result. It never places a
                call.
              </p>
              <div>
                <Button variant="primary" onClick={() => setVerified(true)}>
                  <UserRound size={17} /> Use verified fixture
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
                    Calendar confirmation pending. The slot stays held. No callback will
                    start.
                  </p>
                  <div>
                    <Button
                      variant="primary"
                      disabled={busy}
                      onClick={() => actions.reconcileBooking(person.id)}
                    >
                      Simulate calendar confirmation
                    </Button>
                  </div>
                </>
              ) : person.booking === "confirmed" ? (
                <>
                  <p>Demo confirmed · Sat 26 Dec · {formatIstTime(person.slot)} IST</p>
                  <p>{statusMeta.label}</p>
                </>
              ) : isCallbackDue(person) && person.purposes.includes("Demo") ? (
                <SlotPicker
                  backup={data.account.role === "representative" ? undefined : person.backup ?? null}
                  selectedSlot={slot}
                  unavailable={data.unavailable}
                  busy={busy}
                  onSelectSlot={setSlot}
                  onConfirm={() => actions.bookDemo(person.id, slot, "confirmed")}
                  onSimulateTimeout={() => actions.bookDemo(person.id, slot, "timeout")}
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
