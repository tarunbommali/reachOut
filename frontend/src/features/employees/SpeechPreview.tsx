import { useEffect, useRef, useState } from "react";
import { api } from "../../shared/api/client";
import { Button } from "../../shared/ui/Button";
import { Card } from "./Controls";
import type { EditorProps } from "./employee";

interface Recognition {
  lang: string;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
const speechWindow = window as Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
const locales: Record<string, string> = {
  English: "en-IN",
  Telugu: "te-IN",
  Hindi: "hi-IN",
  Tamil: "ta-IN",
  Kannada: "kn-IN",
  Malayalam: "ml-IN",
  Marathi: "mr-IN",
};

export function SpeechPreview({ employee, update }: EditorProps) {
  const locale = locales[employee.language]!;
  const Recognizer =
    speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const mic = useRef<Recognition | null>(null);
  const mounted = useRef(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [message, setMessage] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    mounted.current = true;
    const refresh = () =>
      setVoices(
        (synth?.getVoices() ?? []).filter(
          (voice) =>
            voice.lang.slice(0, 2).toLowerCase() === locale.slice(0, 2),
        ),
      );
    refresh();
    synth?.addEventListener("voiceschanged", refresh);
    return () => {
      mounted.current = false;
      if (mic.current) {
        mic.current.onresult = mic.current.onerror = mic.current.onend = null;
        mic.current.abort();
      }
      synth?.cancel();
      synth?.removeEventListener("voiceschanged", refresh);
    };
  }, [locale, synth]);

  function listen() {
    if (!Recognizer) return;
    const rec = new Recognizer();
    mic.current = rec;
    synth?.cancel();
    rec.lang = locale;
    rec.onresult = (event) => {
      setQuestion((event.results[0]?.[0]?.transcript ?? "").slice(0, 1000));
      setReply("");
    };
    rec.onerror = () =>
      setMessage(
        "Recognition failed. Check microphone access or type your question.",
      );
    rec.onend = () => setListening(false);
    setMessage("");
    try {
      rec.start();
      setListening(true);
    } catch {
      setMessage("Microphone unavailable. Type your question to continue.");
    }
  }

  async function answer() {
    setBusy(true);
    setMessage("");
    setReply("");
    try {
      const result = await api.chatWithEmployee(employee.id, {
        message: question.trim(),
        history: [],
      });
      if (mounted.current) setReply(result.reply);
    } catch {
      if (mounted.current)
        setMessage("Could not load a reply from this employee. Try again.");
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  function speak() {
    synth.cancel();
    const speech = new SpeechSynthesisUtterance(
      reply || employee.script.opening,
    );
    speech.lang = locale;
    speech.voice =
      voices.find((v) => v.voiceURI === employee.previewVoice) ??
      voices[0] ??
      null;
    speech.onerror = (event) => {
      if (mounted.current && !["interrupted", "canceled"].includes(event.error))
        setMessage("Playback failed. Check the selected device voice.");
    };
    synth.speak(speech);
  }

  return (
    <Card title="Browser voice test">
      <p>
        Use a sample enquiry. Your browser may send microphone audio to its
        speech service. Replies use this employee’s saved training.
      </p>
      <Button
        disabled={!Recognizer || busy}
        onClick={() => (listening ? mic.current?.abort() : listen())}
      >
        {listening ? "Stop listening" : "Test microphone"}
      </Button>
      {!Recognizer && (
        <small>
          Speech recognition is unavailable in this browser. Type a sample
          below.
        </small>
      )}
      <label className="ui-field">
        Caller transcript
        <textarea
          maxLength={1000}
          value={question}
          disabled={busy}
          onChange={(event) => {
            setQuestion(event.target.value);
            setReply("");
          }}
        />
      </label>
      <Button
        disabled={!question.trim() || busy || listening}
        onClick={() => void answer()}
      >
        {busy ? "Getting reply…" : "Get employee reply"}
      </Button>
      {reply && <p aria-live="polite">{reply}</p>}
      <label className="ui-field">
        Device voice for {employee.language}
        <select
          value={
            voices.some((v) => v.voiceURI === employee.previewVoice)
              ? employee.previewVoice
              : ""
          }
          onChange={(event) =>
            update({ previewVoice: event.target.value || undefined })
          }
        >
          <option value="">First available voice</option>
          {voices.map((voice) => (
            <option key={voice.voiceURI} value={voice.voiceURI}>
              {voice.name}
            </option>
          ))}
        </select>
      </label>
      <Button
        disabled={
          !voices.length ||
          listening ||
          busy ||
          !(reply || employee.script.opening)
        }
        onClick={speak}
      >
        {reply ? "Hear employee reply" : "Hear opening line"}
      </Button>
      {!voices.length && (
        <small>No device voice available for {employee.language}.</small>
      )}
      {message && <p role="status">{message}</p>}
    </Card>
  );
}
