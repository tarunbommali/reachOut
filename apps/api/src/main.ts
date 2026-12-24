import { buildServer } from "./server.js";
import { settings } from "@reachout/config";
import { openStore } from "@reachout/db";
import { seeds } from "@reachout/fixtures";
import { hashPassword } from "./auth/password.js";

const cfg = settings();
const store = await openStore(cfg, seeds);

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
  "reachOut simulation API",
  await app.listen({ host: "127.0.0.1", port: 3100 }),
);
