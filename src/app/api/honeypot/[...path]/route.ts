import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

type HoneypotParams = { params: Promise<{ path: string[] }> };

// URL sem função publica: qualquer 200 confirma algo ao scanner. Retorna 404
// idêntico a um recurso inexistente e registra um evento só para observabilidade.
// Não loga IP bruto por padrão (minimização/LGPD); se precisar de investigação,
// faça isso em store dedicado com retenção curta e base legal.
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex").slice(0, 16);

const deny = () =>
  new NextResponse("Not found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });

async function hit(req: NextRequest, { params }: HoneypotParams) {
  const { path } = await params;
  const userAgent = req.headers.get("user-agent") ?? "";

  console.warn(
    JSON.stringify({
      event: "honeypot.hit",
      path: `/${path.join("/")}`,
      userAgentSha256_16: digest(userAgent),
    }),
  );

  return deny();
}

export function GET(req: NextRequest, context: HoneypotParams) {
  return hit(req, context);
}

export function POST(req: NextRequest, context: HoneypotParams) {
  return hit(req, context);
}