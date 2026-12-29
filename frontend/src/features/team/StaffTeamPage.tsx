import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { UserPlus, Users } from "lucide-react";
import {
  AccessReason,
  type StaffUpdateInput,
  StaffRole,
  IssueInvitation,
  type AssignableStaffRole as AssignableStaffRoleType,
} from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import { formatIstInstant } from "../../shared/lib/format";
import { Badge } from "../../shared/ui/Display";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, PageHeader, Panel, Row, Stack } from "../../shared/ui/Layout";

export function StaffTeamPage({ isOwner }: { isOwner: boolean }) {
  const client = useQueryClient();
  const [successors, setSuccessors] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("representative");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [reasons, setReasons] = useState<Record<string, string>>({});
  const preview = useQuery({
    queryKey: ["team", "members-preview"],
    queryFn: api.team,
    enabled: isOwner,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const membersQuery = useQuery({
    queryKey: ["team-members"],
    queryFn: api.teamMembers,
  });

  const offers = useQuery({
    queryKey: ["team", "invitations"],
    queryFn: api.invitations,
    enabled: isOwner,
    refetchInterval: 30000,
  });
  const invite = useMutation({
    mutationFn: (
      command:
        | { key: string; input: IssueInvitation }
        | {
            key: string;
            action: "resend" | "revoke";
            id: string;
            version: number;
          },
    ) =>
      "input" in command
        ? api.issueInvitation(command.input, command.key)
        : api.updateInvitation(
            command.id,
            command.version,
            command.action,
            command.key,
          ),
    retry: (n, err) =>
      n === 0 && err instanceof RequestError && err.status >= 500,
    onSuccess: async (receipt) => {
      setStatusMessage(receipt.message);
      setErrorMessage("");
      setAdding(false);
      setEmail("");
      await client.invalidateQueries({ queryKey: ["team"] });
    },
    onError: async (err) => {
      setStatusMessage("");
      setErrorMessage(err.message);
      await client.invalidateQueries({ queryKey: ["team"] });
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({
      membershipId,
      input,
      key,
    }: {
      membershipId: string;
      input: StaffUpdateInput;
      key: string;
    }) => api.updateTeamMember(membershipId, input, key),
    retry: (count, error) =>
      count === 0 && error instanceof RequestError && error.status >= 500,
    onSuccess: async (updated) => {
      setReasons({});
      setSuccessors({});
      await client.invalidateQueries({ queryKey: ["team"] });
      await client.invalidateQueries({ queryKey: ["team-members"] });
      setStatusMessage(
        `Updated ${updated.name} (${updated.role} · ${updated.status}).`,
      );
      setErrorMessage("");
    },
    onError: async (err) => {
      setStatusMessage("");
      setErrorMessage(err.message);
      if (err instanceof RequestError && err.status === 409) {
        setReasons({});
        setSuccessors({});
        await Promise.all([preview.refetch(), membersQuery.refetch()]);
      }
    },
  });
  function editMember({
    membershipId,
    role,
    status,
  }: {
    membershipId: string;
    role?: AssignableStaffRoleType;
    status?: "active" | "deactivated";
  }) {
    if (!preview.data) return;
    const input = {
      role,
      status,
      version: preview.data.version,
      reason: AccessReason.parse(reasons[membershipId]),
      successorId:
        status === "deactivated"
          ? successors[membershipId] || undefined
          : undefined,
    };
    updateMutation.mutate({ membershipId, input, key: crypto.randomUUID() });
  }

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");
    const input = IssueInvitation.safeParse({
      email,
      role,
      version: preview.data?.version,
    });
    if (!input.success) {
      setErrorMessage("Enter a valid recipient email.");
      return;
    }
    invite.mutate({ input: input.data, key: crypto.randomUUID() });
  }

  return (
    <Stack className="ui-staff">
      <PageHeader
        title="Team & Roles"
        subtitle="Scoped strictly to your business workspace."
        aside={
          isOwner && !adding ? (
            <Button variant="primary" onClick={() => setAdding(true)}>
              <UserPlus size={17} /> Invite staff
            </Button>
          ) : undefined
        }
      >
        <Link className="ui-link" to="/app/dashboard">
          Back to dashboard
        </Link>
      </PageHeader>

      {statusMessage && (
        <Notice tone="success" role="status">
          {statusMessage}
        </Notice>
      )}
      {errorMessage && (
        <Notice tone="danger" role="alert">
          {errorMessage}
        </Notice>
      )}

      {adding && isOwner && (
        <Panel subtle>
          <form className="ui-stack" onSubmit={handleCreate}>
            <h2>Invite a teammate</h2>
            <p>
              Local invitation only. No email is sent. The recipient must review
              and accept with a matching account.
            </p>
            <Field id="invite-email" label="Recipient email">
              <input
                id="invite-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field id="invite-role" label="Role">
              <select
                id="invite-role"
                value={role}
                onChange={(e) => setRole(StaffRole.parse(e.target.value))}
              >
                <option value="representative">Representative</option>
                <option value="manager">Manager</option>
                <option value="reviewer">Reviewer</option>
              </select>
            </Field>
            <Row>
              <Button
                variant="primary"
                type="submit"
                disabled={invite.isPending || !preview.data}
              >
                Create invitation
              </Button>
              <Button type="button" onClick={() => setAdding(false)}>
                Cancel
              </Button>
            </Row>
          </form>
        </Panel>
      )}
      {isOwner && (
        <Panel>
          <Stack gap="sm">
            <h2>Invitations</h2>
            {offers.error && (
              <Notice tone="danger" role="alert">
                {offers.error.message}
              </Notice>
            )}
            {offers.data?.length === 0 && <p>No invitations yet.</p>}
            {offers.data?.map((i) => (
              <div key={i.id} className="ui-staff-row">
                <div style={{ overflowWrap: "anywhere" }}>
                  <strong>{i.email}</strong>
                  <small>
                    {i.role} · Expiry {formatIstInstant(i.expiresAt)}
                  </small>
                </div>
                <div className="ui-actions">
                  <Badge tone={i.status === "pending" ? "accent" : "neutral"}>
                    {i.status[0]!.toUpperCase() + i.status.slice(1)}
                  </Badge>
                  {i.status === "pending" &&
                    (["resend", "revoke"] as const).map((action) => (
                      <Button
                        key={action}
                        disabled={invite.isPending}
                        onClick={() =>
                          invite.mutate({
                            id: i.id,
                            version: i.version,
                            action,
                            key: crypto.randomUUID(),
                          })
                        }
                      >
                        {action === "resend" ? "Resend" : "Revoke"}
                      </Button>
                    ))}
                </div>
              </div>
            ))}
          </Stack>
        </Panel>
      )}
      <Panel>
        <Stack gap="sm">
          <Row justify="start">
            <Users size={18} aria-hidden="true" />
            <h2>Active & deactivated members</h2>
          </Row>
          {membersQuery.isLoading && <p role="status">Loading team members…</p>}
          {membersQuery.error && (
            <Notice tone="danger" role="alert">
              {membersQuery.error.message}
            </Notice>
          )}
          {preview.error && (
            <Notice tone="danger" role="alert">
              {preview.error.message}
            </Notice>
          )}
          {membersQuery.data?.map((member) => (
            <div className="ui-staff-row" key={member.membershipId}>
              <div>
                <strong>{member.name}</strong>
                <small>
                  {member.email} · Joined {formatIstInstant(member.createdAt)}
                </small>
              </div>
              <div className="ui-actions">
                <Badge tone={member.status === "active" ? "accent" : "neutral"}>
                  {member.reviewOnly ? "REVIEWER" : member.role} ·{" "}
                  {member.status}
                </Badge>
                {isOwner && member.role !== "OWNER" && (
                  <>
                    <select
                      aria-label={"Access reason for " + member.name}
                      value={reasons[member.membershipId] ?? ""}
                      onChange={(e) =>
                        setReasons({
                          ...reasons,
                          [member.membershipId]: e.target.value,
                        })
                      }
                    >
                      <option value="">Choose a reason</option>
                      {AccessReason.options.map((reason) => (
                        <option key={reason}>{reason}</option>
                      ))}
                    </select>
                    {member.status === "active" && (
                      <>
                        <select
                          aria-label={"Successor for " + member.name}
                          value={successors[member.membershipId] ?? ""}
                          onChange={(e) =>
                            setSuccessors({
                              ...successors,
                              [member.membershipId]: e.target.value,
                            })
                          }
                        >
                          <option value="">Successor if work is open</option>
                          {membersQuery.data
                            ?.filter(
                              (m) =>
                                m.membershipId !== member.membershipId &&
                                m.status === "active" &&
                                !m.reviewOnly &&
                                m.role !== "OWNER",
                            )
                            .map((m) => (
                              <option
                                key={m.membershipId}
                                value={m.membershipId}
                              >
                                {m.name}
                              </option>
                            ))}
                        </select>
                        <Button
                          disabled={
                            updateMutation.isPending ||
                            !preview.data ||
                            !!preview.error ||
                            !reasons[member.membershipId]
                          }
                          onClick={() =>
                            editMember({
                              membershipId: member.membershipId,
                              role:
                                member.role === "STAFF" ? "MANAGER" : "STAFF",
                            })
                          }
                        >
                          Make {member.role === "STAFF" ? "Manager" : "Staff"}
                        </Button>
                      </>
                    )}
                    <Button
                      variant={
                        member.status === "active" ? "stop" : "secondary"
                      }
                      disabled={
                        updateMutation.isPending ||
                        !preview.data ||
                        !!preview.error ||
                        !reasons[member.membershipId]
                      }
                      onClick={() =>
                        editMember({
                          membershipId: member.membershipId,
                          status:
                            member.status === "active"
                              ? "deactivated"
                              : "active",
                        })
                      }
                    >
                      {member.status === "active" ? "Deactivate" : "Reactivate"}
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </Stack>
      </Panel>
    </Stack>
  );
}
