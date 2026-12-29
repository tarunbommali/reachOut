import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "../../shared/ui/Button";
import { Card, Choice, NumberField, Switch } from "./Controls";
import { toggleItem, type EditorProps } from "./employee";

export function CallingMode({ employee: e, update }: EditorProps) {
  return (
    <div className="emp-columns">
      <Card
        title={
          e.mode === "Instant"
            ? "Instant leads"
            : e.mode === "Bulk"
              ? "Campaign audience"
              : "Incoming calls"
        }
        action={
          e.mode === "Instant" && (
            <Switch
              label="Instant callbacks"
              checked={e.instant}
              change={(instant) => update({ instant })}
            />
          )
        }
      >
        {e.mode === "Inbound" ? (
          <>
            <p>
              Set business hours for incoming calls. Request a business number
              in Settings.
            </p>
            <Choice
              label="After hours"
              value={e.afterHours}
              options={[
                "Create a staff task",
                "Offer a callback",
                "End politely",
              ]}
              change={(afterHours) =>
                update({ afterHours: afterHours as typeof e.afterHours })
              }
            />
          </>
        ) : e.mode === "Bulk" ? (
          <>
            <p>
              Describe who should receive this campaign. This draft does not
              import contacts or schedule calls.
            </p>
            <label className="ui-field">
              Audience
              <input
                placeholder="For example, customers who requested a demo"
                maxLength={120}
                value={e.audience}
                onChange={(ev) => update({ audience: ev.target.value })}
              />
            </label>
          </>
        ) : (
          <>
            <p>
              Only call people who have asked to be contacted now. Keep later
              requests scheduled for the agreed time.
            </p>
            <label className="ui-field">
              Lead source
              <select
                value={e.source}
                onChange={(ev) =>
                  update({ source: ev.target.value as typeof e.source })
                }
              >
                <option value="">Select a source</option>
                {["Website form", "Lead form", "Webhook", "Staff request"].map(
                  (source) => (
                    <option key={source}>{source}</option>
                  ),
                )}
              </select>
            </label>
          </>
        )}
        <div className="emp-fields">
          {e.mode === "Instant" && (
            <NumberField
              label="Delay (seconds)"
              min={0}
              max={3600}
              value={e.delay}
              change={(delay) => update({ delay })}
            />
          )}
          {e.mode !== "Inbound" && (
            <NumberField
              label="Maximum attempts"
              min={1}
              max={3}
              value={e.attempts}
              change={(attempts) => update({ attempts })}
            />
          )}
          <label className="ui-field">
            Start time (IST)
            <input
              type="time"
              value={e.start}
              onChange={(ev) => update({ start: ev.target.value })}
            />
          </label>
          <label className="ui-field">
            End time (IST)
            <input
              type="time"
              value={e.end}
              onChange={(ev) => update({ end: ev.target.value })}
            />
          </label>
          {e.mode !== "Inbound" && e.attempts > 1 && (
            <NumberField
              label="Retry interval (minutes)"
              min={1}
              max={1440}
              value={e.interval}
              change={(interval) => update({ interval })}
            />
          )}
        </div>
        {(!e.start || !e.end || e.start >= e.end) && (
          <p role="alert">Choose an end time after the start time.</p>
        )}
      </Card>
      {e.mode === "Inbound" ? (
        <Card title="Number routing">
          <strong>
            {e.cloudSim ? "Assigned cloud SIM: " + e.cloudSim : e.number ? "Requested number: " + e.number : "No cloud SIM assigned"}
          </strong>
          <p>
            Incoming calls require an approved number and an active route. No
            calls are connected.
          </p>
        </Card>
      ) : (
        <Card title="Before calling">
          <strong>
            {e.instant ? "Waiting for setup" : "Instant callbacks paused"}
          </strong>
          <p>
            {e.mode === "Bulk"
              ? "Use an approved contact list and respect each person’s calling window."
              : e.source
                ? e.source + " is selected. The connection is still pending."
                : "Choose a lead source to start setup."}
          </p>
          <p>
            Every attempt needs current permission, route approval and funding.
            Only a confirmed unanswered call can be retried.
          </p>
        </Card>
      )}
    </div>
  );
}

const steps = {
  opening: "Opening greeting",
  instructions: "Core instructions",
  questions: "Discovery questions",
  objections: "Objections and branches",
  closing: "Closing line",
};
export function Script({ employee: e, update }: EditorProps) {
  return (
    <div className="emp-columns">
      <Card title="Call script">
        {(Object.keys(steps) as (keyof typeof steps)[]).map((key) => (
          <label className="ui-field" key={key}>
            {steps[key]}
            <textarea
              rows={3}
              maxLength={4000}
              value={e.script[key]}
              onChange={(ev) =>
                update({ script: { ...e.script, [key]: ev.target.value } })
              }
            />
          </label>
        ))}
      </Card>
      <Card title="Conversation flow">
        <ol className="emp-flow">
          {Object.values(steps).map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ol>
        <p>
          Introduce the business and disclose that the caller is speaking with
          AI. Never invent an offer or promise. Stop when asked.
        </p>
      </Card>
    </div>
  );
}

export function Training({ employee: e, update }: EditorProps) {
  const [kind, setKind] = useState<(typeof e.knowledge)[number]["kind"]>("FAQ");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState("");
  const document = kind === "PDF";
  return (
    <div className="emp-columns">
      <Card title="Teach an answer">
        <form
          className="emp-stack"
          onSubmit={(event) => {
            event.preventDefault();
            const body = document ? file : content.trim();
            if (!title.trim() || !body) return;
            update({
              knowledge: [
                ...e.knowledge,
                { kind, title: title.trim(), content: body },
              ],
            });
            setTitle("");
            setContent("");
            setFile("");
            event.currentTarget.reset();
          }}
        >
          <Choice
            label="Source type"
            value={kind}
            options={["FAQ", "Note", "Example", "URL", "PDF"]}
            change={(s) => {
              setKind(s as typeof kind);
              setContent("");
              setFile("");
            }}
          />
          <label className="ui-field">
            {kind === "FAQ" ? "Question" : "Title"}
            <input
              required
              maxLength={160}
              value={title}
              onChange={(ev) => setTitle(ev.target.value)}
            />
          </label>
          {document ? (
            <label className="ui-field">
              PDF document
              <input
                required
                type="file"
                accept=".pdf,application/pdf"
                onChange={(ev) => setFile(ev.target.files?.[0]?.name ?? "")}
              />
            </label>
          ) : kind === "URL" ? (
            <label className="ui-field">
              Source URL
              <input
                type="url"
                pattern="https?://.+"
                placeholder="https://"
                required
                value={content}
                onChange={(ev) => setContent(ev.target.value)}
              />
            </label>
          ) : (
            <label className="ui-field">
              {kind === "FAQ" ? "Answer" : "Content"}
              <textarea
                rows={5}
                maxLength={4000}
                required
                value={content}
                onChange={(ev) => setContent(ev.target.value)}
              />
            </label>
          )}
          <small>
            PDF names and links are references only. Nothing is uploaded or
            fetched.
          </small>
          <Button
            type="submit"
            variant="primary"
            disabled={!title.trim() || !(document ? file : content.trim())}
          >
            <Plus size={16} />
            Add to training
          </Button>
        </form>
      </Card>
      <Card
        title="Knowledge base"
        action={<span className="emp-badge">{e.knowledge.length}</span>}
      >
        {!e.knowledge.length && (
          <p>Add a question, policy, example or reference for this employee.</p>
        )}
        {e.knowledge.map((item, i) => (
          <div className="emp-row" key={i}>
            <div>
              <small>{item.kind}</small>
              <strong>{item.title}</strong>
              <p>{item.content}</p>
            </div>
            <Button
              variant="ghost"
              aria-label={"Remove " + item.title}
              onClick={() =>
                update({
                  knowledge: e.knowledge.filter((_, index) => index !== i),
                })
              }
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
}

const tools = [
  [
    "Transfer to a person",
    "During calls",
    "Route requests to an available staff member.",
  ],
  [
    "Book appointment",
    "During calls",
    "Confirm an available time with the caller.",
  ],
  ["API request", "During calls", "Look up an approved business fact."],
  ["Webhook", "After calls", "Send permitted results to a verified endpoint."],
  [
    "WhatsApp",
    "After calls",
    "Send an approved booking confirmation on request.",
  ],
  ["SMS", "After calls", "Send a permitted follow-up message."],
  [
    "Update CRM",
    "After calls",
    "Map verified answers to approved customer fields.",
  ],
] as const;
export function Actions({ employee: e, update }: EditorProps) {
  return (
    <Card
      title="Actions"
      action={<span className="emp-badge">{e.actions.length} selected</span>}
    >
      <p>
        Choose which tools to include in the draft. Connections and permissions
        must be approved before use.
      </p>
      <div className="emp-fields">
        {tools.map(([name, when, text]) => (
          <section className="emp-tool" key={name}>
            <small>{when}</small>
            <Switch
              label={name}
              checked={e.actions.includes(name)}
              change={() => update({ actions: toggleItem(e.actions, name) })}
            />
            <p>{text}</p>
          </section>
        ))}
      </div>
    </Card>
  );
}

function Tags({
  title,
  values,
  change,
  label,
}: {
  title: string;
  values: string[];
  change: (items: string[]) => void;
  label: string;
}) {
  const [value, set] = useState("");
  const duplicate = values.some(
    (s) => s.toLowerCase() === value.trim().toLowerCase(),
  );
  return (
    <Card title={title}>
      <div className="emp-chips">
        {values.map((v) => (
          <Button
            key={v}
            aria-label={"Remove " + v}
            onClick={() => change(values.filter((item) => item !== v))}
          >
            {v}
            <X size={15} />
          </Button>
        ))}
      </div>
      <form
        className="emp-inline"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (value.trim() && !duplicate) {
            change([...values, value.trim()]);
            set("");
          }
        }}
      >
        <label className="ui-field">
          {label}
          <input
            value={value}
            maxLength={70}
            onChange={(ev) => set(ev.target.value)}
          />
        </label>
        <Button
          type="submit"
          disabled={!value.trim() || duplicate}
          variant="primary"
        >
          Add
        </Button>
      </form>
      {duplicate && <small>Already added.</small>}
    </Card>
  );
}
export function Outcomes({ employee: e, update }: EditorProps) {
  return (
    <div className="emp-stack">
      <div className="emp-fields">
        <Tags
          title="Outcome labels"
          values={e.outcomes}
          label="New outcome"
          change={(outcomes) => update({ outcomes })}
        />
        <Tags
          title="Captured fields"
          values={e.fields}
          label="New field"
          change={(fields) => update({ fields })}
        />
      </div>
      <Card title="Hot leads">
        <label className="ui-field">
          When should a lead be flagged?
          <textarea
            rows={3}
            maxLength={1000}
            value={e.hotRule}
            placeholder="Describe what the caller must say or confirm"
            onChange={(ev) => update({ hotRule: ev.target.value })}
          />
        </label>
        <small>A flag never grants permission to call.</small>
      </Card>
    </div>
  );
}

export function Settings({
  employee: e,
  update,
  archive,
}: EditorProps & { archive: () => void }) {
  return (
    <div className="emp-columns">
      <Card title="Employee settings">
        <div className="emp-fields">
          <label className="ui-field">
            Employee name
            <input
              value={e.name}
              required
              maxLength={50}
              onChange={(ev) => update({ name: ev.target.value })}
              onBlur={() => update({ name: e.name.trim() || e.original.name })}
            />
          </label>
          <label className="ui-field">
            Role
            <input
              value={e.role}
              maxLength={90}
              onChange={(ev) => update({ role: ev.target.value })}
            />
          </label>
          <NumberField
            label="Maximum duration (minutes)"
            min={1}
            max={60}
            value={e.duration}
            change={(duration) => update({ duration })}
          />
          <NumberField
            label="Silence timeout (seconds)"
            min={1}
            max={120}
            value={e.timeout}
            change={(timeout) => update({ timeout })}
          />
          <Choice
            label="Fallback"
            value={e.fallback}
            options={[
              "Create a staff task",
              "Transfer to staff",
              "End politely",
            ]}
            change={(fallback) =>
              update({ fallback: fallback as typeof e.fallback })
            }
          />
          {e.fallback === "Transfer to staff" && (
            <label className="ui-field">
              Fallback number
              <input
                type="tel"
                value={e.fallbackNumber}
                maxLength={20}
                onChange={(ev) => update({ fallbackNumber: ev.target.value })}
              />
            </label>
          )}
        </div>
        <Switch
          label="Request call recording"
          checked={e.recording}
          change={(recording) => update({ recording })}
        />
        <small>
          Recording stays off until privacy and consent checks pass.
        </small>
      </Card>
      <div className="emp-stack">
        <Card title="Cloud SIM assignment">
          <p>Assign a business-owned number to this employee. Live routing requires provider verification.</p>
          <form key={e.id + (e.cloudSim ?? "")} onSubmit={(event) => {
            event.preventDefault();
            const number = String(new FormData(event.currentTarget).get("sim") ?? "").trim();
            update({ cloudSim: number || undefined, number: "" });
          }}>
            <label className="ui-field">Cloud number with country code
              <input name="sim" type="tel" placeholder="+919876543210" defaultValue={e.cloudSim ?? e.number}
                pattern="[+][1-9][0-9]{6,14}" title="Use + followed by the country code and number, without spaces." />
            </label>
            <button type="submit">Save assignment</button>
          </form>
          {e.cloudSim && <small>Assigned to {e.name}: {e.cloudSim}. Clear the field and save to release it.</small>}
        </Card>
        <Card title="Archive employee">
          <p>
            Hide this employee from the business sidebar. Restore it from All
            employees.
          </p>
          <Button variant="stop" onClick={archive}>
            Archive employee
          </Button>
        </Card>
      </div>
    </div>
  );
}
