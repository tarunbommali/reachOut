import { useEffect, useRef, useState } from "react";
import { EmployeeRecord, type Hire } from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import type { Employee, Changes } from "./employee";

export function useEmployees(sessionKey: string | null, token?: string) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(Boolean(sessionKey));
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [creating, setCreating] = useState(false);
  const [version, reload] = useState(0);
  const drafts = useRef(new Map<string, Employee>());
  const pending = useRef(new Set<string>());
  const saving = useRef<Promise<boolean> | null>(null);
  const timer = useRef<number | undefined>(undefined);
  function publish() {
    setEmployees(Array.from(drafts.current.values()));
  }
  useEffect(() => {
    if (!sessionKey) return;
    let active = true;
    setLoading(true);
    setLoadError(false);
    api
      .employees(token)
      .then((list) => {
        if (!active) return;
        drafts.current = new Map(list.map((e) => [e.id, e]));
        publish();
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      window.clearTimeout(timer.current);
    };
  }, [sessionKey, version]);
  useEffect(() => {
    if (!dirty && !creating) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, creating]);

  async function add(id: string, hire: Hire) {
    if (!sessionKey) throw new Error("Sign in to create an employee.");
    setCreating(true);
    try {
      const employee = await api.hire(token, id, hire);
      drafts.current = new Map([[employee.id, employee], ...drafts.current]);
      publish();
      return employee;
    } finally {
      setCreating(false);
    }
  }

  // Serialize writes. An edit typed while saving inherits the new revision
  // without being replaced by the response to the earlier request.
  async function drain() {
    if (!sessionKey) return false;
    setSaveError("");
    let failure = "";
    for (const id of pending.current) {
      while (pending.current.has(id)) {
        const draft = drafts.current.get(id)!;
        if (!EmployeeRecord.safeParse(draft).success) {
          failure =
            "Check the name, calling hours and configuration for " +
            (draft.name || draft.original.name) +
            ". Changes are unsaved.";
          break;
        }
        try {
          const saved = await api.saveEmployee(token, draft);
          const latest = drafts.current.get(id)!;
          if (latest === draft) pending.current.delete(id);
          drafts.current.set(
            id,
            latest === draft ? saved : { ...latest, revision: saved.revision },
          );
          publish();
        } catch (error) {
          failure =
            error instanceof RequestError
              ? error.message
              : "Could not save employee changes. Please retry.";
          break;
        }
      }
    }
    setDirty(pending.current.size > 0);
    setSaveError(failure);
    return pending.current.size === 0;
  }
  function flush(): Promise<boolean> {
    window.clearTimeout(timer.current);
    if (!pending.current.size) return Promise.resolve(true);
    if (!saving.current)
      saving.current = drain().finally(() => {
        saving.current = null;
      });
    return saving.current;
  }
  function update(id: string, changes: Changes) {
    const prior = drafts.current.get(id);
    if (!prior) return;
    drafts.current.set(id, { ...prior, ...changes, revision: prior.revision });
    pending.current.add(id);
    publish();
    setDirty(true);
    setSaveError("");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), 300);
  }
  function refresh() {
    if (saving.current || creating) return;
    if (
      pending.current.size &&
      !window.confirm(
        "Discard unsaved employee changes and reload from the business?",
      )
    )
      return;
    pending.current.clear();
    window.clearTimeout(timer.current);
    setDirty(false);
    setSaveError("");
    reload((v) => v + 1);
  }
  return {
    employees,
    add,
    update,
    dirty,
    creating,
    saveError,
    loadError,
    loading,
    refresh,
    flush,
  };
}
