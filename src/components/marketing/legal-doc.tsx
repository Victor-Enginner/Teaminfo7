import Link from "next/link";
import { legalPages, type LegalPage } from "@/content/legal";
import { site } from "@/content/site";

function Doc({ doc }: { doc: LegalPage }) {
  return (
    <main className="legal-page">
      <header className="legal-top">
        <Link href="/" className="legal-brand">
          {site.brand}
        </Link>
        <nav aria-label="Páginas legais" className="legal-nav">
          <Link href="/termos">Termos</Link>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/faq">Dúvidas</Link>
        </nav>
      </header>
      <p className="legal-kicker">Documento legal</p>
      <h1>{doc.title}</h1>
      <p className="legal-lead">{doc.lead}</p>
      <p className="legal-updated">Atualizado em {doc.updated}</p>
      {doc.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
          {section.items && (
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <footer className="legal-bottom">
        <Link href="/">Voltar ao início</Link>
        <Link href="/planos">Ver planos</Link>
      </footer>
    </main>
  );
}

export function TermsPage() {
  return <Doc doc={legalPages.termos} />;
}

export function PrivacyPage() {
  return <Doc doc={legalPages.privacidade} />;
}
