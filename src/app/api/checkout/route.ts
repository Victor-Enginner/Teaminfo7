import { session } from "@/lib/access";
import { transaction } from "@/lib/db";
import { charge, fail, gateway, mode, ready } from "@/lib/pix";
import { limited } from "@/lib/rate-limit";
import { z } from "zod";
export async function POST(req: Request) {
  const user = await session();
  const size = Number(req.headers.get("content-length") ?? 0);
  if (size > 4096) return fail(413);
  const raw = await req.text().catch(() => "");
  if (raw.length > 4096) return fail(413);
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    body = null;
  }
  const input = z
    .object({ slug: z.string().regex(/^[a-z0-9-]{1,50}$/) })
    .strict()
    .safeParse(body);
  if (!input.success || req.headers.get("sec-fetch-site") !== "same-origin")
    return fail();
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return fail(403);
    } catch {
      return fail(403);
    }
  }
  if (await limited("checkout:" + user.id, 8, 300_000)) return fail(429);
  if (!ready()) return fail(503);
  try {
    const order = await transaction(
      null,
      async (c) =>
        (
          await c.query(
            "insert into orders(user_id,plan_id,valor_centavos) select $1,id,preco_centavos from plans where slug=$2 and ativo and deleted_at is null returning id,valor_centavos",
            [user.id, input.data.slug],
          )
        ).rows[0],
    );
    if (!order) return fail(404);
    const payment = charge.parse(
      await gateway("create", {
        method: "PIX",
        data: {
          amount: order.valor_centavos,
          expiresIn: 900,
          externalId: order.id,
        },
      }),
    );
    if (payment.amount !== order.valor_centavos || payment.devMode !== mode())
      return fail(502);
    await transaction(null, (c) =>
      c.query("update orders set gateway_id=$1 where id=$2", [
        payment.id,
        order.id,
      ]),
    );
    return Response.json({
      id: order.id,
      qr_code: payment.brCodeBase64,
      code: payment.brCode,
      expires: payment.expiresAt,
    });
  } catch {
    return fail(502);
  }
}
export async function GET(req: Request) {
  const user = await session();
  if (await limited("checkout-get:" + user.id, 60, 60_000)) return fail(429);
  const id = z.uuid().safeParse(new URL(req.url).searchParams.get("id"));
  if (!id.success) return fail();
  const row = await transaction(
    user.id,
    async (c) =>
      (await c.query("select status from orders where id=$1", [id.data]))
        .rows[0],
  ).catch(() => null);
  return row
    ? Response.json(row, { headers: { "Cache-Control": "no-store" } })
    : fail(404);
}
