"use client";
// A escolha personaliza a apresentação e os controles percorrem a trilha.
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { useState, useRef, useEffect, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  AudioLines,
  VolumeOff,
  Check,
} from "lucide-react";
import { journey as j } from "@/content/journey";
import { site } from "@/content/site";
import { Screening, Library } from "./showcase";
import { showcase as s } from "@/content/showcase";
import { Offer } from "./offer";
import { Orbit } from "./orbit";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ChoreoLine } from "./reveal";
import { DotNavDock } from "@/components/ui/dot-nav-dock";
import { RadialOrbitalTimeline } from "@/components/ui/radial-orbital-timeline";
function AudioToggle() {
  const sound = useRef<AudioContext | null>(null);
  const [on, toggle] = useState(false);
  useEffect(
    () => () => {
      void sound.current?.close();
    },
    [],
  );
  function play() {
    if (sound.current) {
      void sound.current.close();
      sound.current = null;
      toggle(false);
      return;
    }
    const audio = new AudioContext();
    sound.current = audio;
    const gain = audio.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.025, audio.currentTime + 1);
    gain.connect(audio.destination);
    for (const hz of [73.42, 110, 146.83, 147.1, 220.25]) {
      const tone = audio.createOscillator();
      tone.frequency.value = hz;
      tone.connect(gain);
      tone.start();
    }
    toggle(true);
  }
  return (
    <button
      onClick={play}
      className="sound"
      aria-label={j.sound}
      aria-pressed={on}
      title={j.sound}
    >
      {on ? <AudioLines size={19} /> : <VolumeOff size={19} />}
    </button>
  );
}
export function Journey({
  intro,
  children,
}: {
  intro: ReactNode;
  children: ReactNode;
}) {
  const [choice, choose] = useState(0),
    [step, show] = useState(0);
  const route = j.routes[choice];
  const reduceMotion = useReducedMotion();
  const hero = useRef<HTMLDivElement>(null);
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setPastHero(!entry.isIntersecting),
      { rootMargin: "-90px 0px 0px" },
    );
    if (hero.current) observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (sessionStorage.getItem("sete-trilha") === "1") choose(1);
  }, []);
  function pick(index: number) {
    choose(index);
    show(0);
    sessionStorage.setItem("sete-trilha", String(index));
    const el = document.getElementById("apresentacao");
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <main className="sales immersion" data-mode={choice}>
      <header className={pastHero ? "solid-nav" : undefined}>
        <nav className="wrap flex items-center justify-between">
          <a href="#inicio" className="logo">
            <i />
            {site.brand}
          </a>
          <div className="navigation">
            {[j.route, ...site.nav].map((label, i) => (
              <a
                key={label}
                href={
                  ["#inicio", "#apresentacao", "#modulos", "#planos", "#faq"][i]
                }
              >
                {label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <AudioToggle />
            <Link href="/entrar" className="sign glass-control">
              <GlassLens />
              {site.login}
              <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      </header>
      <DotNavDock
        sections={[
          { id: "inicio", label: j.route },
          { id: "apresentacao", label: site.play },
          { id: "modulos", label: site.nav[1] },
          { id: "visita", label: s.label },
          { id: "plataforma", label: site.nav[0] },
          { id: "comparativo", label: s.compare },
          { id: "planos", label: site.nav[2] },
          { id: "faq", label: site.nav[3] },
        ]}
      />
      <div ref={hero} className="hero" id="inicio">
        <div className="stage">
          <Image
            priority
            width={1672}
            height={941}
            sizes="100vw"
            src="/escolha.png"
            alt=""
            className="scene"
          />
          {j.routes.map((r, i) => (
            <button
              key={r.name}
              className={"choice side" + i}
              onClick={() => pick(i)}
            >
              <span className="pick-label">
                <strong>
                  {r.title}
                  <ArrowRight size={17} />
                </strong>
                <span>{r.caption}</span>
              </span>
              <span className="hoverzone" aria-hidden>
                <span className="capsule" />
                <span className="halo" />
              </span>
            </button>
          ))}
        </div>
        <div className="headline">
          <small>{site.badge}</small>
          <h1>{j.title}</h1>
          <p>{j.lead}</p>
          <div className="watch">
            {intro}
            <time>{site.time}</time>
          </div>
        </div>
        <a href="#apresentacao" className="down" aria-label={j.start}>
          <ChevronDown size={22} />
        </a>
      </div>
      <Screening choice={choice} />
      <ChoreoLine />
      <Library key={choice} choice={choice} />
      <ChoreoLine />
      <Offer />
      <ChoreoLine />
      <section
        id="plataforma"
        style={{ "--progress": (step + 1) / 3 } as React.CSSProperties}
        tabIndex={-1}
        aria-label={j.map}
      >
        <div className="pinned">
          <div className="wrap sequence">
            <div className="machine">
              <Orbit advanced={choice === 1} />
              <RadialOrbitalTimeline
                ariaLabel={j.map}
                activeIndex={step}
                onActiveChange={show}
                steps={route.steps.map(([label, description], i) => ({
                  id: route.name + "-" + i,
                  label,
                  description,
                }))}
              />
            </div>
            <div className="script">
              <div className="switch" aria-label={j.change}>
                {j.routes.map((r, i) => (
                  <button
                    key={r.name}
                    aria-pressed={choice === i}
                    onClick={() => {
                      choose(i);
                      sessionStorage.setItem("sete-trilha", String(i));
                    }}
                  >
                    {r.title}
                  </button>
                ))}
              </div>
              <motion.div
                key={route.name + step}
                className="chapter"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <small>
                  {j.step} 0{step + 1} / 03
                </small>
                <h2>{route.steps[step][0]}</h2>
                <p>{route.steps[step][1]}</p>
              </motion.div>
              <div className="rail">
                {route.steps.map(([title], i) => (
                  <button
                    aria-label={title}
                    key={title}
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => show(i)}
                  >
                    {i < step ? (
                      <Check size={16} />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </button>
                ))}
              </div>
              <a className="next" href="#planos">
                {s.continue}
                <ArrowDown size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <ChoreoLine />
      {children}
    </main>
  );
}
