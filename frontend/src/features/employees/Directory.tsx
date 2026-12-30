import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus, Search, UsersRound } from "lucide-react";
import { ButtonLink } from "../../shared/ui/Button";
import {
  directoryPath,
  employeeName,
  employeePath,
  modeInfo,
  modes,
  type Employee,
} from "./employee";
import "./employee.css";
import "./directory.css";

export default function Directory({ employees }: { employees: Employee[] }) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("");
  const [archived, setArchived] = useState(false);
  const list = employees.filter(
    (e) =>
      e.archived === archived &&
      (!mode || e.mode === mode) &&
      [employeeName(e), e.role, e.language].some((value) =>
        value.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  return (
    <div className="emp">
      <header className="emp-heading">
        <div className="emp-title">
          <h1>All employees</h1>
          <span className="emp-badge">{list.length}</span>
        </div>
        <ButtonLink variant="primary" to={directoryPath + "/new"}>
          <Plus size={18} />
          Hire an employee
        </ButtonLink>
      </header>
      <div className="directory-tools">
        <label className="ui-field directory-search">
          <Search size={17} aria-hidden />
          <input
            type="search"
            aria-label="Search employees"
            placeholder="Search by name, role or language"
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
          />
        </label>
        <label className="ui-field">
          <select
            aria-label="Calling mode"
            value={mode}
            onChange={(ev) => setMode(ev.target.value)}
          >
            <option value="">All modes</option>
            {modes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="ui-field">
          <select
            aria-label="Employee status"
            value={archived ? "archived" : "current"}
            onChange={(ev) => setArchived(ev.target.value === "archived")}
          >
            <option value="current">Current</option>
            <option value="archived">Archived</option>
          </select>
        </label>
      </div>
      <section
        className="emp-card directory-list"
        aria-label="Employee directory"
      >
        {list.map((e) => {
          const name = employeeName(e);
          const Icon = modeInfo[e.mode].icon;
          return (
            <Link
              key={e.id}
              className="directory-entry"
              to={employeePath(e.id)}
            >
              <div className="emp-avatar" aria-hidden>
                {name[0]?.toUpperCase()}
              </div>
              <div>
                <h2>{name}</h2>
                <p>{e.role || "Role not set"}</p>
              </div>
              <div className="directory-mode">
                <Icon size={16} />
                {e.mode}
              </div>
              <span className="directory-language">{e.language}</span>
              <span className="emp-badge">
                {e.archived
                  ? "Archived"
                  : e.enabled
                    ? "Setup required"
                    : "Paused"}
              </span>
              <ArrowRight size={18} aria-hidden />
            </Link>
          );
        })}
        {!list.length && (
          <div className="directory-empty" role="status">
            <UsersRound size={28} />
            <h2>
              {query || mode
                ? "No matching employees"
                : archived
                  ? "No archived employees"
                  : "No current employees"}
            </h2>
            <p>
              {query || mode
                ? "Try another search or calling mode."
                : archived
                  ? "Employees you archive will appear here."
                  : "Hire an employee or restore an archived one."}
            </p>
          </div>
        )}
      </section>
      <small className="emp-note">
        Employees are saved to this business. Calling and billing are off.
      </small>
    </div>
  );
}
