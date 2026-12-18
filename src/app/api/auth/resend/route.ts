import { authSubmission, redirect } from "../submission";
import { clientIp, limited } from "@/lib/rate-limit";
import { issueEmailVerification, session } from "@/lib/access";
import { verifyChallengeInput } from "@/lib/security/captcha";
import {
  extractDomain,
  isDisallowedEmailDomain,
} from "@/lib/security/email-policy";
import { sendVerificationEmail } from "@/lib/security/mailer";
export async function POST(request: Request) {
  const submission = authSubmission(request);
  if (!submission) return new Response(null, { status: 403 });
  const { origin, slug } = submission;
  const form = await request.formData().catch(() => null);
  if (!form) return new Response(null, { status: 400 });
  const activeUser = await session();
  const activeEmail = activeUser.email;
  if (!activeEmail) return redirect("/planos");
  const hdrs = request.headers;
  const ip = clientIp(hdrs);
  const back = "/verificar-email" + (slug ? "?plano=" + slug + "&" : "?");

  if (isDisallowedEmailDomain(extractDomain(activeEmail))) {
    return redirect(back + "erro=email_blocked");
  }

  if (
    (await limited("verify-resend:ip:" + ip, 5, 900_000)) ||
    (await limited("verify-resend:user:" + activeUser.id, 3, 900_000))
  ) {
    return redirect(back + "erro=limit");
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
  if (!captchaOk) return redirect(back + "erro=captcha");

  const token = await issueEmailVerification(activeUser.id, activeEmail);
  const verifyUrl =
    origin +
    "/verificar-email/confirmar?token=" +
    token +
    (slug ? "&plano=" + encodeURIComponent(slug) : "");

  const sent = await sendVerificationEmail(activeEmail, verifyUrl);
  if (!sent.ok) return redirect(back + "erro=mail_offline");
  return redirect(back + "status=verify_sent");
}
