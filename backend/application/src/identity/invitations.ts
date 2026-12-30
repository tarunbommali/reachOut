import {
  INVITE_CLOSED,
  type InvitationReceipt,
  type InvitationView,
  type IssueInvitation,
  type Offer,
  type Receipt,
  type StaffRole,
} from "@reachout/contracts";
import { Reject } from "@reachout/domain";

export type InvitationPolicy = {
  hours: number;
  revision: string;
  seats?: number;
};
export type InvitationSession = {
  sub: string;
  businessId: string | null;
  familyId: string;
};
export type RecipientProof = {
  id: string;
  email: string;
  passwordHash: string;
};
type Change =
  | { type: "issue"; input: IssueInvitation }
  | { type: "resend" | "revoke"; id: string; version: number };
type Stored = InvitationView & {
  memberId: string | null;
  userId: string | null;
  issuerValid: boolean;
  generation: number | null;
  acceptedKey: string | null;
};
type Candidate = {
  email: string;
  userId: string | null;
  memberId: string | null;
  active: boolean;
  generation: number | null;
  changedVersion: number | null;
};
interface InvitationTx {
  version: number;
  actor: string;
  list(): Promise<Stored[]>;
  find(id: string): Promise<Stored | undefined>;
  candidate(email?: string, memberId?: string): Promise<Candidate>;
  available(): Promise<boolean>;
  prior(
    actor: string,
    key: string,
    fingerprint: string,
  ): Promise<InvitationReceipt | undefined>;
  insert(candidate: Candidate, role: StaffRole): Promise<string>;
  close(id: string, status: "revoked" | "replaced"): Promise<void>;
  grant(
    candidate: Candidate,
    role: StaffRole,
  ): Promise<{ id: string; generation: number }>;
  finish(
    actor: string,
    key: string,
    fingerprint: string,
    action: string,
    receipt: InvitationReceipt,
  ): Promise<void>;
  accept(
    invite: string,
    member: string,
    generation: number,
    key: string,
  ): Promise<void>;
  replay(offer: Stored): Promise<Receipt | undefined>;
}
export interface InvitationStore {
  businesses(proof: RecipientProof, id?: string): Promise<string[]>;
  locked<T>(
    business: string,
    identity: InvitationSession | RecipientProof,
    readPolicy: () => InvitationPolicy,
    work: (tx: InvitationTx) => Promise<T>,
  ): Promise<T>;
}
const unavailable = () => new Reject(403, INVITE_CLOSED);
const conflict = () =>
  new Reject(409, "Invitation changed. Refresh and try again.");
export function invitations(
  store: InvitationStore,
  source: (business: string) => InvitationPolicy = () => ({
    hours: 24,
    revision: "local-24h-v1",
  }),
) {
  function policy(b: string) {
    const p = source(b);
    if (
      !p ||
      !p.revision?.trim() ||
      !Number.isSafeInteger(p.hours) ||
      p.hours < 1 ||
      p.hours > 8760 ||
      (p.seats !== undefined && (!Number.isSafeInteger(p.seats) || p.seats < 0))
    )
      throw new Reject(503, "Invitation policy unavailable.");
    return p;
  }
  function owner<T>(
    session: InvitationSession,
    fn: (tx: InvitationTx) => Promise<T>,
  ) {
    const b = session.businessId;
    if (!b) throw unavailable();
    return store.locked(b, session, () => policy(b), fn);
  }
  async function change(
    session: InvitationSession,
    key: string,
    command: Change,
  ) {
    const decision = await owner(session, async (tx) => {
      const fingerprint = JSON.stringify([
        "invitation",
        command.type,
        command.type === "issue"
          ? [
              command.input.version,
              command.input.email,
              command.input.memberId,
              command.input.role,
            ]
          : [command.id, command.version],
      ]);
      const previous = await tx.prior(tx.actor, key, fingerprint);
      if (previous) return previous;
      let id: string;
      if (command.type === "issue") {
        const { version, email, memberId, role } = command.input;
        if (tx.version !== version) throw conflict();
        const person = await tx.candidate(email, memberId);
        if (person.active || !(await tx.available())) throw conflict();
        id = await tx.insert(person, role);
      } else {
        const offer = await tx.find(command.id);
        if (!offer) throw new Reject(404, "Invitation not found.");
        if (offer.status !== "pending" || offer.version !== command.version)
          return conflict();
        id = offer.id;
        if (command.type === "resend") {
          const person = await tx.candidate(offer.email);
          if (
            person.active ||
            (offer.userId && person.userId !== offer.userId) ||
            !(await tx.available())
          )
            throw conflict();
          await tx.close(id, "replaced");
          id = await tx.insert(person, offer.role);
        } else await tx.close(id, "revoked");
      }
      const message = {
        issue: "Invitation created. Access starts only after acceptance.",
        resend: "Replacement invitation created.",
        revoke: "Invitation withdrawn.",
      }[command.type];
      const receipt = { invitationId: id, version: tx.version + 1, message };
      await tx.finish(
        tx.actor,
        key,
        fingerprint,
        command.type === "issue" ? "invite" : command.type,
        receipt,
      );
      return receipt;
    });
    // Commit an observed expiry or shorter deadline even when the submitted version is stale.
    if (decision instanceof Reject) throw decision;
    return decision;
  }
  async function review(proof: RecipientProof, id?: string): Promise<Offer[]> {
    const offers: Offer[] = [];
    for (const b of await store.businesses(proof, id)) {
      const rows = await store.locked(
        b,
        proof,
        () => policy(b),
        async (tx) => {
          const person = await tx.candidate(proof.email);
          if (person.active) return [];
          return (await tx.list()).filter(
            (i) =>
              i.status === "pending" &&
              i.issuerValid &&
              (!id || i.id === id) &&
              i.email === proof.email &&
              (!i.userId || i.userId === proof.id),
          );
        },
      );
      offers.push(...rows);
    }
    if (!offers.length) throw unavailable();
    return offers;
  }
  async function accept(proof: RecipientProof, id: string, key: string) {
    const matches = await store.businesses(proof, id);
    if (matches.length !== 1) throw unavailable();
    const b = matches[0]!;
    const result = await store.locked(
      b,
      proof,
      () => policy(b),
      async (tx) => {
        const offer = await tx.find(id);
        if (
          !offer ||
          offer.email !== proof.email ||
          (offer.userId && offer.userId !== proof.id)
        )
          return;
        const person = await tx.candidate(proof.email);
        if (
          person.userId !== proof.id ||
          (offer.memberId && offer.memberId !== person.memberId)
        )
          return;
        if (offer.status === "accepted") {
          if (
            !person.active ||
            offer.acceptedKey !== key ||
            offer.generation === null ||
            offer.generation !== person.generation
          )
            return;
          const prior = await tx.replay(offer);
          return prior?.version === person.changedVersion ? prior : undefined;
        }
        if (
          !offer.issuerValid ||
          offer.status !== "pending" ||
          person.active ||
          !(await tx.available())
        )
          return;
        const grant = await tx.grant(person, offer.role);
        const receipt = {
          version: tx.version + 1,
          message: "Invitation accepted. Sign in to see your assigned work.",
          invitationId: id,
        };
        await tx.finish(
          grant.id,
          key,
          JSON.stringify(["accept", id]),
          "accept",
          receipt,
        );
        await tx.accept(id, grant.id, grant.generation, key);
        return receipt;
      },
    );
    if (!result) throw unavailable();
    return { businessId: b, receipt: result };
  }
  return {
    change,
    review,
    accept,
    list: (session: InvitationSession) => owner(session, (tx) => tx.list()),
    policy,
  };
}
