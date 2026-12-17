"use client";
// Navegação própria por pontos. O material do Dot Nav Dock só traz a URL de origem,
// sem licença declarada, por aqui não há cópia do componente nem de seus assets.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/utils";

export interface DotNavSection {
  id: string;
  /** Texto anunciado por leitores de tela e exibido no rótulo lateral. */
  label: string;
}

export interface DotNavDockProps {
  sections: readonly DotNavSection[];
  /** Se informado, o componente fica controlado por quem o integra. */
  activeId?: string;
  onActiveChange?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

type DockVars = CSSProperties & {
  "--dock-green"?: string;
  "--dock-red"?: string;
};

const dockVars: DockVars = {
  "--dock-green": "var(--brand, #45ff9c)",
  "--dock-red": "var(--red, #ff434f)",
};

export function DotNavDock({
  sections,
  activeId,
  onActiveChange,
  ariaLabel = "Navegação por seções",
  className,
}: DotNavDockProps) {
  const [internalActive, setInternalActive] = useState(
    () => sections[0]?.id ?? "",
  );
  const sectionKey = sections.map((section) => section.id).join("|");
  const ids = sectionKey ? sectionKey.split("|") : [];
  const active =
    activeId ?? (ids.includes(internalActive) ? internalActive : ids[0] ?? "");

  const activeRef = useRef(active);
  activeRef.current = active;
  const controlledRef = useRef(activeId);
  controlledRef.current = activeId;
  const changeRef = useRef(onActiveChange);
  changeRef.current = onActiveChange;
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  const setActive = useCallback((id: string) => {
    activeRef.current = id;
    if (controlledRef.current === undefined) setInternalActive(id);
    changeRef.current?.(id);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const immediate = reduced || Boolean(connection?.saveData);
    target.scrollIntoView({
      behavior: immediate ? "instant" : "smooth",
      block: "start",
    });
  }, []);

  const go = useCallback(
    (id: string) => {
      if (!id) return;
      setActive(id);
      scrollToSection(id);
    },
    [scrollToSection, setActive],
  );

  useEffect(() => {
    const dockIds = sectionKey ? sectionKey.split("|") : [];
    if (!dockIds.length) return;
    let frame = 0;

    const sync = () => {
      frame = 0;
      const marker = window.innerHeight * 0.42;
      let closestId = activeRef.current;
      let closest = Number.POSITIVE_INFINITY;

      for (const id of dockIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const distance = Math.max(rect.top - marker, marker - rect.bottom, 0);
        if (distance < closest) {
          closest = distance;
          closestId = id;
        }
      }

      if (closestId && closestId !== activeRef.current) setActive(closestId);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sectionKey, setActive]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = sections.length - 1;
    let next = index;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowUp":
      case "ArrowLeft":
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
    const section = sections[next];
    if (!section) return;
    buttons.current[next]?.focus();
    go(section.id);
  }

  if (!sections.length) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "sete-dot-dock fixed right-3 top-1/2 z-40 -translate-y-1/2",
        className,
      )}
      style={dockVars}
    >
      <ul className="flex flex-col items-center gap-2 rounded-full border border-white/10 bg-black/70 p-2 shadow-[0_0_24px_rgba(0,0,0,0.75)]">
        {sections.map((section, index) => {
          const isActive = section.id === active;
          return (
            <li key={section.id}>
              <button
                ref={(element) => {
                  buttons.current[index] = element;
                }}
                type="button"
                aria-label={section.label}
                aria-current={isActive ? "location" : undefined}
                tabIndex={isActive ? 0 : -1}
                onClick={() => go(section.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  "group relative grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-transparent",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neonRed",
                )}
              >
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 rounded-full border border-white/40"
                  style={{
                    backgroundColor: isActive
                      ? "var(--dock-green)"
                      : "transparent",
                    boxShadow: isActive
                      ? "0 0 12px var(--dock-green)"
                      : "none",
                  }}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-11 hidden whitespace-nowrap rounded-sm border border-white/15 bg-black px-2 py-1 font-mono text-[11px] uppercase tracking-widest text-text opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
                >
                  {section.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default DotNavDock;
