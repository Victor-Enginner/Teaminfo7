import { session, ensureEmailVerified } from "@/lib/access";
import { redirect } from "next/navigation";
import Link from "next/link";

import { MailCheck } from "lucide-react";
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { Ripple } from "@/components/ui/material-design-3-ripple";
import { CaptchaField } from "@/components/auth/captcha";
import { auth } from "@/content/auth";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ plano?: string; status?: string; erro?: string }>;
}) {
  const user = await session();
  const { plano, status, erro } = await searchParams;
  const slug =
    typeof plano === "string" && /^[a-z0-9-]{1,50}$/.test(plano) ? plano : "";
  const suffix = slug ? "?plano=" + slug : "";

  if (await ensureEmailVerified(user)) {
    if (slug === "teste") redirect("/experimentar");
    if (slug) redirect("/checkout/" + slug);
    redirect("/app");
  }

  const noticeKey = erro || status;
  const notice =
    noticeKey && Object.hasOwn(auth.messages, noticeKey)
      ? auth.messages[noticeKey as keyof typeof auth.messages]
      : null;

  return (
    <main className="gate">
      <form method="post" action={"/api/auth/resend" + suffix}>
        <small>{user.email ?? user.username}</small>
        <MailCheck size={64} />
        <h1>{auth.verifyTitle}</h1>
        <p>{auth.verifyLead}</p>
        {notice && <p role="status">{notice}</p>}
        <CaptchaField kind="resend" />
        <button className="action glass-control" type="submit">
          <GlassLens />
          <Ripple>{auth.verifyResend}</Ripple>
        </button>
        <div className="verify-links">
          <Link href={slug === "teste" ? "/experimentar" : "/planos" + suffix}>
            {auth.verifyCheck}
          </Link>
          <Link href="/planos">{auth.verifyBack}</Link>
        </div>
      </form>
    </main>
  );
}
