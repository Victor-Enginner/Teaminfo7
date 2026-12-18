import Link from "next/link";

import { KeyRound } from "lucide-react";
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { Ripple } from "@/components/ui/material-design-3-ripple";
import { auth } from "@/content/auth";

const TOKEN_RE = /^[a-f0-9]{64}$/;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; status?: string }>;
}) {
  const params = await searchParams;
  const token =
    typeof params.token === "string" && TOKEN_RE.test(params.token)
      ? params.token
      : "";
  const noticeKey = params.status ? String(params.status) : "";
  const notice =
    noticeKey && Object.hasOwn(auth.messages, noticeKey)
      ? auth.messages[noticeKey as keyof typeof auth.messages]
      : null;

  return (
    <main className="gate">
      {token ? (
        <form method="post" action="/api/auth/reset">
          <Link href="/entrar" className="auth-back">
            {auth.resetBack}
          </Link>
          <KeyRound size={48} />
          <h1>{auth.resetTitle}</h1>
          <p>{auth.resetFormLead}</p>
          {notice && <p role="status">{notice}</p>}
          <input type="hidden" name="token" value={token} />
          <label htmlFor="new-pass">{auth.newPassword}</label>
          <input
            id="new-pass"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={256}
            required
          />
          <label htmlFor="confirm-pass">{auth.confirmPassword}</label>
          <input
            id="confirm-pass"
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={256}
            required
          />
          <button className="action glass-control" type="submit">
            <GlassLens />
            <Ripple>{auth.resetSubmit}</Ripple>
          </button>
          <div className="verify-links">
            <Link href="/recuperar-senha">{auth.forgot}</Link>
          </div>
        </form>
      ) : (
        <form>
          <Link href="/entrar" className="auth-back">
            {auth.resetBack}
          </Link>
          <KeyRound size={48} />
          <h1>{auth.resetTitle}</h1>
          <p role="status">{notice ?? auth.messages.reset_invalid}</p>
          <p>
            <Link href="/recuperar-senha">{auth.forgot}</Link>
          </p>
        </form>
      )}
    </main>
  );
}
