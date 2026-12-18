import { NextResponse, type NextRequest } from "next/server";
import { clientIp, limited } from "@/lib/rate-limit";
import { createChallenge } from "@/lib/security/captcha";
import { popTestResetUrl, popTestVerificationUrl } from "@/lib/security/mailer";

const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function GET(req: NextRequest) {
  const ip = clientIp(req.headers);
  if (await limited("challenge:ip:" + ip, 40, 300_000)) {
    return NextResponse.json(
      { error: "Muitas solicitações. Aguarde alguns minutos." },
      { status: 429, headers: HEADERS },
    );
  }

  const testSecret = req.headers.get("x-sete-test-secret");
  const testEmail = req.nextUrl.searchParams.get("test_verify_email");
  if (testEmail) {
    const url = popTestVerificationUrl(testEmail, testSecret);
    if (!url) {
      return NextResponse.json({ error: "Não encontrado." }, { status: 404, headers: HEADERS });
    }
    return NextResponse.json({ url }, { headers: HEADERS });
  }

  const testResetEmail = req.nextUrl.searchParams.get("test_reset_email");
  if (testResetEmail) {
    const url = popTestResetUrl(testResetEmail, testSecret);
    if (!url) {
      return NextResponse.json({ error: "Não encontrado." }, { status: 404, headers: HEADERS });
    }
    return NextResponse.json({ url }, { headers: HEADERS });
  }

  const rawKind = req.nextUrl.searchParams.get("kind");
  const kind =
    rawKind === "capture" || rawKind === "resend" ? rawKind : "signup";

  try {
    const challenge = await createChallenge(kind, ip, testSecret);
    return NextResponse.json(challenge, { headers: HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Desafio indisponível no momento." },
      { status: 503, headers: HEADERS },
    );
  }
}
