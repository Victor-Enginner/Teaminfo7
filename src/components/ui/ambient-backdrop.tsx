"use client";
// Camada de fundo decorativa: só monta o canvas quando a seção se aproxima da
// tela e nunca com preferência de movimento reduzido.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export function AmbientBackdrop({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => setShow(entry.isIntersecting),
      { rootMargin: "320px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className={"ambient " + (className ?? "")}
      style={style}
    >
      {show ? children : null}
    </div>
  );
}
