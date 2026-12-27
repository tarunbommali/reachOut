import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { Workspace } from "@reachout/contracts";
import { formatIstInstant } from "../../shared/lib/format";
import { Pipeline, usePipelineFilters } from "./Pipeline";
import { Loading } from "../../shared/ui/BrandMark";
import { Button } from "../../shared/ui/Button";
import { Notice, PageHeader, Row, Stack } from "../../shared/ui/Layout";
import { AddLead } from "./AddLeadForm";

const CsvImport = lazy(() =>
  import("./CsvImportView").then((m) => ({ default: m.CsvImport })),
);

export function Contacts({ data, token }: { data: Workspace; token: string }) {
  const filters = usePipelineFilters(data.account.id);
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);
  const csvTriggerRef = useRef<HTMLButtonElement>(null);
  const addTriggerRef = useRef<HTMLButtonElement>(null);
  // Restore focus only after React has mounted and enabled the trigger.
  const restore = useRef<"csv" | "add" | null>(null);
  useLayoutEffect(() => {
    if (adding || importing || !restore.current) return;
    const trigger = restore.current === "csv" ? csvTriggerRef : addTriggerRef;
    restore.current = null;
    trigger.current?.focus();
  }, [adding, importing]);

  // A slow list response must not move focus back to the last row after
  // the user has started another action.
  function cancelReturnFocus() {
    filters.position.current = undefined;
    filters.heading.current = false;
    filters.save();
  }

  const isManager = data.account.role === "manager";

  if (isManager && importing) {
    return (
      <Suspense fallback={<Loading>Loading CSV importer…</Loading>}>
        <CsvImport
          data={data}
          token={token}
          close={(saved, batchId) => {
            if (saved) filters.select(batchId);
            if (!batchId) restore.current = "csv";
            setImporting(false);
          }}
        />
      </Suspense>
    );
  }

  return (
    <Stack>
      <PageHeader
        title="Leads"
        aside={
          <Row justify="start">
            <label className="ui-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search customers"
                placeholder="Search customers"
                maxLength={80}
                value={filters.value.search}
                onChange={(e) => {
                  cancelReturnFocus();
                  filters.filter({ search: e.target.value });
                }}
              />
            </label>
            {isManager && (
              <>
                <Button
                  ref={csvTriggerRef}
                  disabled={adding}
                  onClick={() => {
                    cancelReturnFocus();
                    setImporting(true);
                  }}
                >
                  Import CSV
                </Button>
                <Button
                  ref={addTriggerRef}
                  variant="primary"
                  disabled={adding}
                  onClick={() => {
                    cancelReturnFocus();
                    setAdding(true);
                  }}
                >
                  Add lead
                </Button>
              </>
            )}
          </Row>
        }
      />

      {adding && isManager && (
        <AddLead
          data={data}
          token={token}
          close={() => {
            restore.current = "add";
            setAdding(false);
          }}
        />
      )}

      {!adding && isManager && data.lastImport && (
        <Notice>
          Last CSV import · {data.lastImport.imported}{" "}
          {data.lastImport.imported === 1 ? "lead" : "leads"} saved ·{" "}
          {data.lastImport.skipped} left out ·{" "}
          {formatIstInstant(data.lastImport.createdAt)} · Owner at import ·{" "}
          {data.importOwners?.find((o) => o.id === data.lastImport?.ownerId)
            ?.name ?? "Former staff"}{" "}
          · No contact scheduled.
          {data.lastImport.imported > 0 &&
            data.lastImport.id !== filters.value.batchId && (
              <Button
                variant="primary"
                onClick={() => filters.select(data.lastImport!.id)}
              >
                {filters.value.batchId
                  ? "View newer import"
                  : "View imported enquiries"}
              </Button>
            )}
        </Notice>
      )}

      <Pipeline data={data} token={token} filters={filters} />
    </Stack>
  );
}
