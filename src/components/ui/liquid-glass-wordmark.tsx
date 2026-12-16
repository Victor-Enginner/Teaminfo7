"use client";
// Versão própria e aberta: inspiração apenas na ideia de wordmark em vidro.
// Não copia o footer de Troy Lorents/Automate Flows, não embute fontes e não
// depende de three.js, gsap ou @gsap/react. O brilho é opcional e leve.

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

export type LiquidGlassWordmarkProps = ComponentProps<"footer"> & {
  brand?: string;
  note?: string;
};

type GlassVars = CSSProperties & {
  "--glass-green"?: string;
  "--glass-red"?: string;
};

export function LiquidGlassWordmark({
  brand = "SETE",
  note,
  className,
  children,
  style,
  ...rest
}: LiquidGlassWordmarkProps) {
  const [enhanced, setEnhanced] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const connection = (
        navigator as Navigator & { connection?: { saveData?: boolean } }
      ).connection;
      const supports =
        typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("backdrop-filter", "blur(4px)");
      setEnhanced(!reduce.matches && !connection?.saveData && supports);
    };

    update();
    reduce.addEventListener?.("change", update);
    return () => reduce.removeEventListener?.("change", update);
  }, []);

  const vars = {
    "--glass-green": "var(--green, #45ff9c)",
    "--glass-red": "var(--red, #ff434f)",
    ...style,
  } as GlassVars;

  const glassStyle = {
    background:
      "linear-gradient(120deg, color-mix(in srgb, var(--glass-green) 16%, transparent), rgba(255,255,255,0.04) 48%, color-mix(in srgb, var(--glass-red) 14%, transparent))",
    boxShadow:
      "inset 0 1px 0 rgba(255,255,255,0.35), 0 0 24px rgba(0,0,0,0.7)",
    ...(enhanced
      ? {
          backdropFilter: "blur(4px) saturate(1.15)",
          WebkitBackdropFilter: "blur(4px) saturate(1.15)",
        }
      : {}),
  } as CSSProperties;

  return (
    <footer
      aria-label={`Rodapé ${brand}`}
      {...rest}
      className={cn(
        "sete-liquid-wordmark flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 bg-black px-5 py-10 text-text",
        className,
      )}
      style={vars}
    >
      <span
        className="relative inline-flex min-h-14 items-center rounded-full border border-white/20 px-8 font-display text-3xl font-bold uppercase italic tracking-[0.18em] text-white"
        style={glassStyle}
      >
        <span className="relative">{brand}</span>
      </span>
      {note ? <p className="m-0 font-mono text-xs text-muted">{note}</p> : null}
      {children ? (
        <div className="flex flex-wrap gap-5 font-mono text-xs text-zinc-300">
          {children}
        </div>
      ) : null}
    </footer>
  );
}

export default LiquidGlassWordmark;
