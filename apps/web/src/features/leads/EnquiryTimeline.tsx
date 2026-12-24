import { useState, useRef, useLayoutEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Timeline } from "@reachout/contracts";
import { formatIstInstant } from "../../shared/lib/format";
import { api, RequestError } from "../../shared/api/client";
import { Button } from "../../shared/ui/Button";
import { Notice, Panel, Stack } from "../../shared/ui/Layout";
import "./pipeline.css";

export function EnquiryTimeline({
  token,
  timeline,
  version,
}: {
  token: string;
  timeline: Timeline;
  version: number;
}) {
  const client = useQueryClient();
  const [events, setEvents] = useState(timeline.events);
  const [more, setMore] = useState(timeline.more);
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle");
  const focus = useRef(-1);
  useLayoutEffect(() => {
    if (focus.current >= 0)
      document.getElementById("event-" + focus.current)?.focus();
    focus.current = -1;
  }, [events]);
  const reload = () =>
    client.invalidateQueries({ queryKey: ["workspace", token, "leads"] });
  async function older() {
    setStatus("busy");
    try {
      const next = await api.directory(
        token,
        timeline.summary.id,
        events.length / 50,
      );
      if (next.version !== version || !next.timeline) {
        await reload();
        return;
      }
      focus.current = events.length;
      setEvents([...events, ...next.timeline.events]);
      setMore(next.timeline.more);
      setStatus("idle");
    } catch (error) {
      if (error instanceof RequestError && error.status === 404) await reload();
      setStatus("error");
    }
  }
  const dated = events.filter((e) => e.at);
  const undated = events.slice(dated.length);
  function list(items: Timeline["events"], offset = 0) {
    return (
      <ol className="enquiry-events">
        {items.map((e, i) => (
          <li tabIndex={-1} id={"event-" + (offset + i)} key={offset + i}>
            <strong>{e.label}</strong>
            {e.at ? (
              <time dateTime={e.at}>{formatIstInstant(e.at)}</time>
            ) : (
              e.date && <time dateTime={e.date}>{e.date}</time>
            )}
          </li>
        ))}
      </ol>
    );
  }
  return (
    <Panel>
      <Stack gap="sm">
        <h2>Enquiry timeline</h2>
        {!events.length && <p>No activity recorded for this enquiry.</p>}
        {!!dated.length && list(dated)}
        {!!undated.length && (
          <>
            <h3>Time not recorded</h3>
            {list(undated, dated.length)}
          </>
        )}
        {status === "error" && (
          <Notice role="alert" tone="danger">
            We couldn’t load older activity.
          </Notice>
        )}
        {more && (
          <Button disabled={status === "busy"} onClick={older}>
            {status === "error" ? "Retry" : "Show older activity"}
          </Button>
        )}
      </Stack>
    </Panel>
  );
}
