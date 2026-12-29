import { useEffect, useRef, useState } from "react";
import { Check, Pause, Play, Search, Volume2 } from "lucide-react";
import { Button } from "../../shared/ui/Button";
import { Card, Choice, Switch } from "./Controls";
import { languages, toggleItem, type EditorProps } from "./employee";

import { voices, presets } from "@reachout/contracts";
import { SpeechPreview } from "./SpeechPreview";

function Ambient({ employee: e, update }: EditorProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [files, setFiles] = useState<Record<string, File>>({});
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const file = files[e.preset];
  useEffect(() => {
    const player = audio.current;
    setError("");
    setPlaying(false);
    if (!player || !file || !e.ambient) return;
    const url = URL.createObjectURL(file);
    player.src = url;
    return () => {
      player.pause();
      player.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [file, e.ambient]);
  useEffect(() => {
    if (audio.current) audio.current.volume = e.volume / 100;
  }, [e.volume, e.ambient]);
  return (
    <Card
      title="Ambient sound"
      action={
        <Switch
          label="Background audio"
          checked={e.ambient}
          change={(ambient) => update({ ambient })}
        />
      }
    >
      <div className="emp-chips">
        {presets.map((p) => (
          <Button
            key={p}
            aria-pressed={p === e.preset}
            onClick={() => update({ preset: p })}
          >
            {p}
          </Button>
        ))}
      </div>
      <div className="emp-inline">
        <label className="ui-field">
          <span>
            <Volume2 size={15} /> Volume · {e.volume}%
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={e.volume}
            onChange={(ev) => update({ volume: ev.target.valueAsNumber })}
          />
        </label>
        <Button
          disabled={!file || !e.ambient}
          onClick={() => {
            const player = audio.current!;
            if (playing) player.pause();
            else
              void player
                .play()
                .catch(() => setError("Choose a playable audio file."));
          }}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}{" "}
          {playing ? "Pause" : "Preview"}
        </Button>
      </div>
      <audio
        ref={audio}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <label className="ui-field">
        Preview file for {e.preset}
        <input
          key={e.preset}
          type="file"
          accept="audio/*"
          onChange={(ev) => {
            const clip = ev.target.files?.[0];
            if (clip) setFiles({ ...files, [e.preset]: clip });
          }}
        />
      </label>
      <small>
        {error ||
          (file ? file.name + " · " : "") +
            "Use your own clip. Preview files stay on this tab."}
      </small>
    </Card>
  );
}

export function Voice(props: EditorProps & { pricing: () => void }) {
  const { employee: e, update, pricing } = props;
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("All languages");
  const [gender, setGender] = useState("All genders");
  const [mood, setMood] = useState("All moods");
  const matches = voices.filter(
    (v) =>
      (gender === "All genders" || gender === v[1]) &&
      (language === "All languages" || language === v[2]) &&
      (mood === "All moods" || mood === v[3]) &&
      v.join(" ").toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <div className="emp-stack">
      <SpeechPreview key={e.id + e.language} {...props} />
      <div className="emp-fields">
        <Card title="Languages">
          <Switch
            label="Natural spoken"
            checked={e.natural}
            change={(natural) => update({ natural })}
          />
          <Choice
            label="Primary language"
            value={e.language}
            options={languages}
            change={(language) =>
              update({
                language,
                languages: e.languages.filter((l) => l !== language),
              })
            }
          />
          <p>Every call opens in {e.language}.</p>
          <strong>Also speaks</strong>
          <div className="emp-chips">
            {languages
              .filter((l) => l !== e.language)
              .map((l) => (
                <Button
                  key={l}
                  aria-pressed={e.languages.includes(l)}
                  onClick={() =>
                    update({ languages: toggleItem(e.languages, l) })
                  }
                >
                  {e.languages.includes(l) && <Check size={14} />}
                  {l}
                </Button>
              ))}
          </div>
        </Card>
        <Ambient {...props} />
      </div>
      <Card
        title={"Voice · " + e.voice}
        action={<Button onClick={pricing}>Request custom pricing</Button>}
      >
        <p>
          Sample catalog and example rates. Voice availability and pricing
          require provider approval.
        </p>
        <div className="emp-filters">
          <label className="ui-field">
            <span>
              <Search size={14} /> Search voices
            </span>
            <input
              type="search"
              value={search}
              placeholder="Code, style, accent or use"
              onChange={(ev) => setSearch(ev.target.value)}
            />
          </label>
          <Choice
            label="Language"
            value={language}
            options={["All languages", ...languages]}
            change={setLanguage}
          />
          <Choice
            label="Mood"
            value={mood}
            options={["All moods", ...voices.map((v) => v[3]).sort()]}
            change={setMood}
          />
          <Choice
            label="Gender"
            value={gender}
            options={["All genders", "Female", "Male"]}
            change={setGender}
          />
        </div>
        {!matches.length && (
          <div className="emp-row">
            <p>No voices match these filters.</p>
            <Button
              onClick={() => {
                setSearch("");
                setGender("All genders");
                setMood("All moods");
                setLanguage("All languages");
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
        {["Premium", "Standard"].map((tier) => {
          const options = matches.filter((v) => v[0][0] === tier[0]);
          return (
            options.length > 0 && (
              <div className="emp-stack" key={tier}>
                <strong>
                  {tier} voices · {tier === "Premium" ? "₹6.80/min" : "₹5/min"}
                </strong>
                <div className="emp-voices">
                  {options.map(([code, gender, locale, tone, description]) => (
                    <button
                      className="emp-voice"
                      type="button"
                      key={code}
                      aria-pressed={e.voice === code}
                      onClick={() => update({ voice: code })}
                    >
                      <span className="emp-row">
                        <b>
                          {code} · {gender}
                        </b>
                        {e.voice === code && <Check size={18} />}
                      </span>
                      <span>
                        {locale} · {tone}
                      </span>
                      <small>{description}</small>
                    </button>
                  ))}
                </div>
              </div>
            )
          );
        })}
      </Card>
    </div>
  );
}
