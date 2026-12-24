import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { z } from "zod";

const size = z.coerce.number().int().positive();
const off = z.literal("false").default("false");
const local = z
  .object({
    APP_ENV: z.literal("local").default("local"),
    BUSINESS_TIME_ZONE: z.literal("Asia/Kolkata").default("Asia/Kolkata"),
    VOICE_PROVIDER: z.literal("mock").default("mock"),
    LIVE_OUTBOUND_ENABLED: off,
    COLD_CALLING_ENABLED: off,
    RECORDING_ENABLED: off,
    LIVE_PAYMENTS_ENABLED: off,
    LIVE_PROVISIONING_ENABLED: off,
    DAILY_CAP_PAISE: z.literal("0").default("0"),
    DB_API_POOL_MAX: size.max(8).default(8),
    DB_API_VOICE_RESERVE: size.default(3),
    DB_WORKER_POOL_MAX: size.max(4).default(4),
    DB_WORKER_RECOVERY_RESERVE: size.default(1),
    DB_POOL_ACQUIRE_TIMEOUT_MS: size.default(250),
    STOP_EVIDENCE_DIR: z.string().min(1).optional(),
    DB_OPERATIONS_HEADROOM: size.default(4),
    DB_APP_CONNECTION_BUDGET: size.optional(),
    AUTH_TOKEN_SECRET: z
      .string()
      .min(32)
      .default("reachout-local-dev-auth-secret-change-in-prod-32chars"),
    COOKIE_SECURE: z.enum(["true", "false"]).default("false"),
    DATABASE_URL: z
      .string()
      .url()
      .refine((value) => {
        const u = new URL(value);
        return (
          ["postgres:", "postgresql:"].includes(u.protocol) &&
          ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname) &&
          u.pathname === "/reachout_local" &&
          !u.search &&
          !u.hash
        );
      })
      .optional(),
  })
  .refine(
    (c) =>
      c.DB_API_POOL_MAX > c.DB_API_VOICE_RESERVE &&
      c.DB_WORKER_POOL_MAX > c.DB_WORKER_RECOVERY_RESERVE,
  );
export function parseSettings(env: NodeJS.ProcessEnv) {
  const result = local.safeParse(env);
  if (!result.success)
    throw new Error(
      "Invalid local settings. Check database URL, pool reserves and disabled live features.",
    );
  return result.data;
}
export function settings() {
  config({
    path: fileURLToPath(new URL("../../../.env", import.meta.url)),
    quiet: true,
  });
  return parseSettings(process.env);
}
