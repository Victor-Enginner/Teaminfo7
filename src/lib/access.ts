import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { transaction } from "./db";
import { canonicalizeEmail } from "./security/email-policy";
import { canSendVerification } from "./security/mailer";

const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const derive = promisify(scrypt);

export async function authenticate(
  signup: boolean,
  email: string,
  password: string,
) {
  const token = randomBytes(32).toString("hex");
  const canonical = canonicalizeEmail(email);
  const result = await transaction(null, async (c) => {
    if (Math.random() < 0.05) {
      await c.query("delete from auth.sessions where expires_at <= now()");
    }
    const found = await c.query<{
      id: string;
      password_hash: string;
      email_verified_at: Date | null;
    }>(
      "select id,password_hash,email_verified_at from auth.users where email=$1",
      [email],
    );
    const existing = found.rows[0];
    const salt =
      existing?.password_hash.split(".")[0] ?? randomBytes(16).toString("hex");
    const hash = (await derive(password, salt, 64)) as Buffer;
    let id = existing?.id;
    let emailVerified = Boolean(existing?.email_verified_at);
    if (signup) {
      if (existing) return null;
      id = (
        await c.query<{ id: string }>(
          "insert into auth.users(email,email_canonical,password_hash,email_verified_at) values($1,$2,$3,null) returning id",
          [email, canonical, salt + "." + hash.toString("hex")],
        )
      ).rows[0].id;
      emailVerified = false;
    } else if (
      !existing ||
      !timingSafeEqual(
        hash,
        Buffer.from(existing.password_hash.split(".")[1], "hex"),
      )
    ) {
      return null;
    }
    await c.query(
      "insert into auth.sessions(user_id,token_hash,expires_at) values($1,$2,now()+interval '7 days')",
      [id, digest(token)],
    );
    // Sem serviço de e-mail configurado não há como enviar o link.
    // Libera a conta para o cadastro/login não travar em mail_offline.
    if (!emailVerified && !canSendVerification()) {
      await c.query(
        "update auth.users set email_verified_at=now(), updated_at=now() where id=$1 and email_verified_at is null",
        [id],
      );
      emailVerified = true;
    }
    return { id: id!, emailVerified };
  });

  if (result) {
    (await cookies()).set("session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 604800,
    });
  }
  return result;
}

export async function markEmailVerified(userId: string) {
  await transaction(null, (c) =>
    c.query(
      "update auth.users set email_verified_at=coalesce(email_verified_at,now()), updated_at=now() where id=$1",
      [userId],
    ),
  );
}

/**
 * Sem canal de e-mail configurado, considera o e-mail confirmado para não
 * prender o usuário na tela de verificação.
 */
export async function ensureEmailVerified(user: {
  id: string;
  email_verified_at: Date | null;
}) {
  if (user.email_verified_at) return true;
  if (canSendVerification()) return false;
  await markEmailVerified(user.id);
  return true;
}

export async function issueEmailVerification(userId: string, email: string) {
  const token = randomBytes(32).toString("hex");
  await transaction(null, async (c) => {
    if (Math.random() < 0.1) {
      await c.query(
        "delete from auth.email_verifications where expires_at < now() - interval '1 day'",
      );
    }
    await c.query(
      "update auth.email_verifications set used_at=now() where user_id=$1 and used_at is null",
      [userId],
    );
    await c.query(
      "insert into auth.email_verifications(user_id,email,token_hash,expires_at) values($1,$2,$3,now()+interval '30 minutes')",
      [userId, email, digest(token)],
    );
  });
  return token;
}

export async function consumeEmailVerification(rawToken: string) {
  if (!/^[a-f0-9]{64}$/.test(rawToken)) return null;
  const sessionToken = randomBytes(32).toString("hex");

  const verified = await transaction(null, async (c) => {
    const updated = await c.query<{ user_id: string }>(
      `update auth.email_verifications
       set used_at = now()
       where token_hash = $1 and used_at is null and expires_at > now()
       returning user_id`,
      [digest(rawToken)],
    );
    const row = updated.rows[0];
    if (!row) return null;

    await c.query(
      "update auth.users set email_verified_at = coalesce(email_verified_at, now()), updated_at = now() where id = $1",
      [row.user_id],
    );
    await c.query(
      "insert into auth.sessions(user_id,token_hash,expires_at) values($1,$2,now()+interval '7 days')",
      [row.user_id, digest(sessionToken)],
    );
    return row.user_id;
  });

  if (verified) {
    (await cookies()).set("session", sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 604800,
    });
  }
  return verified;
}

export const currentUser = cache(async () => {
  const token = (await cookies()).get("session")?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const user = await transaction(
    null,
    async (c) =>
      (
        await c.query<{
          id: string;
          email: string;
          email_verified_at: Date | null;
          role: string;
          nome: string;
          nivel: number;
        }>(
          "select u.id,u.email,u.email_verified_at,p.role,p.nome,p.nivel from auth.sessions s join auth.users u on s.user_id=u.id join profiles p on u.id=p.id where s.token_hash=$1 and s.expires_at>now() and p.deleted_at is null",
          [digest(token)],
        )
      ).rows[0],
  ).catch(() => null);
  return user ?? null;
});

export const session = cache(async (plan?: string) => {
  const entry = plan ? "/entrar?plano=" + encodeURIComponent(plan) : "/entrar";
  const user = await currentUser();
  if (!user) redirect(entry);
  return user;
});

export async function logout() {
  "use server";
  const jar = await cookies();
  await transaction(null, (c) =>
    c.query("delete from auth.sessions where token_hash=$1", [
      digest(jar.get("session")?.value ?? ""),
    ]),
  );
  jar.delete("session");
  redirect("/entrar");
}

export const getAccess = cache(async () => {
  const user = await currentUser();
  if (!user) return null;
  const row = await transaction(
    user.id,
    async (c) =>
      (
        await c.query<{ expira_em: Date; nome: string }>(
          "select a.expira_em,p.nome from access a left join plans p on p.id=a.plan_id where active_member()",
        )
      ).rows[0] ?? null,
  );
  if (row) return row;
  return user.role === "admin"
    ? { expira_em: new Date(Date.now() + 31536000000), nome: "Admin" }
    : null;
});

export async function isAdmin() {
  return (await session()).role === "admin";
}

export async function requireAccess() {
  const access = await getAccess();
  if (!access) redirect("/planos?expirado=1");
  return { user: await session(), access };
}

export async function requireAdmin() {
  const user = await session();
  if (user.role !== "admin") redirect("/app");
  return user;
}
