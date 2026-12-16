import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { transaction } from "./db";
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const derive = promisify(scrypt);
export async function authenticate(
  signup: boolean,
  email: string,
  password: string,
) {
  const token = randomBytes(32).toString("hex");
  const ok = await transaction(null, async (c) => {
    const found = await c.query(
      "select id,password_hash from auth.users where email=$1",
      [email],
    );
    const existing = found.rows[0];
    const salt =
      existing?.password_hash.split(".")[0] ?? randomBytes(16).toString("hex");
    const hash = (await derive(password, salt, 64)) as Buffer;
    let id = existing?.id;
    if (signup) {
      if (existing) return false;
      id = (
        await c.query(
          "insert into auth.users(email,password_hash) values($1,$2) returning id",
          [email, salt + "." + hash.toString("hex")],
        )
      ).rows[0].id;
    } else if (
      !existing ||
      !timingSafeEqual(
        hash,
        Buffer.from(existing.password_hash.split(".")[1], "hex"),
      )
    )
      return false;
    await c.query(
      "insert into auth.sessions(user_id,token_hash,expires_at) values($1,$2,now()+interval '7 days')",
      [id, digest(token)],
    );
    return true;
  });
  if (ok)
    (await cookies()).set("session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 604800,
    });
  return ok;
}
export const session = cache(async (plan?: string) => {
  const entry = plan ? "/entrar?plano=" + encodeURIComponent(plan) : "/entrar";
  const token = (await cookies()).get("session")?.value;
  if (!token) redirect(entry);
  const user = await transaction(
    null,
    async (c) =>
      (
        await c.query<{
          id: string;
          email: string;
          role: string;
          nome: string;
          nivel: number;
        }>(
          "select u.id,u.email,p.role,p.nome,p.nivel from auth.sessions s join auth.users u on s.user_id=u.id join profiles p on u.id=p.id where s.token_hash=$1 and s.expires_at>now() and p.deleted_at is null",
          [digest(token)],
        )
      ).rows[0],
  ).catch(() => null);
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
  const user = await session();
  return transaction(
    user.id,
    async (c) =>
      (
        await c.query<{ expira_em: Date; nome: string }>(
          "select a.expira_em,p.nome from access a left join plans p on p.id=a.plan_id where active_member()",
        )
      ).rows[0] ?? null,
  );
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
  if (!(await isAdmin())) redirect("/app");
  return requireAccess();
}
