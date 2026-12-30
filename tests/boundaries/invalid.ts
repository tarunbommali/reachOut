import { openApplicationStore } from "@reachout/db";
import { sql } from "kysely";
import { postgresAuth } from "../../backend/db/src/repositories/auth.js";
export const forbidden = [openApplicationStore, sql, postgresAuth];
