"use client";
// Vitra — Code and Chill. A mola e as ondas acompanham o ponteiro, o link mantém a navegação nativa.
import {
  useEffect,
  useState,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useSpring, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setFine(mq.matches);
    const on = () => setFine(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return fine;
}
type Ripple = { id: number; x: number; y: number; to: number };
export function VitraCta({ label, href }: { label: string; href: string }) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const body = useRef<HTMLSpanElement>(null);
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const lx = useSpring(0, { stiffness: 220, damping: 26 });
  const ly = useSpring(0, { stiffness: 220, damping: 26 });

  const move = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    lx.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    ly.set(((e.clientY - r.top) / r.height - 0.5) * 6);
  };
  const release = () => {
    setPressed(false);
    lx.set(0);
    ly.set(0);
  };

  const down = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    setPressed(true);
    if (reduce || !body.current) return;
    const r = body.current.getBoundingClientRect();
    setRipples((rs) => [
      ...rs,
      {
        id: e.timeStamp,
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        to: (r.width / 40) * 2.4,
      },
    ]);
  };

  const text = (
    <>
      <span>{label}</span>
      <span>{label}</span>
    </>
  );
  return (
    <Link
      href={href}
      aria-label={label}
      className="vt-cta is-on"
      onPointerMove={move}
      onPointerDown={down}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      <motion.span
        ref={body}
        className="vt-cta-body"
        aria-hidden="true"
        style={{ x: lx, y: ly }}
        animate={{ scale: pressed && !reduce ? 0.965 : 1 }}
        transition={
          pressed
            ? { duration: 0.18, ease: "easeOut" }
            : { type: "spring", stiffness: 420, damping: 20 }
        }
      >
        <span className="vt-cta-fill" />
        <span className="vt-cta-shine" />
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="vt-ripple"
            style={{ left: r.x, top: r.y }}
            initial={{ scale: 0, opacity: 0.55 }}
            animate={{ scale: r.to, opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.25, 1, 0.5, 1] }}
            onAnimationComplete={() =>
              setRipples((rs) => rs.filter((x) => x.id !== r.id))
            }
          />
        ))}
        <span className="vt-labels vt-labels-light">{text}</span>
        <span className="vt-labels vt-labels-dark">{text}</span>
        <span className="vt-chip">
          <span className="vt-chip-bg" />
          <span className="vt-arrows">
            <ArrowRight size={14} strokeWidth={2} />
            <ArrowRight size={14} strokeWidth={2} />
          </span>
        </span>
      </motion.span>
    </Link>
  );
}
