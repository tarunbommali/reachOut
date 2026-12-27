import { openApplicationStore } from "@reachout/db";
import { sql } from "kysely";
import { postgresAuth } from "../../packages/db/src/repositories/auth.js";
export const forbidden = [openApplicationStore, sql, postgresAuth];
