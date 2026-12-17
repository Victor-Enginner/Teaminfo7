import { transaction } from "@/lib/db";
import { valid, paid, mode, gateway, fail } from "@/lib/pix";
import { clientIp, limited } from "@/lib/rate-limit";
import { z } from "zod";
export async function POST(req: Request) {
  if (await limited("webhook:" + clientIp(req.headers), 120, 60_000))
    return fail(429);
  const limit = 256 * 1024;
  if (Number(req.headers.get("content-length")) > limit) return fail(413);
  const reader = req.body?.getReader();
  if (!reader) return fail();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return fail(413);
      }
      chunks.push(value);
    }
  } catch {
    return fail();
  }
  const raw = Buffer.concat(chunks);
  if (
    !valid(
      raw,
      new URL(req.url).searchParams.get("webhookSecret") ?? "",
      req.headers.get("x-webhook-signature") ?? "",
    )
  )
    return fail(401);
  let body;
  try {
    body = JSON.parse(raw.toString());
  } catch {
    return fail();
  }
  const result = paid.safeParse(body);
  if (!result.success || result.data.devMode !== mode()) return fail();
  const { id, amount, paidAmount } = result.data.data.transparent;
  if (paidAmount != null && paidAmount < amount) return fail();
  try {
    const check = z
      .object({ status: z.literal("PAID"), id: z.literal(id) })
      .safeParse(await gateway("check?id=" + encodeURIComponent(id)));
    if (!check.success) return fail(409);
    await transaction(null, (c) =>
      c.query("select settle_pix($1,$2)", [id, amount]),
    );
    return Response.json({ ok: true });
  } catch {
    return fail(503);
  }
}
