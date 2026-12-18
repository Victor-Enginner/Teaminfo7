import "server-only";
import { canExposeTestCode } from "./captcha";

const testOutbox = new Map<string, { url: string; createdAt: number }>();
const testResetOutbox = new Map<string, { url: string; createdAt: number }>();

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

/** O remetente Resend só entrega a qualquer destinatário se o domínio for verificado. */
function hasVerifiedSender() {
  const from = process.env.EMAIL_FROM?.trim();
  return Boolean(
    process.env.RESEND_API_KEY && from && !/@resend\.dev$/i.test(from.replace(/^.*<|>$/g, "")),
  );
}

/** Há como entregar o link de confirmação (remetente verificado ou caixa de teste E2E). */
export function canSendVerification() {
  return hasVerifiedSender() || testOutboxEnabled();
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch,
  );
}

/** Aviso interno ao dono do site. Sem domínio verificado, o Resend só entrega neste endereço. */
export async function notifyOwnerNewSignup(info: {
  username: string;
  email: string | null;
  plan?: string | null;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const to = process.env.OWNER_NOTIFY_EMAIL?.trim() || "vassoraerodo1@gmail.com";
  const from = process.env.EMAIL_FROM?.trim() || "onboarding@resend.dev";
  const plan = info.plan ? `Plano: ${info.plan}` : "Sem plano selecionado";
  const text = [
    "Novo cadastro no SETE.",
    "",
    `Usuário: ${info.username}`,
    `E-mail: ${info.email || "(não informado)"}`,
    plan,
    `Data: ${new Date().toISOString()}`,
  ].join("\n");
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `SETE · Novo cadastro: ${info.username}`,
        text,
        html: `<div style="font-family:Arial,sans-serif;background:#0a0a0c;color:#ededed;padding:24px;border:1px solid #1f1f26;max-width:520px">
          <h2 style="margin:0 0 12px;color:#45ff9c">SETE · Novo cadastro</h2>
          <p style="line-height:1.6;color:#d0d0d6"><strong>Usuário:</strong> ${escapeHtml(info.username)}<br><strong>E-mail:</strong> ${escapeHtml(info.email || "(não informado)")}<br><strong>${escapeHtml(plan)}</strong></p>
          <p style="font-size:12px;color:#7a7a85">${escapeHtml(new Date().toISOString())}</p>
        </div>`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // Falha no aviso não deve bloquear o cadastro.
  }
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

export function popTestResetUrl(
  email: string,
  testSecretHeader: string | null,
) {
  if (!canExposeTestCode(testSecretHeader)) return null;
  const entry = testResetOutbox.get(email.trim().toLowerCase());
  if (!entry) return null;
  testResetOutbox.delete(email.trim().toLowerCase());
  return entry.url;
}

/** Envia o link de redefinição. Sem domínio verificado, entrega só na caixa do dono. */
export async function sendPasswordResetEmail(
  accountEmail: string,
  resetUrl: string,
): Promise<{ ok: boolean; reason?: "unconfigured" | "provider" }> {
  const account = accountEmail.trim().toLowerCase();
  if (testOutboxEnabled()) {
    testResetOutbox.set(account, { url: resetUrl, createdAt: Date.now() });
    return { ok: true };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "unconfigured" };

  const from = process.env.EMAIL_FROM?.trim() || "SETE <onboarding@resend.dev>";
  const owner = process.env.OWNER_NOTIFY_EMAIL?.trim() || "vassoraerodo1@gmail.com";
  const redirected = !hasVerifiedSender();
  const to = redirected ? owner : account;
  const note = redirected
    ? `Aviso: o domínio de envio ainda não foi verificado, então o link chegou nesta caixa (${owner}). Pedido para a conta: ${account}.`
    : "";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `SETE · Redefinir senha (${account})`,
        text: [
          `Recebemos um pedido para redefinir a senha da conta ${account} no SETE.`,
          note,
          "",
          "Acesse o link abaixo (válido por 30 minutos e de uso único):",
          resetUrl,
          "",
          "Se não foi você, ignore esta mensagem. Sua senha continua a mesma.",
        ]
          .filter(Boolean)
          .join("\n"),
        html: `<div style="font-family:Arial,sans-serif;background:#0a0a0c;color:#ededed;padding:24px;border:1px solid #1f1f26;max-width:520px">
          <h2 style="margin:0 0 12px;color:#45ff9c">SETE · Redefinir senha</h2>
          <p style="line-height:1.5;color:#d0d0d6">Recebemos um pedido para redefinir a senha da conta <strong>${escapeHtml(account)}</strong>. O link vale por 30 minutos e só pode ser usado uma vez.</p>
          ${redirected ? `<p style="line-height:1.5;color:#ffb86b;font-size:13px">${escapeHtml(note)}</p>` : ""}
          <p style="margin:24px 0"><a href="${resetUrl}" style="display:inline-block;background:#45ff9c;color:#080909;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px">Criar nova senha</a></p>
          <p style="font-size:12px;color:#7a7a85">Se não foi você, ignore este e-mail. Sua senha continua a mesma.</p>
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
