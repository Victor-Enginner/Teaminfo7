import { GlassLens } from "@/components/ui/liquid-glass-button";
import { session, getAccess } from "@/lib/access";
import { getTrial, startTrial } from "@/lib/trial";
import { redirect } from "next/navigation";
import { offer as o } from "@/content/offer";
import Link from "next/link";
import { Fingerprint } from "lucide-react";
import { Ripple } from "@/components/ui/material-design-3-ripple";
async function activate() {
  "use server";
  const user = await session("teste");
  if (await getAccess()) redirect("/app");
  await startTrial(user.id);
  redirect("/previa");
}
export default async function Trial() {
  const user = await session("teste");
  if (await getAccess()) redirect("/app");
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
