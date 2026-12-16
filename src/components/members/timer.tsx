"use client";
// Bloqueia a prévia aberta ao fim do prazo e revalida quando a aba volta.
import { useEffect, useState } from "react";
import { offer as o } from "@/content/offer";
export function Timer({ seconds }: { seconds: number }) {
  const [left, set] = useState(seconds);
  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    function sync() {
      const delta = Math.ceil((end - Date.now()) / 1000);
      if (delta <= 0) location.replace("/planos?teste=fim");
      else set(delta);
    }
    const id = setInterval(sync, 1000);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [seconds]);
  return (
    <a className="time-pass" href="/planos" title={o.remaining}>
      {[Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
        .map((n) => String(n).padStart(2, "0"))
        .join(":")}{" "}
      · {o.paid}
    </a>
  );
}
