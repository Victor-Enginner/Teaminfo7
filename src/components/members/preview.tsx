"use client";
// A prévia controla o vídeo local, a faixa de capas e o diálogo de demonstração.
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Upload,
  X,
  RotateCcw,
  LockKeyhole,
} from "lucide-react";
import { site } from "@/content/site";
import { preview as t } from "@/content/preview";
import Image from "next/image";
import Link from "next/link";
export function MemberPreview({ background }: { background?: string }) {
  const [source, setSource] = useState(background),
    [paused, pause] = useState(true),
    [active, pick] = useState(0),
    [error, fail] = useState(false);
  const video = useRef<HTMLVideoElement>(null),
    strip = useRef<HTMLDivElement>(null),
    modal = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion:reduce)");
    const update = () => pause(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  useEffect(
    () => () => {
      if (source?.startsWith("blob:")) URL.revokeObjectURL(source);
    },
    [source],
  );
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (paused) el.pause();
    else
      void el.play().catch((err) => {
        if (err.name !== "AbortError") pause(true);
      });
  }, [paused, source]);
  function open(i: number) {
    pick(i);
    modal.current?.showModal();
  }
  function move(n: number) {
    const row = strip.current!;
    row.scrollBy({
      left: n * row.clientWidth * 0.72,
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <main className="members" data-paused={paused} id="topo">
      <header>
        <Link href="/" className="logo">
          <i />
          {site.brand}
        </Link>
        <nav>
          <a href="#topo">{t.home}</a>
          <a href="#aulas">{t.lessons}</a>
        </nav>
        <small>{t.preview}</small>
        <span>{t.level}</span>
      </header>
      <div className="cinema">
        {source && !error ? (
          <video
            aria-hidden
            key={source}
            ref={video}
            muted
            playsInline
            loop
            src={source}
            onError={() => fail(true)}
          />
        ) : (
          <div className="waves" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} style={{ animationDelay: -i * 1.5 + "s" }} />
            ))}
          </div>
        )}
        <div className="emblem">
          <Image
            priority
            width={1280}
            height={1280}
            sizes="(max-width:700px) 64vw, 26vw"
            src="/mask.png"
            alt=""
          />
        </div>
        <div className="greeting">
          <p>{t.welcome}</p>
          <h1>{site.brand}</h1>
          <button onClick={() => open(0)}>
            <Play size={16} fill="currentColor" />
            {t.intro}
          </button>
        </div>
        <div className="controls">
          <input
            type="file"
            accept="video/*"
            ref={input}
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                fail(false);
                setSource(URL.createObjectURL(file));
                e.target.value = "";
              }
            }}
          />
          <button
            aria-label={t.file}
            title={t.file}
            onClick={() => input.current?.click()}
          >
            <Upload size={17} />
          </button>
          {source && (
            <button
              aria-label={t.reset}
              title={t.reset}
              onClick={() => {
                fail(false);
                setSource(undefined);
              }}
            >
              <RotateCcw size={17} />
            </button>
          )}
          <button
            aria-label={paused ? t.resume : t.pause}
            title={paused ? t.resume : t.pause}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        </div>
        {error && <p role="alert">{t.error}</p>}
      </div>
      <section id="aulas">
        <div className="row-title">
          <h2>{t.track}</h2>
          <button aria-label={t.prev} onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label={t.next} onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
        <div ref={strip} className="reel">
          {t.topics.map(([title], i) => (
            <button key={title} onClick={() => open(i)}>
              <span
                className="cover"
                style={{
                  backgroundPosition:
                    (i % 3) * 50 + "% " + (i < 3 ? 0 : 100) + "%",
                }}
              />
              <small>
                {t.lesson} 0{i + 1}
              </small>
              <strong>{title}</strong>
              {i > 2 && (
                <LockKeyhole
                  className="lock"
                  size={18}
                  aria-label={site.locked}
                />
              )}
            </button>
          ))}
        </div>
      </section>
      <dialog
        onClose={() => modal.current?.querySelector("video")?.pause()}
        ref={modal}
        aria-label={t.topics[active][0]}
      >
        <button aria-label={site.close} onClick={() => modal.current?.close()}>
          <X />
        </button>
        <small>{t.note}</small>
        <h2>{t.topics[active][0]}</h2>
        <p>{t.topics[active][1]}</p>
        {active === 0 ? (
          <video
            controls
            playsInline
            preload="none"
            src="/intro.mp4"
            onEnded={() => modal.current?.close()}
          />
        ) : (
          active > 2 && <p>{site.locked}</p>
        )}
      </dialog>
    </main>
  );
}
