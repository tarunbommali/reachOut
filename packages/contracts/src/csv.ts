import { z } from "zod";

export const CSV_BYTES = 32768;
export const CSV_ROWS = 100;
export const CSV_PREVIEW_MS = 15 * 60 * 1000;
export const requiredColumns = [
  "name",
  "phone",
  "language",
  "objective",
  "source_id",
  "date_obtained",
  "offer",
  "purpose",
] as const;
export const csvColumns = [
  ...requiredColumns,
  "source_record_id",
  "evidence_ref",
] as const;
export type CsvColumn = (typeof csvColumns)[number];
export type CsvRecord = Record<CsvColumn, string>;
export class CsvError extends Error {}

// Strict, bounded comma-separated records. Quoted commas, escaped quotes and
// embedded line endings are data. Never evaluate or render cells as markup.
export function parseCsv(input: string) {
  if (new TextEncoder().encode(input).length > CSV_BYTES)
    throw new CsvError("Use a CSV file of 32 KiB or less.");
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd\uD800-\uDFFF]/u.test(input))
    throw new CsvError("Use a UTF-8 text file without binary data.");
  const text = input.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [],
    value = "",
    quoted = false,
    closed = false;
  function cell() {
    if (row.length >= 16 || new TextEncoder().encode(value).length > 512)
      throw new CsvError(
        "Use at most 16 columns and 512 UTF-8 bytes per cell.",
      );
    row.push(value.trim());
    value = "";
    closed = false;
  }
  function finish() {
    cell();
    if (row.length > 1 || row[0]) {
      if (rows.length > CSV_ROWS)
        throw new CsvError("Use at most 100 data rows.");
      if (rows[0] && row.length !== rows[0].length)
        throw new CsvError(
          "Check the column count in data row " + rows.length + ".",
        );
      rows.push(row);
    }
    row = [];
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') value += c;
      else if (text[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === ",") cell();
    else if (c === "\r" || c === "\n") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      finish();
    } else if (closed || (c === '"' && value))
      throw new CsvError("Check quotation marks in the CSV.");
    else if (c === '"') quoted = true;
    else value += c;
  }
  if (quoted) throw new CsvError("Close the quoted field before importing.");
  if (value || closed || row.length) finish();
  if (rows.length < 2)
    throw new CsvError("Include a header and at least one data row.");
  const headers = rows
    .shift()!
    .map((v) => v.toLowerCase().replace(/[ -]+/g, "_"));
  if (
    new Set(headers).size !== headers.length ||
    headers.some((h) => !/^[a-z][a-z_]{0,47}$/.test(h))
  )
    throw new CsvError(
      "Use unique column headings with letters, spaces or underscores.",
    );
  return { headers, rows };
}

export function mapCsv(
  table: ReturnType<typeof parseCsv>,
  mapping: readonly string[] = table.headers,
) {
  const used = mapping.filter(Boolean);
  if (
    mapping.length !== table.headers.length ||
    new Set(used).size !== used.length ||
    used.some((key) => !csvColumns.some((column) => column === key)) ||
    requiredColumns.some((column) => !used.includes(column))
  )
    throw new CsvError(
      "Map every required column once and ignore unused columns.",
    );
  return table.rows.map(
    (row) =>
      Object.fromEntries(
        csvColumns.map((key) => [key, row[mapping.indexOf(key)] ?? ""]),
      ) as CsvRecord,
  );
}

// Internal transport only. No user-supplied data is exported as a spreadsheet.
export function encodeRows(rows: CsvRecord[]) {
  return [
    csvColumns.join(","),
    ...rows.map((row) =>
      csvColumns
        .map((key) => {
          const value = row[key];
          return /[",\n\r]/.test(value)
            ? '"' + value.replaceAll('"', '""') + '"'
            : value;
        })
        .join(","),
    ),
  ].join("\n");
}

export const SourceAccount = z.enum(["centre", "events"]);
export const ObjectType = z.enum(["Lead", "Enquiry"]);
const rowId = z.number().int().min(1).max(CSV_ROWS);
export const ImportDraft = z.strictObject({
  csv: z.string().min(1),
  sourceAccount: SourceAccount,
  objectType: ObjectType,
  ownerId: z.string().min(1).max(50),
});
export type ImportDraft = z.infer<typeof ImportDraft>;
export const BatchParams = z.strictObject({ id: z.uuid() });
export const RecheckImport = ImportDraft.extend({
  revision: z.uuid(),
  distinct: z.array(rowId).max(CSV_ROWS),
});
export type RecheckImport = z.infer<typeof RecheckImport>;
export const CommitImport = z.strictObject({
  revision: z.uuid(),
  ownerId: ImportDraft.shape.ownerId,
  version: z.number().int().positive(),
  selected: z.array(rowId).min(1).max(CSV_ROWS),
  confirm: z.literal(true),
});
export type CommitImport = z.infer<typeof CommitImport>;
export const ImportStatus = z.enum([
  "ready",
  "stopped",
  "missingSource",
  "invalid",
  "duplicate",
  "review",
]);
const counts = z.record(ImportStatus, z.number().int().nonnegative());
export const ImportPreview = z.object({
  id: BatchParams.shape.id,
  revision: z.uuid(),
  version: z.number().int(),
  owner: z.string(),
  counts,
  rows: z.array(
    z.object({
      row: rowId,
      status: ImportStatus,
      reason: z.string(),
      name: z.string(),
      number: z.string(),
      matches: z.array(
        z.object({
          name: z.string(),
          number: z.string(),
          id: z.string().optional(),
        }),
      ),
      canSeparate: z.boolean(),
    }),
  ),
});
export type ImportPreview = z.infer<typeof ImportPreview>;
export const ImportSummary = z.object({
  id: BatchParams.shape.id,
  createdAt: z.iso.datetime(),
  ownerId: z.string(),
  imported: z.number().int(),
  skipped: z.number().int(),
  total: z.number().int(),
  counts,
  contactIds: z.array(z.string()),
});
export type ImportSummary = z.infer<typeof ImportSummary>;
export const CsvSource = z.object({
  sourceId: z.string(),
  dateObtained: z.iso.date(),
  purpose: z.string(),
  sourceAccount: SourceAccount,
  objectType: ObjectType,
  recordId: z.string().optional(),
  evidenceRef: z.string().optional(),
});
export type CsvSource = z.infer<typeof CsvSource>;
