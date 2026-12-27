import { useRef, useState, type ReactNode, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarClock, Plus } from "lucide-react";
import {
  CallbackInput,
  type AuthUser,
  type TaskSummary,
  type TaskTransfer,
} from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import { workCounts } from "../../shared/lib/contact";
import {
  formatCallbackInstant,
  formatIstInstant,
} from "../../shared/lib/format";
import { Button, ButtonLink } from "../../shared/ui/Button";
import { Avatar, Badge, DescriptionList } from "../../shared/ui/Display";
import { Field } from "../../shared/ui/Field";
import { Notice, PageHeader, Panel, Row, Stack } from "../../shared/ui/Layout";
import { TaskAssignmentPanel } from "./TaskAssignmentPanel";

type View = "dashboard" | "tasks" | "leads";

// Replace stale data with an unavailable state even on a failed refresh.
// Keep each view scoped to the active session and discard it on navigation.
function useWork<T>(
  user: AuthUser,
  view: string,
  load: (signal: AbortSignal) => Promise<T>,
) {
  return useQuery({
    queryKey: ["assigned-work", user.businessId, user.id, user.role, view],
    queryFn: async ({ signal }) => {
      try {
        return { value: await load(signal) };
      } catch (error) {
        if (signal.aborted) throw error;
        return {
          failure:
            error instanceof RequestError && [403, 404].includes(error.status)
              ? "Record unavailable"
              : "Unable to refresh. Check your connection and try again.",
        };
      }
    },
    // The clock and overdue totals must advance even if the returned rows did not change.
    structuralSharing: view !== "dashboard",
    gcTime: 0,
    networkMode: "always",
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: "always",
  });
}

function useRequestKey() {
  const last = useRef<{ body: string; key: string } | null>(null);
  return (input: unknown) => {
    const body = JSON.stringify(input);
    if (!last.current || last.current.body !== body)
      last.current = { body, key: crypto.randomUUID() };
    return last.current.key;
  };
}

function CallbackForm({ user, close }: { user: AuthUser; close: () => void }) {
  const navigate = useNavigate();
  const team = useWork(user, "callback-owners", () => api.teamMembers());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const key = useRequestKey();
  const members = team.data?.value?.filter(
    (m) => !m.reviewOnly && m.status === "active" && m.role !== "OWNER",
  );
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const due = new Date(String(fields.get("dueAt")) + "+05:30");
    const parsed = CallbackInput.safeParse({
      name: fields.get("name"),
      phoneLast4: fields.get("phoneLast4") || undefined,
      purpose: fields.get("purpose"),
      privateNote: fields.get("privateNote"),
      dueAt: Number.isFinite(due.getTime()) ? due.toISOString() : "",
      assigneeId: fields.get("assigneeId"),
    });
    if (!parsed.success) {
      setError("Check the customer, purpose, time and teammate.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { id } = await api.createCallback(parsed.data, key(parsed.data));
      close();
      navigate("/app/tasks/" + id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the callback.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Panel>
      <form className="ui-stack" onSubmit={save}>
        <h2>New callback</h2>
        <p>
          Save an assignment only. This does not place a call or establish
          consent.
        </p>
        <div className="ui-form-grid">
          <Field id="callback-name" label="Customer name">
            <input id="callback-name" name="name" required maxLength={100} />
          </Field>
          <Field id="callback-number" label="Last four phone digits (optional)">
            <input
              id="callback-number"
              name="phoneLast4"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
            />
          </Field>
          <Field id="callback-time" label="Callback time (IST)">
            <input
              id="callback-time"
              name="dueAt"
              type="datetime-local"
              required
            />
          </Field>
          <Field id="callback-assignee" label="Assign to">
            <select
              id="callback-assignee"
              name="assigneeId"
              required
              defaultValue=""
            >
              <option value="">Choose a teammate</option>
              {members?.map((m) => (
                <option key={m.membershipId} value={m.membershipId}>
                  {m.name} · {m.role}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field
          id="callback-purpose"
          label="Purpose"
          hint="Visible to the assigned teammate."
        >
          <input
            id="callback-purpose"
            name="purpose"
            maxLength={180}
            required
          />
        </Field>
        <Field
          id="callback-note"
          label="Private note (optional)"
          hint="Only owners and managers can read this."
        >
          <textarea id="callback-note" name="privateNote" maxLength={1000} />
        </Field>
        {members?.length === 0 && (
          <Notice>
            Add a manager or staff member in Team &amp; Roles first.
          </Notice>
        )}
        {(error || team.data?.failure) && (
          <Notice tone="danger" role="alert">
            {error || team.data?.failure}
          </Notice>
        )}
        <Row justify="start">
          <Button
            type="submit"
            variant="primary"
            disabled={busy || !members?.length}
          >
            Save callback
          </Button>
          <Button onClick={close} disabled={busy}>
            Cancel
          </Button>
        </Row>
      </form>
    </Panel>
  );
}

export function AssignedWork({
  user,
  view,
  compact,
  summary,
}: {
  summary?: (rows?: TaskSummary[]) => ReactNode;
  compact?: boolean;
  user: AuthUser;
  view: View;
}) {
  const [creating, setCreating] = useState(false);
  const query = useWork(user, view, (signal) => api.assignedWork(view, signal));
  const rows = query.data?.value;
  const counts =
    view === "dashboard" && !compact && rows
      ? workCounts([], rows, rows[0]?.timezone ?? "Asia/Kolkata")
      : null;
  if (compact && rows?.length === 0 && view === "leads") return null;
  const manage = user.permissions.includes("leads:write");
  const heading =
    view === "dashboard"
      ? "Upcoming callbacks"
      : view === "leads"
        ? "Leads"
        : "Today’s work";
  const action =
    manage && !creating ? (
      <Button variant="primary" onClick={() => setCreating(true)}>
        <Plus size={16} />
        Add callback
      </Button>
    ) : null;
  return (
    <Stack>
      {summary?.(rows)}
      {counts && (
        <Row>
          <span>
            Callbacks due <strong>{counts.due}</strong>
          </span>
          <span>
            Overdue tasks <strong>{counts.overdue}</strong>
          </span>
        </Row>
      )}
      {view === "dashboard" || compact ? (
        <Row>
          <h2>{compact ? "Upcoming callbacks" : heading}</h2>
          {action}
        </Row>
      ) : (
        <PageHeader
          title={heading}
          subtitle={
            manage
              ? "Business callbacks in deadline order"
              : "Only callbacks assigned to you"
          }
          aside={action}
        />
      )}
      {creating && manage && (
        <CallbackForm user={user} close={() => setCreating(false)} />
      )}
      <Panel>
        {query.data?.failure ? (
          <Notice role="alert" tone="warning">
            {query.data.failure}
          </Notice>
        ) : !rows ? (
          <p>Loading callbacks…</p>
        ) : !rows.length ? (
          <>
            {!manage && view === "dashboard" && !compact && (
              <p>No work assigned yet.</p>
            )}
            <p>
              {manage
                ? "No callbacks scheduled yet."
                : "No callbacks assigned to you."}
            </p>
          </>
        ) : (
          <Stack>
            {rows.map((r) => (
              <Row key={r.id}>
                <Row justify="start">
                  <Avatar name={r.name} />
                  <div>
                    <strong>{r.name}</strong> {r.number}
                    <p>{r.purpose}</p>
                    <small>Task owner · {r.owner}</small>
                  </div>
                </Row>
                <Row justify="start">
                  <Badge>
                    <CalendarClock size={15} />{" "}
                    {formatCallbackInstant(r.dueAt, r.timezone)}
                  </Badge>
                  <ButtonLink
                    to={
                      view === "leads"
                        ? "/app/leads/" + r.leadId
                        : "/app/tasks/" + r.id
                    }
                  >
                    View customer
                  </ButtonLink>
                </Row>
              </Row>
            ))}
          </Stack>
        )}
      </Panel>
    </Stack>
  );
}

export function CustomerTask({
  user,
  view,
}: {
  user: AuthUser;
  view: "tasks" | "leads";
}) {
  const { id = "" } = useParams();
  const query = useWork(user, view + "/" + id, (signal) =>
    api.customerTask(view, id, signal),
  );
  const [scheduling, schedule] = useState(false);
  const task = query.data?.value;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const key = useRequestKey();
  const back = (
    <ButtonLink to={"/app/" + view}>
      Back to {view === "tasks" ? "tasks" : "leads"}
    </ButtonLink>
  );
  if (!task)
    return (
      <Stack>
        <PageHeader
          title={query.data?.failure ?? "Loading callback…"}
          aside={back}
        />
      </Stack>
    );
  async function transfer(assigneeId: string, reason: TaskTransfer["reason"]) {
    if (!task || busy) return;
    setBusy(true);
    setError("");
    const input = { assigneeId, reason, expected_version: task.version };
    try {
      await api.transferCallback(task.id, input, key([task.id, input]));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not transfer this task.",
      );
    } finally {
      await query.refetch();
      setBusy(false);
    }
  }
  return (
    <Stack>
      <PageHeader
        title={task.name}
        subtitle={task.number || "Customer callback"}
        aside={back}
      />
      <Panel>
        <Stack>
          <Row>
            <h2>
              Callback · {formatCallbackInstant(task.dueAt, task.timezone)}
            </h2>
            <Badge>Assigned to {task.owner}</Badge>
            {task.inRecovery ? (
              <p>Waiting for the owner to restore coverage.</p>
            ) : (
              <Button onClick={() => schedule(!scheduling)}>Reschedule</Button>
            )}
            {!task.inRecovery && scheduling && (
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  const next = new Date(
                    String(new FormData(event.currentTarget).get("time")),
                  ).toISOString();
                  setBusy(true);
                  setError("");
                  try {
                    await api.reschedule(
                      task.id,
                      task.dueAt,
                      next,
                      key([task.id, task.dueAt, next]),
                    );
                    schedule(false);
                  } catch (e) {
                    setError(
                      e instanceof Error ? e.message : "Could not reschedule.",
                    );
                  } finally {
                    await query.refetch();
                    setBusy(false);
                  }
                }}
              >
                <label>
                  New local time
                  <input required type="datetime-local" name="time" />
                </label>
                <Button type="submit" disabled={busy}>
                  Save time
                </Button>
              </form>
            )}
          </Row>
          <DescriptionList
            items={[
              { label: "Purpose", value: task.purpose },
              { label: "Booking", value: "No linked booking" },
              {
                label: "Calling permission",
                value: "Unverified. Check consent and opt-outs before calling.",
              },
              ...(task.privateNote
                ? [{ label: "Private note", value: task.privateNote }]
                : []),
            ]}
          />
        </Stack>
      </Panel>
      {error && (
        <Notice tone="warning" role="alert">
          {error}
        </Notice>
      )}
      {task.assignees ? (
        <TaskAssignmentPanel
          key={task.id + ":" + task.version}
          contact={task}
          busy={busy}
          onReassign={transfer}
        />
      ) : (
        task.timeline.length > 0 && (
          <Panel>
            <Stack>
              <h2>Timeline</h2>
              {task.timeline.map((e, i) => (
                <Row key={i}>
                  <span>{e.label}</span>
                  <small>{formatIstInstant(e.at)}</small>
                </Row>
              ))}
            </Stack>
          </Panel>
        )
      )}
    </Stack>
  );
}
