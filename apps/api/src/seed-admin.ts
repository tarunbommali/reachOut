import { settings } from "@reachout/config";
import { openStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";
import { hashPassword } from "./auth/password.js";

const cfg = settings();
const email = process.env.PLATFORM_ADMIN_EMAIL?.trim();
const password = process.env.PLATFORM_ADMIN_PASSWORD;
const name = process.env.PLATFORM_ADMIN_NAME?.trim() || "Platform Admin";

if (!email || !password) {
  throw new Error(
    "Set PLATFORM_ADMIN_EMAIL and PLATFORM_ADMIN_PASSWORD in .env or the shell before running db:seed:admin.",
  );
}

if (!cfg.DATABASE_URL) {
  throw new Error(
    "Set DATABASE_URL in the root .env for reachout_local before seeding PostgreSQL. " +
      "For in-memory simulation mode, set PLATFORM_ADMIN_EMAIL and PLATFORM_ADMIN_PASSWORD in .env and start the API server.",
  );
}

const store = await openStore(cfg, seeds);
try {
  const passwordHash = await hashPassword(password);
  const admin = await store.auth.seedPlatformAdmin({
    email,
    name,
    passwordHash,
  });
  console.log(`Seeded PLATFORM_ADMIN: ${admin.email} (${admin.id})`);
} finally {
  await store.close();
}
