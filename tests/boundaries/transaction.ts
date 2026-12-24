import type { SchedulingTx } from "../../packages/db/dist/schema.js";
declare const tx: SchedulingTx;
tx.updateTable("callbacks")
  .set({ status: "stopped" })
  .where("business_id", "=", "tenant");
tx.updateTable("callbacks").innerJoin(
  // @ts-expect-error Billing is outside the scheduling view.
  "billing",
  "billing.business_id",
  "callbacks.business_id",
);
// @ts-expect-error Scheduling cannot write the leads module.
tx.updateTable("contacts").set({ position: 0 });
// @ts-expect-error No transaction control on repository handles.
tx.transaction();
// @ts-expect-error No raw SQL escape on the restricted handle.
tx.executeQuery({});
// @ts-expect-error No root handle on a repository.
tx.getExecutor();
