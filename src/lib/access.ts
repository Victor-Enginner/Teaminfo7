import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { transaction } from "./db";
import { canonicalizeEmail } from "./security/email-policy";
import { canSendVerification } from "./security/mailer";

const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

// OWASP Password Storage: scrypt com custo 2^17, bloco 8, paralelismo 1.
const SCRYPT_V2 = {
  N: 131072,
  r: 8,
  p: 1,
  keylen: 64,
  maxmem: 256 * 1024 * 1024,
};
// Custo padrão do Node usado nos hashes antigos (migrados no próximo login).
const SCRYPT_LEGACY = {
  N: 16384,
  r: 8,
  p: 1,
  keylen: 64,
  maxmem: 64 * 1024 * 1024,
};
type ScryptParams = typeof SCRYPT_V2;

function derivePassword(password: string, salt: string, params: ScryptParams) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      params.keylen,
      { N: params.N, r: params.r, p: params.p, maxmem: params.maxmem },
      (error, key) => (error ? reject(error) : resolve(key)),
    );
  });
}

async function hashPassword(
  password: string,
  salt = randomBytes(16).toString("hex"),
) {
  const key = await derivePassword(password, salt, SCRYPT_V2);
  return `s2$${SCRYPT_V2.N}$${SCRYPT_V2.r}$${SCRYPT_V2.p}$${salt}$${key.toString("hex")}`;
}

async function checkPassword(password: string, stored: string) {
  const parts = stored.split("$");
  if (parts.length === 6 && parts[0] === "s2") {
    const [, n, r, p, salt, hex] = parts;
    const expected = Buffer.from(hex, "hex");
    if (expected.length !== SCRYPT_V2.keylen) return { ok: false, legacy: false };
    const params: ScryptParams = {
      ...SCRYPT_V2,
      N: Number(n),
      r: Number(r),
      p: Number(p),
      keylen: expected.length,
    };
    if (
      !Number.isInteger(params.N) ||
      !Number.isInteger(params.r) ||
      !Number.isInteger(params.p) ||
      params.N < 16384 ||
      params.N > 131072 ||
      params.r < 8 ||
      params.r > 16 ||
      params.p < 1 ||
      params.p > 4
    ) {
      return { ok: false, legacy: false };
    }
    const actual = await derivePassword(password, salt, params);
    return { ok: timingSafeEqual(actual, expected), legacy: false };
  }
  const [salt, hex] = stored.split(".");
  if (!salt || !hex) return { ok: false, legacy: false };
  const expected = Buffer.from(hex, "hex");
  if (expected.length !== SCRYPT_LEGACY.keylen) {
    return { ok: false, legacy: false };
  }
  const actual = await derivePassword(password, salt, SCRYPT_LEGACY);
  return { ok: timingSafeEqual(actual, expected), legacy: true };
}

export async function authenticate(
  signup: boolean,
  input: {
    email?: string | null;
    username?: string | null;
  },
  password: string,
) {
  const token = randomBytes(32).toString("hex");
  const email = input.email ? input.email.trim().toLowerCase() : null;
  const username = input.username ? input.username.trim().toLowerCase() : null;
  const canonical = email ? canonicalizeEmail(email) : null;

  const result = await transaction(null, async (c) => {
    if (Math.random() < 0.05) {
      await c.query("delete from auth.sessions where expires_at <= now()");
    }

    let id: string | undefined;
    let emailVerified = false;

    if (signup) {
      if (!username) return null;
      const conflict = await c.query(
        "select 1 from auth.users where email=$1 or username=$2 limit 1",
        [email, username],
      );
      if (conflict.rowCount) return null;
      const hashed = await hashPassword(password);
      // Sem e-mail ou sem serviço de envio: a conta já nasce confirmada.
      const verified = !email || !canSendVerification();
      id = (
        await c.query<{ id: string }>(
          "insert into auth.users(username,email,email_canonical,password_hash,email_verified_at) values($1,$2,$3,$4,case when $5 then now() else null end) returning id",
          [username, email, canonical, hashed, verified],
        )
      ).rows[0].id;
      emailVerified = verified;
    } else {
      // Login só por e-mail. Nome de usuário não entra mais.
      if (!email) return null;
      const found = await c.query<{
        id: string;
        email: string | null;
        password_hash: string;
        email_verified_at: Date | null;
      }>(
        "select id,email,password_hash,email_verified_at from auth.users where lower(email)=$1",
        [email],
      );
      const existing = found.rows[0];
      if (!existing) return null;
      const check = await checkPassword(password, existing.password_hash);
      if (!check.ok) return null;
      id = existing.id;
      emailVerified = Boolean(existing.email_verified_at);
      if (check.legacy) {
        // Atualiza hashes antigos para o custo forte no primeiro login válido.
        const upgraded = await hashPassword(password);
        await c.query(
          "update auth.users set password_hash=$2, updated_at=now() where id=$1",
          [id, upgraded],
        );
      }
      if (!emailVerified && (!existing.email || !canSendVerification())) {
        await c.query(
          "update auth.users set email_verified_at=now(), updated_at=now() where id=$1 and email_verified_at is null",
          [id],
        );
        emailVerified = true;
      }
    }

    await c.query(
      "insert into auth.sessions(user_id,token_hash,expires_at) values($1,$2,now()+interval '7 days')",
      [id, digest(token)],
    );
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

/** Cria token de redefinição para o e-mail informado. Retorna null se não existir. */
export async function issuePasswordReset(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const token = randomBytes(32).toString("hex");
  return transaction(null, async (c) => {
    const found = await c.query<{ id: string; email: string | null }>(
      "select id,email from auth.users where lower(email)=$1 limit 1",
      [normalized],
    );
    const user = found.rows[0];
    if (!user || !user.email) return null;
    if (Math.random() < 0.1) {
      await c.query(
        "delete from auth.password_resets where expires_at < now() - interval '1 day'",
      );
    }
    await c.query(
      "update auth.password_resets set used_at=now() where user_id=$1 and used_at is null",
      [user.id],
    );
    await c.query(
      "insert into auth.password_resets(user_id,token_hash,expires_at) values($1,$2,now()+interval '30 minutes')",
      [user.id, digest(token)],
    );
    return { token, email: user.email };
  });
}

/** Troca a senha usando o token do link. Invalida o token e todas as sessões. */
export async function resetPasswordWithToken(rawToken: string, password: string) {
  if (!/^[a-f0-9]{64}$/.test(rawToken)) return false;
  const hashed = await hashPassword(password);
  return transaction(null, async (c) => {
    const updated = await c.query<{ user_id: string }>(
      `update auth.password_resets
       set used_at = now()
       where token_hash = $1 and used_at is null and expires_at > now()
       returning user_id`,
      [digest(rawToken)],
    );
    const row = updated.rows[0];
    if (!row) return false;
    await c.query(
      "update auth.users set password_hash=$2, email_verified_at=coalesce(email_verified_at,now()), updated_at=now() where id=$1",
      [row.user_id, hashed],
    );
    await c.query("update auth.password_resets set used_at=now() where user_id=$1 and used_at is null", [
      row.user_id,
    ]);
    await c.query("delete from auth.sessions where user_id=$1", [row.user_id]);
    return true;
  });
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
 * Sem canal de e-mail configurado (ou sem e-mail), considera o e-mail
 * confirmado para não prender o usuário na tela de verificação.
 */
export async function ensureEmailVerified(user: {
  id: string;
  email?: string | null;
  email_verified_at: Date | null;
}) {
  if (user.email_verified_at || !user.email) return true;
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
          email: string | null;
          username: string | null;
          email_verified_at: Date | null;
          role: string;
          nome: string;
          nivel: number;
        }>(
          "select u.id,u.email,u.username,u.email_verified_at,p.role,p.nome,p.nivel from auth.sessions s join auth.users u on s.user_id=u.id join profiles p on u.id=p.id where s.token_hash=$1 and s.expires_at>now() and p.deleted_at is null",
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
  await clearSession();
  redirect("/entrar");
}

export async function clearSession() {
  const jar = await cookies();
  await transaction(null, (c) =>
    c.query("delete from auth.sessions where token_hash=$1", [
      digest(jar.get("session")?.value ?? ""),
    ]),
  );
  jar.delete("session");
}

export const getAccess = cache(async () => {
  const user = await currentUser();
  if (!user) return null;
  const row = await transaction(
    user.id,
    async (c) =>
      (
        await c.query<{ expira_em: Date | null; nome: string }>(
          "select case when isfinite(a.expira_em) then a.expira_em end as expira_em,p.nome from access a left join plans p on p.id=a.plan_id where a.user_id=auth.uid() and not a.revogado and a.deleted_at is null and a.ativa_em<=now() and a.expira_em>now() and active_member()",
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
