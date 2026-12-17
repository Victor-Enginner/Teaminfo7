"use client";
// Linha do tempo orbital própria. O layout é orbital e estático: sem rotação
// contínua, sem segundo efeito GPU e sem depender de cor para dizer qual passo
// está ativo. Os rótulos ficam em cartões compactos fora do anel central.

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
      {/* Anel externo com trilha entre os passos */}
      <span
        aria-hidden
        className="sete-orbit-ring pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
      />
      <span
        aria-hidden
        className="sete-orbit-ring sete-orbit-ring--inner pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
      />
      {/* Núcleo: passo atual */}
      <span
        aria-hidden
        className="sete-orbit-core pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center"
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8a85]">
          Passo atual
        </span>
        <strong className="mt-1 max-w-[92px] text-[13px] leading-tight text-white">
          {steps[active]?.label}
        </strong>
        <span className="mt-1 font-mono text-[10px] text-[var(--orbit-green)]">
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
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(var(--orbit-radius, 138px)) rotate(${-angle}deg)`,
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
                  "sete-orbit-node group flex min-h-12 w-[104px] flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1.5 text-center transition-colors",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neonRed",
                  isActive ? "text-white" : "text-[#9aa5a0] hover:text-white",
                )}
                data-active={isActive ? "true" : "false"}
              >
                <span
                  className={cn(
                    "font-mono text-[9px] uppercase tracking-[0.18em]",
                    isActive ? "text-[var(--orbit-green)]" : "text-[#6f7a75]",
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                  {isActive ? " · Atual" : ""}
                </span>
                <span className="text-[12px] font-semibold leading-[1.15]">
                  {step.label}
                </span>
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
