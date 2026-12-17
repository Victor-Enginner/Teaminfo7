import { showcase as copy } from "@/content/showcase";
import { FlashCircuitHub } from "@/components/ui/flash-circuit-hub";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Journey } from "@/components/marketing/journey";
import { site as s } from "@/content/site";
import { faq } from "@/content/faq";

import { Plans } from "@/components/marketing/plans";
import { Intro } from "@/components/marketing/intro";
import { Comparison } from "@/components/marketing/comparison";
import { LiquidGlassWordmark } from "@/components/ui/liquid-glass-wordmark";

export const metadata = {
  title: s.brand + " | " + s.badge,
  description: s.description,
};
export default function Home() {
  return (
    <Journey intro={<Intro />}>
      <details className="extras wrap">
        <summary>{copy.extra}</summary>
        <FlashCircuitHub />
      </details>
      <Comparison />
      <Plans />
      <section id="faq" className="living living-faq">
        <h2>{s.nav[3]}</h2>
        {faq.map(([q, a]) => (
          <details className="border-t border-border py-5" key={q}>
            <summary className="flex justify-between cursor-pointer">
              {q}
              <Plus size={18} />
            </summary>
            <p className="mt-4">{a}</p>
          </details>
        ))}
      </section>
      <LiquidGlassWordmark className="wrap" note={s.legal}>
        {s.links.map((l, i) => (
          <Link key={l} href={i ? "/privacidade" : "/termos"}>
            {l}
          </Link>
        ))}
      </LiquidGlassWordmark>
    </Journey>
  );
}
