import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { KeyRound } from "lucide-react";
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { Ripple } from "@/components/ui/material-design-3-ripple";
import { auth } from "@/content/auth";
import { resetPasswordWithToken } from "@/lib/access";
import { clientIp, limited } from "@/lib/rate-limit";
import { z } from "zod";

const TOKEN_RE = /^[a-f0-9]{64}$/;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; status?: string }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" && TOKEN_RE.test(params.token) ? params.token : "";
  const noticeKey = params.status ? String(params.status) : "";
  const notice =
    noticeKey && Object.hasOwn(auth.messages, noticeKey)
      ? auth.messages[noticeKey as keyof typeof auth.messages]
      : null;

  async function reset(form: FormData) {
    "use server";
    const parsed = z
      .object({
        token: z.string().trim(),
        password: z.string().min(8).max(256),
        confirm: z.string(),
      })
      .safeParse({
        token: form.get("token") ?? "",
        password: form.get("password") ?? "",
        confirm: form.get("confirm") ?? "",
      });
    const formToken = parsed.success && TOKEN_RE.test(parsed.data.token) ? parsed.data.token : "";
    if (!parsed.success) {
      redirect(formToken ? `/redefinir-senha?token=${formToken}&status=error` : "/redefinir-senha?status=reset_invalid");
    }
    if (parsed.data.password !== parsed.data.confirm) {
      redirect(`/redefinir-senha?token=${parsed.data.token}&status=reset_mismatch`);
    }

    const hdrs = await headers();
    if (await limited("reset:submit:ip:" + clientIp(hdrs), 10, 900_000)) {
      redirect(`/redefinir-senha?token=${parsed.data.token}&status=limit`);
    }

    const ok = await resetPasswordWithToken(parsed.data.token, parsed.data.password).catch(() => false);
    if (!ok) redirect("/redefinir-senha?status=reset_invalid");
    redirect("/entrar?status=reset_done");
  }

  return (
    <main className="gate">
      {token ? (
        <form action={reset}>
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
