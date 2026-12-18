"use client";
// Persiste a paleta sem mudar a trilha escolhida.
import { useEffect, useState } from "react";
import { PixelKeycap } from "./pixel-keycap";
import { offer as o } from "@/content/offer";
import { getLocal, setLocal } from "@/lib/storage";
export function ThemeSwitch() {
  const [red, set] = useState(false);
  function apply(next: boolean) {
    document.documentElement.dataset.palette = next ? "red" : "green";
    set(next);
  }
  useEffect(() => apply(getLocal("sete-cor") === "red"), []);
  return (
    <div className="theme-key">
      <PixelKeycap
        title={o.theme}
        pressedState={red}
        label={red ? o.red : o.green}
        logo="/pato.png"
        logoSize={0.39}
        pixels={5}
        accentColor="var(--brand)"
        legendColor="var(--brand)"
        size={80}
        background="transparent"
        onActivate={() => {
          apply(!red);
          setLocal("sete-cor", red ? "green" : "red");
        }}
      />
    </div>
  );
}
