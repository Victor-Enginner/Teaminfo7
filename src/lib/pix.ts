import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { pix } from "@/content/pix";
const id = z.string().min(1).max(180);
export const charge = z.object({
  id,
  brCode: z.string().min(1),
  brCodeBase64: z.string().startsWith("data:image/png;base64,"),
  expiresAt: z.string().datetime(),
  amount: z.number().int(),
  devMode: z.boolean(),
});
export const paid = z.object({
  event: z.literal("transparent.completed"),
  apiVersion: z.literal(2),
  devMode: z.boolean(),
  data: z.object({
    transparent: z.object({
      id,
      status: z.literal("PAID"),
      amount: z.number().int().positive(),
      paidAmount: z.number().nullable().optional(),
    }),
  }),
});
export const mode = () => process.env.ABACATEPAY_MODE === "test";
export function ready() {
  return Boolean(
    ["test", "live"].includes(process.env.ABACATEPAY_MODE ?? "") &&
      process.env.ABACATEPAY_API_KEY &&
      process.env.ABACATEPAY_WEBHOOK_SECRET &&
      process.env.ABACATEPAY_PUBLIC_KEY,
  );
}
function same(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}
export function valid(raw: Buffer, secret: string, signature: string) {
  return (
    ready() &&
    same(secret, process.env.ABACATEPAY_WEBHOOK_SECRET!) &&
    same(
      createHmac("sha256", process.env.ABACATEPAY_PUBLIC_KEY!)
        .update(raw)
        .digest("base64"),
      signature,
    )
  );
}
export async function gateway(path: string, body?: object) {
  const response = await fetch(
    "https://api.abacatepay.com/v2/transparents/" + path,
    {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + process.env.ABACATEPAY_API_KEY,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!response.ok) throw Error(pix.error);
  return (await response.json()).data;
}
export const fail = (status = 400) =>
  Response.json(
    { error: pix.error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
