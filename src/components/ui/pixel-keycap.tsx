"use client";
// Os pixels reagem à tecla e pausam fora da tela.

// Pixel Keycap by Dot: https://bydot.co/component/pixel-keycap

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

export interface PixelKeycapProps {
  onActivate: () => void;
  pressedState: boolean;
  title: string;
  /** The legend in the bottom-right corner */
  label?: string;
  /** Your logo (SVG or transparent PNG) in the top-left corner; leave empty for the Dot mark */
  logo?: string;
  /** Logo size as a share of the key top (0.1–0.4) */
  logoSize?: number;
  /** How many pixels are in the strip on the right edge (3–8) */
  pixels?: number;
  /**
   * "fill": the pixels light up one by one until the strip is full, blink, and start again.
   * "chase": one pixel at a time runs down the strip.
   */
  pattern?: "fill" | "chase";
  /** Milliseconds between one pixel and the next */
  speed?: number;
  /** Width of the key in px */
  size?: number;
  accentColor?: string;
  keyColor?: string;
  /** The legend text */
  legendColor?: string;
  /** The built-in Dot mark */
  logoColor?: string;
  /** Behind the key; "transparent" for none */
  background?: string;
  className?: string;
  style?: CSSProperties;
}

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

/**
 * Mix the key colour towards white (k > 0) or black (k < 0). Mixed by the browser, so any CSS colour
 * works (hex with or without alpha, rgb(), hsl(), a name, a CSS variable; Framer hands over rgba())
 */
function tone(color: string, k: number) {
  const base = color.trim() || "#161616";
  return `color-mix(in srgb, ${base}, ${k >= 0 ? "white" : "black"} ${Math.round(Math.abs(k) * 100)}%)`;
}

/** The Dot mark */
function DotMark({ color, width }: { color: string; width: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 28"
      fill={color}
      style={{
        display: "block",
        width,
        height: "auto",
        aspectRatio: "24 / 28",
      }}
    >
      <path d="M17.4545 0H13.0908V25.5769H17.4545V0Z" />
      <path d="M0 23.6923L0 28H17.4545V23.6923H0Z" />
      <path d="M4.36364 21.5385H0V16.1539C0 13.1801 2.44208 10.7693 5.45455 10.7693H21.8182V15.077H5.45455C4.85206 15.077 4.36364 15.5591 4.36364 16.1539V21.5385Z" />
      <path d="M23.9999 25.8462C23.9999 24.6567 23.023 23.6924 21.818 23.6924C20.6131 23.6924 19.6362 24.6567 19.6362 25.8462C19.6362 27.0358 20.6131 28.0001 21.818 28.0001C23.023 28.0001 23.9999 27.0358 23.9999 25.8462Z" />
    </svg>
  );
}

/**
 * Which pixels are lit at each step of the loop. Fill: one more pixel each step until the strip
 * is full, a pause, three blinks of the full strip, then a short dark pause before it fills again.
 * Chase: one pixel at a time, bottom to top.
 */
function buildFrames(n: number, pattern: "fill" | "chase"): number[][] {
  const range = (k: number) => Array.from({ length: k }, (_, i) => i);
  if (pattern === "chase") return [...range(n).map((i) => [i]), [], []];
  const all = range(n);
  return [
    [],
    ...range(n).map((i) => range(i + 1)),
    all,
    all,
    all, // hold full
    [],
    all,
    [],
    all,
    [],
    all, // three blinks
    all,
    all,
    [],
    [], // dark before refilling
  ];
}

/**
 * A soft-touch keycap with your logo and legend, and a strip of pixels down its right edge that
 * light up one by one until it's full, blink, and start again. It lifts on hover and presses down
 * when clicked; a click also starts the fill over.
 */
export function PixelKeycap({
  label,
  title,
  pressedState,
  onActivate,
  logo,
  logoSize = 0.2,
  pixels = 5,
  pattern = "fill",
  speed = 180,
  size = 360,
  accentColor = "#C6F432",
  keyColor = "#161616",
  legendColor = "#8A8A8A",
  logoColor = "#6F6F6F",
  background = "#141414",
  className,
  style,
}: PixelKeycapProps) {
  const n = Math.round(Math.min(8, Math.max(3, pixels)));
  const step = Math.max(60, speed);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [hover, setHover] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [run, setRun] = useState(0);
  const [onScreen, setOnScreen] = useState(true);
  const frames = buildFrames(n, pattern);
  const count = frames.length;

  // Only step the pixels while the key is on screen
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !onScreen) return;
    let f = 0;
    const id = window.setInterval(() => {
      f = (f + 1) % count;
      setFrame(f);
    }, step);
    return () => window.clearInterval(id);
  }, [count, step, reduced, run, onScreen]);

  const lit = reduced ? null : new Set(frames[frame % count]);
  const logoShare = Math.min(0.4, Math.max(0.1, logoSize));
  const restart = () => {
    setFrame(0);
    setRun((r) => r + 1);
  };
  const isKey = (key: string) => key === "Enter" || key === " ";

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background,
        // The design is drawn at 360px; --u is one of those pixels at the size shown. The key
        // shrinks to fit narrow parents (90% of the width) instead of being cut off.
        containerType: "inline-size",
        ["--u" as string]: `calc(min(${Math.max(80, size)}px, 90cqw) / 360)`,
        ...style,
      }}
    >
      <button
        type="button"
        className="palette"
        aria-label={title}
        title={title}
        aria-pressed={pressedState}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => {
          setHover(false);
          setPressed(false);
        }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onKeyDown={(e) => {
          if (isKey(e.key)) setPressed(true);
        }}
        onKeyUp={(e) => {
          if (isKey(e.key)) setPressed(false);
        }}
        onBlur={() => setPressed(false)}
        onClick={() => {
          restart();
          onActivate();
        }}
        style={{
          position: "relative",
          width: u(360),
          height: u(360),
          flexShrink: 0,
          borderRadius: u(72),
          border: 0,
          padding: u(22),
          cursor: "pointer",
          background: `linear-gradient(160deg, ${tone(keyColor, 0.1)} 0%, ${tone(keyColor, -0.12)} 45%, ${tone(keyColor, -0.55)} 100%)`,
          boxShadow: `0 ${u(29)} ${u(58)} rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -2px 0 rgba(0,0,0,0.6)`,
          transform: pressed
            ? `translateY(${u(3)}) scale(0.985)`
            : hover
              ? `translateY(${u(-2)})`
              : "none",
          transition: reduced ? "none" : "transform 0.12s ease",
          outlineOffset: u(6),
        }}
      >
        {/* The dished top, with the logo and the legend */}
        <span
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxSizing: "border-box",
            width: "100%",
            height: "100%",
            borderRadius: u(58),
            padding: `${u(28)} ${u(30)}`,
            background: `radial-gradient(120% 90% at 30% 15%, ${tone(keyColor, 0.07)} 0%, ${tone(keyColor, -0.02)} 55%, ${tone(keyColor, -0.25)} 100%)`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), inset 0 ${u(-7)} ${u(18)} rgba(0,0,0,0.7), 0 0 0 1px ${tone(keyColor, -0.7)}`,
          }}
        >
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt=""
              style={{
                width: u(360 * logoShare),
                height: "auto",
                display: "block",
                objectFit: "contain",
                objectPosition: "left top",
              }}
            />
          ) : (
            <DotMark color={logoColor} width={u(360 * logoShare)} />
          )}
          <span
            style={{
              alignSelf: "flex-end",
              fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
              fontSize: u(54),
              fontWeight: 500,
              letterSpacing: "-0.01em",
              lineHeight: 1,
              color: legendColor,
            }}
          >
            {label}
          </span>
        </span>

        {/* The pixel strip on the right edge: pixel 0 sits at the bottom, so the light climbs up */}
        <span
          aria-hidden
          style={{
            position: "absolute",
            right: u(7),
            top: u(92),
            display: "flex",
            flexDirection: "column-reverse",
            gap: u(3),
          }}
        >
          {Array.from({ length: n }, (_, i) => {
            const on = lit ? lit.has(i) : true;
            return (
              <span
                key={i}
                style={{
                  display: "block",
                  width: u(7),
                  height: u(7),
                  borderRadius: `max(1px, ${u(1)})`,
                  background: accentColor,
                  opacity: on ? 1 : 0.12,
                  boxShadow: on ? `0 0 ${u(8)} ${accentColor}` : "none",
                  transition: "opacity 60ms linear",
                }}
              />
            );
          })}
        </span>
      </button>
    </div>
  );
}

/** A length in the 360px design, scaled to the size shown */
const u = (px: number) => `calc(var(--u) * ${Math.round(px * 100) / 100})`;

export default PixelKeycap;
