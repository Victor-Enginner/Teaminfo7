import { NextResponse, type NextRequest } from "next/server";
import { isSensitivePath } from "@/lib/security/bot-signals";

const dev = process.env.NODE_ENV !== "production";
const turnstile = Boolean(
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
    process.env.TURNSTILE_SECRET_KEY,
);

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "frame-src " + (turnstile ? "https://challenges.cloudflare.com" : "'none'"),
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'" +
    (dev ? " 'unsafe-eval'" : "") +
    (turnstile ? " https://challenges.cloudflare.com" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob: https:",
  "connect-src 'self'" + (dev ? " ws: wss:" : ""),
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

function applySecurityHeaders(res: NextResponse, privateArea: boolean) {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-DNS-Prefetch-Control", "off");
  res.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  );
  res.headers.set("Content-Security-Policy", csp);
  if (!dev) {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
  if (privateArea) {
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

const PRIVATE_PREFIXES = [
  "/app",
  "/admin",
  "/checkout",
  "/previa",
  "/entrar",
  "/cadastro",
  "/experimentar",
  "/verificar-email",
  "/api",
];

// Mantém o mesmo host da requisição (127.0.0.1 continua 127.0.0.1).
function requestOrigin(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto =
    req.headers.get("x-forwarded-proto") ||
    (req.nextUrl.protocol === "https:" ? "https" : "http");
  return host ? `${proto}://${host}` : req.nextUrl.origin;
}

// A borda rejeita cookies ausentes ou malformados e garante headers mesmo em redirects 307.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isSensitivePath(pathname)) {
    return applySecurityHeaders(
      new NextResponse("Not found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      }),
      true,
    );
  }

  const privateArea = PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/"),
  );

  const needsSession =
    pathname.startsWith("/app") ||
    pathname.startsWith("/admin") ||
    pathname === "/experimentar" ||
    pathname.startsWith("/experimentar/") ||
    pathname === "/previa" ||
    pathname.startsWith("/previa/") ||
    pathname === "/verificar-email" ||
    pathname.startsWith("/verificar-email/") ||
    (pathname.startsWith("/checkout/") && !pathname.startsWith("/checkout/sucesso"));

  if (needsSession) {
    const token = req.cookies.get("session")?.value;
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      let target = "/entrar";
      if (pathname === "/experimentar" || pathname === "/previa") {
        target = "/entrar?plano=teste";
      } else if (pathname.startsWith("/checkout/")) {
        const slug = pathname.slice("/checkout/".length).split("/")[0];
        if (/^[a-z0-9-]{1,50}$/.test(slug)) {
          target = "/entrar?plano=" + encodeURIComponent(slug);
        }
      }
      return applySecurityHeaders(
        NextResponse.redirect(new URL(target, requestOrigin(req))),
        true,
      );
    }
  }

  return applySecurityHeaders(NextResponse.next(), privateArea);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
