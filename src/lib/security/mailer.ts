import "server-only";
import { canExposeTestCode } from "./captcha";

const testOutbox = new Map<string, { url: string; createdAt: number }>();

export function isMailerConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

function testOutboxEnabled() {
  return Boolean(
    process.env.SETE_TEST_SECRET &&
      process.env.NETLIFY !== "true" &&
      process.env.CONTEXT !== "production" &&
      !process.env.RESEND_API_KEY,
  );
}

/** Há como entregar o link de confirmação (Resend ou caixa de teste E2E). */
export function canSendVerification() {
  return isMailerConfigured() || testOutboxEnabled();
}

export function popTestVerificationUrl(
  email: string,
  testSecretHeader: string | null,
) {
  if (!canExposeTestCode(testSecretHeader)) return null;
  const entry = testOutbox.get(email.trim().toLowerCase());
  if (!entry) return null;
  testOutbox.delete(email.trim().toLowerCase());
  return entry.url;
}

export async function sendVerificationEmail(
  toEmail: string,
  verifyUrl: string,
): Promise<{ ok: boolean; reason?: "unconfigured" | "provider" }> {
  // Em testes E2E locais com segredo efêmero de teste, registra na caixa de saída de teste.
  if (testOutboxEnabled()) {
    testOutbox.set(toEmail.trim().toLowerCase(), {
      url: verifyUrl,
      createdAt: Date.now(),
    });
    return { ok: true };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: "unconfigured" };
  }

  const from = process.env.EMAIL_FROM || "SETE <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject: "Confirme seu e-mail para ativar seu acesso no SETE",
        text: [
          "Confirme seu endereço de e-mail para validar sua conta no SETE.",
          "",
          "Acesse o link abaixo (válido por 30 minutos):",
          verifyUrl,
          "",
          "Se você não solicitou este cadastro, ignore esta mensagem.",
        ].join("\n"),
        html: `<div style="font-family:Arial,sans-serif;background:#0a0a0c;color:#ededed;padding:24px;border:1px solid #1f1f26;max-width:520px">
          <h2 style="margin:0 0 12px;color:#45ff9c">SETE · Confirmação de e-mail</h2>
          <p style="line-height:1.5;color:#d0d0d6">Clique no botão abaixo para confirmar seu e-mail e liberar a ativação do seu acesso. O link expira em 30 minutos.</p>
          <p style="margin:24px 0"><a href="${verifyUrl}" style="display:inline-block;background:#45ff9c;color:#080909;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px">Confirmar e-mail</a></p>
          <p style="font-size:12px;color:#7a7a85">Se não foi você quem criou esta conta, basta ignorar este e-mail.</p>
        </div>`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { ok: false, reason: "provider" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "provider" };
  }
}
