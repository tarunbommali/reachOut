import type { Transaction } from "kysely";
import type { Schema } from "../../packages/db/dist/schema.js";

type ScopedTx = Pick<
  Transaction<Pick<Schema, "businesses" | "memberships">>,
  "selectFrom" | "updateTable"
>;
declare const tx: ScopedTx;

tx.updateTable("memberships")
  .set({ role: "MANAGER" })
  .where("business_id", "=", "tenant");
tx.selectFrom("memberships").innerJoin(
  // @ts-expect-error Billing is outside the scoped view.
  "wallets",
  "wallets.business_id",
  "memberships.business_id",
);
// @ts-expect-error Scoped view cannot write the users table.
tx.updateTable("users").set({ name: "x" });
// @ts-expect-error No transaction control on repository handles.
tx.transaction();
// @ts-expect-error No raw SQL escape on the restricted handle.
tx.executeQuery({});
// @ts-expect-error No root handle on a repository.
tx.getExecutor();
