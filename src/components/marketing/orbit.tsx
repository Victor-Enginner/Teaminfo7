"use client";
// A projeção 3D é desenhada apenas quando o diagrama está visível.
import { useEffect, useRef } from "react";
export function Orbit({ advanced }: { advanced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let color = getComputedStyle(el).color;
    const points = Array.from({ length: 240 }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / 240,
        r = Math.sqrt(1 - y * y);
      return [r * Math.cos(i * 2.4), y, r * Math.sin(i * 2.4)];
    });
    const edges = points.flatMap(([x, y, z], i) =>
      points.flatMap(([a, b, c], j) =>
        j > i && (x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 < 0.085
          ? [[i, j]]
          : [],
      ),
    );
    let id = 0,
      visible = false,
      last = -100;
    const draw = (now: number) => {
      if (!visible) return;
      if (!reduce.matches) id = requestAnimationFrame(draw);
      if (now - last < 33 && !reduce.matches) return;
      last = now;
      const box = el.closest("section")!.getBoundingClientRect();
      const t = reduce.matches
        ? 1
        : Math.max(
            0,
            Math.min(1, (innerHeight - box.top) / (innerHeight + box.height)),
          );
      const angle = reduce.matches ? 0 : now * 0.00018 + t * 3;
      const projected = points.map(([x, y, z], i) => {
        const d = x * Math.sin(angle) + z * Math.cos(angle);
        const k = (132 + 80 * t) / (1 - d * 0.18);
        const scatter = Math.max(0, 1 - 3.8 * t);
        return [
          320 +
            (x * Math.cos(angle) - z * Math.sin(angle)) * k +
            scatter * Math.cos(i) * 255,
          320 + y * k + scatter * Math.sin(i) * 255,
          d,
        ];
      });
      ctx.clearRect(0, 0, 640, 640);
      ctx.fillStyle = ctx.strokeStyle = color;
      for (const [i, j] of edges) {
        if (i > t * 680) continue;
        const [x, y, z] = projected[i],
          b = projected[j];
        ctx.globalAlpha = 0.19 + 0.15 * z;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      projected.forEach(([x, y, d], i) => {
        ctx.globalAlpha = 0.6 + 0.4 * d;
        ctx.beginPath();
        ctx.arc(x, y, i % 19 === 0 ? 4 : 1.6 + d, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    const update = () => {
      cancelAnimationFrame(id);
      last = -100;
      draw(performance.now());
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(el);
    const theme = new MutationObserver(() => {
      color = getComputedStyle(el).color;
      update();
    });
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-palette"],
    });
    reduce.addEventListener("change", update);
    return () => {
      observer.disconnect();
      theme.disconnect();
      cancelAnimationFrame(id);
      reduce.removeEventListener("change", update);
    };
  }, [advanced]);
  return <canvas aria-hidden ref={canvas} width={640} height={640} />;
}
