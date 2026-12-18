"use client";
import { MathBackdrop } from "@/components/ui/math-backdrop";

// O período selecionado define a oferta e o link de pagamento.
import { useState } from "react";
import { VitraCta } from "@/components/ui/vitra-cta";
import { WaterPass } from "@/components/ui/water-card";
import { Check, Fingerprint } from "lucide-react";
import { showcase as s } from "@/content/showcase";
import { planFeatures, plans } from "@/content/plans";
import { offer as o } from "@/content/offer";
import Radio from "@/components/ui/glass-radio-group";
import { TrialLink } from "./offer";
import { Reveal } from "./reveal";
export function Plans({ expired = false }: { expired?: boolean }) {
  const [index, set] = useState(2);
  const [slug, label, cents] = plans[index];
  const price = (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
  return (
    <Reveal as="section" id="planos" className="living living-plans">
      <MathBackdrop />
      <small>{s.full}</small>
      <h2>
        {s.title} <em>{s.accent}</em>
      </h2>
      <p className="price-note">{s.priceNote}</p>
      <div className="offer-grid">
        <WaterPass level={0.18 + index * 0.12}>
          <div className="pass-top">
            <strong>{o.pass}</strong>
            <Fingerprint size={46} />
          </div>
          <div key={slug} className="amount" aria-live="polite">
            {price}
            <span>
              {label} {o.per}
            </span>
          </div>
          <small>{o.price}</small>
        </WaterPass>
        <div className="picker">
          <Radio
            labels={plans.map((p) => p[1])}
            title={o.period}
            value={index}
            onChange={set}
          />
          <ul>
            {planFeatures[slug].map((x) => (
              <li key={x}>
                <Check size={17} />
                {x}
              </li>
            ))}
          </ul>
          <VitraCta
            href={"/checkout/" + slug}
            label={[s.pay, price, s.pix].join(" ")}
          />
        </div>
      </div>
      {expired ? (
        <p role="status">{o.expired}</p>
      ) : (
        <>
          <strong className="alternative">{s.alternative}</strong>
          <p>{s.trialInfo}</p>
          <TrialLink />
          <p>{o.terms}</p>
        </>
      )}
    </Reveal>
  );
}
