import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  CSV_BYTES,
  CSV_PREVIEW_MS,
  CSV_ROWS,
  CsvError,
  BusinessPhone,
  ImportStatus,
  ObjectType,
  SourceAccount,
  csvColumns,
  encodeRows,
  mapCsv,
  parseCsv,
  requiredColumns,
  type CommitImport,
  type CsvColumn,
  type CsvRecord,
  type ImportPreview,
  type ImportSummary,
  type Workspace,
} from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import {
  normalizeIndianPhone,
  sanitizeCsvCell,
  validateCsvFile,
} from "../../shared/lib/validation";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, Panel, Row, Stack } from "../../shared/ui/Layout";

const LABELS: Record<CsvColumn, string> = {
  name: "Name",
  phone: "Phone number",
  language: "Language",
  objective: "Objective",
  source_id: "Source ID",
  date_obtained: "Date obtained",
  offer: "Offer",
  purpose: "Purpose",
  source_record_id: "Source record ID",
  evidence_ref: "Evidence reference",
};

const STATUS_LABELS = {
  ready: "Ready",
  stopped: "Stopped",
  missingSource: "Missing source",
  invalid: "Invalid",
  duplicate: "Duplicate",
  review: "Needs review",
} as const;

const TITLES = {
  choose: "Choose file",
  map: "Map fields",
  review: "Review",
  confirm: "Confirm",
  result: "Import result",
  denied: "Import unavailable",
} as const;

type Step = keyof typeof TITLES;
type PreviewRow = ImportPreview["rows"][number];
type Mapping = Record<CsvColumn, string>;

function formatLeadCount(n: number): string {
  return `${n} ${n === 1 ? "lead" : "leads"}`;
}

function Totals({ values }: { values: ImportPreview["counts"] }) {
  return (
    <div className="ui-csv-counts" role="status">
      {ImportStatus.options.map((k) => (
        <span key={k} className="ui-csv-count" data-status={k}>
          {STATUS_LABELS[k]} <b>{values[k]}</b>
        </span>
      ))}
    </div>
  );
}

function RowEditor({
  row,
  initial,
  busy,
  cancel,
  recheck,
}: {
  row: PreviewRow;
  initial: CsvRecord;
  busy: boolean;
  cancel: () => void;
  recheck: (value: CsvRecord) => void;
}) {
  const [edit, setEdit] = useState(initial);
  const [editingPhone, setEditingPhone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const key =
      row.status === "missingSource"
        ? "source_id"
        : row.status === "invalid"
          ? (csvColumns.find((k) => !initial[k]) ?? "name")
          : "name";
    formRef.current?.querySelector<HTMLElement>(`#csv-${key}`)?.focus();
  }, [row, initial]);

  const normalizedPhone = normalizeIndianPhone(edit.phone);

  return (
    <form
      className="ui-csv-edit ui-stack"
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault();
        recheck(edit);
      }}
      autoComplete="off"
    >
      <h3>Edit row {row.row}</h3>
      <p>{row.reason}</p>
      <div className="ui-form-grid">
        {csvColumns.map((key) => {
          const id = `csv-${key}`;
          const options =
            key === "language"
              ? ["Telugu", "Hindi"]
              : key === "objective"
                ? ["Demo", "Fees"]
                : null;
          return (
            <Field key={key} id={id} label={LABELS[key]}>
              {key === "phone" && !editingPhone ? (
                <div className="ui-masked-number">
                  <span>
                    {normalizedPhone &&
                    BusinessPhone.safeParse(normalizedPhone).success
                      ? `+91 ••••• ••${normalizedPhone.slice(-3)}`
                      : "Invalid number"}
                  </span>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setEdit({ ...edit, phone: "" });
                      setEditingPhone(true);
                      requestAnimationFrame(() =>
                        document.getElementById(id)?.focus(),
                      );
                    }}
                  >
                    Change number
                  </Button>
                </div>
              ) : options ? (
                <select
                  id={id}
                  value={edit[key]}
                  onChange={(e) => setEdit({ ...edit, [key]: e.target.value })}
                >
                  <option value="">Choose</option>
                  {options.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={id}
                  type={key === "phone" ? "tel" : "text"}
                  value={edit[key]}
                  onChange={(e) => setEdit({ ...edit, [key]: e.target.value })}
                  onBlur={() => {
                    if (key === "phone") setEditingPhone(false);
                  }}
                />
              )}
            </Field>
          );
        })}
      </div>
      <div className="ui-actions">
        <Button type="submit" variant="primary" disabled={busy}>
          Recheck rows
        </Button>
        <Button disabled={busy} onClick={cancel}>
          Discard changes
        </Button>
      </div>
    </form>
  );
}

export function CsvImport({
  data,
  token,
  close,
}: {
  data: Workspace;
  token: string;
  close: (saved: boolean, batchId?: string) => void;
}) {
  const client = useQueryClient();
  const [step, setStep] = useState<Step>("choose");
  const [table, setTable] = useState<ReturnType<typeof parseCsv>>();
  const [mapping, setMapping] = useState<Mapping>();
  const [source, setSource] = useState<"centre" | "events">("centre");
  const [object, setObject] = useState<"Lead" | "Enquiry">("Lead");
  const [owner, setOwner] = useState(data.account.id);
  const [rows, setRows] = useState<CsvRecord[]>([]);
  const [preview, setPreview] = useState<ImportPreview>();
  const [editing, setEditing] = useState<number>();
  const [matching, setMatching] = useState<number>();
  const [distinct, setDistinct] = useState<number[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<ImportSummary>();
  const [busyMessage, setBusyMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [retry, setRetry] = useState(false);
  const [expired, setExpired] = useState(false);

  const commandRef = useRef<{ key: string; input: CommitImport } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const activeRef = useRef(true);
  const batchRef = useRef("");

  const company = data.company!;
  const locked = Boolean(busyMessage) || retry || expired;
  const ready = preview?.counts.ready ?? 0;

  useEffect(() => {
    if (!preview && !table) return;
    const timer = setTimeout(() => {
      if (commandRef.current) {
        setRows([]);
        setTable(undefined);
        setMapping(undefined);
        return;
      }
      clearState();
      setExpired(true);
      setStep("denied");
      setErrorMessage("Preview expired. Choose the file again.");
    }, CSV_PREVIEW_MS);
    return () => clearTimeout(timer);
  }, [preview, table]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      if (batchRef.current && !commandRef.current) {
        void api.discardCsv(batchRef.current).catch(() => {});
      }
    };
  }, [token]);

  function clearState() {
    setTable(undefined);
    setRows([]);
    setMapping(undefined);
    setPreview(undefined);
    setEditing(undefined);
    setMatching(undefined);
    commandRef.current = null;
    batchRef.current = "";
  }

  function handleFailure(err: unknown) {
    if (err instanceof RequestError && err.status === 403) {
      clearState();
      setStep("denied");
      setErrorMessage("You no longer have access to this import.");
      void client.invalidateQueries({ queryKey: ["workspace", token] });
    } else if (err instanceof RequestError && err.status === 404) {
      clearState();
      setStep("denied");
      setExpired(true);
      setErrorMessage("Preview expired. Choose the file again.");
    } else {
      setErrorMessage(
        err instanceof CsvError || err instanceof RequestError
          ? err.message
          : "Could not finish this check. Try again.",
      );
    }
  }

  async function loadFile(file: File) {
    setErrorMessage("");
    setBusyMessage("Reading CSV…");
    try {
      validateCsvFile(file);
      let csv: string;
      try {
        csv = new TextDecoder("utf-8", { fatal: true }).decode(
          await file.arrayBuffer(),
        );
      } catch {
        throw new CsvError("Choose a valid UTF-8 CSV file.");
      }
      const parsedTable = parseCsv(csv);
      if (!activeRef.current) return;
      setTable(parsedTable);
      setMapping(
        Object.fromEntries(
          csvColumns.map((k) => [k, parsedTable.headers.includes(k) ? k : ""]),
        ) as Mapping,
      );
      setStep("map");
    } catch (err) {
      handleFailure(err);
    } finally {
      setBusyMessage("");
    }
  }

  async function checkRows(
    nextRows: CsvRecord[],
    nextDistinct: number[] = [],
    nextOwner = owner,
    focusRow?: number,
  ) {
    setErrorMessage("");
    setBusyMessage("Checking rows. No leads have been saved.");
    try {
      const input = {
        csv: encodeRows(nextRows),
        sourceAccount: source,
        objectType: object,
        ownerId: nextOwner,
      };
      const response = preview
        ? await api.recheckCsv(preview.id, {
            ...input,
            revision: preview.revision,
            distinct: nextDistinct,
          })
        : await api.previewCsv(input);

      if (!activeRef.current) {
        void api.discardCsv(response.id).catch(() => {});
        return;
      }
      batchRef.current = response.id;
      setPreview(response);
      setOwner(nextOwner);
      setRows(nextRows);
      setDistinct(nextDistinct);
      setTable(undefined);
      setSelected(
        response.rows.filter((r) => r.status === "ready").map((r) => r.row),
      );
      setEditing(undefined);
      setMatching(undefined);
      setStep("review");
      requestAnimationFrame(() =>
        focusRow
          ? document.getElementById(`csv-row-${focusRow}`)?.focus()
          : headingRef.current?.focus(),
      );
    } catch (err) {
      handleFailure(err);
    } finally {
      setBusyMessage("");
    }
  }

  function applyMapping() {
    if (!table || !mapping) return;
    try {
      const missing = requiredColumns.find((k) => !mapping[k]);
      if (missing) {
        document.getElementById(`map-${missing}`)?.focus();
        throw new CsvError(`Choose a column for ${LABELS[missing]}.`);
      }
      const values = Object.values(mapping).filter(Boolean);
      if (new Set(values).size !== values.length) {
        throw new CsvError("Use each column only once.");
      }
      void checkRows(
        mapCsv(
          table,
          table.headers.map(
            (h) => csvColumns.find((k) => mapping[k] === h) ?? "",
          ),
        ),
      );
    } catch (err) {
      handleFailure(err);
    }
  }

  async function commitImport() {
    if (!preview || !selected.length || busyMessage) return;
    commandRef.current ??= {
      key: crypto.randomUUID(),
      input: {
        version: preview.version,
        revision: preview.revision,
        ownerId: owner,
        selected,
        confirm: true,
      },
    };
    setErrorMessage("");
    setBusyMessage("Saving leads…");
    setRetry(false);
    try {
      const receipt = await api.commitCsv(
        preview.id,
        commandRef.current.input,
        commandRef.current.key,
      );
      await client.invalidateQueries({ queryKey: ["workspace", token] });
      if (!activeRef.current) return;
      clearState();
      setResult(receipt.summary);
      setStep("result");
    } catch (err) {
      if (!activeRef.current) return;
      if (
        err instanceof RequestError &&
        [403, 404, 409, 422].includes(err.status)
      ) {
        commandRef.current = null;
        if (
          err.status === 409 &&
          !err.message.includes("request key") &&
          !err.message.includes("already saved")
        ) {
          setStep("review");
          setSelected([]);
          await client.invalidateQueries({ queryKey: ["workspace", token] });
          await checkRows(rows);
          setErrorMessage(
            "The workspace changed. Review the latest checks and confirm again.",
          );
        } else if (err.status === 409) {
          setExpired(true);
          setErrorMessage(
            "This request was already used. Check Leads before starting again.",
          );
        } else {
          handleFailure(err);
        }
      } else {
        setRetry(true);
        setErrorMessage(
          "We couldn’t confirm the import. Retry to check the same request.",
        );
      }
    } finally {
      setBusyMessage("");
    }
  }

  async function cancelImport() {
    if (busyMessage) return;
    const id = batchRef.current;
    if (id && !retry && !expired) {
      setBusyMessage("Discarding preview…");
      try {
        await api.discardCsv(id);
      } catch (err) {
        if (!(err instanceof RequestError && err.status === 404)) {
          handleFailure(err);
          return;
        }
      } finally {
        setBusyMessage("");
      }
    }
    clearState();
    close(false);
  }

  return (
    <Panel>
      <div
        className="ui-stack"
        onKeyDown={(e) => {
          if (e.key === "Escape" && !busyMessage && !retry) {
            if (editing) setEditing(undefined);
            else if (matching) setMatching(undefined);
            else void cancelImport();
          }
        }}
      >
        <Row>
          <span className="ui-kicker">
            Import CSV · {company.name} · {company.offer}
          </span>
          {step !== "result" && (
            <Button
              variant="ghost"
              disabled={Boolean(busyMessage)}
              onClick={() => void cancelImport()}
            >
              {retry || expired || step === "denied"
                ? "Back to leads"
                : "Cancel import"}
            </Button>
          )}
        </Row>

        <h1 tabIndex={-1} ref={headingRef}>
          {TITLES[step]}
        </h1>

        {step !== "result" && step !== "denied" && (
          <p>
            Ready means this row can be imported. Importing gives no permission
            to call or message anyone.
          </p>
        )}

        {errorMessage && (
          <Notice tone="danger" role="alert">
            {errorMessage}
          </Notice>
        )}

        {busyMessage && <p role="status">{busyMessage}</p>}

        {step === "choose" && (
          <Stack>
            <p>
              Choose one UTF-8 CSV with a header row. Maximum {CSV_BYTES / 1024}{" "}
              KiB and {CSV_ROWS} data rows. Use up to 16 columns and 512 bytes
              per cell.
            </p>
            <div className="ui-actions">
              {(["template", "example"] as const).map((kind) => (
                <Button
                  key={kind}
                  disabled={locked}
                  onClick={() => api.csvFile(kind).catch(handleFailure)}
                >
                  {kind === "template"
                    ? "Download template"
                    : "Download 10-row example"}
                </Button>
              ))}
            </div>
            <Panel subtle>
              <Stack gap="sm">
                <b>Required headers</b>
                <p>{requiredColumns.join(", ")}</p>
                <p>Optional headers · source_record_id, evidence_ref</p>
                <p>
                  Use Telugu or Hindi, Demo or Fees, dates in YYYY-MM-DD, the
                  current offer and purpose “Staff review”. Use the original
                  source ID such as form and optional EV- references. Use
                  ten-digit Indian mobile numbers.
                </p>
              </Stack>
            </Panel>
            <label className="ui-file-input">
              Choose CSV file
              <input
                type="file"
                accept=".csv,text/csv"
                disabled={locked}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void loadFile(file);
                }}
              />
            </label>
          </Stack>
        )}

        {step === "map" && table && mapping && (
          <Stack>
            <p>
              {table.rows.length} rows · Match each required field once.
              Unmapped columns are ignored.
            </p>
            <div className="ui-form-grid">
              <Field id="map-source-account" label="Source account">
                <select
                  id="map-source-account"
                  disabled={locked}
                  value={source}
                  onChange={(e) =>
                    setSource(SourceAccount.parse(e.target.value))
                  }
                >
                  <option value="centre">Training centre</option>
                  <option value="events">Events</option>
                </select>
              </Field>
              <Field id="map-object-type" label="Object type">
                <select
                  id="map-object-type"
                  disabled={locked}
                  value={object}
                  onChange={(e) => setObject(ObjectType.parse(e.target.value))}
                >
                  {ObjectType.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </Field>
              {csvColumns.map((k) => (
                <Field
                  key={k}
                  id={`map-${k}`}
                  label={`${LABELS[k]}${
                    !requiredColumns.some((c) => c === k) ? " (optional)" : ""
                  }`}
                >
                  <select
                    id={`map-${k}`}
                    disabled={locked}
                    value={mapping[k]}
                    onChange={(e) =>
                      setMapping({ ...mapping, [k]: e.target.value })
                    }
                  >
                    <option value="">
                      {requiredColumns.some((c) => c === k)
                        ? "Choose a column"
                        : "Ignore"}
                    </option>
                    {table.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </Field>
              ))}
            </div>
            <div className="ui-actions">
              <Button
                disabled={locked}
                variant="primary"
                onClick={applyMapping}
              >
                Preview rows
              </Button>
              <Button
                disabled={locked}
                onClick={() => {
                  setTable(undefined);
                  setErrorMessage("");
                  setStep("choose");
                }}
              >
                Choose another file
              </Button>
            </div>
          </Stack>
        )}

        {step === "review" && preview && (
          <Stack>
            <Row>
              <h2>
                {rows.length} rows · {source} · {object}
              </h2>
              <Field id="csv-owner" label="Owner">
                <select
                  id="csv-owner"
                  value={owner}
                  disabled={locked || Boolean(editing) || Boolean(matching)}
                  onChange={(e) => void checkRows(rows, [], e.target.value)}
                >
                  {data.importOwners?.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </Field>
            </Row>

            <Totals values={preview.counts} />

            <div className="ui-csv-line ui-csv-header" aria-hidden="true">
              <span>Include</span>
              <span>Person</span>
              <span>Source and date</span>
              <span>Enquiry</span>
              <span>Result</span>
            </div>

            {preview.rows.map((p) => {
              const v = rows[p.row - 1]!;
              const action =
                p.status === "missingSource" ? "Review source" : "Edit row";
              const rowDisabled =
                locked || Boolean(editing) || Boolean(matching);
              return (
                <div
                  key={p.row}
                  className="ui-csv-item"
                  tabIndex={-1}
                  id={`csv-row-${p.row}`}
                >
                  <div className="ui-csv-line">
                    <label className="ui-csv-check">
                      {p.status === "ready" && (
                        <input
                          type="checkbox"
                          aria-label={`Include row ${p.row}`}
                          disabled={rowDisabled}
                          checked={selected.includes(p.row)}
                          onChange={(e) =>
                            setSelected(
                              e.target.checked
                                ? [...selected, p.row].sort((a, b) => a - b)
                                : selected.filter((n) => n !== p.row),
                            )
                          }
                        />
                      )}
                      <span>Row {p.row}</span>
                    </label>

                    <div>
                      <strong>{p.name}</strong>
                      <small>
                        {p.number} · {sanitizeCsvCell(v.language)}
                      </small>
                    </div>

                    <div>
                      {sanitizeCsvCell(v.source_id)}
                      <small>{sanitizeCsvCell(v.date_obtained)}</small>
                      <small>
                        {v.source_record_id
                          ? "Record supplied"
                          : "No record ID"}{" "}
                        · {v.evidence_ref ? "Evidence supplied" : "No evidence"}
                      </small>
                    </div>

                    <div>
                      {sanitizeCsvCell(v.offer)}
                      <small>
                        {v.objective === "Demo"
                          ? "Book a demo"
                          : v.objective === "Fees"
                            ? "Discuss fees"
                            : "Check objective"}{" "}
                        · {sanitizeCsvCell(v.purpose)}
                      </small>
                    </div>

                    <div>
                      <strong
                        className="ui-csv-status"
                        data-ready={p.status === "ready"}
                      >
                        {STATUS_LABELS[p.status]}
                      </strong>
                      {p.status !== "ready" && <small>{p.reason}</small>}
                      {p.status !== "stopped" && (
                        <div className="ui-actions">
                          {p.matches.length > 0 && (
                            <Button
                              variant="ghost"
                              disabled={rowDisabled}
                              aria-label={`Review match, row ${p.row}`}
                              onClick={() => setMatching(p.row)}
                            >
                              Review match
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            disabled={rowDisabled}
                            aria-label={`${action}, row ${p.row}`}
                            onClick={() => setEditing(p.row)}
                          >
                            {action}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {editing === p.row && (
                    <RowEditor
                      row={p}
                      initial={v}
                      busy={Boolean(busyMessage)}
                      cancel={() => setEditing(undefined)}
                      recheck={(value) =>
                        void checkRows(
                          rows.map((r, i) => (i === p.row - 1 ? value : r)),
                          [],
                          owner,
                          p.row,
                        )
                      }
                    />
                  )}

                  {matching === p.row && (
                    <Panel subtle>
                      <Stack gap="sm">
                        <strong>Possible matches · Row {p.row}</strong>
                        {p.matches.map((m, i) => (
                          <p key={i}>
                            {m.name} · {m.number} ·{" "}
                            {m.id ? (
                              <Link
                                className="ui-link"
                                to={`/app/leads/${encodeURIComponent(m.id)}`}
                              >
                                View existing enquiry
                              </Link>
                            ) : (
                              "In this file"
                            )}
                          </p>
                        ))}
                        <p>{p.reason}</p>
                        <div className="ui-actions">
                          {p.canSeparate && !distinct.includes(p.row) && (
                            <Button
                              disabled={locked}
                              onClick={() =>
                                void checkRows(
                                  rows,
                                  [...distinct, p.row],
                                  owner,
                                  p.row,
                                )
                              }
                            >
                              Different household member
                            </Button>
                          )}
                          <Button
                            disabled={locked}
                            onClick={() => setMatching(undefined)}
                          >
                            Leave for review
                          </Button>
                        </div>
                      </Stack>
                    </Panel>
                  )}
                </div>
              );
            })}

            {!ready && (
              <p>No rows are ready. Correct the flagged rows or cancel.</p>
            )}

            <Row>
              <strong>
                {selected.length} of {rows.length} selected
              </strong>
              <div className="ui-actions">
                <Button
                  disabled={locked || Boolean(editing)}
                  onClick={() => void checkRows(rows)}
                >
                  Recheck rows
                </Button>
                <Button
                  disabled={
                    locked ||
                    !selected.length ||
                    Boolean(editing) ||
                    Boolean(matching)
                  }
                  variant="primary"
                  onClick={() => {
                    setErrorMessage("");
                    setStep("confirm");
                  }}
                >
                  Review import
                </Button>
              </div>
            </Row>
          </Stack>
        )}

        {step === "confirm" && preview && (
          <Stack>
            <h2>
              Save {formatLeadCount(selected.length)} for {preview.owner}?
            </h2>
            <p>
              {rows.length - selected.length} rows will be left out. No calls or
              messages will be scheduled.
            </p>
            <Totals values={preview.counts} />
            {selected.length < ready && (
              <p>{ready - selected.length} ready rows were left unselected.</p>
            )}
            <div className="ui-actions">
              {!expired && (
                <Button
                  variant="primary"
                  disabled={Boolean(busyMessage) || !selected.length}
                  onClick={() => void commitImport()}
                >
                  {retry
                    ? "Retry import"
                    : `Save ${formatLeadCount(selected.length)}`}
                </Button>
              )}
              {!locked && (
                <Button onClick={() => setStep("review")}>
                  Back to review
                </Button>
              )}
            </div>
          </Stack>
        )}

        {result && (
          <Stack>
            <Notice tone="success" role="status">
              {formatLeadCount(result.imported)} saved. {result.skipped} left
              out. No contact scheduled.
            </Notice>
            <h2>
              {result.total} rows ·{" "}
              {data.importOwners?.find((o) => o.id === result.ownerId)?.name ??
                "Former staff"}
            </h2>
            <Totals values={result.counts} />
            {result.counts.ready > result.imported && (
              <p>
                {result.counts.ready - result.imported} ready rows left out by
                choice.
              </p>
            )}
            <div>
              {result.imported > 0 ? (
                <Button
                  variant="primary"
                  onClick={() => close(true, result.id)}
                >
                  View imported enquiries
                </Button>
              ) : (
                <p>No enquiries were saved in this import.</p>
              )}
              <Button onClick={() => close(true)}>View leads</Button>
            </div>
          </Stack>
        )}
      </div>
    </Panel>
  );
}
