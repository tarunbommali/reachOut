import { useState } from "react";
import { TransferReason, type TaskDetail } from "@reachout/contracts";
import { formatIstDateTime } from "../../shared/lib/format";
import type { TaskTransfer } from "@reachout/contracts";
import { TaskReassignSchema } from "../../shared/lib/validation";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, Panel, Row, Stack } from "../../shared/ui/Layout";

export function TaskAssignmentPanel({
  contact,
  busy,
  onReassign,
}: {
  contact: Pick<
    TaskDetail | import("@reachout/contracts").Contact,
    "owner" | "assignees" | "transfers"
  >;
  busy: boolean;
  onReassign: (assigneeId: string, reason: TaskTransfer["reason"]) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [assigneeId, setAssigneeId] = useState("");
  const [reason, setReason] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    assigneeId?: string;
    reason?: string;
  }>({});
  const [summaryError, setSummaryError] = useState("");

  const owners = contact.assignees ?? [];
  const history = contact.transfers ?? [];

  if (!owners.length && !history.length) return null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = TaskReassignSchema.safeParse({ assigneeId, reason });
    if (!parsed.success) {
      const nextErrors: { assigneeId?: string; reason?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "assigneeId")
          nextErrors.assigneeId = "Choose a teammate.";
        if (issue.path[0] === "reason") nextErrors.reason = "Choose a reason.";
      }
      setFieldErrors(nextErrors);
      setSummaryError("Check the highlighted fields.");
      return;
    }
    setFieldErrors({});
    setSummaryError("");
    onReassign(parsed.data.assigneeId, parsed.data.reason);
  }

  return (
    <Panel>
      <Stack>
        <Row>
          <h2>Task owner · {contact.owner}</h2>
          {owners.length > 0 && !editing && (
            <Button disabled={busy} onClick={() => setEditing(true)}>
              Reassign task
            </Button>
          )}
        </Row>

        {editing && (
          <form className="ui-stack" noValidate onSubmit={handleSubmit}>
            <p>
              Only the owner changes. Deadlines, bookings and call preferences
              stay the same.
            </p>
            {summaryError && (
              <Notice tone="danger" role="alert">
                {summaryError}
              </Notice>
            )}
            <div className="ui-form-grid">
              <Field
                id="reassign-assignee"
                label="New owner"
                error={fieldErrors.assigneeId}
              >
                <select
                  id="reassign-assignee"
                  name="assigneeId"
                  value={assigneeId}
                  aria-invalid={Boolean(fieldErrors.assigneeId)}
                  aria-describedby={
                    fieldErrors.assigneeId
                      ? "reassign-assignee-error"
                      : undefined
                  }
                  onChange={(e) => {
                    setAssigneeId(e.target.value);
                    setFieldErrors((prev) => ({
                      ...prev,
                      assigneeId: undefined,
                    }));
                    setSummaryError("");
                  }}
                >
                  <option value="">Choose a teammate</option>
                  {owners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name} · {owner.role}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                id="reassign-reason"
                label="Reason"
                error={fieldErrors.reason}
              >
                <select
                  id="reassign-reason"
                  name="reason"
                  value={reason}
                  aria-invalid={Boolean(fieldErrors.reason)}
                  aria-describedby={
                    fieldErrors.reason ? "reassign-reason-error" : undefined
                  }
                  onChange={(e) => {
                    setReason(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, reason: undefined }));
                    setSummaryError("");
                  }}
                >
                  <option value="">Choose a reason</option>
                  {TransferReason.options.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="ui-actions">
              <Button type="submit" variant="primary" disabled={busy}>
                Confirm reassignment
              </Button>
              <Button
                disabled={busy}
                onClick={() => {
                  setEditing(false);
                  setFieldErrors({});
                  setSummaryError("");
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {history.length > 0 && (
          <details>
            <summary className="ui-staff-summary">
              Assignment history ({history.length})
            </summary>
            {history
              .slice()
              .reverse()
              .map((item, idx) => (
                <div className="ui-divider-row" key={idx}>
                  <strong>
                    {item.from} → {item.to}
                  </strong>
                  <small>
                    {item.reason} · {item.by} · {formatIstDateTime(item.at)}
                  </small>
                </div>
              ))}
          </details>
        )}
      </Stack>
    </Panel>
  );
}
