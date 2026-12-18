import { auth } from "@/content/auth";
import { SmokeLogin } from "@/components/ui/smoke-login";
import {
  authenticate,
  getAccess,
  issueEmailVerification,
} from "@/lib/access";
import { clientIp, limited } from "@/lib/rate-limit";
import { verifyChallengeInput } from "@/lib/security/captcha";
import { validateEmailPolicy } from "@/lib/security/email-policy";
import { sendVerificationEmail, canSendVerification } from "@/lib/security/mailer";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

function resolveOrigin(hdrs: Headers) {
  const siteUrl = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  if (siteUrl && /^https?:\/\//.test(siteUrl)) return siteUrl;
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  return host ? `${proto}://${host}` : "https://setebr.netlify.app";
}

export function Form({
  signup = false,
  plan,
  status,
}: {
  signup?: boolean;
  plan?: string;
  status?: string;
}) {
  const slug =
    typeof plan === "string" && /^[a-z0-9-]{1,50}$/.test(plan) ? plan : "";
  const suffix = slug ? "?plano=" + slug : "";
  const path = (signup ? "/cadastro" : "/entrar") + suffix + (slug ? "&" : "?");

  async function send(form: FormData) {
    "use server";
    const parsed = z
      .object({
        email: z.string().trim().max(254).email(),
        password: z.string().min(8).max(256),
      })
      .safeParse({
        email: form.get("email"),
        password: form.get("password"),
      });
    if (!parsed.success) redirect(path + "status=error");

    const hdrs = await headers();
    const ip = clientIp(hdrs);
    const email = parsed.data.email.toLowerCase();

    if (
      (await limited("auth:ip:" + ip, 30, 600_000)) ||
      (await limited("auth:email:" + email, 10, 600_000)) ||
      (signup && (await limited("signup:ip:" + ip, 5, 3_600_000)))
    ) {
      redirect(path + "status=limit");
    }

    if (signup) {
      const captchaOk = await verifyChallengeInput({
        kind: "signup",
        challengeId: String(form.get("challenge_id") ?? ""),
        answer: String(form.get("captcha_answer") ?? ""),
        powNonce: String(form.get("pow_nonce") ?? ""),
        honeypot: String(form.get("website") ?? ""),
        turnstileToken: String(form.get("cf_turnstile_response") ?? ""),
        ip,
      }).catch(() => false);
      if (!captchaOk) redirect(path + "status=captcha");

      const policy = await validateEmailPolicy(email, { checkMx: true });
      if (!policy.ok) redirect(path + "status=email_blocked");
    }

    const authResult = await authenticate(
      signup,
      email,
      parsed.data.password,
    ).catch(() => undefined);

    if (authResult === undefined) redirect(path + "status=offline");
    if (!authResult) redirect(path + "status=error");

    if (signup) {
      if (canSendVerification()) {
        const token = await issueEmailVerification(authResult.id, email);
        const verifyUrl =
          resolveOrigin(hdrs) +
          "/verificar-email/confirmar?token=" +
          token +
          (slug ? "&plano=" + encodeURIComponent(slug) : "");
        const sent = await sendVerificationEmail(email, verifyUrl);
        const verifyBase =
          "/verificar-email" + (slug ? "?plano=" + slug + "&" : "?");
        if (!sent.ok) redirect(verifyBase + "erro=mail_offline");
        redirect(verifyBase + "status=confirm");
      }
    }

    if (slug === "teste") {
      if (!authResult.emailVerified) {
        redirect("/verificar-email?plano=teste&status=verify_needed");
      }
      redirect("/experimentar");
    }
    if (slug) redirect("/checkout/" + slug);
    redirect(
      (await getAccess()) ? "/app" : signup ? "/planos" : "/planos?expirado=1",
    );
  }

  return (
    <SmokeLogin
      signup={signup}
      action={send}
      trial={slug === "teste"}
      suffix={suffix}
    >
      {status && Object.hasOwn(auth.messages, status) && (
        <p role="status">
          {auth.messages[status as keyof typeof auth.messages]}
        </p>
      )}
    </SmokeLogin>
  );
}
