import Link from "next/link";
import { Plus } from "lucide-react";
import { faq } from "@/content/faq";
import { site } from "@/content/site";

export const metadata = {
  title: "Dúvidas | SETE",
  description:
    "Respostas sobre o teste gratuito de 24 horas, planos, pagamento via Pix e acesso aos grupos.",
};

export default function Page() {
  return (
    <main className="legal-page">
      <header className="legal-top">
        <Link href="/" className="legal-brand">
          {site.brand}
        </Link>
        <nav aria-label="Páginas públicas" className="legal-nav">
          <Link href="/planos">Planos</Link>
          <Link href="/termos">Termos</Link>
          <Link href="/privacidade">Privacidade</Link>
        </nav>
      </header>
      <p className="legal-kicker">Perguntas frequentes</p>
      <h1>Dúvidas</h1>
      <p className="legal-lead">
        O básico sobre o teste gratuito, os planos e o acesso à plataforma.
      </p>
      <div className="legal-faq">
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus size={18} aria-hidden="true" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <footer className="legal-bottom">
        <Link href="/cadastro">Criar conta</Link>
        <Link href="/planos">Ver planos</Link>
      </footer>
    </main>
  );
}
