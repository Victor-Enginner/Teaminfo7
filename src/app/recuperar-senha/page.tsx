import Link from "next/link";

import { KeyRound } from "lucide-react";
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { Ripple } from "@/components/ui/material-design-3-ripple";
import { CaptchaField } from "@/components/auth/captcha";
import { auth } from "@/content/auth";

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

  return (
    <main className="gate">
      <form method="post" action="/api/auth/recover">
        <Link href="/entrar" className="auth-back">
          {auth.resetBack}
        </Link>
        <KeyRound size={48} />
        <h1>{auth.resetTitle}</h1>
        <p>{auth.resetLead}</p>
        {notice && <p role="status">{notice}</p>}
        <label>
          {auth.email}
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>
        <CaptchaField kind="resend" />
        <button className="action glass-control" type="submit">
          <GlassLens />
          <Ripple>{auth.resetRequest}</Ripple>
        </button>
      </form>
    </main>
  );
}
