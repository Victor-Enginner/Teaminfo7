import { GlassLens } from "@/components/ui/liquid-glass-button";
import { session, getAccess, ensureEmailVerified } from "@/lib/access";
import { clientIp, limited } from "@/lib/rate-limit";
import { extractDomain, isDisallowedEmailDomain } from "@/lib/security/email-policy";
import { getTrial, startTrial } from "@/lib/trial";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { offer as o } from "@/content/offer";
import Link from "next/link";
import { Fingerprint } from "lucide-react";
import { Ripple } from "@/components/ui/material-design-3-ripple";

async function activate() {
  "use server";
  const user = await session("teste");
  if (await getAccess()) redirect("/app");
  if (!(await ensureEmailVerified(user))) {
    redirect("/verificar-email?plano=teste&status=verify_needed");
  }
  if (user.email && isDisallowedEmailDomain(extractDomain(user.email))) {
    redirect("/verificar-email?plano=teste&erro=email_blocked");
  }
  const ip = clientIp(await headers());
  if (await limited("trial:ip:" + ip, 2, 86_400_000)) {
    redirect("/planos?teste=limite");
  }
  const trialKey =
    user.email ?? `${user.username ?? user.id}@users.sete.invalid`;
  const started = await startTrial(user.id, trialKey, ip);
  if (!started) redirect("/planos?teste=fim");
  redirect("/previa");
}

export default async function Trial() {
  const user = await session("teste");
  if (await getAccess()) redirect("/app");
  if (!(await ensureEmailVerified(user))) {
    redirect("/verificar-email?plano=teste&status=verify_needed");
  }
  if (user.email && isDisallowedEmailDomain(extractDomain(user.email))) {
    redirect("/verificar-email?plano=teste&erro=email_blocked");
  }
  const trial = await getTrial(user.id);
  if (trial) redirect(trial.seconds ? "/previa" : "/planos?teste=fim");
  return (
    <main className="gate">
      <form action={activate}>
        <small>{o.tag}</small>
        <Fingerprint size={82} />
        <h1>
          {o.hook}
          <br />
          {o.accent}
        </h1>
        <p>{o.terms}</p>
        <button className="action glass-control">
          <GlassLens />
          <Ripple>{o.activate}</Ripple>
        </button>
        <Link href="/planos">{o.plus}</Link>
      </form>
    </main>
  );
}
