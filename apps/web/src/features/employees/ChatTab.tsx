import { useRef, useState } from "react";
import { MessageSquare, Send, Trash2, Upload } from "lucide-react";
import { api } from "../../shared/api/client";
import { Badge } from "../../shared/ui/Display";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, Panel, Row, Stack } from "../../shared/ui/Layout";
import type { EditorProps } from "./employee";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Array<{ title: string; kind: string; snippet: string }>;
  matchedOutcome?: string | null;
  stopRequested?: boolean;
  latencyMs?: number;
}

export function ChatTab({ employee, update }: EditorProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const enabledConnectors = (employee.connectors ?? []).filter((c) => c.enabled);

  async function handleSend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const message = input.trim();
    if (!message || sending) return;

    setError("");
    const userTurn: ChatTurn = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    };
    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setInput("");
    setSending(true);

    try {
      const res = await api.chatWithEmployee(employee.id, {
        message,
        history: turns.slice(-10).map((t) => ({ role: t.role, content: t.content })),
      });
      setTurns([
        ...nextTurns,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: res.reply,
          citations: res.citations,
          matchedOutcome: res.matchedOutcome,
          stopRequested: res.stopRequested,
          latencyMs: res.latencyMs,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not run test chat.");
    } finally {
      setSending(false);
    }
  }

  async function handleFileUpload(file: File) {
    setError("");
    setUploadSuccess("");
    if (file.size > 64 * 1024) {
      setError("Use a text or markdown context file of 64 KiB or less.");
      return;
    }
    try {
      const text = await file.text();
      const content = text.trim().slice(0, 4000);
      if (!content) {
        setError("The uploaded file is empty.");
        return;
      }
      const title = (uploadTitle.trim() || file.name).slice(0, 160);
      update({
        knowledge: [
          ...employee.knowledge,
          { kind: "Note", title, content },
        ],
      });
      setUploadTitle("");
      setUploadSuccess(`Added "${title}" to ${employee.name}'s training context.`);
    } catch {
      setError("Could not read the uploaded file.");
    }
  }

  return (
    <div className="ui-split-grid">
      <Panel>
        <Stack>
          <Row>
            <Row justify="start">
              <MessageSquare size={18} aria-hidden="true" />
              <h2>Test chat with {employee.name}</h2>
            </Row>
            {turns.length > 0 && (
              <Button
                variant="ghost"
                disabled={sending}
                onClick={() => {
                  setTurns([]);
                  setError("");
                }}
              >
                <Trash2 size={15} /> Clear
              </Button>
            )}
          </Row>

          <p>
            Test how {employee.name} responds using your uploaded Training context,
            script, and outcomes. No real calls or external actions run.
          </p>

          {error && (
            <Notice tone="danger" role="alert">
              {error}
            </Notice>
          )}
          {uploadSuccess && (
            <Notice tone="success" role="status">
              {uploadSuccess}
            </Notice>
          )}

          <Stack gap="sm">
            {turns.length === 0 ? (
              <Panel subtle>
                <p>
                  Say hello, ask a question from your uploaded training context, or test a
                  stop request like “stop calling me”.
                </p>
              </Panel>
            ) : (
              turns.map((turn) => (
                <Panel key={turn.id} subtle={turn.role === "user"}>
                  <Stack gap="sm">
                    <Row>
                      <span className="ui-kicker">
                        {turn.role === "user" ? "Caller (You)" : employee.name}
                      </span>
                      <div className="ui-actions">
                        {turn.stopRequested && (
                          <Badge tone="danger">Stop requested</Badge>
                        )}
                        {turn.matchedOutcome && (
                          <Badge tone="accent">{turn.matchedOutcome}</Badge>
                        )}
                        {typeof turn.latencyMs === "number" && (
                          <span className="ui-quiet">{turn.latencyMs} ms</span>
                        )}
                      </div>
                    </Row>
                    <p>{turn.content}</p>
                    {turn.citations && turn.citations.length > 0 && (
                      <div className="ui-actions">
                        {turn.citations.map((c, idx) => (
                          <Badge key={idx} tone="success">
                            Source: {c.title} ({c.kind})
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Stack>
                </Panel>
              ))
            )}
          </Stack>

          <form className="ui-stack" onSubmit={(e) => void handleSend(e)}>
            <Field id="emp-chat-input" label="Caller message">
              <div className="ui-row">
                <input
                  id="emp-chat-input"
                  type="text"
                  maxLength={1000}
                  placeholder={`Ask ${employee.name} a question…`}
                  value={input}
                  disabled={sending}
                  onChange={(e) => setInput(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="primary"
                  disabled={sending || !input.trim()}
                >
                  <Send size={16} /> {sending ? "Thinking…" : "Send"}
                </Button>
              </div>
            </Field>
          </form>
        </Stack>
      </Panel>

      <Stack>
        <Panel>
          <Stack gap="sm">
            <h3>Active context</h3>
            <p>
              {employee.knowledge.length} training{" "}
              {employee.knowledge.length === 1 ? "item" : "items"} ·{" "}
              {enabledConnectors.length} connected{" "}
              {enabledConnectors.length === 1 ? "tool" : "tools"}
            </p>
            {employee.knowledge.length === 0 ? (
              <p>No training context uploaded yet. Upload a text file below or add FAQs in Training.</p>
            ) : (
              employee.knowledge.slice(0, 5).map((item, idx) => (
                <div key={idx} className="ui-divider-row">
                  <strong>{item.title}</strong>
                  <small>{item.kind}</small>
                </div>
              ))
            )}
          </Stack>
        </Panel>

        <Panel>
          <Stack gap="sm">
            <h3>Upload context file</h3>
            <p>Upload a `.txt`, `.md`, or `.csv` file (up to 64 KiB) to test immediately.</p>
            <Field id="chat-upload-title" label="Context label (optional)">
              <input
                id="chat-upload-title"
                type="text"
                maxLength={160}
                placeholder="e.g. Course fees & timings"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
              />
            </Field>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.csv,text/plain,text/markdown,text/csv"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void handleFileUpload(file);
              }}
            />
            <Button onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> Upload context file
            </Button>
          </Stack>
        </Panel>
      </Stack>
    </div>
  );
}
