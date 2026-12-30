import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Clock3, ShieldAlert, UserPlus, Users } from "lucide-react";
import {
  AccessReason,
  INVITE_CLOSED,
  StaffRole,
  type Offer,
  type TeamAction,
  type TeamView,
} from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import { formatIstInstant } from "../../shared/lib/format";
import {
  TeamInviteSchema,
  TeamManageSchema,
  TeamRecoverSchema,
} from "../../shared/lib/validation";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, Panel, Row, Stack } from "../../shared/ui/Layout";

const ROLE_LABELS = {
  manager: "Manager",
  representative: "Representative",
  reviewer: "QA reviewer",
  owner: "Owner",
} as const;

const ROLE_SCOPES = {
  manager: "Business operations, manual leads and CSV import.",
  representative: "Assigned work only.",
  reviewer: "Masked review samples only.",
} as const;

const ACTION_LABELS: Record<string, string> = {
  changeRole: "Role changed",
  withdraw: "Invitation withdrawn",
  invite: "Invitation created",
  accept: "Invitation accepted",
  remove: "Access removed",
  emergency: "Emergency revocation",
  recover: "Recovery assigned",
};

const UNCERTAIN_MESSAGE =
  "We couldn’t confirm the change. Check its status before trying again.";

function isClientRejection(error: Error | null): boolean {
  return error instanceof RequestError && error.status < 500;
}

export function Invitation({
  offer,
  token,
  exit,
}: {
  offer: Offer;
  token: import("@reachout/contracts").LoginInput;
  exit: (notice?: string) => void;
}) {
  const [key] = useState(() => crypto.randomUUID());
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const timer = setTimeout(
      () => setExpired(true),
      Math.max(0, Date.parse(offer.expiresAt) - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [offer]);

  const accept = useMutation({
    mutationFn: () => api.accept(token, offer.id, key),
    onSuccess: (receipt) => exit(receipt.message),
  });

  const closed = expired || isClientRejection(accept.error);

  return (
    <main className="ui-signin">
      <h1>Review invitation</h1>
      {closed ? (
        <Notice tone="danger" role="alert">
          {INVITE_CLOSED}
        </Notice>
      ) : (
        <Stack gap="sm">
          <strong>{offer.recipient}</strong>
          <h2>
            You’re invited to join {offer.business} as {ROLE_LABELS[offer.role]}
            .
          </h2>
          <p>{ROLE_SCOPES[offer.role]} No billing or Team access.</p>
          <p>
            Invited by {offer.issuer} · Expires{" "}
            {formatIstInstant(offer.expiresAt)}
          </p>
          <small>No email or text will be sent.</small>
          {accept.error && (
            <Notice tone="danger" role="alert">
              {UNCERTAIN_MESSAGE}
            </Notice>
          )}
          <Button
            variant="primary"
            disabled={accept.isPending}
            onClick={() => accept.mutate()}
          >
            {accept.isPending
              ? "Accepting…"
              : accept.error
                ? "Retry"
                : "Accept invitation"}
          </Button>
        </Stack>
      )}
      <Button disabled={accept.isPending} onClick={() => exit()}>
        Back to accounts
      </Button>
    </main>
  );
}

type Staff = TeamView["active"][number];
type PanelKind =
  | { type: "invite" }
  | { type: "manage"; member: Staff }
  | { type: "withdraw"; offer: Offer }
  | { type: "recover" };
type EditState = { view: TeamView; panel: PanelKind; trigger: HTMLElement };

function WorkList({ work }: { work: Staff["work"] }) {
  const earliest = work[0]?.due;
  return (
    <div>
      <strong>Open work ({work.length})</strong>
      {earliest && <p>Earliest deadline · {earliest}</p>}
      {work.length > 0 && (
        <details>
          <summary className="ui-staff-summary">Review deadlines</summary>
          {work.map((w) => (
            <p key={w.ref}>
              {w.type} · {w.ref} · {w.due ?? "No deadline"}{" "}
              {w.overdue ? "· Overdue" : ""}
            </p>
          ))}
        </details>
      )}
    </div>
  );
}

function TeamDecisionEditor({
  edit,
  cancel,
  save,
  busy,
}: {
  edit: EditState;
  cancel: () => void;
  save: (action: TeamAction) => void;
  busy: boolean;
}) {
  const { view, panel } = edit;
  const { version } = view;
  const person = panel.type === "manage" ? panel.member : undefined;

  const [mode, setMode] = useState<"changeRole" | "remove" | "emergency">(
    "changeRole",
  );
  const [role, setRole] = useState<StaffRole | "">("");
  const [recipient, setRecipient] = useState("");
  const [reason, setReason] = useState("");
  const [successor, setSuccessor] = useState("");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const destructive = panel.type === "withdraw" || mode !== "changeRole";

  useEffect(() => {
    const target = destructive ? "button[data-cancel]" : "select";
    (
      formRef.current?.querySelector<HTMLElement>(target) ??
      formRef.current?.querySelector<HTMLElement>("button[data-cancel]")
    )?.focus();
  }, [destructive, mode]);

  const candidates = view.active.filter(
    (m) =>
      m.id !== person?.id &&
      (m.role === "manager" || m.role === "representative"),
  );
  const next = candidates.find((m) => m.id === successor);
  const work = panel.type === "recover" ? view.recovery : (person?.work ?? []);
  const needsTransfer =
    work.length > 0 &&
    (panel.type === "recover" ||
      mode === "remove" ||
      (mode === "changeRole" && role === "reviewer"));
  const missingCandidate = needsTransfer && !candidates.length;

  function setFieldInvalid(name: string, message: string) {
    setError(message);
    formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  }

  function handleSubmit() {
    if (panel.type === "invite") {
      const parsed = TeamInviteSchema.safeParse({ memberId: recipient, role });
      if (!parsed.success) {
        const first = parsed.error.issues[0];
        if (first?.path[0] === "memberId") {
          return setFieldInvalid("identity", "Choose a staff account.");
        }
        return setFieldInvalid("role", "Choose a role.");
      }
      return save({
        type: "invite",
        version,
        memberId: parsed.data.memberId,
        role: parsed.data.role,
      });
    }

    if (panel.type === "withdraw") {
      return save({
        type: "withdraw",
        version: panel.offer.version!,
        invitationId: panel.offer.id,
      });
    }

    if (panel.type === "recover") {
      const parsed = TeamRecoverSchema.safeParse({ successorId: successor });
      if (!parsed.success) {
        return setFieldInvalid(
          "successor",
          `Choose who will take over ${work.length} open items.`,
        );
      }
      return save({
        type: "recover",
        version,
        successorId: parsed.data.successorId,
      });
    }

    if (!person) return;

    if (mode === "changeRole" && !StaffRole.safeParse(role).success) {
      return setFieldInvalid("role", "Choose a role.");
    }

    const parsedManage = TeamManageSchema.safeParse({
      role: mode === "changeRole" && role ? role : undefined,
      reason,
      successorId: needsTransfer ? successor : undefined,
    });

    if (!parsedManage.success) {
      const first = parsedManage.error.issues[0];
      if (first?.path[0] === "reason") {
        return setFieldInvalid("reason", "Choose a reason.");
      }
      return setFieldInvalid(
        "successor",
        `Choose who will take over ${work.length} open items.`,
      );
    }

    if (needsTransfer && !next) {
      return setFieldInvalid(
        "successor",
        `Choose who will take over ${work.length} open items.`,
      );
    }

    const info = {
      version,
      memberId: person.id,
      reason: parsedManage.data.reason,
    };
    const planned = needsTransfer ? { ...info, successorId: successor } : info;

    if (mode === "changeRole" && parsedManage.data.role) {
      save({ type: "changeRole", ...planned, role: parsedManage.data.role });
    } else if (mode === "remove") {
      save({ type: "remove", ...planned });
    } else if (mode === "emergency") {
      save({ type: "emergency", ...info });
    }
  }

  function switchMode(value: typeof mode) {
    setMode(value);
    setError("");
    setSuccessor("");
    setRole("");
    setReason("");
  }

  const confirmLabel =
    panel.type === "invite"
      ? "Create invitation"
      : panel.type === "withdraw"
        ? "Confirm withdrawal"
        : panel.type === "recover"
          ? "Assign owner"
          : mode === "emergency"
            ? "Revoke access now"
            : mode === "remove"
              ? needsTransfer
                ? "Transfer and remove access"
                : "Confirm removal"
              : needsTransfer
                ? "Transfer and change role"
                : "Save role change";

  return (
    <Panel subtle>
      <form
        className="ui-stack"
        ref={formRef}
        aria-label="Team decision"
        onChange={() => setError("")}
        onKeyDown={(e) => {
          if (e.key === "Escape" && !busy) cancel();
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) handleSubmit();
        }}
      >
        <fieldset disabled={busy} className="ui-fieldset ui-stack">
          {panel.type === "invite" && (
            <>
              <h2>Invite staff</h2>
              <p>
                {view.business} · Invited by {view.issuer} · Expires{" "}
                {view.validityHours} hours after creation
              </p>
              <Field id="team-identity" label="Staff account">
                <select
                  id="team-identity"
                  name="identity"
                  aria-describedby="staff-error"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                >
                  <option value="">Choose a staff account</option>
                  {view.candidates.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </Field>
              {!view.candidates.length && (
                <p>
                  Check Active and Pending invitations before inviting this
                  person again.
                </p>
              )}
              <p>
                The recipient can accept at sign-in. No email or text will be
                sent.
              </p>
            </>
          )}

          {panel.type === "withdraw" && (
            <>
              <h2>Withdraw this invitation?</h2>
              <p>
                {panel.offer.recipient} · {ROLE_LABELS[panel.offer.role]}. It
                can no longer be accepted.
              </p>
            </>
          )}

          {person && (
            <>
              <h2>Manage access · {person.name}</h2>
              <p>
                {ROLE_LABELS[person.role]} ·{" "}
                {person.covers.length
                  ? `Backup for ${person.covers.join(", ")}`
                  : "No backup responsibilities"}
              </p>
              <WorkList work={work} />
              {mode === "changeRole" ? (
                <div className="ui-actions">
                  <Button onClick={() => switchMode("remove")}>
                    Remove access
                  </Button>
                  <Button
                    variant="stop"
                    onClick={() => switchMode("emergency")}
                  >
                    Revoke immediately
                  </Button>
                </div>
              ) : mode === "emergency" ? (
                <div>
                  <strong>End access now?</strong>
                  <p>
                    Open work goes to the eligible backup or to staff recovery.
                    Expected destination · {person.backup ?? "Staff recovery"}
                  </p>
                </div>
              ) : (
                <strong>Remove access</strong>
              )}
            </>
          )}

          {panel.type === "recover" && (
            <>
              <h2>Awaiting assignment</h2>
              <p>Queue operator · {view.issuer}</p>
              <WorkList work={work} />
            </>
          )}

          {(panel.type === "invite" || (person && mode === "changeRole")) && (
            <>
              <Field id="team-role" label={person ? "New role" : "Role"}>
                <select
                  id="team-role"
                  name="role"
                  aria-describedby="staff-error"
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffRole | "")}
                >
                  <option value="">Choose a role</option>
                  {StaffRole.options
                    .filter((r) => r !== person?.role)
                    .map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                </select>
              </Field>
              {role && (
                <p>
                  {person && (
                    <strong>
                      {ROLE_LABELS[person.role]} → {ROLE_LABELS[role]} ·{" "}
                    </strong>
                  )}
                  {ROLE_SCOPES[role]} No billing or Team access.
                </p>
              )}
            </>
          )}

          {person && (
            <Field id="team-reason" label="Reason">
              <select
                id="team-reason"
                name="reason"
                aria-describedby="staff-error"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="">Choose a reason</option>
                {AccessReason.options.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {needsTransfer &&
            (missingCandidate ? (
              <Notice tone="danger" role="alert">
                No eligible teammate is available. Assign coverage before
                removing access.
              </Notice>
            ) : (
              <>
                <Field id="team-successor" label="New owner">
                  <select
                    id="team-successor"
                    name="successor"
                    aria-describedby="staff-error"
                    value={successor}
                    onChange={(e) => setSuccessor(e.target.value)}
                  >
                    <option value="">Choose a teammate</option>
                    {candidates.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} · {ROLE_LABELS[m.role]}
                      </option>
                    ))}
                  </select>
                </Field>
                <p>
                  {next
                    ? `${next.name} will take over ${work.length} open items. Deadlines and bookings stay the same.`
                    : `Choose who will take over ${work.length} open items.`}
                </p>
              </>
            ))}

          <div id="staff-error" role="alert" className="ui-field-error">
            {error}
          </div>

          <div className="ui-actions">
            <Button data-cancel onClick={cancel}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={
                missingCandidate ||
                (panel.type === "invite" && !view.candidates.length)
              }
            >
              {confirmLabel}
            </Button>
          </div>
        </fieldset>
      </form>
    </Panel>
  );
}

export function Team({ token }: { token: string }) {
  const client = useQueryClient();
  const [edit, setEdit] = useState<EditState>();
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const query = useQuery({
    queryKey: ["team", token],
    queryFn: () => api.team(),
    refetchInterval: edit ? false : 10_000,
    refetchOnWindowFocus: !edit,
  });

  const mutation = useMutation({
    mutationFn: ({ action, key }: { action: TeamAction; key: string }) =>
      api.staff(action, key),
    onSuccess: async (receipt, { action }) => {
      const result = await query.refetch();
      void client.invalidateQueries({ queryKey: ["workspace", token] });
      const next =
        "successorId" in action
          ? edit?.view.active.find((m) => m.id === action.successorId)
          : undefined;
      setMessage(receipt.message + (next ? ` New owner · ${next.name}.` : ""));
      setEdit(undefined);
      const target =
        action.type === "invite"
          ? result.data?.pending.find(
              (i) =>
                i.recipient ===
                edit?.view.candidates.find((m) => m.id === action.memberId)
                  ?.name,
            )
          : undefined;
      requestAnimationFrame(() => {
        (target
          ? document.getElementById(`pending-${target.id}`)
          : headingRef.current
        )?.focus();
      });
    },
    onError: async (error) => {
      if (isClientRejection(error)) {
        setEdit(undefined);
        setFailure(error.message);
        await query.refetch();
        requestAnimationFrame(() => headingRef.current?.focus());
      }
    },
  });

  const view = query.data;
  if (query.error) {
    return (
      <Panel>
        <Stack gap="sm">
          <p role="alert">We couldn’t load your team. Try again.</p>
          <div>
            <Button onClick={() => void query.refetch()}>Retry</Button>
          </div>
        </Stack>
      </Panel>
    );
  }
  if (!view) return <p role="status">Loading team…</p>;

  const unknown = mutation.isError && !isClientRejection(mutation.error);

  function openPanel(panel: PanelKind, trigger: HTMLElement) {
    mutation.reset();
    setFailure("");
    setMessage("");
    setEdit({ panel, trigger, view: view! });
  }

  function cancelPanel() {
    const trigger = edit?.trigger;
    setEdit(undefined);
    mutation.reset();
    requestAnimationFrame(() => {
      (trigger?.isConnected ? trigger : headingRef.current)?.focus();
    });
  }

  return (
    <Stack className="ui-staff">
      <Row>
        <div>
          <Link className="ui-link" to="/app/settings">
            Settings
          </Link>{" "}
          · {view.business}
          <h1 tabIndex={-1} ref={headingRef}>
            Team &amp; Roles
          </h1>
        </div>
        {(!edit || edit.panel.type === "invite") && (
          <Button
            disabled={!!edit}
            variant="primary"
            onClick={(e) => openPanel({ type: "invite" }, e.currentTarget)}
          >
            <UserPlus size={18} />
            Invite staff
          </Button>
        )}
      </Row>

      <Link to="/app/settings/members" className="ui-link">
        Invite by email and manage invitations
      </Link>
      {(mutation.isPending || message) && (
        <div role="status">
          <Notice tone="success">
            {mutation.isPending ? "Saving…" : message}
          </Notice>
        </div>
      )}

      {failure && (
        <Notice tone="danger" role="alert">
          {failure}
        </Notice>
      )}

      {unknown && (
        <Panel>
          <Stack gap="sm">
            <p role="alert">{UNCERTAIN_MESSAGE}</p>
            <div className="ui-actions">
              <Button onClick={() => mutation.mutate(mutation.variables!)}>
                Retry
              </Button>
              <Button
                onClick={() => {
                  cancelPanel();
                  void query.refetch();
                }}
              >
                Check status
              </Button>
            </div>
          </Stack>
        </Panel>
      )}

      {edit && (
        <TeamDecisionEditor
          edit={edit}
          cancel={cancelPanel}
          busy={mutation.isPending || unknown}
          save={(action) =>
            mutation.mutate({ action, key: crypto.randomUUID() })
          }
        />
      )}

      {view.recovery.length > 0 && (
        <Panel tone="recovery">
          <Row>
            <div>
              <h2>
                <ShieldAlert size={18} /> Work awaiting assignment ·{" "}
                {view.recovery.length}
              </h2>
              <p>Staff recovery · {view.issuer}</p>
            </div>
            <Button
              disabled={Boolean(edit)}
              onClick={(e) => openPanel({ type: "recover" }, e.currentTarget)}
            >
              Review work
            </Button>
          </Row>
        </Panel>
      )}

      <Panel>
        <h2>
          <Users size={18} /> Active ({view.active.length})
        </h2>
        {view.active.length === 1 && <p>You’re the only active team member.</p>}
        {view.active.map((m) => (
          <div className="ui-staff-row" key={m.id}>
            <div>
              <strong>{m.name}</strong>
              <small>
                {ROLE_LABELS[m.role]}
                {m.role === "owner" ? " · You" : ` · ${m.work.length} open`}
              </small>
            </div>
            {m.role !== "owner" && (
              <Button
                disabled={Boolean(edit)}
                aria-label={`Manage access for ${m.name}`}
                onClick={(e) =>
                  openPanel({ type: "manage", member: m }, e.currentTarget)
                }
              >
                Manage access
              </Button>
            )}
          </div>
        ))}
      </Panel>

      <Panel>
        <h2>
          <Clock3 size={18} /> Pending invitations ({view.pending.length})
        </h2>
        {!view.pending.length && <p>No pending invitations.</p>}
        {view.pending.map((i) => (
          <div
            tabIndex={-1}
            id={`pending-${i.id}`}
            className="ui-staff-row"
            key={i.id}
          >
            <div>
              <strong>
                {i.recipient} · {ROLE_LABELS[i.role]}
              </strong>
              <small>
                Invited by {i.issuer} · Expires {formatIstInstant(i.expiresAt)}
              </small>
            </div>
            <Button
              disabled={Boolean(edit)}
              aria-label={`Withdraw invitation for ${i.recipient}`}
              onClick={(e) =>
                openPanel({ type: "withdraw", offer: i }, e.currentTarget)
              }
            >
              Withdraw invitation
            </Button>
          </div>
        ))}
      </Panel>

      <Panel>
        <details>
          <summary className="ui-staff-summary">
            Access history ({view.history.length})
          </summary>
          {!view.history.length && <p>No access changes yet.</p>}
          {view.history.map((h) => (
            <div className="ui-staff-event" key={h.ref}>
              <strong>
                {ACTION_LABELS[h.action] ?? h.action} · {h.from} → {h.to}
              </strong>
              <p>
                {h.reason} · {h.outcome}
              </p>
              <small>
                {formatIstInstant(h.at)} · Actor {h.actor} · Subject {h.subject}{" "}
                · Business {h.business} · Event {h.ref.slice(0, 8)}
              </small>
            </div>
          ))}
        </details>
      </Panel>
    </Stack>
  );
}
