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
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Content-Security-Policy", value: csp },
];
if (!dev) {
  securityHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  });
}
export default {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  outputFileTracingIncludes: { "/api/app/intro": ["./private/intro.mp4"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source:
          "/:area(api|app|admin|checkout|previa|entrar|cadastro|experimentar|verificar-email)/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
  distDir: process.env.SETE_DIST || ".next",
  compiler: { styledComponents: true },
  devIndicators: false,
  experimental: { cpus: 2, serverActions: { bodySizeLimit: "4mb" } },
};
