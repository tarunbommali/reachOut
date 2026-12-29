import { buildServer } from "./server.js";
import { settings } from "@reachout/config";
import { openApplicationStore } from "@reachout/db";
import { hashPassword } from "./auth/password.js";

const cfg = settings();
const store = await openApplicationStore(cfg);

const adminEmail = process.env.PLATFORM_ADMIN_EMAIL?.trim();
const adminPassword = process.env.PLATFORM_ADMIN_PASSWORD;
if (adminEmail && adminPassword) {
  await store.auth.seedPlatformAdmin({
    email: adminEmail,
    name: process.env.PLATFORM_ADMIN_NAME?.trim() || "Platform Admin",
    passwordHash: await hashPassword(adminPassword),
  });
}

const app = await buildServer(store);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => {
    void app.close();
  });
console.log(
  "ReachOut API",
  await app.listen({ host: "127.0.0.1", port: 3100 }),
);
