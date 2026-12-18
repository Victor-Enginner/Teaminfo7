import { MathBackdrop } from "@/components/ui/math-backdrop";
import { showcase as copy } from "@/content/showcase";
import { FlashCircuitHub } from "@/components/ui/flash-circuit-hub";
import { Plus } from "lucide-react";
import { Journey } from "@/components/marketing/journey";
import { site as s } from "@/content/site";
import { faq } from "@/content/faq";

import { Plans } from "@/components/marketing/plans";
import { Intro } from "@/components/marketing/intro";
import { Comparison } from "@/components/marketing/comparison";
import { SiteFooter } from "@/components/marketing/footer";

export const metadata = {
  title: s.brand + " | " + s.badge,
  description: s.description,
};
export default function Home() {
  return (
    <Journey intro={<Intro />}>
      <details className="extras wrap living">
        <MathBackdrop />
        <summary>{copy.extra}</summary>
        <FlashCircuitHub />
      </details>
      <Comparison />
      <Plans />
      <section id="faq" className="living living-faq">
        <MathBackdrop />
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
      <SiteFooter />
    </Journey>
  );
}
