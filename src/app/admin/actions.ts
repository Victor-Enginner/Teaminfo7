"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adminRun, audit } from "@/lib/admin";
import { isProtectedLessonVideo } from "@/lib/media";

const txt = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const opt = (fd: FormData, key: string) => txt(fd, key) || null;
const on = (fd: FormData, key: string) => fd.get(key) === "on";
const uuid = z.string().uuid();

function fail(path: string, erro = "dados"): never {
  redirect(path + "?erro=" + erro);
}
function done(path: string): never {
  revalidatePath("/", "layout");
  redirect(path + "?ok=1");
}
function checkId(id: string | null, path: string) {
  if (id && !uuid.safeParse(id).success) fail(path);
}

const mediaTypes: Record<string, string> = {
  "image/png": "image/png",
  "image/jpeg": "image/jpeg",
  "image/webp": "image/webp",
  "image/gif": "image/gif",
  "application/pdf": "application/pdf",
  "text/plain": "text/plain",
  "application/zip": "application/zip",
  "video/mp4": "video/mp4",
};
const MAX_MEDIA = 4 * 1024 * 1024;

export async function savePlan(fd: FormData) {
  const id = opt(fd, "id");
  checkId(id, "/admin/planos");
  const parsed = z
    .object({
      slug: z.string().regex(/^[a-z0-9-]{1,50}$/),
      nome: z.string().min(2).max(120),
      duracao_horas: z.coerce.number().int().min(1).max(8760),
      preco_centavos: z.coerce.number().int().min(1).max(10000000),
      ordem: z.coerce.number().int().min(0).max(9999),
      ativo: z.boolean(),
      destaque: z.boolean(),
    })
    .safeParse({
      slug: txt(fd, "slug"),
      nome: txt(fd, "nome"),
      duracao_horas: txt(fd, "duracao_horas"),
      preco_centavos: txt(fd, "preco_centavos"),
      ordem: txt(fd, "ordem") || "0",
      ativo: on(fd, "ativo"),
      destaque: on(fd, "destaque"),
    });
  if (!parsed.success) fail("/admin/planos");
  const p = parsed.data;
  await adminRun(async (c, uid) => {
    if (id)
      await c.query(
        "update plans set slug=$1,nome=$2,duracao_horas=$3,preco_centavos=$4,ordem=$5,ativo=$6,destaque=$7,deleted_at=null where id=$8",
        [p.slug, p.nome, p.duracao_horas, p.preco_centavos, p.ordem, p.ativo, p.destaque, id],
      );
    else
      await c.query(
        "insert into plans(slug,nome,duracao_horas,preco_centavos,ordem,ativo,destaque) values($1,$2,$3,$4,$5,$6,$7)",
        [p.slug, p.nome, p.duracao_horas, p.preco_centavos, p.ordem, p.ativo, p.destaque],
      );
    await audit(c, uid, id ? "admin.plan.update" : "admin.plan.create", { slug: p.slug });
  });
  done("/admin/planos");
}

export async function deletePlan(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/planos");
  await adminRun(async (c, uid) => {
    await c.query("update plans set deleted_at=now(),ativo=false where id=$1", [id]);
    await audit(c, uid, "admin.plan.delete", { id });
  });
  done("/admin/planos");
}

export async function saveModule(fd: FormData) {
  const id = opt(fd, "id");
  checkId(id, "/admin/modulos");
  const parsed = z
    .object({
      slug: z.string().regex(/^[a-z0-9-]{1,50}$/),
      titulo: z.string().min(2).max(120),
      ordem: z.coerce.number().int().min(0).max(9999),
    })
    .safeParse({ slug: txt(fd, "slug"), titulo: txt(fd, "titulo"), ordem: txt(fd, "ordem") || "0" });
  if (!parsed.success) fail("/admin/modulos");
  const p = parsed.data;
  await adminRun(async (c, uid) => {
    if (id)
      await c.query(
        "update modules set slug=$1,titulo=$2,ordem=$3,deleted_at=null where id=$4",
        [p.slug, p.titulo, p.ordem, id],
      );
    else
      await c.query("insert into modules(slug,titulo,ordem) values($1,$2,$3)", [
        p.slug,
        p.titulo,
        p.ordem,
      ]);
    await audit(c, uid, id ? "admin.module.update" : "admin.module.create", { slug: p.slug });
  });
  done("/admin/modulos");
}

export async function deleteModule(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/modulos");
  await adminRun(async (c, uid) => {
    await c.query("update lessons set deleted_at=now() where module_id=$1", [id]);
    await c.query("update modules set deleted_at=now() where id=$1", [id]);
    await audit(c, uid, "admin.module.delete", { id });
  });
  done("/admin/modulos");
}

export async function saveLesson(fd: FormData) {
  const id = opt(fd, "id");
  checkId(id, "/admin/modulos");
  const parsed = z
    .object({
      module_id: z.string().uuid(),
      titulo: z.string().min(2).max(160),
      nivel: z.coerce.number().int().min(1).max(10),
      ordem: z.coerce.number().int().min(0).max(9999),
      publicada: z.boolean(),
      stream_id: z
        .string()
        .max(500)
        .refine((v) => !v || /^(https:\/\/|\/)/.test(v)),
    })
    .safeParse({
      module_id: txt(fd, "module_id"),
      titulo: txt(fd, "titulo"),
      nivel: txt(fd, "nivel") || "1",
      ordem: txt(fd, "ordem") || "0",
      publicada: on(fd, "publicada"),
      stream_id: txt(fd, "stream_id"),
    });
  if (!parsed.success) fail("/admin/modulos");
  if (parsed.data.stream_id && !isProtectedLessonVideo(parsed.data.stream_id)) {
    fail("/admin/modulos", "video");
  }
  const p = parsed.data;
  await adminRun(async (c, uid) => {
    if (id)
      await c.query(
        "update lessons set module_id=$1,titulo=$2,nivel=$3,ordem=$4,publicada=$5,stream_id=$6,deleted_at=null where id=$7",
        [p.module_id, p.titulo, p.nivel, p.ordem, p.publicada, p.stream_id || null, id],
      );
    else
      await c.query(
        "insert into lessons(module_id,titulo,nivel,ordem,publicada,stream_id) values($1,$2,$3,$4,$5,$6)",
        [p.module_id, p.titulo, p.nivel, p.ordem, p.publicada, p.stream_id || null],
      );
    await audit(c, uid, id ? "admin.lesson.update" : "admin.lesson.create", { titulo: p.titulo });
  });
  done("/admin/modulos");
}

export async function deleteLesson(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/modulos");
  await adminRun(async (c, uid) => {
    await c.query("update lessons set deleted_at=now(),publicada=false where id=$1", [id]);
    await audit(c, uid, "admin.lesson.delete", { id });
  });
  done("/admin/modulos");
}

export async function saveRelease(fd: FormData) {
  const id = opt(fd, "id");
  checkId(id, "/admin/liberacoes");
  const parsed = z
    .object({
      titulo: z.string().min(2).max(140),
      publicada: z.boolean(),
      disponivel_em: z.string().max(40),
    })
    .safeParse({
      titulo: txt(fd, "titulo"),
      publicada: on(fd, "publicada"),
      disponivel_em: txt(fd, "disponivel_em"),
    });
  if (!parsed.success) fail("/admin/liberacoes");
  const when = parsed.data.disponivel_em ? new Date(parsed.data.disponivel_em) : null;
  if (when && Number.isNaN(when.getTime())) fail("/admin/liberacoes");
  const p = parsed.data;
  await adminRun(async (c, uid) => {
    if (id)
      await c.query(
        "update releases set titulo=$1,publicada=$2,disponivel_em=coalesce($3,disponivel_em),deleted_at=null where id=$4",
        [p.titulo, p.publicada, when, id],
      );
    else
      await c.query(
        "insert into releases(titulo,publicada,disponivel_em) values($1,$2,coalesce($3,now()))",
        [p.titulo, p.publicada, when],
      );
    await audit(c, uid, id ? "admin.release.update" : "admin.release.create", { titulo: p.titulo });
  });
  done("/admin/liberacoes");
}

export async function deleteRelease(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/liberacoes");
  await adminRun(async (c, uid) => {
    await c.query("update release_items set deleted_at=now() where release_id=$1", [id]);
    await c.query("update releases set deleted_at=now(),publicada=false where id=$1", [id]);
    await audit(c, uid, "admin.release.delete", { id });
  });
  done("/admin/liberacoes");
}

export async function saveReleaseItem(fd: FormData) {
  const id = opt(fd, "id");
  checkId(id, "/admin/liberacoes");
  const parsed = z
    .object({
      release_id: z.string().uuid(),
      titulo: z.string().min(1).max(160),
      categoria: z.string().max(80),
      tag: z.string().max(80),
      valor: z.string().max(2000),
      url: z.string().max(500).refine((v) => !v || /^https:\/\//.test(v)),
      media_id: z.string().uuid().or(z.literal("")),
    })
    .safeParse({
      release_id: txt(fd, "release_id"),
      titulo: txt(fd, "titulo"),
      categoria: txt(fd, "categoria"),
      tag: txt(fd, "tag"),
      valor: txt(fd, "valor"),
      url: txt(fd, "url"),
      media_id: txt(fd, "media_id"),
    });
  if (!parsed.success) fail("/admin/liberacoes");
  const p = parsed.data;
  await adminRun(async (c, uid) => {
    if (id)
      await c.query(
        "update release_items set release_id=$1,titulo=$2,categoria=$3,tag=$4,valor=$5,campos=jsonb_build_object('url',$6::text,'mediaId',$7::text),deleted_at=null where id=$8",
        [p.release_id, p.titulo, p.categoria || null, p.tag || null, p.valor || null, p.url || null, p.media_id || null, id],
      );
    else
      await c.query(
        "insert into release_items(release_id,titulo,categoria,tag,valor,campos) values($1,$2,$3,$4,$5,jsonb_build_object('url',$6::text,'mediaId',$7::text))",
        [p.release_id, p.titulo, p.categoria || null, p.tag || null, p.valor || null, p.url || null, p.media_id || null],
      );
    await audit(c, uid, id ? "admin.release_item.update" : "admin.release_item.create", { titulo: p.titulo });
  });
  done("/admin/liberacoes");
}

export async function deleteReleaseItem(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/liberacoes");
  await adminRun(async (c, uid) => {
    await c.query("update release_items set deleted_at=now() where id=$1", [id]);
    await audit(c, uid, "admin.release_item.delete", { id });
  });
  done("/admin/liberacoes");
}

function validMediaSignature(mime: string, bytes: Buffer): boolean {
  if (mime === "image/png") {
    return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mime === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/gif") {
    const head = bytes.subarray(0, 6).toString("ascii");
    return head === "GIF87a" || head === "GIF89a";
  }
  if (mime === "image/webp") {
    return (
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mime === "application/pdf") {
    return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (mime === "application/zip") {
    return bytes.subarray(0, 2).toString("ascii") === "PK";
  }
  if (mime === "video/mp4") {
    return bytes.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mime === "text/plain") {
    return !bytes.subarray(0, 512).includes(0);
  }
  return true;
}

export async function uploadMedia(fd: FormData) {
  const file = fd.get("file");
  if (!(file instanceof File) || file.size <= 0 || file.size > MAX_MEDIA)
    fail("/admin/midia", "arquivo");
  const mime = mediaTypes[file.type.toLowerCase()] ?? "application/octet-stream";
  const nome =
    (txt(fd, "nome") || file.name || "arquivo")
      .replace(/[\\/\r\n"<>]/g, "_")
      .slice(0, 140) || "arquivo";
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!validMediaSignature(mime, bytes)) fail("/admin/midia", "arquivo");
  await adminRun(async (c, uid) => {
    const row = await c.query(
      "insert into media(nome,mime,bytes,tamanho) values($1,$2,$3,$4) returning id",
      [nome, mime, bytes, bytes.byteLength],
    );
    await audit(c, uid, "admin.media.upload", { id: row.rows[0].id, nome });
  });
  done("/admin/midia");
}

export async function deleteMedia(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/midia");
  await adminRun(async (c, uid) => {
    await c.query("update media set deleted_at=now() where id=$1", [id]);
    await audit(c, uid, "admin.media.delete", { id });
  });
  done("/admin/midia");
}

export async function saveTool(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/ferramentas");
  const parsed = z
    .object({ titulo: z.string().min(2).max(120), ativo: z.boolean() })
    .safeParse({ titulo: txt(fd, "titulo"), ativo: on(fd, "ativo") });
  if (!parsed.success) fail("/admin/ferramentas");
  await adminRun(async (c, uid) => {
    await c.query("update tools set titulo=$1,ativo=$2 where id=$3", [
      parsed.data.titulo,
      parsed.data.ativo,
      id,
    ]);
    await audit(c, uid, "admin.tool.update", { id });
  });
  done("/admin/ferramentas");
}

export async function saveLive(fd: FormData) {
  const id = opt(fd, "id");
  checkId(id, "/admin/lives");
  const parsed = z
    .object({
      titulo: z.string().min(2).max(140),
      inicio: z.string().max(40),
      url: z.string().max(500).refine((v) => !v || /^https:\/\//.test(v)),
    })
    .safeParse({ titulo: txt(fd, "titulo"), inicio: txt(fd, "inicio"), url: txt(fd, "url") });
  if (!parsed.success) fail("/admin/lives");
  const when = parsed.data.inicio ? new Date(parsed.data.inicio) : null;
  if (when && Number.isNaN(when.getTime())) fail("/admin/lives");
  const p = parsed.data;
  await adminRun(async (c, uid) => {
    if (id)
      await c.query(
        "update live_sessions set titulo=$1,inicio=$2,url=$3,deleted_at=null where id=$4",
        [p.titulo, when, p.url || null, id],
      );
    else
      await c.query("insert into live_sessions(titulo,inicio,url) values($1,$2,$3)", [
        p.titulo,
        when,
        p.url || null,
      ]);
    await audit(c, uid, id ? "admin.live.update" : "admin.live.create", { titulo: p.titulo });
  });
  done("/admin/lives");
}

export async function deleteLive(fd: FormData) {
  const id = opt(fd, "id");
  if (!id || !uuid.safeParse(id).success) fail("/admin/lives");
  await adminRun(async (c, uid) => {
    await c.query("update live_sessions set deleted_at=now() where id=$1", [id]);
    await audit(c, uid, "admin.live.delete", { id });
  });
  done("/admin/lives");
}

export async function saveGroups(fd: FormData) {
  const rule = (host: RegExp) =>
    z
      .string()
      .max(300)
      .refine((v) => {
        if (!v) return true;
        try {
          const u = new URL(v);
          return u.protocol === "https:" && host.test(u.hostname);
        } catch {
          return false;
        }
      });
  const parsed = z
    .object({
      telegram: rule(/^t\.me$/),
      whatsapp: rule(/^chat\.whatsapp\.com$/),
    })
    .safeParse({ telegram: txt(fd, "telegram"), whatsapp: txt(fd, "whatsapp") });
  if (!parsed.success) fail("/admin/grupos");
  const value = JSON.stringify({
    telegram: parsed.data.telegram || null,
    whatsapp: parsed.data.whatsapp || null,
  });
  await adminRun(async (c, uid) => {
    await c.query(
      "insert into settings(key,value) values('groups',$1::jsonb) on conflict(key) do update set value=excluded.value,deleted_at=null",
      [value],
    );
    await audit(c, uid, "admin.settings.groups");
  });
  done("/admin/grupos");
}

export async function setMemberRole(fd: FormData) {
  const target = opt(fd, "user_id");
  const parsed = z
    .object({ user_id: z.string().uuid(), role: z.enum(["member", "admin"]) })
    .safeParse({ user_id: target ?? "", role: txt(fd, "role") });
  if (!parsed.success) fail("/admin/membros");
  const result = await adminRun(async (c, uid) => {
    if (parsed.data.user_id === uid && parsed.data.role !== "admin") return "auto";
    if (parsed.data.role === "member") {
      const others = await c.query(
        "select count(*)::int as n from profiles where role='admin' and deleted_at is null and id<>$1",
        [parsed.data.user_id],
      );
      if (!others.rows[0].n) return "ultimo";
    }
    await c.query("update profiles set role=$1 where id=$2", [
      parsed.data.role,
      parsed.data.user_id,
    ]);
    await c.query("delete from auth.sessions where user_id=$1", [
      parsed.data.user_id,
    ]);
    await audit(c, uid, "admin.member.role", {
      user_id: parsed.data.user_id,
      role: parsed.data.role,
    });
    return "ok";
  });
  if (result !== "ok") fail("/admin/membros", result);
  done("/admin/membros");
}

export async function setMemberLevel(fd: FormData) {
  const parsed = z
    .object({ user_id: z.string().uuid(), nivel: z.coerce.number().int().min(1).max(10) })
    .safeParse({ user_id: txt(fd, "user_id"), nivel: txt(fd, "nivel") });
  if (!parsed.success) fail("/admin/membros");
  await adminRun(async (c, uid) => {
    await c.query("update profiles set nivel=$1 where id=$2", [
      parsed.data.nivel,
      parsed.data.user_id,
    ]);
    await audit(c, uid, "admin.member.level", {
      user_id: parsed.data.user_id,
      nivel: parsed.data.nivel,
    });
  });
  done("/admin/membros");
}

export async function grantAccess(fd: FormData) {
  const parsed = z
    .object({ user_id: z.string().uuid(), plan_id: z.string().uuid() })
    .safeParse({ user_id: txt(fd, "user_id"), plan_id: txt(fd, "plan_id") });
  if (!parsed.success) fail("/admin/membros");
  const result = await adminRun(async (c, uid) => {
    const res = await c.query(
      `insert into access as a(user_id,plan_id,expira_em)
       select $1,p.id,now()+make_interval(hours=>p.duracao_horas)
       from plans p where p.id=$2 and p.deleted_at is null
       on conflict(user_id) do update set plan_id=excluded.plan_id,
       expira_em=case when not a.revogado and a.deleted_at is null and a.expira_em>now()
         then a.expira_em+(select make_interval(hours=>duracao_horas) from plans where id=excluded.plan_id)
         else excluded.expira_em end,
       ativa_em=now(),revogado=false,deleted_at=null`,
      [parsed.data.user_id, parsed.data.plan_id],
    );
    if (!res.rowCount) return "plano";
    await audit(c, uid, "admin.member.grant", {
      user_id: parsed.data.user_id,
      plan_id: parsed.data.plan_id,
    });
    return "ok";
  });
  if (result !== "ok") fail("/admin/membros", result);
  done("/admin/membros");
}

export async function revokeAccess(fd: FormData) {
  const parsed = z
    .object({ user_id: z.string().uuid() })
    .safeParse({ user_id: txt(fd, "user_id") });
  if (!parsed.success) fail("/admin/membros");
  await adminRun(async (c, uid) => {
    await c.query("update access set revogado=true where user_id=$1", [parsed.data.user_id]);
    await c.query("delete from auth.sessions where user_id=$1", [parsed.data.user_id]);
    await audit(c, uid, "admin.member.revoke", { user_id: parsed.data.user_id });
  });
  done("/admin/membros");
}
