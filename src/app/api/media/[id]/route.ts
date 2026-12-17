import { currentUser, getAccess } from "@/lib/access";
import { transaction } from "@/lib/db";
import { limited } from "@/lib/rate-limit";
import { z } from "zod";

const inline = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "video/mp4",
]);

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return new Response(null, { status: 404 });
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  if (user.role !== "admin" && !(await getAccess()))
    return new Response(null, { status: 403 });
  if (await limited("media:user:" + user.id, 120, 60_000)) {
    return new Response(null, {
      status: 429,
      headers: { "Cache-Control": "no-store" },
    });
  }
  const row = await transaction(null, async (c) =>
    (
      await c.query<{ nome: string; mime: string; bytes: Buffer }>(
        "select nome,mime,bytes from media where id=$1 and deleted_at is null",
        [id.data],
      )
    ).rows[0],
  ).catch(() => null);
  if (!row) return new Response(null, { status: 404 });
  const asciiName = row.nome.replace(/[^a-zA-Z0-9._-]/g, "_") || "arquivo";
  const encodedName = encodeURIComponent(row.nome);
  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": row.mime,
      "Content-Length": String(row.bytes.byteLength),
      "Content-Disposition":
        (inline.has(row.mime) ? "inline" : "attachment") +
        `; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
