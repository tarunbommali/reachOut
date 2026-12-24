import { readFile } from "node:fs/promises";

// Both PostgreSQL runtimes apply the same files, in order, inside a transaction.
export const migrations = [
  "001_simulation.sql",
  "002_records.sql",
  "003_employees.sql",
  "004_auth_rbac.sql",
] as const;
export const migrationSql = (name: (typeof migrations)[number]) =>
  readFile(new URL("../migrations/" + name, import.meta.url), "utf8");
