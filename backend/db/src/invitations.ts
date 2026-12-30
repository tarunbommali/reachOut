import { createHash, randomUUID } from "node:crypto";
import { sql } from "kysely";
import type { InvitationStore } from "@reachout/application";
import {
  INVITE_CLOSED,
  type InvitationReceipt,
  type InvitationView,
  type Receipt,
} from "@reachout/contracts";
import { Reject } from "@reachout/domain";
import type { AuthDb } from "./schema.js";
import { acquire } from "./locks.js";

const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const closed = () => new Reject(403, INVITE_CLOSED);
const conflict = () =>
  new Reject(409, "Invitation unavailable or already pending.");
type Pool = {
  use<T>(priority: boolean, fn: (db: AuthDb) => Promise<T>): Promise<T>;
};

export function invitationStore(pool: Pool): InvitationStore {
  return {
    businesses(proof, id) {
      return pool.use(false, async (db) => {
        const rows = await sql<{
          business_id: string;
        }>`SELECT DISTINCT i.business_id FROM invitations i
        JOIN businesses b ON b.id=i.business_id AND b.status='active'
        WHERE i.email=${proof.email} AND (i.user_id IS NULL OR i.user_id=${proof.id})
        AND ${id ? sql`i.id=${id}` : sql`i.status='pending'`} ORDER BY i.business_id`.execute(
          db,
        );
        return rows.rows.map((r) => r.business_id);
      });
    },
    locked(b, identity, readPolicy, work) {
      return pool.use(false, (db) =>
        db.transaction().execute(async (tx) => {
          await acquire(tx, [
            { table: "access", business: b, id: b, exclusive: true },
          ]);
          const org = await tx
            .selectFrom("businesses")
            .select("name")
            .where("id", "=", b)
            .where("status", "=", "active")
            .forShare()
            .executeTakeFirst();
          if (!org) throw closed();
          let actor = "";
          if ("sub" in identity) {
            const owner = (
              await sql<{ id: string }>`SELECT m.id FROM memberships m
          JOIN users u ON u.id=m.user_id JOIN auth_sessions s ON s.user_id=u.id
          WHERE m.business_id=${b} AND m.user_id=${identity.sub} AND m.status='active' AND m.role='OWNER'
          AND u.status='active' AND NOT u.is_platform_admin AND s.active_business_id=${b}
          AND s.family_id=${identity.familyId} AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()
          FOR SHARE OF m,u,s`.execute(tx)
            ).rows[0];
            if (!owner)
              throw new Reject(
                403,
                "Only the business owner can manage invitations.",
              );
            actor = owner.id;
          } else {
            const account = await tx
              .selectFrom("users")
              .select("id")
              .where("id", "=", identity.id)
              .where("email", "=", identity.email)
              .where("password_hash", "=", identity.passwordHash)
              .where("status", "=", "active")
              .where("is_platform_admin", "=", false)
              .forShare()
              .executeTakeFirst();
            if (!account) throw closed();
          }
          const policy = readPolicy();
          const now = new Date(Date.now());
          // Apply stricter limits before checking pending uniqueness. A later policy cannot lengthen a deadline.
          const cap = sql`least(expires_at, issued_at + ${policy.hours}::int * interval '1 hour')`;
          await sql`UPDATE invitations SET expires_at=${cap},version=version+1,
        status=CASE WHEN ${cap}<=${now} THEN 'expired' ELSE 'pending' END
        WHERE business_id=${b} AND status='pending' AND (expires_at>${cap} OR expires_at<=${now})
        ${"sub" in identity ? sql`` : sql`AND email=${identity.email}`}`.execute(
            tx,
          );
          const version =
            (
              await sql<{
                version: number;
              }>`SELECT version FROM business_operations WHERE business_id=${b} FOR UPDATE`.execute(
                tx,
              )
            ).rows[0]?.version ?? 1;
          const rows = async (id?: string) => {
            const result = await sql<
              InvitationView & {
                issued: Date;
                deadline: Date;
                issuerValid: boolean;
                userId: string | null;
                memberId: string | null;
                acceptedKey: string | null;
                generation: number | null;
              }
            >`
          SELECT i.id,i.email,i.status,i.role,i.version,i.issued_at AS issued,i.expires_at AS deadline,
            i.user_id AS "userId",i.member_id AS "memberId",i.accepted_generation AS generation,i.accepted_request_key AS "acceptedKey",
            u.name AS issuer,coalesce(r.name,i.email) AS recipient,
            (m.role='OWNER' AND m.status='active' AND u.status='active' AND NOT u.is_platform_admin) AS "issuerValid"
          FROM invitations i JOIN memberships m ON m.id=i.issuer_id AND m.business_id=i.business_id
          JOIN users u ON u.id=m.user_id LEFT JOIN memberships recipient ON recipient.id=i.member_id AND recipient.business_id=i.business_id
          LEFT JOIN users r ON r.id=recipient.user_id
          WHERE i.business_id=${b} ${id ? sql`AND i.id=${id}` : sql``}
          ${"sub" in identity ? sql`` : sql`AND i.email=${identity.email}`}
          ORDER BY i.issued_at DESC,i.id FOR UPDATE OF i FOR SHARE OF m,u`.execute(
              tx,
            );
            return result.rows.map(({ issued, deadline, ...row }) => ({
              ...row,
              business: org.name,
              issuedAt: issued.toISOString(),
              expiresAt: deadline.toISOString(),
            }));
          };
          return work({
            version,
            actor,
            list: rows,
            async find(id) {
              return (await rows(id))[0];
            },
            async candidate(email, memberId) {
              const user = (
                await sql<{
                  id: string;
                  email: string;
                  status: string;
                  is_platform_admin: boolean;
                }>`
            SELECT u.id,u.email,u.status,u.is_platform_admin FROM users u
            WHERE ${email ? sql`u.email=${email}` : sql`EXISTS(SELECT FROM memberships WHERE business_id=${b} AND id=${memberId} AND user_id=u.id)`}
            FOR SHARE`.execute(tx)
              ).rows[0];
              if (
                (!user && !email) ||
                (user && (user.status !== "active" || user.is_platform_admin))
              )
                throw "sub" in identity ? conflict() : closed();
              const m = user
                ? (
                    await sql<{
                      id: string;
                      role: string;
                      status: string;
                      access_generation: number;
                      changed_version: number | null;
                    }>`
            SELECT id,role,status,access_generation,changed_version FROM memberships WHERE business_id=${b} AND user_id=${user.id} FOR UPDATE`.execute(
                      tx,
                    )
                  ).rows[0]
                : undefined;
              if (m?.role === "OWNER")
                throw "sub" in identity ? conflict() : closed();
              return {
                email: user?.email ?? email!,
                userId: user?.id ?? null,
                memberId: m?.id ?? null,
                active: m?.status === "active",
                generation: m?.access_generation ?? null,
                changedVersion: m?.changed_version ?? null,
              };
            },
            async available() {
              if (policy.seats === undefined) return true;
              const row = (
                await sql<{
                  n: number;
                }>`SELECT count(*)::int n FROM memberships WHERE business_id=${b} AND role<>'OWNER' AND status='active'`.execute(
                  tx,
                )
              ).rows[0]!;
              return row.n < policy.seats;
            },
            async prior(member, key, fingerprint) {
              const row = (
                await sql<{
                  fingerprint: string;
                  receipt: InvitationReceipt;
                }>`SELECT fingerprint,receipt FROM business_receipts
            WHERE business_id=${b} AND actor_id=${member} AND request_key=${key}`.execute(
                  tx,
                )
              ).rows[0];
              if (row && row.fingerprint !== digest(fingerprint))
                throw new Reject(409, "Request key already used.");
              return row?.receipt;
            },
            async insert(person, role) {
              const id = randomUUID(),
                expiry = new Date(now.getTime() + policy.hours * 3600000);
              const created = await tx
                .insertInto("invitations")
                .values({
                  id,
                  business_id: b,
                  email: person.email,
                  issuer_id: actor,
                  user_id: person.userId,
                  member_id: person.memberId,
                  role,
                  policy_revision: policy.revision,
                  issued_at: now,
                  expires_at: expiry,
                  original_expires_at: expiry,
                  status: "pending",
                })
                .onConflict((c) => c.doNothing())
                .returning("id")
                .executeTakeFirst();
              if (!created) throw conflict();
              return id;
            },
            async close(id, status) {
              await sql`UPDATE invitations SET status=${status},version=version+1 WHERE business_id=${b} AND id=${id} AND status='pending'`.execute(
                tx,
              );
            },
            async grant(person, role) {
              const id = person.memberId ?? "mem_" + randomUUID();
              const grant = (
                await sql<{ access_generation: number }>`INSERT INTO memberships
            (business_id,id,user_id,role,review_only,status,access_generation,changed_version)
            VALUES(${b},${id},${person.userId},${role === "manager" ? "MANAGER" : "STAFF"},${role === "reviewer"},'active',1,${version + 1})
            ON CONFLICT (business_id,user_id) DO UPDATE SET role=excluded.role,review_only=excluded.review_only,status='active',
              access_generation=memberships.access_generation+1,changed_version=excluded.changed_version
            WHERE memberships.id=excluded.id AND memberships.status='deactivated' AND memberships.role<>'OWNER'
            RETURNING access_generation`.execute(tx)
              ).rows[0];
              if (!grant) throw closed();
              await sql`UPDATE auth_sessions SET revoked_at=now() WHERE active_business_id=${b} AND user_id=${person.userId} AND revoked_at IS NULL`.execute(
                tx,
              );
              await sql`DELETE FROM import_reviews WHERE business_id=${b} AND actor_id=${id}`.execute(
                tx,
              );
              return { id, generation: grant.access_generation };
            },
            async finish(member, key, fingerprint, action, receipt) {
              const masked = (id: string) =>
                "••" + digest(b + "/" + id).slice(0, 8);
              const event = {
                ref: randomUUID(),
                actor: masked(member),
                business: masked(b),
                subject: masked(receipt.invitationId),
                action,
                from: action === "invite" ? "Unissued" : "Pending",
                to:
                  action === "accept"
                    ? "Active"
                    : action === "revoke"
                      ? "Revoked"
                      : "Pending",
                reason:
                  action === "accept"
                    ? "Recipient acceptance"
                    : "Owner invitation",
                outcome: receipt.message,
                at: now.toISOString(),
              };
              await sql`INSERT INTO business_operations(business_id,version,changes) VALUES(${b},${receipt.version},${JSON.stringify([event])}::jsonb)
            ON CONFLICT(business_id) DO UPDATE SET version=excluded.version,changes=excluded.changes || business_operations.changes`.execute(
                tx,
              );
              await sql`INSERT INTO auth_audit_logs(id,business_id,actor_user_id,action,target_type,target_id,metadata_json)
            SELECT ${"aud_" + randomUUID()},${b},user_id,${"team.invitation." + action},'invitation',${receipt.invitationId},'{}' FROM memberships WHERE business_id=${b} AND id=${member}`.execute(
                tx,
              );
              const saved =
                await sql`INSERT INTO business_receipts VALUES(${b},${member},${key},${digest(fingerprint)},${JSON.stringify(receipt)}::jsonb) ON CONFLICT DO NOTHING RETURNING actor_id`.execute(
                  tx,
                );
              if (!saved.rows.length)
                throw new Reject(409, "Request key already used.");
            },
            async accept(id, member, generation, key) {
              const saved =
                await sql`UPDATE invitations SET status='accepted',member_id=${member},user_id=(SELECT user_id FROM memberships WHERE business_id=${b} AND id=${member}),
            accepted_generation=${generation},accepted_request_key=${key},version=version+1
            WHERE business_id=${b} AND id=${id} AND status='pending' AND expires_at>${new Date(Date.now())} RETURNING id`.execute(
                  tx,
                );
              if (!saved.rows.length) throw closed();
            },
            async replay(offer) {
              return (
                await sql<{
                  receipt: Receipt;
                }>`SELECT receipt FROM business_receipts WHERE business_id=${b} AND actor_id=${offer.memberId} AND request_key=${offer.acceptedKey}`.execute(
                  tx,
                )
              ).rows[0]?.receipt;
            },
          });
        }),
      );
    },
  };
}
