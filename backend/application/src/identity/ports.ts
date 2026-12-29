import type { BusinessState, Member } from "@reachout/domain";

export interface MembershipResult {
  changed: boolean;
  version: number;
  message: string;
}

// An omitted obligation list must never be interpreted as zero open callbacks.
export type MembershipSnapshot = BusinessState &
  Required<Pick<BusinessState, "team" | "callbacks">>;

export interface MembershipTransaction {
  readonly state: MembershipSnapshot;
  readonly directory: readonly Pick<
    Member,
    "businessId" | "id" | "name" | "backupId"
  >[];
  requireReason(label: string): Promise<string>;
  previous(
    key: string,
    fingerprint: string,
  ): Promise<
    | {
        matches: boolean;
        result: MembershipResult;
      }
    | undefined
  >;
  // Stage the transition, including assignment events, session invalidation,
  // import cleanup and audit, using the original locked snapshot for the diff.
  publish(next: MembershipSnapshot, reasonId?: string): Promise<void>;
  remember(
    key: string,
    fingerprint: string,
    result: MembershipResult,
  ): Promise<void>;
}

// Resolve the live session, lock this business and scope receipts to the actor
// for the entire callback. Commit on success only. Roll back on any exception.
export type RunMembershipTransaction = (
  businessId: string,
  actorId: string,
  work: (tx: MembershipTransaction) => Promise<MembershipResult>,
) => Promise<MembershipResult>;
