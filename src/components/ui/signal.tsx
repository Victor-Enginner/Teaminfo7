"use client";
// O navegador controla a abertura por aba, o aviso do jogo.
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, ShieldAlert } from "lucide-react";
import { game as g } from "@/content/game";
import { getSession, hasSession, removeSession, setSession } from "@/lib/storage";
export function Signal() {
  const path = usePathname();
  const firstVisit = useRef<boolean | null>(null);
  const [show, set] = useState(false),
    [alert, warn] = useState(-1);
  useEffect(() => {
    if (firstVisit.current === null) {
      if (!hasSession()) {
        firstVisit.current = false;
      } else {
        firstVisit.current = !getSession("sete-abertura");
        setSession("sete-abertura", "1");
      }
    }
    if (
      !firstVisit.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    set(true);
    // O fim do vídeo encerra a abertura. Este limite cobre falhas de carregamento.
    const id = setTimeout(() => set(false), 6000);
    const skip = () => set(false);
    window.addEventListener("keydown", skip);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", skip);
    };
  }, []);
  useEffect(() => {
    warn(-1);
    if (path === "/clique" || path === "/video") {
      const key = getSession("sete-aviso");
      if (key === "0" || key === "2") {
        warn(Number(key));
        removeSession("sete-aviso");
      }
    }
  }, [path]);
  return (
    <>
      {show && (
        <button
          className="signal-cut"
          onClick={() => set(false)}
          aria-label={g.skip}
        >
          <video
            muted
            playsInline
            autoPlay
            aria-hidden
            src="/signal.mp4?v=2"
            onPlaying={(event) =>
              event.currentTarget.parentElement?.classList.add("playing")
            }
            onEnded={() => set(false)}
            onError={() => set(false)}
          />
          <span>{g.skip}</span>
        </button>
      )}
      {alert >= 0 && (
        <aside className="trap" role="alert">
          <ShieldAlert />
          <strong>{g.fail}</strong>
          <p>{g.rounds[alert].why}</p>
          <p>{g.note}</p>
          <Link href="/#jogar">{g.retry}</Link>
          <button aria-label={g.dismiss} onClick={() => warn(-1)}>
            <X size={18} />
          </button>
        </aside>
      )}
    </>
  );
}
