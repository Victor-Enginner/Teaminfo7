"use client";
// As decisões são locais. Os endereços fictícios nunca são usados para navegar.
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Gamepad2, ShieldCheck, X, MessageCircle } from "lucide-react";
import { game as g } from "@/content/game";
import { offer } from "@/content/offer";
import { Iphone16Pro } from "@/components/ui/iphone-16-pro";
import { setSession } from "@/lib/storage";
export function PhoneGame() {
  const router = useRouter();
  const [round, set] = useState(-1),
    [correct, mark] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (location.hash === "#jogar") {
      set(0);
      document.getElementById("jogar")?.scrollIntoView({ block: "center" });
    }
  }, []);
  useEffect(() => {
    if (round >= 0) screen.current?.focus({ preventScroll: true });
  }, [round, correct]);
  const item = g.rounds[round];
  function play(i: number) {
    mark(false);
    set(i);
  }
  function fall() {
    const dest = round === 0 ? "/clique" : "/video";
    setSession("sete-aviso", String(round));
    play(-1);
    router.push(dest);
  }
  return (
    <div id="jogar" className="game-shell">
      <Iphone16Pro src="/telefone.jpg" aria-label={offer.preview} role="img" />
      {round < 0 ? (
        <button className="play-phone" onClick={() => play(0)}>
          <span>
            <Gamepad2 size={20} />
            {g.start}
          </span>
        </button>
      ) : (
        <div
          className="inbox"
          tabIndex={-1}
          ref={screen}
          aria-live="polite"
          onKeyDown={(e) => {
            if (e.key === "Escape") play(-1);
          }}
        >
          <button
            className="exit-game"
            aria-label={g.close}
            onClick={() => play(-1)}
          >
            <X size={18} />
          </button>
          <small>{g.title}</small>
          {item ? (
            <>
              <b>
                {g.level} {round + 1}/3
              </b>
              {correct ? (
                <>
                  <ShieldCheck />
                  <p>{item.why}</p>
                  <button onClick={() => play(round + 1)}>
                    {round === 2 ? g.score : g.next}
                  </button>
                </>
              ) : (
                <>
                  <strong>
                    <MessageCircle size={16} />
                    {item.from}
                  </strong>
                  <p>{item.text}</p>
                  {item.link ? (
                    <>
                      <button className="bait" onClick={fall}>
                        {item.url}
                      </button>
                      <button onClick={() => mark(true)}>{g.safe}</button>
                    </>
                  ) : (
                    <button onClick={() => mark(true)}>{g.verified}</button>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <ShieldCheck />
              <b>{g.win}</b>
              <p>{g.tip}</p>
              <button onClick={() => play(0)}>{g.reset}</button>
              <button onClick={() => play(-1)}>{g.exit}</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
