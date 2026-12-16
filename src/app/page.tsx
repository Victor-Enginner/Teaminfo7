import { showcase as copy } from "@/content/showcase";
import { Circuit } from "@/components/marketing/circuit";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Journey } from "@/components/marketing/journey";
import { site as s } from "@/content/site";
import { faq } from "@/content/faq";

import { Plans } from "@/components/marketing/plans";
import { Intro } from "@/components/marketing/intro";

export const metadata = {
  title: s.brand + " | " + s.badge,
  description: s.description,
};
export default function Home() {
  return (
    <Journey intro={<Intro />}>
      <details className="extras wrap">
        <summary>{copy.extra}</summary>
        <Circuit />
      </details>
      <Plans />
      <section id="faq">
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
      <footer className="wrap flex flex-wrap gap-5 py-12 border-t border-border text-xs text-zinc-300">
        {s.legal}
        {s.links.map((l, i) => (
          <Link key={l} href={i ? "/privacidade" : "/termos"}>
            {l}
          </Link>
        ))}
      </footer>
    </Journey>
  );
}
