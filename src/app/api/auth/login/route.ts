import { authenticate } from "@/lib/access";
import { clientIp, limited } from "@/lib/rate-limit";
import { z } from "zod";

const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(8).max(256),
});

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const expected =
    process.env.NETLIFY === "true"
      ? new URL(process.env.SITE_URL || "https://setebr.netlify.app").origin
      : new URL(req.url).origin;
  if (!origin || expected !== origin) {
    return new Response(null, { status: 403 });
  }
  const plan = new URL(req.url).searchParams.get("plano") || "";
  const slug = /^[a-z0-9-]{1,50}$/.test(plan) ? plan : "";
  const go = (location: string) =>
    new Response(null, {
      status: 303,
      headers: { Location: location, "Cache-Control": "no-store" },
    });
  const fail = (status: string) =>
    go("/entrar?" + (slug ? "plano=" + slug + "&" : "") + "status=" + status);
  if (
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  )
    return fail("error");
  const form = await req.formData().catch(() => null);
  const parsed = credentials.safeParse({
    email: form?.get("email"),
    password: form?.get("password"),
  });
  if (!parsed.success) return fail("error");
  const { email, password } = parsed.data;
  try {
    if (
      (await limited("auth:ip:" + clientIp(req.headers), 30, 600_000)) ||
      (await limited("auth:email:" + email, 10, 600_000))
    )
      return fail("limit");
    const user = await authenticate(false, { email }, password);
    if (!user) return fail("error");
    if (slug === "teste")
      return go(
        user.emailVerified
          ? "/experimentar"
          : "/verificar-email?plano=teste&status=verify_needed",
      );
    if (slug) return go("/checkout/" + slug);
    return go("/app");
  } catch {
    console.error("Falha ao processar login");
    return fail("offline");
  }
}
