"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

// One calm pane of frosted colour glass: a name on two lines, one light figure at the foot and a tall oval portrait whose edge melts into the frost.
// Two soft fields of light drift inside the glass and a highlight follows the pointer. Press the portrait (or use the arrow keys on it)
// and the next person arrives: the picture dissolves through blur, the name and the figure roll, and the whole pane eases to a glass tinted from that portrait.

const css = `
  @property --card-mist-a { syntax: '<color>'; inherits: true; initial-value: #1f5a4c; }
  @property --card-mist-b { syntax: '<color>'; inherits: true; initial-value: #33806c; }
  @property --card-mist-c { syntax: '<color>'; inherits: true; initial-value: #a5d6c5; }
  @property --card-mist-g { syntax: '<color>'; inherits: true; initial-value: #aae4ce; }
  .card-mist { --card-mist-mx: 62%; --card-mist-my: 30%; position: relative; box-sizing: border-box; flex: none; width: 300px; height: 176px; padding: 20px 22px; border-radius: 30px; overflow: hidden; isolation: isolate; user-select: none; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #fbfffd;
    background: linear-gradient(100deg, var(--card-mist-a) 0%, var(--card-mist-b) 56%, var(--card-mist-c) 100%);
    box-shadow: 0 0 0 1px light-dark(rgba(20, 40, 36, 0.14), rgba(0, 0, 0, 0.6)), 0 1px 2px light-dark(rgba(20, 40, 36, 0.12), rgba(0, 0, 0, 0.5)), 0 14px 28px -12px light-dark(color-mix(in oklab, var(--card-mist-a) 55%, transparent), rgba(0, 0, 0, 0.8)), 0 0 44px -8px light-dark(transparent, color-mix(in oklab, var(--card-mist-b) 55%, transparent));
    transition: --card-mist-a 0.9s ease, --card-mist-b 0.9s ease, --card-mist-c 0.9s ease, --card-mist-g 0.9s ease; }
  .card-mist__field { position: absolute; z-index: 0; border-radius: 50%; filter: blur(26px); pointer-events: none; }
  .card-mist__field--one { left: 34%; top: -46%; width: 62%; height: 110%; background: color-mix(in oklab, var(--card-mist-c) 70%, #ffffff); opacity: 0.5; animation: card-mist-drift-one 16s ease-in-out infinite alternate; }
  .card-mist__field--two { left: -18%; top: 52%; width: 58%; height: 90%; background: color-mix(in oklab, var(--card-mist-b) 80%, #ffffff); opacity: 0.32; animation: card-mist-drift-two 21s ease-in-out infinite alternate; }
  @keyframes card-mist-drift-one { from { translate: -12% 4%; } to { translate: 14% 16%; } }
  @keyframes card-mist-drift-two { from { translate: 0 0; } to { translate: 26% -18%; } }
  .card-mist__frost { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0.5; mix-blend-mode: soft-light; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E") 0 0 / 160px 160px;
    -webkit-mask: radial-gradient(90px circle at var(--card-mist-mx) var(--card-mist-my), rgba(0, 0, 0, var(--card-mist-clear, 1)), #000 100%); mask: radial-gradient(90px circle at var(--card-mist-mx) var(--card-mist-my), rgba(0, 0, 0, var(--card-mist-clear, 1)), #000 100%); }
  .card-mist__light { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 0.5s ease; background: radial-gradient(120px circle at var(--card-mist-mx) var(--card-mist-my), rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.08) 45%, transparent 72%); }
  .card-mist:hover { --card-mist-clear: 0.35; }
  .card-mist:hover .card-mist__light { opacity: 1; }
  .card-mist::after { content: ''; position: absolute; inset: 0; z-index: 4; border-radius: inherit; pointer-events: none; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.42), inset 0 1.5px 0 rgba(255, 255, 255, 0.7), inset 0 0 22px rgba(255, 255, 255, 0.2), inset 0 -10px 24px -14px rgba(255, 255, 255, 0.28); }
  .card-mist__copy { position: relative; z-index: 2; height: 100%; width: 150px; display: flex; flex-direction: column; justify-content: space-between; }
  .card-mist__name { margin: 0; font-size: 23px; font-weight: 400; line-height: 28px; letter-spacing: -0.01em; text-shadow: 0 1px 10px color-mix(in oklab, var(--card-mist-a) 70%, transparent); }
  .card-mist__line { display: block; height: 28px; overflow: hidden; }
  .card-mist__line > span { display: block; transition: translate 0.24s cubic-bezier(0.5, 0, 0.8, 0.4), opacity 0.24s ease; transition-delay: calc(var(--i) * 50ms); }
  .card-mist__figure { margin: 0; display: flex; align-items: flex-start; gap: 5px; height: 40px; overflow: hidden; font-variant-numeric: tabular-nums; text-shadow: 0 1px 10px color-mix(in oklab, var(--card-mist-a) 70%, transparent); }
  .card-mist__num { display: block; font-size: 40px; font-weight: 300; line-height: 40px; letter-spacing: -0.03em; transition: translate 0.24s cubic-bezier(0.5, 0, 0.8, 0.4), opacity 0.24s ease; transition-delay: 100ms; }
  .card-mist__unit { margin-top: 5px; font-size: 14px; font-weight: 500; line-height: 16px; letter-spacing: 0.01em; color: rgba(251, 255, 253, 0.86); }
  .card-mist[data-changing] .card-mist__line > span, .card-mist[data-changing] .card-mist__num { translate: 0 -105%; opacity: 0; }
  .card-mist[data-in] .card-mist__line > span, .card-mist[data-in] .card-mist__num { animation: card-mist-in 0.55s cubic-bezier(0.2, 0.9, 0.3, 1) both; animation-delay: calc(var(--i, 2) * 60ms); }
  @keyframes card-mist-in { from { translate: 0 105%; opacity: 0; } to { translate: 0 0; opacity: 1; } }
  .card-mist__oval { position: absolute; z-index: 3; right: 22px; top: 22px; width: 96px; height: 132px; padding: 0; border: 0; border-radius: 48px; overflow: hidden; cursor: pointer; background: var(--card-mist-g); -webkit-tap-highlight-color: transparent; outline: 0;
    box-shadow: 0 0 34px 4px color-mix(in oklab, var(--card-mist-g) 60%, transparent), 0 10px 22px -10px color-mix(in oklab, var(--card-mist-a) 80%, transparent); transition: translate 0.4s cubic-bezier(0.3, 1.3, 0.4, 1), box-shadow 0.4s ease; }
  .card-mist__oval:hover { translate: 0 -2px; box-shadow: 0 0 40px 8px color-mix(in oklab, var(--card-mist-g) 70%, transparent), 0 14px 24px -10px color-mix(in oklab, var(--card-mist-a) 85%, transparent); }
  .card-mist__oval:active { translate: 0 0; }
  .card-mist__oval:focus-visible { box-shadow: 0 0 0 2px var(--card-mist-a), 0 0 0 4px #ffffff, 0 0 34px 4px color-mix(in oklab, var(--card-mist-g) 60%, transparent); }
  .card-mist__face { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; transition: filter 0.26s ease, opacity 0.26s ease, scale 0.5s ease; }
  .card-mist[data-changing] .card-mist__face { filter: blur(12px); opacity: 0; scale: 1.08; }
  .card-mist__oval::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: inset 0 0 14px 5px color-mix(in oklab, var(--card-mist-c) 78%, #ffffff), inset 0 0 0 1px rgba(255, 255, 255, 0.5), inset 0 2px 1px rgba(255, 255, 255, 0.55); }
  .card-mist__note { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    .card-mist, .card-mist__oval, .card-mist__face, .card-mist__light, .card-mist__line > span, .card-mist__num { transition: none; }
    .card-mist__field, .card-mist[data-in] .card-mist__line > span, .card-mist[data-in] .card-mist__num { animation: none; }
  }
`;

const PEOPLE = [
  { first: 'Dana', last: 'Kole', days: 12, face: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=256&h=340&fit=crop&crop=face', a: '#1c5470', b: '#2f7b9d', c: '#a2d6ec', g: '#a6e4fc' },
  { first: 'Ana', last: 'Ruiz', days: 5, face: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=256&h=340&fit=crop&crop=face', a: '#7d3a47', b: '#a35663', c: '#ecbcc2', g: '#e9b5ba' },
  { first: 'Maya', last: 'Okafor', days: 3, face: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=256&h=340&fit=crop&crop=face', a: '#1d5a4b', b: '#33806c', c: '#a3d8c6', g: '#aae4ce' },
];

export function MistCard() {
  const [idx, setIdx] = useState(0);
  const [changing, setChanging] = useState(false);
  const [moved, setMoved] = useState(false);
  const root = useRef<HTMLElement>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (dir: number) => {
    if (changing) return;
    const next = (idx + dir + PEOPLE.length) % PEOPLE.length;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
      setIdx(next);
      return;
    }
    setChanging(true);
    const img = new window.Image();
    img.src = PEOPLE[next].face;
    const ready = img.decode ? img.decode().catch(() => undefined) : Promise.resolve();
    timer.current = window.setTimeout(() => {
      ready.then(() => {
        setIdx(next);
        setMoved(true);
        setChanging(false);
      });
    }, 300);
  };
  const onKey = (e: KeyboardEvent) => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    go(dir);
  };
  const onMove = (e: PointerEvent) => {
    const el = root.current;
    if (!el || e.pointerType === 'touch') return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--card-mist-mx', `${(((e.clientX - b.left) / b.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--card-mist-my', `${(((e.clientY - b.top) / b.height) * 100).toFixed(1)}%`);
  };

  const p = PEOPLE[idx];
  const next = PEOPLE[(idx + 1) % PEOPLE.length];
  return (
    <>
      <style href="kit-cards-mist" precedence="kit">
        {css}
      </style>
      <section
        ref={root}
        className="card-mist"
        aria-label="Profile"
        data-changing={changing ? '' : undefined}
        data-in={moved ? '' : undefined}
        onPointerMove={onMove}
        style={{ '--card-mist-a': p.a, '--card-mist-b': p.b, '--card-mist-c': p.c, '--card-mist-g': p.g } as CSSProperties}
      >
        <i className="card-mist__field card-mist__field--one" aria-hidden="true" />
        <i className="card-mist__field card-mist__field--two" aria-hidden="true" />
        <i className="card-mist__frost" aria-hidden="true" />
        <i className="card-mist__light" aria-hidden="true" />
        <div className="card-mist__copy" aria-hidden="true">
          <p className="card-mist__name">
            <span className="card-mist__line">
              <span key={`f${idx}`} style={{ '--i': 0 } as CSSProperties}>
                {p.first}
              </span>
            </span>
            <span className="card-mist__line">
              <span key={`l${idx}`} style={{ '--i': 1 } as CSSProperties}>
                {p.last}
              </span>
            </span>
          </p>
          <p className="card-mist__figure">
            <span key={`n${idx}`} className="card-mist__num">
              {p.days}
            </span>
            <span className="card-mist__unit">days</span>
          </p>
        </div>
        <button type="button" className="card-mist__oval" aria-label={`Show ${next.first} ${next.last}`} onClick={() => go(1)} onKeyDown={onKey}>
          <Image className="card-mist__face" src={p.face} alt="" width={96} height={132} draggable={false} />
        </button>
        <p className="card-mist__note" aria-live="polite">
          {p.first} {p.last}, {p.days} days
        </p>
      </section>
    </>
  );
}

export default MistCard;
