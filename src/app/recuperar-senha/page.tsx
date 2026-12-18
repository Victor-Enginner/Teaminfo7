import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { KeyRound } from "lucide-react";
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { Ripple } from "@/components/ui/material-design-3-ripple";
import { CaptchaField } from "@/components/auth/captcha";
import { auth } from "@/content/auth";
import { issuePasswordReset } from "@/lib/access";
import { clientIp, limited } from "@/lib/rate-limit";
import { verifyChallengeInput } from "@/lib/security/captcha";
import { sendPasswordResetEmail } from "@/lib/security/mailer";
import { z } from "zod";

function resolveOrigin(hdrs: Headers) {
  const siteUrl = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  if (siteUrl && /^https?:\/\//.test(siteUrl)) return siteUrl;
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  return host ? `${proto}://${host}` : "https://setebr.netlify.app";
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const noticeKey = status ? String(status) : "";
  const notice =
    noticeKey && Object.hasOwn(auth.messages, noticeKey)
      ? auth.messages[noticeKey as keyof typeof auth.messages]
      : null;

  async function request(form: FormData) {
    "use server";
    const parsed = z
      .object({ email: z.string().trim().toLowerCase().max(254).email() })
      .safeParse({ email: form.get("email") ?? "" });
    if (!parsed.success) redirect("/recuperar-senha?status=error");
    const email = parsed.data.email;

    const hdrs = await headers();
    const ip = clientIp(hdrs);
    if (
      (await limited("reset:ip:" + ip, 10, 900_000)) ||
      (await limited("reset:email:" + email, 5, 900_000))
    ) {
      redirect("/recuperar-senha?status=limit");
    }

    const captchaOk = await verifyChallengeInput({
      kind: "resend",
      challengeId: String(form.get("challenge_id") ?? ""),
      answer: String(form.get("captcha_answer") ?? ""),
      powNonce: String(form.get("pow_nonce") ?? ""),
      honeypot: String(form.get("website") ?? ""),
      turnstileToken: String(form.get("cf_turnstile_response") ?? ""),
      ip,
    }).catch(() => false);
    if (!captchaOk) redirect("/recuperar-senha?status=captcha");

    const issued = await issuePasswordReset(email).catch(() => null);
    if (!issued) {
      // Resposta genérica: não revela se o e-mail tem conta.
      redirect("/recuperar-senha?status=reset_sent");
    }

    const resetUrl =
      resolveOrigin(hdrs) +
      "/redefinir-senha?token=" +
      encodeURIComponent(issued.token);
    const sent = await sendPasswordResetEmail(issued.email, resetUrl);
    if (!sent.ok) redirect("/recuperar-senha?status=reset_send_failed");
    redirect("/recuperar-senha?status=reset_sent");
  }

  return (
    <main className="gate">
      <form action={request}>
        <Link href="/entrar" className="auth-back">
          {auth.resetBack}
        </Link>
        <KeyRound size={48} />
        <h1>{auth.resetTitle}</h1>
        <p>{auth.resetLead}</p>
        {notice && <p role="status">{notice}</p>}
        <label>
          {auth.email}
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <CaptchaField kind="resend" />
        <button className="action glass-control" type="submit">
          <GlassLens />
          <Ripple>{auth.resetRequest}</Ripple>
        </button>
        <div className="verify-links">
          <Link href="/entrar">{auth.resetBack}</Link>
        </div>
      </form>
    </main>
  );
}
