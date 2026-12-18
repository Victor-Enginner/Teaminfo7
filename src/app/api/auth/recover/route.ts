import { authSubmission, redirect } from "../submission";
import { clientIp, limited } from "@/lib/rate-limit";
import { issuePasswordReset } from "@/lib/access";
import { verifyChallengeInput } from "@/lib/security/captcha";
import {
  canSendVerification,
  sendPasswordResetEmail,
} from "@/lib/security/mailer";
import { z } from "zod";
export async function POST(request: Request) {
  const submission = authSubmission(request);
  if (!submission) return new Response(null, { status: 403 });
  const { origin } = submission;
  const form = await request.formData().catch(() => null);
  if (!form) return new Response(null, { status: 400 });
  const parsed = z
    .object({ email: z.string().trim().toLowerCase().max(254).email() })
    .safeParse({ email: form.get("email") ?? "" });
  if (!parsed.success) return redirect("/recuperar-senha?status=error");
  const email = parsed.data.email;

  const hdrs = request.headers;
  const ip = clientIp(hdrs);
  if (
    (await limited("reset:ip:" + ip, 10, 900_000)) ||
    (await limited("reset:email:" + email, 5, 900_000))
  ) {
    return redirect("/recuperar-senha?status=limit");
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
  if (!captchaOk) return redirect("/recuperar-senha?status=captcha");

  if (!canSendVerification())
    return redirect("/recuperar-senha?status=reset_send_failed");
  const issued = await issuePasswordReset(email).catch(() => null);
  if (!issued) {
    // Resposta genérica: não revela se o e-mail tem conta.
    return redirect("/recuperar-senha?status=reset_sent");
  }

  const resetUrl =
    origin + "/redefinir-senha?token=" + encodeURIComponent(issued.token);
  const sent = await sendPasswordResetEmail(issued.email, resetUrl);
  if (!sent.ok) console.error("Falha na entrega da recuperação", sent.reason);
  return redirect("/recuperar-senha?status=reset_sent");
}
