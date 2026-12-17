"use client";
// Linha do tempo orbital própria. O arquivo recebido não traz licença e usa
// components de UI que não existem aqui, então não foi copiado. O layout é
// orbital e estático: sem rotação contínua, sem segundo efeito GPU e sem
// depender de cor para dizer qual passo está ativo.

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/utils";

export interface OrbitalStep {
  id: string;
  label: string;
  description?: string;
}

export interface RadialOrbitalTimelineProps {
  steps: readonly OrbitalStep[];
  /** Se informado, o componente fica controlado por quem integra. */
  activeIndex?: number;
  onActiveChange?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
}

type OrbitVars = CSSProperties & {
  "--orbit-green"?: string;
  "--orbit-red"?: string;
  "--orbit-radius"?: string;
};

export function RadialOrbitalTimeline({
  steps,
  activeIndex,
  onActiveChange,
  ariaLabel = "Linha do tempo da trilha",
  className,
}: RadialOrbitalTimelineProps) {
  const [internal, setInternal] = useState(0);
  const uid = useId();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const active =
    activeIndex === undefined
      ? Math.min(internal, Math.max(steps.length - 1, 0))
      : Math.min(Math.max(activeIndex, 0), Math.max(steps.length - 1, 0));

  function select(index: number) {
    if (!steps.length) return;
    const safe = Math.min(Math.max(index, 0), steps.length - 1);
    setInternal(safe);
    onActiveChange?.(safe);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = steps.length - 1;
    let next = index;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = index === 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }

    event.preventDefault();
    buttons.current[next]?.focus();
    select(next);
  }

  if (!steps.length) return null;

  const vars: OrbitVars = {
    "--orbit-green": "var(--brand, #45ff9c)",
    "--orbit-red": "var(--red, #ff434f)",

  };

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("sete-radial-timeline relative mx-auto h-[340px] w-full max-w-xl", className)}
      style={vars}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15"
        style={{ boxShadow: "inset 0 0 32px color-mix(in srgb, var(--orbit-green) 8%, transparent)" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 w-36 -translate-x-1/2 -translate-y-1/2 text-center"
      >
        <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Passo atual
        </span>
        <strong className="block text-sm text-white">
          {steps[active]?.label}
        </strong>
        <span className="block font-mono text-[10px] text-muted">
          {active + 1} de {steps.length}
        </span>
      </span>

      <ol className="m-0 h-full w-full list-none p-0">
        {steps.map((step, index) => {
          const angle = -90 + (360 / steps.length) * index;
          const isActive = index === active;
          return (
            <li
              key={step.id}
              className="absolute left-1/2 top-1/2"
              style={{
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(var(--orbit-radius, 120px)) rotate(${-angle}deg)`,
              }}
            >
              <button
                ref={(element) => {
                  buttons.current[index] = element;
                }}
                type="button"
                aria-label={`Passo ${index + 1} de ${steps.length}: ${step.label}${isActive ? ", atual" : ""}`}
                aria-current={isActive ? "step" : undefined}
                aria-describedby={
                  step.description ? `${uid}-${index}-desc` : undefined
                }
                tabIndex={isActive ? 0 : -1}
                onClick={() => select(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  "flex min-h-16 w-32 flex-col items-center justify-center rounded-full border bg-black px-3 py-2 text-center sm:w-36",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neonRed",
                  isActive ? "text-white" : "text-muted hover:text-white",
                )}
                style={{
                  borderColor: isActive
                    ? "var(--orbit-green)"
                    : "rgba(255,255,255,0.2)",
                  boxShadow: isActive
                    ? "0 0 18px color-mix(in srgb, var(--orbit-green) 35%, transparent)"
                    : "none",
                }}
              >
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-xs font-bold leading-tight">{step.label}</span>
                {isActive ? (
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--orbit-green)]">
                    Atual
                  </span>
                ) : null}
              </button>
              {step.description ? (
                <span id={`${uid}-${index}-desc`} className="sr-only">
                  {step.description}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <p className="sr-only" aria-live="polite">
        Passo {active + 1} de {steps.length}: {steps[active]?.label}
      </p>
    </nav>
  );
}

export default RadialOrbitalTimeline;
