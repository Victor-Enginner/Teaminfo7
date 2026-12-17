"use client";
// Onda própria em canvas 2D. O material recebido diz que os shaders são
// portas "verbatim" de siriWaveCore/siriFluidDotsCore, sem licença declarada,
// então nada foi copiado. Também não há WebGL novo: o efeito GPU do carrossel
// continua sendo o único, e esta onda não abre outro contexto.

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

export interface SiriWaveProps {
  /** Só desenha enquanto true; o integrador liga ao play/pause do vídeo. */
  playing: boolean;
  className?: string;
  label?: string;
  height?: number;
}

type WaveVars = CSSProperties & {
  "--wave-green"?: string;
  "--wave-red"?: string;
};

export function SiriWave({
  playing,
  className,
  label = "Onda de áudio ativa",
  height = 64,
}: SiriWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [blocked, setBlocked] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & {
        connection?: {
          saveData?: boolean;
          addEventListener?: (type: string, listener: () => void) => void;
          removeEventListener?: (type: string, listener: () => void) => void;
        };
      }
    ).connection;

    const update = () => {
      setBlocked(
        reduce.matches || Boolean(connection?.saveData) || document.hidden,
      );
    };

    update();
    reduce.addEventListener?.("change", update);
    connection?.addEventListener?.("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      reduce.removeEventListener?.("change", update);
      connection?.removeEventListener?.("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const styles = window.getComputedStyle(canvas);
    let green = styles.getPropertyValue("--brand").trim() || "#45ff9c";
    const red = "#ffffff";
    const palette = new MutationObserver(() => {green = styles.getPropertyValue("--brand").trim() || "#45ff9c"});
    palette.observe(document.documentElement,{attributes:true,attributeFilter:["data-palette"]});
    let frame = 0;
    let origin = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width * ratio));
      const pixelHeight = Math.max(1, Math.round(rect.height * ratio));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    };

    const clear = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
    };

    const draw = (time: number) => {
      const width = canvas.width;
      const pixelHeight = canvas.height;
      const middle = pixelHeight / 2;
      const amplitude = Math.min(pixelHeight * 0.34, 46);
      if (!origin) origin = time;
      const seconds = (time - origin) / 1000;

      clear();
      context.lineCap = "round";
      context.lineJoin = "round";

      for (let layer = 0; layer < 3; layer++) {
        const scale = 1 - layer * 0.22;
        const speed = 2.1 + layer * 0.55;
        const frequency = 3.2 + layer * 1.7;
        context.beginPath();
        for (let x = 0; x <= width; x += 3) {
          const progress = x / width;
          const envelope = Math.sin(Math.PI * progress) ** 2;
          const phase = progress * Math.PI * frequency - seconds * speed;
          const y =
            middle +
            (Math.sin(phase) * 0.78 + Math.sin(phase * 2.3) * 0.22) *
              amplitude *
              envelope *
              scale;
          if (x === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.globalAlpha = layer === 0 ? 0.95 : layer === 1 ? 0.55 : 0.28;
        context.lineWidth = Math.max(1.5, 2.2 - layer * 0.5);
        context.strokeStyle = layer === 1 ? red : green;
        context.stroke();
      }
      context.globalAlpha = 1;
      frame = window.requestAnimationFrame(draw);
    };

    const drawStill = () => {
      clear();
      const pixelHeight = canvas.height;
      context.globalAlpha = 0.35;
      context.lineWidth = 2;
      context.strokeStyle = green;
      context.beginPath();
      context.moveTo(0, pixelHeight / 2);
      context.lineTo(canvas.width, pixelHeight / 2);
      context.stroke();
      context.globalAlpha = 1;
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);

    resize();
    canvas.addEventListener("contextlost", onLost);
    canvas.addEventListener("contextrestored", onRestored);
    window.addEventListener("resize", resize);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(canvas);

    if (playing && !blocked && !contextLost) {
      frame = window.requestAnimationFrame(draw);
    } else {
      drawStill();
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      palette.disconnect();
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("contextlost", onLost);
      canvas.removeEventListener("contextrestored", onRestored);
      clear();
    };
  }, [blocked, contextLost, playing]);

  const vars: WaveVars = {
    "--wave-green": "var(--green, #45ff9c)",
    "--wave-red": "var(--red, #ff434f)",
  };

  return (
    <span className={cn("block w-full", className)}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="block w-full"
        style={{ ...vars, height }}
      />
      <span className="sr-only" aria-live="polite">
        {playing && !blocked && !contextLost ? label : "Onda parada"}
      </span>
    </span>
  );
}

export default SiriWave;
