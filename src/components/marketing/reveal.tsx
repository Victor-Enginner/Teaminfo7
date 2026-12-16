"use client";
// Coreografia pós-hero: revelação única ao entrar na tela, só opacity/transform.
// Sem captura de scroll, sem loop e sem filtro animado sobre o conteúdo.
import { motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type ConnectionLike = {
  saveData?: boolean;
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
};

function useSaveData() {
  const [save, setSave] = useState(false);
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: ConnectionLike })
      .connection;
    if (!conn) return;
    const update = () => setSave(!!conn.saveData);
    update();
    conn.addEventListener?.("change", update);
    return () => conn.removeEventListener?.("change", update);
  }, []);
  return save;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className,
  id,
  style,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  style?: CSSProperties;
  delay?: number;
  as?: "div" | "section";
}) {
  const reduce = useReducedMotion();
  const saveData = useSaveData();
  const still = reduce === true || saveData;
  const props = {
    id,
    className,
    style,
    initial: still ? false : { opacity: 0, y: 24 },
    whileInView: still ? undefined : { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-10% 0px -10% 0px" },
    transition: { duration: 0.7, delay, ease: EASE },
  } as const;
  return as === "section" ? (
    <motion.section {...props}>{children}</motion.section>
  ) : (
    <motion.div {...props}>{children}</motion.div>
  );
}

// Linha de luz entre seções: mascara de luz leve (gradiente) que se desenha
// uma única vez, só com transform. Não é um efeito GPU pesado contínuo.
export function ChoreoLine() {
  const reduce = useReducedMotion();
  const saveData = useSaveData();
  const still = reduce === true || saveData;
  return (
    <motion.div
      aria-hidden
      className="choreo-line wrap"
      initial={still ? false : { scaleX: 0, opacity: 0 }}
      whileInView={still ? undefined : { scaleX: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-8% 0px -8% 0px" }}
      transition={{ duration: 0.9, ease: EASE }}
    />
  );
}
