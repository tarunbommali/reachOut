import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { UserPlus, Users } from "lucide-react";
import {
  AssignableStaffRole,
  StaffCreateInput,
  type AssignableStaffRole as AssignableStaffRoleType,
} from "@reachout/contracts";
import { api } from "../../shared/api/client";
import { formatIstInstant } from "../../shared/lib/format";
import { Badge } from "../../shared/ui/Display";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, PageHeader, Panel, Row, Stack } from "../../shared/ui/Layout";

export function StaffTeamPage({ isOwner }: { isOwner: boolean }) {
  const client = useQueryClient();
  const [successors, setSuccessors] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AssignableStaffRoleType>("STAFF");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const membersQuery = useQuery({
    queryKey: ["team-members"],
    queryFn: api.teamMembers,
  });

  const createMutation = useMutation({
    mutationFn: api.createTeamMember,
    onSuccess: async (created) => {
      await client.invalidateQueries({ queryKey: ["team-members"] });
      setStatusMessage(`Added ${created.name} (${created.role}).`);
      setErrorMessage("");
      setAdding(false);
      setName("");
      setEmail("");
      setPassword("");
      setRole("STAFF");
    },
    onError: (err) => setErrorMessage(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      membershipId,
      role: nextRole,
      status,
    }: {
      membershipId: string;
      role?: AssignableStaffRoleType;
      status?: "active" | "deactivated";
    }) =>
      api.updateTeamMember(membershipId, {
        role: nextRole,
        status,
        successorId:
          status === "deactivated"
            ? successors[membershipId] || undefined
            : undefined,
      }),
    onSuccess: async (updated) => {
      await client.invalidateQueries({ queryKey: ["team-members"] });
      setStatusMessage(
        `Updated ${updated.name} (${updated.role} · ${updated.status}).`,
      );
      setErrorMessage("");
    },
    onError: (err) => setErrorMessage(err.message),
  });

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");
    const parsed = StaffCreateInput.safeParse({ name, email, password, role });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setErrorMessage("Check the highlighted fields.");
      return;
    }
    setFieldErrors({});
    createMutation.mutate(parsed.data);
  }

  return (
    <Stack className="ui-staff">
      <PageHeader
        title="Team & Roles"
        subtitle="Scoped strictly to your business workspace."
        aside={
          isOwner && !adding ? (
            <Button variant="primary" onClick={() => setAdding(true)}>
              <UserPlus size={17} /> Add staff member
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
          <form className="ui-stack" noValidate onSubmit={handleCreate}>
            <h2>Add staff member</h2>
            <div className="ui-form-grid">
              <Field id="staff-name" label="Name" error={fieldErrors.name}>
                <input
                  id="staff-name"
                  type="text"
                  value={name}
                  aria-invalid={Boolean(fieldErrors.name)}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, name: "" }));
                  }}
                />
              </Field>
              <Field id="staff-email" label="Email" error={fieldErrors.email}>
                <input
                  id="staff-email"
                  type="email"
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, email: "" }));
                  }}
                />
              </Field>
              <Field
                id="staff-password"
                label="Temporary password"
                error={fieldErrors.password}
              >
                <input
                  id="staff-password"
                  type="password"
                  value={password}
                  aria-invalid={Boolean(fieldErrors.password)}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: "" }));
                  }}
                />
              </Field>
              <Field id="staff-role" label="Role" error={fieldErrors.role}>
                <select
                  id="staff-role"
                  value={role}
                  onChange={(e) =>
                    setRole(AssignableStaffRole.parse(e.target.value))
                  }
                >
                  <option value="STAFF">STAFF</option>
                  <option value="MANAGER">MANAGER</option>
                </select>
              </Field>
            </div>
            <div className="ui-actions">
              <Button
                type="submit"
                variant="primary"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Saving…" : "Create member"}
              </Button>
              <Button onClick={() => setAdding(false)}>Cancel</Button>
            </div>
          </form>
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
                          disabled={updateMutation.isPending}
                          onClick={() =>
                            updateMutation.mutate({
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
                      disabled={updateMutation.isPending}
                      onClick={() =>
                        updateMutation.mutate({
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
