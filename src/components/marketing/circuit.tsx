"use client";
// Os seis terminais selecionam a descrição e o circuito iluminado.
import { useState } from "react";
import {
  Video,
  Terminal,
  Layers,
  Users,
  Calendar,
  ChartNoAxesColumn,
  Cpu,
} from "lucide-react";
import { site } from "@/content/site";
export function Circuit() {
  const [active, set] = useState(0);
  return (
    <section className="network">
      <h2>{site.benefits}</h2>
      <div className="board">
        <svg
          aria-hidden
          className="traces"
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
        >
          {site.features.map(([title], i) => (
            <g
              key={title}
              className={active === i ? "lit" : ""}
              transform={i >= 3 ? "translate(1000 0) scale(-1 1)" : undefined}
            >
              {[-7, 0, 7].map((j) => (
                <path
                  key={j}
                  transform={"translate(0 " + j + ")"}
                  pathLength="1"
                  d={
                    [
                      "M160 60H307L419 172H500",
                      "M160 200H500",
                      "M160 340H307L419 228H500",
                    ][i % 3]
                  }
                />
              ))}
              <circle cx="307" cy={60 + 140 * (i % 3)} r="5" />
            </g>
          ))}
        </svg>
        <div className="stack" aria-hidden>
          {[1, 2, 3, 4].map((x) => (
            <i key={x}>{x === 4 && <Cpu />}</i>
          ))}
        </div>
        {site.features.map(([title], i) => {
          const Icon = [
            Video,
            Terminal,
            Layers,
            Users,
            Calendar,
            ChartNoAxesColumn,
          ][i];
          return (
            <button
              key={title}
              aria-pressed={i === active}
              onClick={() => set(i)}
              style={{ gridColumn: i < 3 ? 1 : 3, gridRow: (i % 3) + 1 }}
            >
              <Icon size={20} />
              {title}
            </button>
          );
        })}
      </div>
      <p aria-live="polite">{site.features[active][1]}</p>
    </section>
  );
}
