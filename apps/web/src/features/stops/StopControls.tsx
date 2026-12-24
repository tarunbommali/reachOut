import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "react-router-dom";
import type {
  Action,
  Contact,
  Workspace,
  Protection,
} from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import { Button } from "../../shared/ui/Button";
import { Notice, Stack } from "../../shared/ui/Layout";
import { StopSalesButton } from "../../shared/ui/StopSalesButton";

const copy = {
  recording: "Recording stop… Do not call this number.",
  unknown:
    "Result unknown. Do not call. Check the original request before trying again.",
  unconfirmed:
    "Stop unconfirmed. We couldn’t verify the stop. Do not call. Escalate to operations.",
  absent:
    "Stop not saved. Do not call. Retry the stop and alert a manager now.",
  pending:
    "Protection pending. Sales calls are on hold. We’re still saving the stop.",
  confirmed:
    "Sales calls blocked. Unsent sales callbacks to this number are cancelled. Bookings stay unchanged.",
};
const label = {
  confirmed: "Sales calls stopped",
  pending: "Protection pending",
  unconfirmed: "Stop unconfirmed",
};
const date = (at: string | null) =>
  at
    ? new Date(at).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }) + " IST"
    : "Original time unavailable.";
type Op = {
  command: Extract<Action, { type: "stop" }>;
  key: string;
  state: keyof typeof copy;
};
const Context = createContext<{
  manager: boolean;
  business: string;
  op?: Op;
  start: (p: Contact) => void;
  check: () => void;
} | null>(null);

export function StopProvider({
  children,
  token,
  data,
  reset,
  hold,
}: {
  children: ReactNode;
  token: string;
  data: Workspace;
  reset: () => void;
  hold: (busy: boolean) => void;
}) {
  const cache = useQueryClient();
  const [op, set] = useState<Op>();
  const active = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const person = data.contacts.find((p) => p.id === op?.command.id);
  const manager = ["manager", "owner"].includes(data.account.role);
  const business = data.company?.name ?? "";
  const { pathname } = useLocation();
  const dashboard = pathname === "/app/dashboard";
  const refresh = () =>
    cache.invalidateQueries({ queryKey: ["workspace", token] });
  useEffect(() => {
    if (op && !person) {
      set(undefined);
      hold(false);
    }
  }, [op, person, hold]);
  useEffect(() => {
    if (op && dashboard && op.state !== "recording") heading.current?.focus();
  }, [op, dashboard]);
  async function run(request: Op, lookup = false) {
    if (active.current) return;
    active.current = true;
    reset();
    if (!lookup) {
      set({ ...request, state: "recording" });
      hold(true);
    }
    let state: Op["state"] = "unknown";
    try {
      if (lookup) {
        const saved = await api.stopStatus(token, request.command, request.key);
        state =
          saved === "confirmed" || saved === "pending" || saved === "absent"
            ? saved
            : "unconfirmed";
      } else
        state =
          (await api.change(token, request.command, request.key)).stopState ??
          "unconfirmed";
    } catch (error) {
      if (
        error instanceof RequestError &&
        !/timed out|Cannot reach/.test(error.message)
      )
        state = "unconfirmed";
    } finally {
      await refresh();
      set({ ...request, state });
      hold(state !== "confirmed");
      active.current = false;
    }
  }
  const check = () => (op ? void run(op, true) : void refresh());
  const start = (p: Contact) =>
    void run({
      command: { type: "stop", id: p.id, version: data.version },
      key: crypto.randomUUID(),
      state: "recording",
    });
  const recovery = data.recovery;
  const urgent = op && ["unknown", "unconfirmed", "absent"].includes(op.state);
  return (
    <Context.Provider value={{ op, manager, business, start, check }}>
      {manager && recovery && (
        <Notice tone={recovery.state === "verified" ? "success" : "warning"}>
          <span>
            {recovery.state === "verified"
              ? "Stop records verified. Live calls remain off."
              : recovery.state === "checking"
                ? "Checking stop records. Do not start sales calls."
                : "Stop records need review. Do not start sales calls."}{" "}
            Operations review ·{" "}
            {recovery.checkedAt
              ? date(recovery.checkedAt)
              : "Awaiting verification"}
          </span>
          {(!op || op.state === "confirmed") && (
            <Button onClick={() => void refresh()}>Check status</Button>
          )}
        </Notice>
      )}
      {op && person && (
        <Notice
          role={urgent ? "alert" : "status"}
          tone={
            urgent ? "danger" : op.state === "confirmed" ? "success" : "warning"
          }
        >
          <Stack gap="sm">
            <h2 tabIndex={-1} ref={heading}>
              {business} · {person.number}
            </h2>
            <p>Simulation only. {copy[op.state]}</p>
            {op.state === "absent" && (
              <Button onClick={() => void run(op)}>Retry stop</Button>
            )}
            {op.state !== "absent" &&
              op.state !== "confirmed" &&
              op.state !== "recording" && (
                <Button onClick={check}>Check status</Button>
              )}
            {dashboard && (
              <Link
                className="ui-link"
                to={
                  "/app/leads/" +
                  encodeURIComponent(person.id) +
                  (manager ? "#history" : "")
                }
              >
                {manager ? "View stop history" : "View customer"}
              </Link>
            )}
            {op.state === "confirmed" && (
              <Button variant="ghost" onClick={() => set(undefined)}>
                Dismiss stop result
              </Button>
            )}
          </Stack>
        </Notice>
      )}
      {children}
    </Context.Provider>
  );
}

export function StopControls({
  person,
  history = false,
}: {
  person: Contact;
  history?: boolean;
}) {
  const { manager, business, op, start, check } = useContext(Context)!;
  const id = useId();
  const { hash } = useLocation();
  const [open, toggle] = useState(hash === "#history");
  const restriction = person.protection;
  const state =
    restriction?.state ?? (person.stopped ? "confirmed" : undefined);
  const current = op?.command.id === person.id;
  const events: NonNullable<Protection["history"]> = restriction?.history ?? [];
  return (
    <Stack gap="sm">
      <p id={id}>
        <strong>
          {business} · {person.number}
        </strong>
        <br />
        This stops sales calls to this number for everyone who uses it at{" "}
        {business}, now and in future. Bookings stay unchanged.
      </p>
      {(!state || state === "confirmed") && (
        <StopSalesButton
          describedBy={id}
          isStopped={state === "confirmed"}
          busy={current || op?.state === "recording"}
          onStop={() => start(person)}
        />
      )}
      {state && !current && <p>{copy[state]}</p>}
      {state === "confirmed" && history && manager && (
        <small>{date(restriction?.at ?? null)}</small>
      )}
      {restriction?.review && (
        <p>An earlier attempt needs review. Do not retry the call.</p>
      )}
      {manager && history && (
        <>
          <Button
            variant="ghost"
            aria-expanded={open}
            aria-controls={id + "-history"}
            onClick={() => toggle(!open)}
          >
            Stop history
          </Button>
          <div id={id + "-history"} hidden={!open}>
            {events.length ? (
              <ol>
                {events.map((e, i) => (
                  <li key={i}>
                    {label[e.state]} · {business} · {person.number} ·{" "}
                    {date(e.at)}{" "}
                    {e.recoveredAt && "Recovered " + date(e.recoveredAt)}
                  </li>
                ))}
              </ol>
            ) : (
              <p>No stop recorded for this number</p>
            )}
          </div>
        </>
      )}
      {state && state !== "confirmed" && !current && !manager && (
        <Button onClick={check}>Check status</Button>
      )}
    </Stack>
  );
}
