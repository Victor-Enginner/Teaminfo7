import { NextResponse, type NextRequest } from "next/server";
import { consumeEmailVerification } from "@/lib/access";
import { clientIp, limited } from "@/lib/rate-limit";

function requestOrigin(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto =
    req.headers.get("x-forwarded-proto") ||
    (req.nextUrl.protocol === "https:" ? "https" : "http");
  return host ? `${proto}://${host}` : req.nextUrl.origin;
}

export async function GET(req: NextRequest) {
  const ip = clientIp(req.headers);
  const origin = requestOrigin(req);
  if (await limited("verify-confirm:ip:" + ip, 25, 600_000)) {
    return NextResponse.redirect(
      new URL("/verificar-email?erro=limit", origin),
    );
  }

  const token = req.nextUrl.searchParams.get("token") ?? "";
  const rawPlan = req.nextUrl.searchParams.get("plano") ?? "";
  const slug = /^[a-z0-9-]{1,50}$/.test(rawPlan) ? rawPlan : "";

  const userId = await consumeEmailVerification(token).catch(() => null);
  if (!userId) {
    return NextResponse.redirect(
      new URL(
        "/verificar-email?erro=verify_invalid" +
          (slug ? "&plano=" + encodeURIComponent(slug) : ""),
        origin,
      ),
    );
  }

  if (slug === "teste") {
    return NextResponse.redirect(new URL("/experimentar", origin));
  }
  if (slug) {
    return NextResponse.redirect(new URL("/checkout/" + slug, origin));
  }
  return NextResponse.redirect(new URL("/planos", origin));
}
