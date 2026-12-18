import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { canExposeTestCode } from "./captcha";

const testOutbox = new Map<string, { url: string; createdAt: number }>();
const testResetOutbox = new Map<string, { url: string; createdAt: number }>();

function googleMailer() {
  const url = process.env.SETE_GOOGLE_MAIL_URL?.trim();
  const key = process.env.SETE_GOOGLE_MAIL_KEY?.trim();
  if (!url || !key || !/^[a-f0-9]{64}$/.test(key)) return;
  if (
    !/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(
      url,
    )
  )
    return;
  return { url, key };
}

function brevoSender() {
  const email = process.env.BREVO_SENDER_EMAIL?.trim();
  return process.env.BREVO_API_KEY?.trim() && email ? email : undefined;
}

async function deliver(message: {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html: string;
}) {
  const google = googleMailer();
  if (google) {
    const { subject, text, html } = message;
    const payload = JSON.stringify({
      id: randomUUID(),
      issued: Date.now(),
      to: message.to[0],
      subject,
      text,
      html,
    });
    const signature = createHmac("sha256", google.key)
      .update(payload)
      .digest("hex");
    const signal = AbortSignal.timeout(12000);
    let result = await fetch(google.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payload, signature }),
      redirect: "manual",
      cache: "no-store",
      signal,
    });
    const location = result.headers.get("location");
    if (
      [302, 303].includes(result.status) &&
      location &&
      new URL(location).origin === "https://script.googleusercontent.com"
    ) {
      result = await fetch(location, {
        redirect: "error",
        cache: "no-store",
        signal,
      });
    }
    const ok = result.ok && (await result.text()) === "sent";
    if (!ok) console.error("Falha no envio pelo Google", result.status);
    return { ok };
  }
  const sender = brevoSender();
  const url = sender
    ? "https://api.brevo.com/v3/smtp/email"
    : "https://api.resend.com/emails";
  const headers = new Headers({ "Content-Type": "application/json" });
  if (sender) headers.set("api-key", process.env.BREVO_API_KEY!.trim());
  else headers.set("Authorization", "Bearer " + process.env.RESEND_API_KEY);
  const body = sender
    ? {
        sender: { name: "SETE", email: sender },
        to: message.to.map((email) => ({ email })),
        subject: message.subject,
        textContent: message.text,
        htmlContent: message.html,
      }
    : message;
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) console.error("Falha no envio de e-mail", response.status);
  return response;
}

export function isMailerConfigured() {
  return Boolean(googleMailer() || brevoSender() || process.env.RESEND_API_KEY);
}

function testOutboxEnabled() {
  return Boolean(
    process.env.SETE_TEST_SECRET &&
    process.env.NETLIFY !== "true" &&
    process.env.CONTEXT !== "production" &&
    !isMailerConfigured(),
  );
}

/** O remetente Resend só entrega a qualquer destinatário se o domínio for verificado. */
function hasVerifiedSender() {
  if (googleMailer() || brevoSender()) return true;
  const from = process.env.EMAIL_FROM?.trim();
  return Boolean(
    process.env.RESEND_API_KEY &&
    from &&
    !/@resend\.dev$/i.test(from.replace(/^.*<|>$/g, "")),
  );
}

/** Há como entregar o link de confirmação (remetente verificado ou caixa de teste E2E). */
export function canSendVerification() {
  return hasVerifiedSender() || testOutboxEnabled();
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ] ?? ch,
  );
}

/** Aviso interno ao dono do site. Sem domínio verificado, o Resend só entrega neste endereço. */
export async function notifyOwnerNewSignup(info: {
  username: string;
  email: string | null;
  plan?: string | null;
}): Promise<void> {
  if (!isMailerConfigured()) return;
  const to =
    process.env.OWNER_NOTIFY_EMAIL?.trim() || "vassoraerodo1@gmail.com";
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
    await deliver({
      from,
      to: [to],
      subject: `SETE · Novo cadastro: ${info.username}`,
      text,
      html: `<div style="font-family:Arial,sans-serif;background:#0a0a0c;color:#ededed;padding:24px;border:1px solid #1f1f26;max-width:520px">
          <h2 style="margin:0 0 12px;color:#45ff9c">SETE · Novo cadastro</h2>
          <p style="line-height:1.6;color:#d0d0d6"><strong>Usuário:</strong> ${escapeHtml(info.username)}<br><strong>E-mail:</strong> ${escapeHtml(info.email || "(não informado)")}<br><strong>${escapeHtml(plan)}</strong></p>
          <p style="font-size:12px;color:#7a7a85">${escapeHtml(new Date().toISOString())}</p>
        </div>`,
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

/** Envia o link de redefinição. O link só pode ir para o endereço cadastrado. */
export async function sendPasswordResetEmail(
  accountEmail: string,
  resetUrl: string,
): Promise<{ ok: boolean; reason?: "unconfigured" | "provider" }> {
  const account = accountEmail.trim().toLowerCase();
  if (testOutboxEnabled()) {
    testResetOutbox.set(account, { url: resetUrl, createdAt: Date.now() });
    return { ok: true };
  }

  if (!hasVerifiedSender()) return { ok: false, reason: "unconfigured" };
  const from = brevoSender() || process.env.EMAIL_FROM?.trim() || "";
  const to = account;

  try {
    const res = await deliver({
      from,
      to: [to],
      subject: `SETE · Redefinir senha (${account})`,
      text: [
        `Recebemos um pedido para redefinir a senha da conta ${account} no SETE.`,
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
          <p style="margin:24px 0"><a href="${resetUrl}" style="display:inline-block;background:#45ff9c;color:#080909;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px">Criar nova senha</a></p>
          <p style="font-size:12px;color:#7a7a85">Se não foi você, ignore este e-mail. Sua senha continua a mesma.</p>
        </div>`,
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

  if (!hasVerifiedSender()) {
    return { ok: false, reason: "unconfigured" };
  }

  const from = process.env.EMAIL_FROM || "SETE <onboarding@resend.dev>";

  try {
    const res = await deliver({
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
    });
    if (!res.ok) return { ok: false, reason: "provider" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "provider" };
  }
}
