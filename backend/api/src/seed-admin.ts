import { dockerSettings, openApplicationStore } from "@reachout/db";
import { hashPassword } from "./auth/password.js";

const cfg = await dockerSettings();
const email = process.env.PLATFORM_ADMIN_EMAIL?.trim();
const password = process.env.PLATFORM_ADMIN_PASSWORD;
const name = process.env.PLATFORM_ADMIN_NAME?.trim() || "Platform Admin";

if (!email || !password) {
  throw new Error(
    "Set PLATFORM_ADMIN_EMAIL and PLATFORM_ADMIN_PASSWORD in .env or the shell before running db:seed:admin.",
  );
}

const store = await openApplicationStore(cfg);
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
