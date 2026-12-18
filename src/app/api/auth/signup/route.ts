import { authSubmission, redirect } from "../submission";
import { clientIp, limited } from "@/lib/rate-limit";
import { authenticate, issueEmailVerification } from "@/lib/access";
import { verifyChallengeInput } from "@/lib/security/captcha";
import { validateEmailPolicy } from "@/lib/security/email-policy";
import {
  sendVerificationEmail,
  canSendVerification,
  notifyOwnerNewSignup,
} from "@/lib/security/mailer";
import { z } from "zod";
export async function POST(request: Request) {
  const submission = authSubmission(request);
  if (!submission) return new Response(null, { status: 403 });
  const { origin, slug } = submission;
  const form = await request.formData().catch(() => null);
  if (!form) return new Response(null, { status: 400 });
  const path = "/cadastro" + (slug ? "?plano=" + slug + "&" : "?");
  const parsed = z
    .object({
      email: z.string().trim().max(254).email().or(z.literal("")).optional(),
      username: z
        .string()
        .trim()
        .regex(/^[a-zA-Z0-9_.-]{3,32}$/)
        .or(z.literal(""))
        .optional(),
      password: z.string().min(8).max(256),
    })
    .safeParse({
      email: form.get("email") ?? "",
      username: form.get("username") ?? "",
      password: form.get("password"),
    });
  if (!parsed.success) return redirect(path + "status=error");

  const hdrs = request.headers;
  const ip = clientIp(hdrs);
  const email = (parsed.data.email ?? "").toLowerCase();
  const username = (parsed.data.username ?? "").toLowerCase();
  // Cadastro exige usuário e e-mail; login exige e-mail.
  if (!username || !email) return redirect(path + "status=error");
  const subject = email;

  if (
    (await limited("auth:ip:" + ip, 30, 600_000)) ||
    (await limited("auth:email:" + subject, 10, 600_000)) ||
    (await limited("signup:ip:" + ip, 5, 3_600_000))
  ) {
    return redirect(path + "status=limit");
  }

  {
    const captchaOk = await verifyChallengeInput({
      kind: "signup",
      challengeId: String(form.get("challenge_id") ?? ""),
      answer: String(form.get("captcha_answer") ?? ""),
      powNonce: String(form.get("pow_nonce") ?? ""),
      honeypot: String(form.get("website") ?? ""),
      turnstileToken: String(form.get("cf_turnstile_response") ?? ""),
      ip,
    }).catch(() => false);
    if (!captchaOk) return redirect(path + "status=captcha");

    if (email) {
      const policy = await validateEmailPolicy(email, { checkMx: true });
      if (!policy.ok) return redirect(path + "status=email_blocked");
    }
  }

  const authResult = await authenticate(
    true,
    { username, email },
    parsed.data.password,
  ).catch(() => undefined);

  if (authResult === undefined) return redirect(path + "status=offline");
  if (!authResult) return redirect(path + "status=error");

  {
    await notifyOwnerNewSignup({
      username,
      email: email || null,
      plan: slug || null,
    });
  }

  if (!authResult.emailVerified && email) {
    if (canSendVerification()) {
      const token = await issueEmailVerification(authResult.id, email);
      const verifyUrl =
        origin +
        "/verificar-email/confirmar?token=" +
        token +
        (slug ? "&plano=" + encodeURIComponent(slug) : "");
      const sent = await sendVerificationEmail(email, verifyUrl);
      const verifyBase =
        "/verificar-email" + (slug ? "?plano=" + slug + "&" : "?");
      if (!sent.ok) return redirect(verifyBase + "erro=mail_offline");
      return redirect(verifyBase + "status=confirm");
    }
  }

  if (slug === "teste") {
    if (!authResult.emailVerified) {
      return redirect("/verificar-email?plano=teste&status=verify_needed");
    }
    return redirect("/experimentar");
  }
  if (slug) return redirect("/checkout/" + slug);
  return redirect("/app");
}
