"use client";
// Copia o link público sem conceder acesso e anima a entrada da prévia.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link2 } from "lucide-react";
import { VitraCta } from "@/components/ui/vitra-cta";
import { showcase as s } from "@/content/showcase";
import { PhoneGame } from "./phone-game";
import { offer as o } from "@/content/offer";
import { Reveal } from "./reveal";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import FormulaStream from "@/components/ui/formula-stream";
import { MatrixText } from "@/components/ui/matrix-text";
export function TrialLink() {
  const [message, set] = useState("");
  return (
    <div className="trial-links">
      <VitraCta href="/experimentar" label={o.free} />
      <button
        onClick={async () => {
          const url = new URL("/experimentar", location.origin).href;
          try {
            await navigator.clipboard.writeText(url);
            set(o.copied);
          } catch {
            set(url);
          }
        }}
      >
        <Link2 size={16} />
        {o.copy}
      </button>
      <output>{message}</output>
    </div>
  );
}
export function Offer() {
  const reduce = useReducedMotion();
  return (
    <section className="pitch living living-pitch" id="visita">
      <AmbientBackdrop className="ambient-pitch">
        <FormulaStream
          background="transparent"
          accent="var(--brand)"
          textColor="rgba(210, 216, 210, 0.5)"
          density={12}
          speed={45}
          gap={64}
        />
      </AmbientBackdrop>
      <Reveal>
        <small>
          <MatrixText text={s.label} initialDelay={300} letterInterval={45} letterAnimationDuration={240} />
        </small>
        <h2>
          {s.play}
          <br />
          <em>{s.playAccent}</em>
        </h2>
        <p>{s.challenge}</p>
        <div className="guest">
          <strong>{s.guest}</strong>
          <p>{s.trialInfo}</p>
        </div>
        <TrialLink />
        <span>{o.terms}</span>
        <a className="compare" href="#planos">
          {o.paid} ↓
        </a>
      </Reveal>
      <motion.div
        className="device"
        initial={false}
        whileInView={reduce ? {} : { rotate: [12, -6], y: [35, 0] }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <PhoneGame />
      </motion.div>
    </section>
  );
}
