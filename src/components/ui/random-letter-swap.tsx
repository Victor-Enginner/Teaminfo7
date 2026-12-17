"use client";
// Troca as letras por caracteres aleatórios e assenta no texto no hover/foco.
import { useEffect, useRef, useState } from "react";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function RandomLetterSwap({
  label,
  className,
  staggerDuration = 0.025,
  steps = 5,
}: {
  label: string;
  className?: string;
  staggerDuration?: number;
  transition?: unknown;
  steps?: number;
}) {
  const [chars, setChars] = useState<string[]>(() => label.split(""));
  const timers = useRef<number[]>([]);
  const running = useRef(false);

  useEffect(() => {
    setChars(label.split(""));
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, [label]);

  function swap() {
    if (running.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    running.current = true;
    const letters = label.split("");
    let lastEnd = 0;
    letters.forEach((ch, i) => {
      if (ch === " ") return;
      for (let s = 0; s < steps; s++) {
        const at = i * staggerDuration * 1000 + s * 42;
        lastEnd = Math.max(lastEnd, at + 42);
        timers.current.push(
          window.setTimeout(() => {
            setChars((prev) => {
              const next = [...prev];
              next[i] =
                s === steps - 1 || ch === " "
                  ? ch
                  : LETTERS[Math.floor(Math.random() * LETTERS.length)];
              return next;
            });
          }, at),
        );
      }
    });
    timers.current.push(
      window.setTimeout(() => {
        setChars(letters);
        running.current = false;
      }, lastEnd + 30),
    );
  }

  return (
    <span
      className={"rls " + (className ?? "")}
      aria-label={label}
      onMouseEnter={swap}
      onFocus={swap}
    >
      {chars.map((ch, i) =>
        ch === " " ? (
          <span key={i} className="rls-space" aria-hidden>
            &nbsp;
          </span>
        ) : (
          <span key={i} className="rls-char" aria-hidden>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

export default RandomLetterSwap;
