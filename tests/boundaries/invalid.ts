import { openStore } from "@reachout/db";
import { sql } from "kysely";
import { writeLeads } from "../../packages/db/src/repositories/leads.js";
export const forbidden = [openStore, sql, writeLeads];
