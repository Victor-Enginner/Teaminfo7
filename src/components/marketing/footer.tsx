"use client";
// Rodapé da página de vendas com o seletor de moedas 3D (Ethical Hacking,
// Cyber Security, Coding e AI) e os links legais do site.
import Link from "next/link";
import { MathBackdrop } from "@/components/ui/math-backdrop";
import { CoinRackSelector, type CoinItem } from "@/components/ui/coin-rack-selector";
import { footer as f } from "@/content/footer";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="sete-footer wrap living">
      <MathBackdrop />
      <CoinRackSelector
        className="sete-coin-rack"
        items={f.topics as CoinItem[]}
        title={f.title}
        defaultIndex={0}
        headingFont="var(--display), Oswald, sans-serif"
        interval={3200}
      />
      <div className="sete-footer-meta">
        <span>{site.legal}</span>
        <nav aria-label={site.brand}>
          {site.links.map((l, i) => (
            <Link key={l} href={i ? "/privacidade" : "/termos"}>
              {l}
            </Link>
          ))}
        </nav>
      </div>
      <span className="sr-only">{f.hint}</span>
    </footer>
  );
}

export default SiteFooter;
