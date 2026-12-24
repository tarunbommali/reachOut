import type { StopRecord } from "@reachout/domain";
import type { EvidenceTx, Identity } from "../schema.js";
export async function saveEvidence(
  tx: EvidenceTx,
  business_id: string,
  records: StopRecord[],
  event?: Identity,
) {
  if (records.length)
    await tx
      .insertInto("stop_audit")
      .values(
        records.map((r) => ({
          business_id,
          phone_id: r.phoneId,
          operation_id: r.operationId,
          source: r.source,
          actor_ref: r.actorRef ?? null,
          authority: r.authority ?? null,
          occurred_at: r.at,
          recovered_at: r.recoveredAt ?? null,
        })),
      )
      .execute();
  if (event)
    await tx
      .insertInto("simulation_outbox")
      .values({ ...event, kind: "simulation.recorded" })
      .execute();
}
