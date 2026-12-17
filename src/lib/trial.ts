import "server-only";
import { createHash } from "node:crypto";
import { transaction } from "./db";
import { canonicalizeEmail, isDisallowedEmailDomain, extractDomain } from "./security/email-policy";

const hashIp = (ip: string) =>
  createHash("sha256").update(`trial:${ip}`).digest("hex");

export async function getTrial(uid: string) {
  return transaction(
    null,
    async (c) =>
      (
        await c.query<{ seconds: number }>(
          "select case when revoked then 0 else greatest(0,ceil(extract(epoch from expires_at-now())))::int end as seconds from trials where user_id=$1",
          [uid],
        )
      ).rows[0],
  );
}

export async function startTrial(uid: string, email: string, ip: string): Promise<boolean> {
  if (isDisallowedEmailDomain(extractDomain(email))) return false;
  const canonical = canonicalizeEmail(email);
  const ipHash = hashIp(ip);

  return transaction(null, async (c) => {
    const userRow = await c.query<{ email_verified_at: Date | null }>(
      "select email_verified_at from auth.users where id=$1",
      [uid],
    );
    if (!userRow.rows[0]?.email_verified_at) return false;

    const existingCanonical = await c.query(
      "select 1 from trials where canonical_email=$1 limit 1",
      [canonical],
    );
    if (existingCanonical.rowCount) return false;

    const inserted = await c.query(
      "insert into trials(user_id,canonical_email,ip_hash) values($1,$2,$3) on conflict do nothing returning id",
      [uid, canonical, ipHash],
    );
    return Boolean(inserted.rowCount);
  });
}
