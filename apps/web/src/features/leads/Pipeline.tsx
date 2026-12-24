import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, List, Columns3 } from "lucide-react";
import { Stage, type PipelineRow, type Workspace } from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import { formatIstInstant, formatIstTime } from "../../shared/lib/format";
import { useDebouncedValue } from "../../shared/lib/use-ui-hooks";
import { Avatar, Badge } from "../../shared/ui/Display";
import { Button } from "../../shared/ui/Button";
import { Notice, Panel, Row, Stack } from "../../shared/ui/Layout";
import "./pipeline.css";

export const stages: Record<Stage, string> = {
  review: "Review enquiry",
  callback: "Callback scheduled",
  pending: "Calendar pending",
  booked: "Demo booked",
  cancelled: "Callback cancelled",
  unknown: "Needs review",
};
const protections = {
  pending: "Protection pending",
  unconfirmed: "Stop unconfirmed",
  confirmed: "Sales calls stopped",
};
type Filters = {
  search: string;
  stage?: Stage;
  grouped: boolean;
  batchId?: string;
  cursors: string[];
};
const initial: Filters = { search: "", grouped: false, cursors: [] };
type Position = { id: string; y: number };
const storageKey = "lead-context";
export function usePipelineFilters(account: string) {
  const tab = sessionStorage.getItem("demo-tab");
  const [saved] = useState<{ value: Filters; position?: Position }>(() => {
    try {
      const old = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (
        tab &&
        old?.tab === tab &&
        old.account === account &&
        Array.isArray(old.value?.cursors)
      )
        return old;
    } catch {
      /* Unreadable tab context starts at the directory. */
    }
    return { value: initial };
  });
  const position = useRef<Position | undefined>(saved.position);
  const [value, set] = useState(saved.value);
  const heading = useRef(false);
  function save(anchor?: Position) {
    if (tab)
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({ account, tab, value, position: anchor }),
      );
  }
  useLayoutEffect(() => save(position.current), [value]);
  function filter(change: Partial<Filters>) {
    set((prev) => ({ ...prev, cursors: [], ...change }));
  }
  function select(batchId?: string) {
    heading.current = true;
    filter({ search: "", stage: undefined, batchId, grouped: false });
  }
  return { filter, value, position, heading, select, save };
}
function LeadLink({
  row: r,
  remember,
}: {
  row: PipelineRow;
  remember: () => void;
}) {
  return (
    <Link
      className="ui-list-row pipeline-row"
      id={"enquiry-" + r.id}
      onClick={remember}
      to={"/app/leads/" + encodeURIComponent(r.id)}
    >
      <Avatar name={r.name} />
      <span className="ui-list-row-body">
        <b>{r.name}</b>
        <small>
          {r.number} · {r.owner}
        </small>
        <small>
          {r.offer} · {r.objective}
        </small>
        <span className="pipeline-labels">
          <Badge
            tone={
              r.stage === "booked"
                ? "success"
                : r.stage === "pending" || r.stage === "unknown"
                  ? "warning"
                  : "accent"
            }
          >
            {stages[r.stage]}
          </Badge>
          {r.restriction && (
            <Badge tone="danger">{protections[r.restriction]}</Badge>
          )}
        </span>
        <small>
          {r.nextStep}
          {r.due && " · Due " + formatIstTime(r.due) + " IST"}
          {r.booking !== "none" &&
            " · " + (r.booking === "confirmed" ? "Confirmed" : "On hold")}
          {r.slot && " · " + formatIstTime(r.slot) + " IST"}
        </small>
      </span>
      <ChevronRight size={16} aria-hidden="true" />
    </Link>
  );
}
export function Pipeline({
  data,
  token,
  filters,
}: {
  data: Workspace;
  token: string;
  filters: ReturnType<typeof usePipelineFilters>;
}) {
  const { filter, position, value, heading, save } = filters;
  const { grouped, stage, batchId, cursors } = value;
  const search = useDebouncedValue(value.search, 150);
  const pending = search !== value.search;
  const [notice, say] = useState("");
  const query = { search, stage, batchId, size: 25, cursor: cursors.at(-1) };
  const results = useQuery({
    queryKey: ["workspace", token, "leads", "pipeline", query],
    queryFn: ({ signal }) => api.pipeline(token, query, signal),
    gcTime: 0,
    enabled: !pending,
    refetchInterval: data.account.role === "representative" ? 5000 : false,
  });
  const error = results.error;
  const page = !pending && !error ? results.data : undefined;
  const unavailable = error instanceof RequestError && error.status === 404;
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (pending) return;
    if (
      error instanceof RequestError &&
      error.status === 409 &&
      cursors.length
    ) {
      filter({});
      say("Results changed. Showing the first page.");
      heading.current = true;
      return;
    }
    if (!page) return;
    if (position.current) {
      const link = document.getElementById("enquiry-" + position.current.id);
      if (link) {
        window.scrollTo(0, position.current.y);
        link.focus({ preventScroll: true });
      } else {
        heading.current = true;
        say("This enquiry is no longer in these results.");
      }
      position.current = undefined;
      save();
    }
    if (heading.current) {
      title.current?.focus();
      heading.current = false;
    }
  }, [page, error, pending]);
  const render = (r: PipelineRow) => (
    <LeadLink
      key={r.id}
      row={r}
      remember={() => save({ id: r.id, y: window.scrollY })}
    />
  );
  const filtered = !!stage || !!search;
  const changePage = (next: string[]) => {
    heading.current = true;
    filter({ cursors: next });
  };
  return (
    <Stack>
      <Row>
        <div className="pipeline-labels" role="group" aria-label="View">
          <Button
            aria-pressed={!grouped}
            variant={!grouped ? "primary" : undefined}
            onClick={() => filter({ grouped: false, cursors })}
          >
            <List size={16} />
            List
          </Button>
          <Button
            aria-pressed={grouped}
            variant={grouped ? "primary" : undefined}
            onClick={() => filter({ grouped: true, cursors })}
          >
            <Columns3 size={16} />
            Stages
          </Button>
        </div>
        <label className="pipeline-filter">
          Stage
          <select
            value={stage ?? ""}
            onChange={(e) =>
              filter({
                stage: e.target.value ? Stage.parse(e.target.value) : undefined,
              })
            }
          >
            <option value="">All stages</option>
            {Stage.options.map((s) => (
              <option value={s} key={s}>
                {stages[s]}
              </option>
            ))}
          </select>
        </label>
        {filtered && (
          <Button onClick={() => filter({ search: "", stage: undefined })}>
            Clear search and stage
          </Button>
        )}
      </Row>
      {batchId && (
        <Row>
          <strong>
            {data.lastImport?.id === batchId
              ? "Last import"
              : "Selected import"}
            {page?.batchAt && " · " + formatIstInstant(page.batchAt)}
          </strong>
          <Button
            onClick={() => {
              heading.current = true;
              filter({ batchId: undefined });
            }}
          >
            Clear import filter
          </Button>
        </Row>
      )}
      {notice && <Notice role="status">{notice}</Notice>}
      <section aria-busy={pending || results.isLoading} aria-label="Enquiries">
        {pending || results.isLoading ? (
          <p role="status">Loading enquiries…</p>
        ) : error ? (
          <Notice role="alert" tone="danger">
            {unavailable
              ? "These results are unavailable."
              : "We couldn’t load these enquiries."}{" "}
            <Button onClick={() => void results.refetch()}>Retry</Button>
          </Notice>
        ) : (
          page && (
            <Stack>
              <h2 tabIndex={-1} ref={title} aria-live="polite">
                {page.total} {page.total === 1 ? "enquiry" : "enquiries"}
                {filtered ? " matching" : ""} · {page.rows.length} on this page
              </h2>
              {!page.total ? (
                <Notice>
                  {filtered || batchId
                    ? "No enquiries match these filters."
                    : data.account.role === "representative"
                      ? "No enquiries assigned to you."
                      : "No enquiries yet."}
                </Notice>
              ) : grouped ? (
                page.groups.map((g) => {
                  const rows = page.rows.filter((r) => r.stage === g.stage);
                  return (
                    <section aria-label={stages[g.stage]} key={g.stage}>
                      <Stack gap="sm">
                        <h3>
                          {stages[g.stage]} · {rows.length} on this page ·{" "}
                          {g.total} total
                        </h3>
                        {!!rows.length && (
                          <div className="pipeline-grid">
                            {rows.map((r) => (
                              <Panel flush key={r.id}>
                                {render(r)}
                              </Panel>
                            ))}
                          </div>
                        )}
                      </Stack>
                    </section>
                  );
                })
              ) : (
                <Panel flush>{page.rows.map(render)}</Panel>
              )}
              {!!page.total && (
                <Row>
                  <Button
                    disabled={!cursors.length}
                    onClick={() => changePage(cursors.slice(0, -1))}
                  >
                    Previous
                  </Button>
                  <span>
                    Page {cursors.length + 1} of{" "}
                    {Math.ceil(page.total / query.size)}
                  </span>
                  <Button
                    disabled={!page.next}
                    onClick={() => changePage([...cursors, page.next!])}
                  >
                    Next
                  </Button>
                </Row>
              )}
            </Stack>
          )
        )}
      </section>
    </Stack>
  );
}
