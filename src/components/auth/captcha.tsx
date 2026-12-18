"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

type ChallengePayload = {
  id: string;
  salt: string;
  difficulty: number;
  svg: string;
  turnstileSiteKey: string | null;
};

function leadingZeroBits(bytes: Uint8Array, bits: number) {
  let rem = bits;
  for (let i = 0; i < bytes.length && rem > 0; i += 1) {
    const b = bytes[i];
    if (rem >= 8) {
      if (b !== 0) return false;
      rem -= 8;
    } else {
      const mask = 0xff << (8 - rem);
      return (b & mask) === 0;
    }
  }
  return rem === 0;
}

async function solvePow(salt: string, difficulty: number): Promise<string> {
  if (!globalThis.crypto?.subtle) return "";
  const enc = new TextEncoder();
  for (let n = 0; n < 2_000_000; n += 1) {
    const buf = await crypto.subtle.digest("SHA-256", enc.encode(`${salt}:${n}`));
    if (leadingZeroBits(new Uint8Array(buf), difficulty)) {
      return String(n);
    }
  }
  return "";
}

export function CaptchaField({
  kind = "signup",
  label = "Código de verificação",
  placeholder = "Digite os 5 caracteres",
}: {
  kind?: "signup" | "capture" | "resend";
  label?: string;
  placeholder?: string;
}) {
  const [challenge, setChallenge] = useState<ChallengePayload | null>(null);
  const [powNonce, setPowNonce] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const answerRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const current = ++generation.current;
    if (answerRef.current) answerRef.current.value = "";
    setLoading(true);
    setError(false);
    setChallenge(null);
    setPowNonce("");
    setTurnstileToken("");
    try {
      const res = await fetch(`/api/auth/challenge?kind=${encodeURIComponent(kind)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("challenge");
      const data = (await res.json()) as ChallengePayload;
      const nonce = await solvePow(data.salt, data.difficulty);
      if (current !== generation.current) return;
      if (!nonce) throw new Error("proof unavailable");
      setChallenge(data);
      setPowNonce(nonce);
    } catch {
      if (current === generation.current) setError(true);
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    answerRef.current?.setCustomValidity(loading || error || !challenge || !powNonce || Boolean(challenge.turnstileSiteKey && !turnstileToken) ? "Aguarde a verificação ficar pronta." : "");
  }, [loading, error, challenge, powNonce, turnstileToken]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const siteKey = challenge?.turnstileSiteKey;
    const target = turnstileRef.current;
    if (!siteKey || !target) return;

    const w = window as Window & {
      turnstile?: {
        render: (
          el: HTMLElement,
          opts: { sitekey: string; theme?: string; callback: (token: string) => void },
        ) => string;
        remove?: (id: string) => void;
      };
    };

    let widgetId: string | null = null;
    const mount = () => {
      if (!w.turnstile || !target) return;
      target.innerHTML = "";
      widgetId = w.turnstile.render(target, {
        sitekey: siteKey,
        theme: "dark",
        callback: (token: string) => setTurnstileToken(token),
      });
    };

    if (w.turnstile) {
      mount();
    } else {
      const existing = document.querySelector('script[data-turnstile="1"]');
      if (!existing) {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = "1";
        script.onload = mount;
        document.head.appendChild(script);
      } else {
        existing.addEventListener("load", mount, { once: true });
      }
    }

    return () => {
      if (widgetId && w.turnstile?.remove) {
        w.turnstile.remove(widgetId);
      }
    };
  }, [challenge?.turnstileSiteKey]);

  return (
    <div className="captcha-box">
      <input type="hidden" name="challenge_id" value={challenge?.id ?? ""} />
      <input type="hidden" name="pow_nonce" value={powNonce} />
      <input type="hidden" name="cf_turnstile_response" value={turnstileToken} />
      <div className="hp-field" aria-hidden="true">
        <label>
          Site
          <input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <label htmlFor="captcha-answer">{label}</label>
      {!challenge && <p role="status">{error ? "Não foi possível preparar a verificação. Gere um novo código." : "Preparando verificação..."}</p>}
      <div className="captcha-row">
        <div className="captcha-img">
          {challenge?.svg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`data:image/svg+xml;utf8,${encodeURIComponent(
                challenge.svg.replaceAll("currentColor", "#45ff9c"),
              )}`}
              width={228}
              height={68}
              alt="Código de verificação visual"
            />
          ) : (
            <span>{loading ? "Carregando..." : error ? "Indisponível" : ""}</span>
          )}
        </div>
        <button
          type="button"
          className="captcha-refresh"
          onClick={() => void load()}
          aria-label="Gerar novo código"
          title="Gerar novo código"
        >
          <RefreshCw size={18} />
        </button>
      </div>
      <input
        id="captcha-answer"
        name="captcha_answer"
        type="text"
        required
        ref={answerRef}
        minLength={4}
        maxLength={10}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
      />
      {challenge?.turnstileSiteKey && (
        <div ref={turnstileRef} className="turnstile-slot" />
      )}
    </div>
  );
}
