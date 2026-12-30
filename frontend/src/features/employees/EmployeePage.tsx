import { api } from "../../shared/api/client";
import { useSession } from "../../app/session-context";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, NavLink, useParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChartColumn,
  Check,
  Circle,
  Ellipsis,
  FilePenLine,
  Hash,
  Link2,
  MessageSquare,
  PhoneCall,
  SlidersHorizontal,
} from "lucide-react";
import { Button, ButtonLink } from "../../shared/ui/Button";
import { Card, Switch, Modal } from "./Controls";
import {
  Actions,
  CallingMode,
  Outcomes,
  Script,
  Settings,
  Training,
} from "./Configuration";
import { ChatTab } from "./ChatTab";
import { ConnectorsTab } from "./ConnectorsTab";
import { Voice } from "./Voice";
import {
  createEmployee,
  employeeName,
  modeInfo,
  type Changes,
  employeePath,
  employeeTabs,
  type EditorProps,
  type Employee,
} from "./employee";
import "./employee.css";

type Dialog = "results" | "rehearse" | "test" | "archive" | "pricing" | "more";
type Show = (id: Dialog) => void;

function Overview({ employee: e, show }: { employee: Employee; show: Show }) {
  const { icon: ModeIcon, job, step, action } = modeInfo[e.mode];
  const setup =
    e.mode === "Instant"
      ? e.source || "No source selected"
      : e.mode === "Bulk"
        ? e.audience || "No audience selected"
        : "After hours: " + e.afterHours;
  const steps = [
    {
      title: "Complete the call script",
      done: Object.values(e.script).every((s) => s.trim()),
      link: "script",
      label: "Edit script",
    },
    {
      title: "Assign a cloud SIM",
      done: Boolean(e.cloudSim),
      link: "settings",
      label: e.cloudSim ? "Manage assignment" : "Assign number",
    },
    {
      title: step,
      done: false,
      link: e.mode.toLowerCase(),
      label: action,
    },
  ];
  return (
    <div className="emp-columns">
      <div className="emp-stack">
        <section className="emp-banner">
          <PhoneCall size={20} />
          <div>
            <h2>Try a test call</h2>
            <p>
              Rehearse the opening, a busy caller and a request to stop. A phone
              test needs a verified staff line.
            </p>
          </div>
          <Button variant="primary" onClick={() => show("test")}>
            <PhoneCall size={16} />
            Test call
          </Button>
        </section>
        <Card
          title="Going live"
          action={
            <span className="emp-badge">
              {steps.filter((s) => s.done).length} of 3 ready
            </span>
          }
        >
          <div className="emp-rows">
            {steps.map((step) => (
              <div className="emp-step" key={step.link}>
                {step.done ? (
                  <Check
                    className="emp-check"
                    aria-label="Complete"
                    size={20}
                  />
                ) : (
                  <Circle size={20} aria-label="Pending" />
                )}
                <span>{step.title}</span>
                <ButtonLink to={employeePath(e.id, step.link)}>
                  {step.link === "instant" ? (
                    <Link2 size={15} />
                  ) : step.link === "settings" ? (
                    <Hash size={15} />
                  ) : null}
                  {step.label}
                </ButtonLink>
              </div>
            ))}
          </div>
        </Card>
        <Card
          title="About this employee"
          action={
            <Link className="emp-link" to={employeePath(e.id, "settings")}>
              Edit details
            </Link>
          }
        >
          <p>{e.role || "Role not set"}</p>
          <div className="emp-stats">
            {["Calls this week", "Answered", "Credits used"].map((label) => (
              <div key={label}>
                <b>0</b>
                <small>{label}</small>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="emp-stack">
        <Card title="Quick actions">
          <div className="emp-quick">
            <Button onClick={() => show("test")} variant="primary">
              <PhoneCall size={16} />
              Test call
            </Button>
            <ButtonLink to={employeePath(e.id, "script")}>
              <FilePenLine size={16} />
              Edit script
            </ButtonLink>
            <ButtonLink to={employeePath(e.id, "training")}>
              <BookOpen size={16} />
              Teach an answer
            </ButtonLink>
            <ButtonLink to={employeePath(e.id, "settings")}>
              <Hash size={16} />
              Manage cloud SIM
            </ButtonLink>
          </div>
        </Card>
        <Card title={"What " + employeeName(e) + " does"}>
          <Link
            className="emp-job"
            to={employeePath(e.id, e.mode.toLowerCase())}
          >
            <ModeIcon size={20} />
            <div>
              <strong>{job}</strong>
              <small>{setup} · {e.cloudSim || "No SIM assigned"}</small>
            </div>
            <ArrowRight size={16} />
          </Link>
          <p>
            Edit the role in{" "}
            <Link className="emp-link" to={employeePath(e.id, "settings")}>
              Settings
            </Link>
            .
          </p>
        </Card>
      </div>
    </div>
  );
}

function Rehearsal({ employee }: { employee: Employee }) {
  const [step, setStep] = useState("opening");
  const parts = {
    opening: "Opening",
    questions: "Discovery",
    objections: "Objections",
    closing: "Closing",
  };
  return (
    <>
      <p>Read through the draft script. No call or AI request is made.</p>
      <div className="emp-chips">
        {Object.entries(parts).map(([key, label]) => (
          <Button
            key={key}
            aria-pressed={step === key}
            onClick={() => setStep(key)}
          >
            {label}
          </Button>
        ))}
      </div>
      <blockquote>
        {employee.script[step as keyof typeof parts] ||
          "Add this part in Call script."}
      </blockquote>
      <small>{employee.script.instructions}</small>
    </>
  );
}

function StaffTest({employee}: {employee: Employee}) {
  const {user} = useSession();
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    setMessage("");
    setConfirmation("");
    try {
      const result = await api.staffTest(employee.id, employee.revision, confirmation || undefined);
      if (result.confirmation) {
        setConfirmation(result.confirmation);
        setMessage("Plivo verified this business line. Ready to call the configured staff phone.");
      } else setMessage("Staff call submitted. Sarvam attempt: " + result.attemptId);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Staff test unavailable.");
    } finally { setBusy(false); }
  }
  return <>
    <p>{user.businessName} · {employee.name} · Revision {employee.revision}</p>
    <p>{employee.cloudSim || "Assign a cloud SIM in Settings."}</p>
    <p>The test sends the saved script and training to Sarvam. Only the configured staff phone can receive the call.</p>
    <Button variant="primary" disabled={busy || !employee.cloudSim} onClick={() => void run()}>
      {busy ? "Working…" : confirmation ? "Call staff phone" : "Verify cloud SIM"}
    </Button>
    <p role="status">{message}</p>
  </>;
}

function EmployeeDialog({
  id,
  close,
  editor,
  show,
}: {
  id: Dialog;
  close: () => void;
  editor: EditorProps;
  show: Show;
}) {
  const { employee: e, update } = editor;
  const titles = {
    results: "Call results",
    rehearse: "Rehearse",
    test: "Test call",
    archive: "Archive employee?",
    pricing: "Custom pricing",
    more: "Employee options",
  };
  return (
    <Modal title={titles[id]} close={close}>
      {id === "results" && (
        <>
          <strong>No calls yet</strong>
          <p>
            This employee has no call history or credit usage. Workspace-wide
            results are in Reports.
          </p>
          <ButtonLink to="/app/reports">Open reports</ButtonLink>
        </>
      )}
      {id === "test" && (
        <>
          <StaffTest key={e.id + ":" + e.revision} employee={e} />
          <Button variant="primary" onClick={() => show("rehearse")}>
            Rehearse the script
          </Button>
        </>
      )}
      {id === "rehearse" && <Rehearsal employee={e} />}
      {id === "more" && (
        <>
          <ButtonLink to={employeePath(e.id, "settings")} onClick={close}>
            <SlidersHorizontal size={16} />
            Employee settings
          </ButtonLink>
          <Button
            onClick={() => {
              update(createEmployee(e.id, e.original));
              close();
            }}
          >
            Reset to original setup
          </Button>
          <Button variant="stop" onClick={() => show("archive")}>
            Archive employee
          </Button>
        </>
      )}
      {id === "archive" && (
        <>
          <p>
            This hides the employee for everyone in the business. You can
            restore it from All employees.
          </p>
          <Button
            variant="stop"
            onClick={() => {
              update({ archived: true, enabled: false });
              close();
            }}
          >
            Confirm archive
          </Button>
        </>
      )}
      {id === "pricing" && (
        <p>
          Custom rates require a provider quote. Pricing requests are
          unavailable in this local workspace.
        </p>
      )}
    </Modal>
  );
}

export default function EmployeePage({
  employees,
  update,
  saving,
  failed,
}: {
  employees: Employee[];
  saving: boolean;
  failed: boolean;
  update: (id: string, changes: Changes) => void;
}) {
  const { employeeId } = useParams();
  const employee = employees.find((e) => e.id === employeeId);
  if (!employee) return <Navigate replace to="/app/dashboard" />;
  return (
    <>
      <EmployeeDetail
        key={employee.id}
        employee={employee}
        update={(changes) => update(employee.id, changes)}
      />
      <small className="emp-note" role="status">
        {failed
          ? "Unsaved changes"
          : saving
            ? "Saving changes…"
            : "Saved to this business"}
      </small>
    </>
  );
}

function EmployeeDetail(editor: EditorProps) {
  const { employee: e, update } = editor;
  const { section } = useParams();
  const tabs = employeeTabs(e.mode);
  const ModeIcon = modeInfo[e.mode].icon;
  const [dialog, show] = useState<Dialog | null>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const active = nav.current?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (active && nav.current) nav.current.scrollLeft = active.offsetLeft - 16;
  }, [section]);
  if (!tabs.some(([key]) => key === section))
    return <Navigate replace to={employeePath(e.id, "overview")} />;
  const name = employeeName(e);
  if (e.archived)
    return (
      <div className="emp">
        <Card title={name + " is archived"}>
          <Button onClick={() => update({ archived: false })}>
            Restore employee
          </Button>
        </Card>
      </div>
    );
  return (
    <div className="emp">
      <header className="emp-heading">
        <div className="emp-identity">
          <div className="emp-avatar" aria-hidden>
            {name[0]?.toUpperCase()}
          </div>
          <div>
            <div className="emp-title">
              <h1>{name}</h1>
              <span className="emp-badge">
                {e.enabled ? "Setup required" : "Paused"}
              </span>
            </div>
            <div className="emp-meta">
              <span>{e.role || "Role not set"}</span>
              <span>
                <ModeIcon size={14} />
                {e.mode}
              </span>
              <span>
                {e.voice} voice · {e.language}
              </span>
              <span>0 credits used</span>
            </div>
          </div>
        </div>
        <div className="emp-tools">
          <Switch
            label="Taking calls"
            checked={e.enabled}
            change={(enabled) => update({ enabled })}
          />
          <Button variant="primary" onClick={() => show("results")}>
            <ChartColumn size={16} />
            View results
          </Button>
          <Button onClick={() => show("rehearse")}>
            <MessageSquare size={16} />
            Rehearse
          </Button>
          <Button onClick={() => show("test")}>
            <PhoneCall size={16} />
            Test call
          </Button>
          <Button
            aria-label="More employee options"
            onClick={() => show("more")}
          >
            <Ellipsis size={18} />
          </Button>
        </div>
      </header>
      <nav ref={nav} className="emp-nav" aria-label="Employee configuration">
        {tabs.map(([key, label]) => (
          <NavLink key={key} to={employeePath(e.id, key)}>
            {label}
          </NavLink>
        ))}
      </nav>
      {section === "overview" && <Overview employee={e} show={show} />}
      {section === e.mode.toLowerCase() && <CallingMode {...editor} />}
      {section === "script" && <Script {...editor} />}
      {section === "training" && <Training {...editor} />}
      {section === "chat" && <ChatTab {...editor} />}
      {section === "connectors" && <ConnectorsTab {...editor} />}
      {section === "actions" && <Actions {...editor} />}
      {section === "post-call" && <Outcomes {...editor} />}
      {section === "voice" && (
        <Voice {...editor} pricing={() => show("pricing")} />
      )}
      {section === "settings" && (
        <Settings {...editor} archive={() => show("archive")} />
      )}
      <small className="emp-note">
        Draft settings are shared with business managers and owners. Calls,
        messages and billing are off.
      </small>
      {dialog && (
        <EmployeeDialog
          id={dialog}
          close={() => show(null)}
          editor={editor}
          show={show}
        />
      )}
    </div>
  );
}
