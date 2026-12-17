// Comparativo visual entre o teste gratuito de 24h e o passe completo.
// Todo o texto e os links vêm de src/content/comparison.ts e src/content/plans.ts.
import { ArrowRight, Check, Lock } from "lucide-react";
import { comparison as c } from "@/content/comparison";
import { VitraCta } from "@/components/ui/vitra-cta";
import { Reveal } from "./reveal";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import ChalkboardMathsField from "@/components/ui/chalkboard-field";
import { Focus } from "@/components/ui/fancy-focus";

export function Comparison() {
  return (
    <Reveal as="section" id="comparativo" className="wrap comparison living living-compare">
      <AmbientBackdrop className="ambient-compare">
        <ChalkboardMathsField
          background="transparent"
          ink="#cfd8d2"
          speed={35}
          scale={130}
          rewrites={8}
          advanced={{ density: 70, sketchCount: 60, dotCount: 180, inkOpacity: 100 }}
        />
      </AmbientBackdrop>
      <small>{c.label}</small>
      <div className="comparison-title" role="heading" aria-level={2}>
        <Focus
          sentence={c.title}
          blurAmount={4}
          borderColor="var(--tone)"
          animationDuration={0.45}
          pauseBetweenAnimations={1.8}
        />
      </div>
      <p className="comparison-lead">{c.lead}</p>

      <div className="comparison-grid">
        <article className="comparison-card comparison-free">
          <span className="comparison-tag">{c.free.tag}</span>
          <h3>{c.free.name}</h3>
          <strong className="comparison-price">{c.free.price}</strong>
          <p className="comparison-note">{c.free.priceNote}</p>
          <p className="comparison-meta">
            {c.free.duration} · {c.free.limit}
          </p>
          <ul className="comparison-list">
            {c.free.unlocks.map((item) => (
              <li key={item}>
                <Check size={17} aria-hidden />
                {item}
              </li>
            ))}
            {c.free.locked.map((item) => (
              <li key={item} className="is-locked">
                <Lock size={16} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <VitraCta href={c.free.cta.href} label={c.free.cta.label} />
          <a className="comparison-alt" href={c.free.alternative.href}>
            {c.free.alternative.label}
            <ArrowRight size={15} aria-hidden />
          </a>
        </article>

        <article className="comparison-card comparison-full">
          <span className="comparison-tag">{c.full.tag}</span>
          <h3>{c.full.name}</h3>
          <strong className="comparison-price">{c.full.price}</strong>
          <p className="comparison-note">{c.full.priceNote}</p>
          <p className="comparison-meta">{c.full.duration}</p>
          <ul className="comparison-list">
            {c.full.unlocks.map((item) => (
              <li key={item}>
                <Check size={17} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <VitraCta href={c.full.cta.href} label={c.full.cta.label} />
        </article>
      </div>

      <details className="comparison-more">
        <summary>{c.expand}</summary>
        <div className="comparison-table-wrap">
        <table className="comparison-table">
          <caption className="sr-only">{c.label}</caption>
          <thead>
            <tr>
              <th scope="col">{c.column}</th>
              <th scope="col">{c.free.name}</th>
              <th scope="col">{c.full.name}</th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((row) => (
              <tr key={row.criterion}>
                <th scope="row">{row.criterion}</th>
                <td>{row.free}</td>
                <td>{row.full}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="comparison-periods">
        <strong>{c.periodLabel}</strong>
        <ul>
          {c.periods.map((period) => (
            <li key={period.slug}>
              <a href={period.cta.href}>
                <span>{period.label}</span>
                <b>{period.price}</b>
                <ArrowRight size={14} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
      </details>
    </Reveal>
  );
}
