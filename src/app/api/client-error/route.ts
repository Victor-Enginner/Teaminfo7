import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

const bodySchema = z.object({
  message: z.string().max(600).optional(),
  digest: z.string().max(120).optional(),
  path: z.string().max(300).optional(),
  ua: z.string().max(300).optional(),
});

// Registra falhas do cliente no log da função para diagnóstico.
export async function POST(req: NextRequest) {
  let data: z.infer<typeof bodySchema>;
  try {
    data = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400, headers: HEADERS });
  }
  const clean = (value: string | undefined) =>
    (value ?? "").replace(/[\r\n\t]+/g, " ").slice(0, 500);
  console.error(
    "[SETE-CLIENT]",
    JSON.stringify({
      message: clean(data.message),
      digest: clean(data.digest),
      path: clean(data.path),
      ua: clean(data.ua || req.headers.get("user-agent") || ""),
      at: new Date().toISOString(),
    }),
  );
  return NextResponse.json({ ok: true }, { headers: HEADERS });
}
