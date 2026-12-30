import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  House,
  Landmark,
  LayoutGrid,
  Plus,
} from "lucide-react";
import { Button } from "../../shared/ui/Button";
import {
  type Hire,
  directoryPath,
  employeePath,
  languages,
  modeInfo,
  modes,
  type Employee,
  type Mode,
} from "./employee";
import "./employee.css";
import "./directory.css";

const templates = [
  {
    name: "Financial services",
    icon: Landmark,
    role: "Account support",
    task: "Ask what help they need with their account. Offer a callback from the team. Never ask for a PIN, password or OTP.",
  },
  {
    name: "Real estate",
    icon: House,
    role: "Property advisor",
    task: "Ask about location, budget and preferred property type. Offer to arrange a site visit.",
  },
  {
    name: "Coaching & tuition",
    icon: GraduationCap,
    role: "Admissions advisor",
    task: "Find out which course they are interested in and ask for a convenient time for a demo class.",
  },
];
const intros = {
  Instant: "Call new leads who have requested an immediate callback.",
  Bulk: "Call each person on the approved list at the agreed time.",
  Inbound: "Answer incoming calls and welcome the caller.",
};

export default function HirePage({
  onCreate,
}: {
  onCreate: (id: string, hire: Hire) => Promise<Employee>;
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("Instant");
  const [language, setLanguage] = useState("English");
  const [natural, setNatural] = useState(true);
  const [brief, setBrief] = useState("");
  const [review, setReview] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const firstTemplate = useRef<HTMLButtonElement>(null);
  const ModeIcon = modeInfo[mode].icon;
  function chooseMode(next: Mode) {
    if (templates.some((t) => brief === intros[mode] + " " + t.task))
      setBrief(intros[next] + brief.slice(intros[mode].length));
    if (role === modeInfo[mode].label) setRole("");
    setMode(next);
  }
  const [id] = useState(() => crypto.randomUUID());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function create() {
    if (saving) return;
    if (!name.trim() || !role.trim() || !brief.trim()) return;
    setSaving(true);
    setError("");
    try {
      const employee = await onCreate(id, {
        name: name.trim(),
        role: role.trim(),
        brief: brief.trim(),
        language,
        natural,
        mode,
      });
      navigate(employeePath(employee.id), { replace: true });
      window.scrollTo(0, 0);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not save this employee. Try again.",
      );
      setSaving(false);
    }
  }
  return (
    <div className="emp hire">
      <Link className="emp-inline hire-back" to={directoryPath}>
        <ArrowLeft size={16} />
        All employees
      </Link>
      <h1>{review ? "Review employee" : "Hire an employee"}</h1>
      {review ? (
        <form
          key="review"
          className="emp-card"
          onSubmit={(ev) => {
            ev.preventDefault();
            void create();
          }}
        >
          {error && <p role="alert">{error}</p>}
          <div className="emp-row">
            <div className="emp-meta">
              <span>
                <ModeIcon size={16} />
                {mode}
              </span>
              <span>{language}</span>
              <span>{natural ? "Natural spoken" : "Standard speech"}</span>
            </div>
            <Button disabled={saving} onClick={() => setReview(false)}>
              <ArrowLeft size={16} />
              Edit setup
            </Button>
          </div>
          <div className="emp-fields">
            <label className="ui-field">
              Employee name
              <input
                required
                autoFocus
                maxLength={50}
                placeholder="Enter a name"
                value={name}
                onChange={(ev) => setName(ev.target.value)}
              />
            </label>
            <label className="ui-field">
              Role
              <input
                required
                maxLength={90}
                value={role}
                onChange={(ev) => setRole(ev.target.value)}
              />
            </label>
          </div>
          <label className="ui-field">
            Core instructions
            <textarea
              required
              rows={5}
              maxLength={4000}
              value={brief}
              onChange={(ev) => setBrief(ev.target.value)}
            />
          </label>
          <div className="emp-row">
            <p>Each employee has one calling mode and starts paused.</p>
            <Button
              type="submit"
              variant="primary"
              disabled={saving || !name.trim() || !role.trim() || !brief.trim()}
            >
              <Plus size={16} />
              Create employee
            </Button>
          </div>
        </form>
      ) : (
        <>
          <form
            key="setup"
            className="hire-panel"
            onSubmit={(ev) => {
              ev.preventDefault();
              if (!brief.trim()) return;
              setRole(role.trim() || modeInfo[mode].label);
              setReview(true);
            }}
          >
            <div className="hire-title">
              <label htmlFor="hire-brief">
                What should your AI employee do?
              </label>
              <label>
                in{" "}
                <select
                  aria-label="Language"
                  value={language}
                  onChange={(ev) => setLanguage(ev.target.value)}
                >
                  {languages.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={natural}
                  onChange={(ev) => setNatural(ev.target.checked)}
                />
                Natural spoken
              </label>
            </div>
            <div className="hire-brief">
              <textarea
                id="hire-brief"
                ref={input}
                required
                rows={4}
                maxLength={4000}
                placeholder={modeInfo[mode].hint}
                value={brief}
                onChange={(ev) => setBrief(ev.target.value)}
              />
              <div className="emp-row">
                <button
                  type="button"
                  onClick={() => firstTemplate.current?.focus()}
                >
                  <LayoutGrid size={16} />
                  Templates
                </button>
                <button type="submit" disabled={!brief.trim()}>
                  Continue
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
            <div
              className="hire-grid"
              role="radiogroup"
              aria-label="Calling mode"
            >
              {modes.map((m) => {
                const { icon: Icon, job } = modeInfo[m];
                return (
                  <label className="hire-mode" key={m}>
                    <input
                      type="radio"
                      name="mode"
                      aria-label={m}
                      checked={m === mode}
                      onChange={() => chooseMode(m)}
                    />
                    <span>
                      <Icon size={20} />
                    </span>
                    <div>
                      <strong>{m}</strong>
                      <small>{job}</small>
                    </div>
                  </label>
                );
              })}
            </div>
          </form>
          <section className="emp-stack">
            <h2>Templates</h2>
            <div className="hire-grid">
              {templates.map(({ name, role, task, icon: Icon }, i) => (
                <button
                  type="button"
                  className="emp-card hire-template"
                  key={name}
                  ref={i === 0 ? firstTemplate : undefined}
                  onClick={() => {
                    setBrief(intros[mode] + " " + task);
                    setRole(role);
                    input.current?.focus();
                  }}
                >
                  <span>
                    <Icon size={28} />
                  </span>
                  <strong>
                    {name}
                    <ArrowRight size={16} />
                  </strong>
                  <p>{task}</p>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
      <small className="emp-note">
        Employees are saved to this business. Calling and billing are off.
      </small>
    </div>
  );
}
