import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Sparkles, Trash2, Upload } from "lucide-react";
import { api } from "../../shared/api/client";
import { Avatar, Badge } from "../../shared/ui/Display";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, Panel, Stack } from "../../shared/ui/Layout";
import type { EditorProps } from "./employee";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  citations?: Array<{ title: string; kind: string; snippet: string }>;
  matchedOutcome?: string | null;
  stopRequested?: boolean;
  latencyMs?: number;
}

const QUICK_PROMPTS = [
  "Hi, what services do you offer?",
  "Can I book a demo tomorrow?",
  "Please stop calling me",
];

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function ChatTab({ employee, update }: EditorProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const enabledConnectors = (employee.connectors ?? []).filter((c) => c.enabled);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, sending]);

  async function sendMessage(rawMessage: string) {
    const message = rawMessage.trim();
    if (!message || sending) return;

    setError("");
    const userTurn: ChatTurn = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      timestamp: formatTime(new Date()),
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
          timestamp: formatTime(new Date()),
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
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendMessage(input);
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
      {/* Real-time Scrollable Chat Window */}
      <div className="flex h-[560px] flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
        {/* Chat Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={employee.name} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-ink)]">
                  Test chat with {employee.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--tone-success-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--tone-success-fg)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  Live
                </span>
              </div>
              <p className="truncate text-xs text-[var(--color-ink-muted)]">
                Uses your training context & script · No real calls run
              </p>
            </div>
          </div>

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
        </div>

        {/* Notices */}
        {(error || uploadSuccess) && (
          <div className="space-y-2 border-b border-[var(--color-border)] px-4 py-2.5">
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
          </div>
        )}

        {/* Scrollable Message Area */}
        <div
          className="flex-1 space-y-4 overflow-y-auto px-4 py-4 [scrollbar-width:thin] [scrollbar-color:var(--color-border-strong)_transparent]"
          role="log"
          aria-live="polite"
          aria-label={`Chat history with ${employee.name}`}
        >
          {turns.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <MessageSquare size={20} />
              </div>
              <p className="mt-3 text-sm font-medium text-[var(--color-ink)]">
                Start a live test conversation
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Ask a question from your training documents or test how {employee.name}{" "}
                handles a stop request.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => void sendMessage(prompt)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-soft)]"
                  >
                    <Sparkles size={12} className="text-[var(--color-accent)]" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            turns.map((turn) => {
              const isUser = turn.role === "user";
              return (
                <div
                  key={turn.id}
                  className={`flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-2 px-1 text-[11px] text-[var(--color-ink-muted)]">
                    <span className="font-medium">
                      {isUser ? "Caller (You)" : employee.name}
                    </span>
                    <span>·</span>
                    <span>{turn.timestamp}</span>
                    {typeof turn.latencyMs === "number" && (
                      <>
                        <span>·</span>
                        <span>{turn.latencyMs} ms</span>
                      </>
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? "rounded-tr-sm bg-[var(--color-accent)] text-[var(--color-accent-contrast)]"
                        : "rounded-tl-sm border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{turn.content}</p>
                  </div>

                  {!isUser &&
                    (turn.stopRequested ||
                      turn.matchedOutcome ||
                      (turn.citations && turn.citations.length > 0)) && (
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 px-1">
                        {turn.stopRequested && (
                          <Badge tone="danger">Stop requested</Badge>
                        )}
                        {turn.matchedOutcome && (
                          <Badge tone="accent">{turn.matchedOutcome}</Badge>
                        )}
                        {turn.citations?.map((c, idx) => (
                          <Badge key={idx} tone="success">
                            Source: {c.title} ({c.kind})
                          </Badge>
                        ))}
                      </div>
                    )}
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex flex-col items-start gap-1">
              <span className="px-1 text-[11px] font-medium text-[var(--color-ink-muted)]">
                {employee.name} is typing…
              </span>
              <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--color-ink-muted)] [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--color-ink-muted)] [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--color-ink-muted)] [animation-delay:300ms]" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Sticky Composer */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] p-3"
        >
          <label htmlFor="emp-chat-input" className="sr-only">
            Caller message
          </label>
          <input
            ref={inputRef}
            id="emp-chat-input"
            type="text"
            maxLength={1000}
            placeholder={`Message ${employee.name}…`}
            value={input}
            disabled={sending}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-full border border-[var(--color-border-input)] bg-[var(--color-canvas)] px-4 py-2 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-muted)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[var(--color-accent)] px-4 font-[family-name:var(--font-ui-control)] text-sm font-semibold text-[var(--color-accent-contrast)] transition-all hover:bg-[var(--color-accent-hover)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            <Send size={15} />
            <span>Send</span>
          </button>
        </form>
      </div>

      {/* Right Context & Upload Column */}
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
              <p>
                No training context uploaded yet. Upload a text file below or add FAQs
                in Training.
              </p>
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
            <p>
              Upload a `.txt`, `.md`, or `.csv` file (up to 64 KiB) to test immediately.
            </p>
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
