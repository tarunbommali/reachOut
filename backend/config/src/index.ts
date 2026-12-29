import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { z } from "zod";

const size = z.coerce.number().int().positive();
const boolFlag = z.enum(["true", "false"]).default("false");
const DEFAULT_DEV_SECRET =
  "reachout-local-dev-auth-secret-change-in-prod-32chars";

function isLocalHost(hostname: string): boolean {
  return ["127.0.0.1", "localhost", "[::1]"].includes(hostname);
}

function isValidLocalDatabaseUrl(value: string): boolean {
  const u = new URL(value);
  if (!["postgres:", "postgresql:"].includes(u.protocol) || u.hash) {
    return false;
  }
  if (isLocalHost(u.hostname)) {
    return u.pathname.length > 1;
  }
  return (
    u.hostname.endsWith(".rds.amazonaws.com") &&
    u.searchParams.get("sslmode") === "require" &&
    u.pathname.length > 1
  );
}

function isValidRemoteDatabaseUrl(value: string): boolean {
  const u = new URL(value);
  if (!["postgres:", "postgresql:"].includes(u.protocol) || u.hash) {
    return false;
  }
  if (isLocalHost(u.hostname)) {
    return false;
  }
  const sslMode = u.searchParams.get("sslmode");
  return (
    u.pathname.length > 1 &&
    (sslMode === "require" ||
      sslMode === "verify-ca" ||
      sslMode === "verify-full")
  );
}

const off = z.literal("false").default("false");

const sharedPoolAndAuthFields = {
  BUSINESS_TIME_ZONE: z.string().trim().min(1).default("Asia/Kolkata"),
  DAILY_CAP_PAISE: z.coerce.number().int().nonnegative().default(0),
  DB_API_POOL_MAX: size.max(8).default(8),
  DB_API_VOICE_RESERVE: size.default(3),
  DB_WORKER_POOL_MAX: size.max(4).default(4),
  DB_WORKER_RECOVERY_RESERVE: size.default(1),
  DB_POOL_ACQUIRE_TIMEOUT_MS: size.default(2000),
  STOP_EVIDENCE_DIR: z.string().min(1).optional(),
  DB_OPERATIONS_HEADROOM: size.default(4),
  DB_APP_CONNECTION_BUDGET: size.optional(),
  AUTH_TOKEN_SECRET: z.string().min(32).default(DEFAULT_DEV_SECRET),
  COOKIE_SECURE: boolFlag,
};

const localSchema = z.object({
  APP_ENV: z.literal("local").default("local"),
  ...sharedPoolAndAuthFields,
  VOICE_PROVIDER: z.literal("disabled").default("disabled"),
  LIVE_OUTBOUND_ENABLED: off,
  COLD_CALLING_ENABLED: off,
  RECORDING_ENABLED: off,
  LIVE_PAYMENTS_ENABLED: off,
  LIVE_PROVISIONING_ENABLED: off,
  DATABASE_URL: z
    .string()
    .url()
    .refine(
      isValidLocalDatabaseUrl,
      "Local DATABASE_URL must point to localhost or an AWS RDS endpoint with ?sslmode=require.",
    )
    .optional(),
});

const cloudSchema = z.object({
  APP_ENV: z.enum(["staging", "production"]),
  ...sharedPoolAndAuthFields,
  VOICE_PROVIDER: z.string().trim().min(1).default("twilio"),
  LIVE_OUTBOUND_ENABLED: boolFlag,
  COLD_CALLING_ENABLED: boolFlag,
  RECORDING_ENABLED: boolFlag,
  LIVE_PAYMENTS_ENABLED: boolFlag,
  LIVE_PROVISIONING_ENABLED: boolFlag,
  DATABASE_URL: z
    .string()
    .url()
    .refine(
      isValidRemoteDatabaseUrl,
      "Staging/production DATABASE_URL must be a non-local PostgreSQL URL with ?sslmode=require|verify-ca|verify-full.",
    ),
});

const settingsSchema = z
  .discriminatedUnion("APP_ENV", [localSchema, cloudSchema])
  .superRefine((c, ctx) => {
    if (c.DB_API_POOL_MAX <= c.DB_API_VOICE_RESERVE) {
      ctx.addIssue({
        code: "custom",
        path: ["DB_API_POOL_MAX"],
        message: "DB_API_POOL_MAX must be greater than DB_API_VOICE_RESERVE.",
      });
    }
    if (c.DB_WORKER_POOL_MAX <= c.DB_WORKER_RECOVERY_RESERVE) {
      ctx.addIssue({
        code: "custom",
        path: ["DB_WORKER_POOL_MAX"],
        message:
          "DB_WORKER_POOL_MAX must be greater than DB_WORKER_RECOVERY_RESERVE.",
      });
    }
    if (
      c.APP_ENV === "production" &&
      c.AUTH_TOKEN_SECRET === DEFAULT_DEV_SECRET
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["AUTH_TOKEN_SECRET"],
        message:
          "Production requires an explicit AUTH_TOKEN_SECRET (at least 32 characters).",
      });
    }
  });

export function parseSettings(env: NodeJS.ProcessEnv) {
  const normalized = {
    ...env,
    APP_ENV: env.APP_ENV ?? "local",
  };
  const result = settingsSchema.safeParse(normalized);
  if (!result.success) {
    const details = result.error.issues
      .map((i) => `${i.path.join(".") || "env"}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment settings (${details}).`);
  }
  return result.data;
}

export function settings() {
  config({
    path: fileURLToPath(new URL("../../../.env", import.meta.url)),
    quiet: true,
  });
  return parseSettings(process.env);
}
