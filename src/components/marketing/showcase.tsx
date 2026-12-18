"use client";
// A prévia usa o vídeo do projeto e as capas respondem a toque, mouse e teclado.
import { motion, useReducedMotion } from "motion/react";
import { useState, useRef, useEffect } from "react";
import { ArrowRight, ArrowLeft, Play } from "lucide-react";
import { VitraCta } from "@/components/ui/vitra-cta";
import { showcase as s } from "@/content/showcase";
import { preview } from "@/content/preview";
import { plans } from "@/content/plans";
import { site } from "@/content/site";
import { funnel } from "@/content/funnel";
import { Reveal } from "./reveal";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { SiriWave } from "@/components/ui/siri-wave";
import { MathBackdrop } from "@/components/ui/math-backdrop";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import NeonHelixDrift from "@/components/ui/neon-helix-drift";
const Warp = dynamic(() => import("@/components/ui/warp-carousel"), {
  ssr: false,
});
export function Screening({ choice }: { choice: number }) {
  const reduce = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const route = s.routes[choice];
  const price = (Math.min(...plans.map((p) => p[2])) / 100).toLocaleString(
    "pt-BR",
    { style: "currency", currency: "BRL" },
  );
  return (
    <>
      <div className="film-strip" aria-hidden>
        <div>
          {[...s.bands, ...s.bands, ...s.bands, ...s.bands].map((b, i) => (
            <span key={i}>{b}</span>
          ))}
        </div>
      </div>
      <section className="screening living living-screen" id="apresentacao" tabIndex={-1}>
        <AmbientBackdrop className="ambient-screen">
          <NeonHelixDrift
            background="transparent"
            speed={70}
            scale={72}
            density={26}
          />
        </AmbientBackdrop>
        <Reveal className="script-copy">
          <small>{route.tag}</small>
          <h2>
            {route.headline} <em>{route.punch}</em>
          </h2>
          <p>{route.body}</p>
        </Reveal>
        <Reveal className="film" delay={0.12}>
          <video
            aria-hidden
            autoPlay={!reduce}
            className="hero-bg"
            disablePictureInPicture
            loop
            muted
            playsInline
            poster={funnel.poster}
            preload={reduce ? "none" : "metadata"}
            src={funnel.src}
          />
          <video
            ref={video}
            controls={started}
            controlsList="nodownload"
            disablePictureInPicture
            playsInline
            preload="none"
            src={funnel.src}
            aria-label={site.video}
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onWaiting={() => setPlaying(false)}
            onEnded={() => {setPlaying(false);setStarted(false)}}
          />
          {playing && (
            <SiriWave
              playing={playing}
              className="siri-live"
              height={48}
              label={site.video}
            />
          )}
          {!started && (
            <button
              className="still"
              aria-label={s.watch}
              onClick={() => {
                const player = video.current;
                if (!player) return;
                setStarted(true);
                void player.play().catch(() => {
                  setStarted(false);
                });
              }}
            >
              <span className="clapper">
                {s.poster}
                <br />
                <b>{s.posterAccent}</b>
              </span>
              <span className="press">
                <Play fill="currentColor" />
                {s.reel}
              </span>
              <time>{site.time}</time>
            </button>
          )}
        </Reveal>
        <Reveal className="reel-actions" delay={0.22}>
          <VitraCta href="/experimentar" label={s.trial} />
          <a href="#planos">
            {s.payment} <strong>{price}</strong> <ArrowRight size={15} />
          </a>
        </Reveal>
      </section>
    </>
  );
}
export function Library({ choice }: { choice: number }) {
  const [active, set] = useState(choice === 1 ? 3 : 0);
  const list = useRef<HTMLDivElement>(null);
  const size = preview.topics.length;
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = list.current;
    if (!el || choice !== 1) return;
    const cover = el.children[3] as HTMLElement;
    el.scrollLeft = cover.offsetLeft - (el.clientWidth - cover.offsetWidth) / 2;
  }, [choice]);
  const [sprite, ready] = useState<HTMLImageElement>();
  useEffect(() => {
    if (reduce || !list.current) return;
    const img = new Image();
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          img.onload = () => ready(img);
          img.src = "/temas.png";
        }
      },
      { rootMargin: "450px" },
    );
    io.observe(list.current);
    return () => {
      io.disconnect();
      img.onload = null;
    };
  }, [reduce]);
  const cards = useMemo(
    () =>
      sprite
        ? preview.topics.map(([title], tile) => ({
            title,
            tile,
            sprite,
            footer: site.brand,
            value: String(tile + 1).padStart(2, "0"),
            glow: "#18fa88",
          }))
        : [],
    [sprite],
  );
  function select(n: number) {
    const i = (n + size) % size;
    set(i);
    const el = list.current;
    if (!el) return;
    const item = el.children[i] as HTMLElement;
    el.scrollTo({
      left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section id="modulos" className="library living living-library">
      <MathBackdrop />
      <Reveal className="wrap">
        <small>{s.preview}</small>
        <div className="lib-head">
          <h2>
            {s.covers} <em>{s.coversAccent}</em>
          </h2>
          <div>
            <button aria-label={s.previous} onClick={() => select(active - 1)}>
              <ArrowLeft size={20} />
            </button>
            <button aria-label={s.next} onClick={() => select(active + 1)}>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </Reveal>
      {!reduce && cards.length > 0 && (
        <div className="warp-stage">
          <Warp
            cards={cards}
            ariaLabel={s.preview}
            index={active}
            onIndexChange={select}
            autoplay={false}
            warp={0.45}
          />
        </div>
      )}
      <div className="sleeves" ref={list}>
        {preview.topics.map(([title], i) => (
          <motion.button
            initial={false}
            animate={
              reduce
                ? { y: 0, scale: 1 }
                : { y: active === i ? -4 : 0, scale: active === i ? 1.025 : 1 }
            }
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 345, damping: 21, mass: 0.75 }
            }
            key={title}
            aria-label={title}
            aria-pressed={active === i}
            onClick={() => select(i)}
          >
            <i
              aria-hidden
              style={{
                backgroundPosition:
                  (i % 3) * 50 + "% " + (i < 3 ? 0 : 100) + "%",
              }}
            />
            <span>
              {site.brand} / 0{i + 1}
            </span>
            <strong>{title}</strong>
          </motion.button>
        ))}
      </div>
      <Reveal className="wrap synopsis" delay={0.1}>
        <div aria-live="polite">
          <b>{preview.topics[active][0]}</b>
          <p>{preview.topics[active][1]}</p>
        </div>
        <a href="#plataforma">
          {s.explore}
          <ArrowRight size={18} />
        </a>
      </Reveal>
    </section>
  );
}
