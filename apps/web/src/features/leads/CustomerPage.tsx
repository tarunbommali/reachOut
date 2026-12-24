import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { PhoneCall } from "lucide-react";
import {
  findContact,
  formatPurposes,
  getContactStatus,
  isCallbackDue,
} from "../../shared/lib/contact";
import { formatIstTime } from "../../shared/lib/format";
import {
  useWorkspaceActions,
  type CallbackTimeSlot,
} from "../../shared/lib/use-workspace-actions";
import { CALLBACK_SLOTS } from "../../shared/lib/validation";
import { Button, ButtonLink } from "../../shared/ui/Button";
import {
  Avatar,
  BackLink,
  Badge,
  DescriptionList,
  RecordUnavailable,
} from "../../shared/ui/Display";
import { Notice, Panel, Row, Stack } from "../../shared/ui/Layout";
import { StopControls } from "../stops/StopControls";
import type { WorkProps } from "../dashboard/DashboardPage";
import { TaskAssignmentPanel } from "../tasks/TaskAssignmentPanel";
import { EnquiryTimeline } from "./EnquiryTimeline";
import { stages } from "./Pipeline";

export function Customer({
  data,
  run,
  busy,
  token,
}: WorkProps & { token: string }) {
  const { id } = useParams();
  const person = findContact(data.contacts, id);
  const actions = useWorkspaceActions(data.version, run);
  const [rescheduling, setRescheduling] = useState(false);
  const locationState = useLocation().state as { saved?: string } | null;
  const justSaved = locationState?.saved === id;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [justSaved, id]);

  const timeline = data.timeline;
  if (!person || !timeline) return <RecordUnavailable />;
  const summary = timeline.summary;

  const statusMeta = getContactStatus(person);
  const callbackDue = isCallbackDue(person);
  const canOpenBooking =
    person.booking === "pending" ||
    (callbackDue && person.purposes.includes("Demo"));

  return (
    <Stack>
      <BackLink to="/app/leads" label="Back to leads" />

      <Panel>
        <Stack>
          <Row justify="start">
            <Avatar name={person.name} />
            <div>
              <h1 ref={headingRef} tabIndex={-1}>
                {person.name}
              </h1>
              <small>
                {person.number} · {person.language}
              </small>
            </div>
          </Row>

          <Row>
            <h2>{stages[summary.stage]}</h2>
            {statusMeta.label !== stages[summary.stage] && (
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
            )}
            <Badge>{summary.offer}</Badge>
          </Row>

          {person.booking === "confirmed" && (
            <p>
              Confirmed ·{" "}
              {person.slot
                ? `26 Dec at ${formatIstTime(person.slot)} IST`
                : "Slot not recorded"}{" "}
              · Attendance pending
            </p>
          )}
          {person.reviewDue && (
            <p>Review due by {formatIstTime(person.reviewDue)} IST</p>
          )}
          {callbackDue && <p>Wed 23 Dec IST · {formatPurposes(person)}</p>}
          {justSaved && (
            <Notice tone="success" role="status">
              Enquiry saved. No contact scheduled.
            </Notice>
          )}
          <DescriptionList
            items={[
              {
                label: "Objective",
                value:
                  summary.objective === "Fees"
                    ? "Discuss fees"
                    : summary.objective === "Demo"
                      ? "Book a demo"
                      : summary.objective,
              },
              { label: "Owner", value: summary.owner },
              {
                label: "Source",
                value:
                  timeline.source === "csv"
                    ? "CSV" +
                      (timeline.sourceLabel ? " · " + timeline.sourceLabel : "")
                    : timeline.source === "manual"
                      ? "Manual"
                      : "Not recorded",
              },
              ...(timeline.purpose
                ? [{ label: "Purpose", value: timeline.purpose }]
                : []),
            ]}
          />
          <p>Next step · {summary.nextStep}</p>

          <div className="ui-actions">
            {person.status === "help" && (
              <Button
                variant="primary"
                disabled={busy}
                onClick={() => actions.acknowledgeHelp(person.id)}
              >
                Acknowledge request
              </Button>
            )}
            {canOpenBooking && (
              <ButtonLink
                variant="primary"
                to={`/app/calls/${encodeURIComponent(person.id)}`}
              >
                <PhoneCall size={17} />
                {person.booking === "pending"
                  ? "Review pending demo"
                  : "Simulate inbound call"}
              </ButtonLink>
            )}
            {callbackDue && (
              <>
                <Button onClick={() => setRescheduling((open) => !open)}>
                  Reschedule
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => actions.cancelCallback(person.id)}
                >
                  Cancel callback
                </Button>
              </>
            )}
          </div>

          {rescheduling && callbackDue && (
            <Stack gap="sm">
              <p>
                Select a new time agreed in the fictional scenario · 23 Dec IST
              </p>
              <div className="ui-actions">
                {CALLBACK_SLOTS.map((slot: CallbackTimeSlot) => (
                  <Button
                    key={slot}
                    disabled={busy || slot === person.time}
                    onClick={() => {
                      actions.rescheduleCallback(person.id, slot);
                      setRescheduling(false);
                    }}
                  >
                    {formatIstTime(slot)}
                  </Button>
                ))}
              </div>
            </Stack>
          )}
        </Stack>
      </Panel>

      <EnquiryTimeline
        key={person.id + ":" + data.version}
        token={token}
        timeline={timeline}
        version={data.version}
      />
      <TaskAssignmentPanel
        key={`${person.id}-${data.version}`}
        contact={person}
        busy={busy}
        onReassign={(assigneeId, reason) =>
          actions.reassignTask(person.id, assigneeId, reason)
        }
      />

      <Panel>
        <Stack gap="sm">
          <h2>Number preferences</h2>
          {summary.restriction === "confirmed" && (
            <p>
              Sales calls stopped for this number at this business. Bookings
              stay unchanged.
            </p>
          )}
          {summary.restriction && summary.restriction !== "confirmed" && (
            <p>
              Do not call. Check the stop status before taking any further
              action.
            </p>
          )}
          <StopControls person={person} history />
        </Stack>
      </Panel>
    </Stack>
  );
}
