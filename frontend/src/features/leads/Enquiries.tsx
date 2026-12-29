import { RecordUnavailable } from "../../shared/ui/Display";
import { RequestError } from "../../shared/api/client";
import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import type { EnquiryAction, AuthUser } from "@reachout/contracts";
import { api } from "../../shared/api/client";
import { Notice, Stack } from "../../shared/ui/Layout";
import { Dashboard } from "../dashboard/DashboardPage";
import { Booking } from "../calls/BookingPage";
import { AssignedWork, CustomerTask } from "../tasks/AssignedWork";
import { Work } from "../tasks/TasksPage";
import { StopProvider } from "../stops/StopControls";
import { Contacts } from "./LeadsPage";
import { Customer } from "./CustomerPage";

export function Enquiries({
  user,
  view,
  children,
}: {
  user: AuthUser;
  view: "dashboard" | "leads" | "tasks" | "calls";
  children?: ReactNode;
}) {
  const { id } = useParams();
  if (!user.permissions.includes("tasks:read"))
    return children ?? <p>Record unavailable</p>;
  // Callback detail links use task UUIDs. Lead links use the enquiry reference.
  if (id && view === "leads" && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id))
    return <CustomerTask user={user} view="leads" />;
  return (
    <Records
      key={[user.businessId, user.id, user.role, view, id].join(":")}
      id={id}
      user={user}
      view={view}
    >
      {children}
    </Records>
  );
}
function Records({
  user,
  view,
  id,
  children,
}: {
  user: AuthUser;
  view: "dashboard" | "leads" | "tasks" | "calls";
  id?: string;
  children?: ReactNode;
}) {
  const token = user.id;
  const client = useQueryClient();
  const [busy, hold] = useState(false);
  const [notice, setNotice] = useState({ text: "", error: false });
  const query = useQuery({
    queryKey: ["workspace", token, user.businessId, user.role, view, id],
    gcTime: 0,
    refetchOnWindowFocus: "always",
    queryFn: () => (view === "leads" ? api.directory(id) : api.read()),
    refetchInterval: busy ? false : 5000,
  });
  const data = query.data;
  async function run(action: EnquiryAction) {
    if (busy) return;
    hold(true);
    try {
      const receipt = await api.change(action);
      setNotice({ text: receipt.message, error: false });
    } catch (e) {
      setNotice({
        text: e instanceof Error ? e.message : "Could not save.",
        error: true,
      });
    } finally {
      await client.invalidateQueries({ queryKey: ["workspace", token] });
      hold(false);
    }
  }
  if (query.error instanceof RequestError && query.error.status === 404)
    return <RecordUnavailable />;
  if (query.error)
    return (
      <Notice tone="danger" role="alert">
        {query.error.message}
      </Notice>
    );
  if (!data) return <p>Loading…</p>;
  if (view === "dashboard" && !data.contacts.length) return children;
  const props = { data, run, busy };
  return (
    <StopProvider
      data={data}
      token={token}
      reset={() => setNotice({ text: "", error: false })}
      hold={hold}
    >
      <Stack>
        {notice.text && (
          <Notice
            role={notice.error ? "alert" : "status"}
            tone={notice.error ? "warning" : "success"}
          >
            {notice.text}
          </Notice>
        )}
        {view === "leads" ? (
          id ? (
            <Customer {...props} token={token} />
          ) : (
            <Contacts data={data} token={token} />
          )
        ) : view === "calls" ? (
          <Booking {...props} />
        ) : view === "tasks" && data.contacts.length ? (
          <Work data={data} />
        ) : null}
        {!id && view !== "calls" && (
          <AssignedWork
            user={user}
            view={view}
            summary={
              view === "dashboard"
                ? (rows) => <Dashboard data={data} tasks={rows} />
                : undefined
            }
            compact={view === "leads" || !!data.contacts.length}
          />
        )}
      </Stack>
    </StopProvider>
  );
}
