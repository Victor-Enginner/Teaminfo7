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
import { studio as s } from "@/content/studio";
import { MistCard } from "@/components/ui/mist-card";
export function MemberPreview({
  background = "/sinal-fundo.mp4",
  member,
  children,
}: {
  background?: string;
  children: React.ReactNode;
  member?: {
    level: number;
    plan: string;
    until: string | null;
    lessons: { id: string; nivel: number }[];
  };
}) {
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
    const update = () =>
      pause(
        motion.matches ||
          !!(navigator as Navigator & { connection?: { saveData?: boolean } })
            .connection?.saveData,
      );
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
          <a href="#ferramentas">{s.tools}</a>
          {member && <Link href="/app/comunidade">{s.group}</Link>}
        </nav>
        <small>{member?.plan ?? t.preview}</small>
        <span>{member ? s.level + " " + member.level : t.level}</span>
      </header>
      <div className="cinema">
        {source && !error ? (
          <video
            aria-hidden
            key={source}
            ref={video}
            preload="none"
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
            width={2048}
            height={920}
            sizes="100vw"
            src="/penthouse.png"
            alt=""
          />
        </div>
        <div className="greeting flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p>{t.welcome}</p>
            <h1>{site.brand}</h1>
            {member && (
              <small>
                {member.until ? s.expires + " " + member.until : member.plan + " · " + s.lifetime}
              </small>
            )}
          </div>
          <div className="flex items-center gap-4">
            <MistCard />
            <button onClick={() => open(0)}>
              <Play size={16} fill="currentColor" />
              {s.start}
            </button>
          </div>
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
          {source?.startsWith("blob:") && (
            <button
              aria-label={t.reset}
              title={t.reset}
              onClick={() => {
                fail(false);
                setSource(background);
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
          <h2>{member ? s.library : t.track}</h2>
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
              {(member
                ? !member.lessons.some((l) => l.nivel === i + 1)
                : i > 2) && (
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
      {children}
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
        {member &&
          member.lessons
            .filter((l) => l.nivel === active + 1)
            .map((l) => (
              <Link
                className="lesson-open"
                href={"/app/aulas/" + l.id}
                key={l.id}
              >
                {t.lesson} {active + 1}
              </Link>
            ))}
        {active === 0 ? (
          <video
            controls
            controlsList="nodownload"
            disablePictureInPicture
            playsInline
            preload="none"
            src="/api/app/intro"
            onEnded={() => modal.current?.close()}
          />
        ) : member ? (
          !member.lessons.some((l) => l.nivel === active + 1) && (
            <p>{s.locked}</p>
          )
        ) : (
          active > 2 && (
            <Link className="lesson-open" href="/planos">
              {s.plan}
            </Link>
          )
        )}
      </dialog>
    </main>
  );
}
