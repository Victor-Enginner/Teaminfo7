import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { MailCheck } from "lucide-react";
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { Ripple } from "@/components/ui/material-design-3-ripple";
import { CaptchaField } from "@/components/auth/captcha";
import { auth } from "@/content/auth";
import { issueEmailVerification, session, ensureEmailVerified } from "@/lib/access";
import { clientIp, limited } from "@/lib/rate-limit";
import { verifyChallengeInput } from "@/lib/security/captcha";
import { extractDomain, isDisallowedEmailDomain } from "@/lib/security/email-policy";
import { sendVerificationEmail } from "@/lib/security/mailer";

function resolveOrigin(hdrs: Headers) {
  const siteUrl = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  if (siteUrl && /^https?:\/\//.test(siteUrl)) return siteUrl;
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  return host ? `${proto}://${host}` : "https://setebr.netlify.app";
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ plano?: string; status?: string; erro?: string }>;
}) {
  const user = await session();
  const { plano, status, erro } = await searchParams;
  const slug =
    typeof plano === "string" && /^[a-z0-9-]{1,50}$/.test(plano) ? plano : "";
  const suffix = slug ? "?plano=" + slug : "";

  if (await ensureEmailVerified(user)) {
    if (slug === "teste") redirect("/experimentar");
    if (slug) redirect("/checkout/" + slug);
    redirect("/planos");
  }

  async function resend(form: FormData) {
    "use server";
    const activeUser = await session();
    const activeEmail = activeUser.email;
    if (!activeEmail) redirect("/planos");
    const hdrs = await headers();
    const ip = clientIp(hdrs);
    const back = "/verificar-email" + (slug ? "?plano=" + slug + "&" : "?");

    if (isDisallowedEmailDomain(extractDomain(activeEmail))) {
      redirect(back + "erro=email_blocked");
    }

    if (
      (await limited("verify-resend:ip:" + ip, 5, 900_000)) ||
      (await limited("verify-resend:user:" + activeUser.id, 3, 900_000))
    ) {
      redirect(back + "erro=limit");
    }

    const captchaOk = await verifyChallengeInput({
      kind: "resend",
      challengeId: String(form.get("challenge_id") ?? ""),
      answer: String(form.get("captcha_answer") ?? ""),
      powNonce: String(form.get("pow_nonce") ?? ""),
      honeypot: String(form.get("website") ?? ""),
      turnstileToken: String(form.get("cf_turnstile_response") ?? ""),
      ip,
    });
    if (!captchaOk) redirect(back + "erro=captcha");

    const token = await issueEmailVerification(activeUser.id, activeEmail);
    const verifyUrl =
      resolveOrigin(hdrs) +
      "/verificar-email/confirmar?token=" +
      token +
      (slug ? "&plano=" + encodeURIComponent(slug) : "");

    const sent = await sendVerificationEmail(activeEmail, verifyUrl);
    if (!sent.ok) redirect(back + "erro=mail_offline");
    redirect(back + "status=verify_sent");
  }

  const noticeKey = erro || status;
  const notice =
    noticeKey && Object.hasOwn(auth.messages, noticeKey)
      ? auth.messages[noticeKey as keyof typeof auth.messages]
      : null;

  return (
    <main className="gate">
      <form action={resend}>
        <small>{user.email ?? user.username}</small>
        <MailCheck size={64} />
        <h1>{auth.verifyTitle}</h1>
        <p>{auth.verifyLead}</p>
        {notice && <p role="status">{notice}</p>}
        <CaptchaField kind="resend" />
        <button className="action glass-control" type="submit">
          <GlassLens />
          <Ripple>{auth.verifyResend}</Ripple>
        </button>
        <div className="verify-links">
          <Link href={slug === "teste" ? "/experimentar" : "/planos" + suffix}>
            {auth.verifyCheck}
          </Link>
          <Link href="/planos">{auth.verifyBack}</Link>
        </div>
      </form>
    </main>
  );
}
