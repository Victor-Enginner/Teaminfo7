"use client";
// O navegador controla o contador, a área de transferência e a consulta do pagamento.
import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { pix as t } from "@/content/pix";
export function Payment({ slug }: { slug: string }) {
  const [payment, set] = useState<{
    id: string;
    qr_code: string;
    code: string;
    expires: string;
  } | null>(null);
  const [seconds, time] = useState(0),
    [busy, wait] = useState(false),
    [message, notify] = useState("");
  useEffect(() => {
    if (!payment) return;
    const tick = () =>
      time(
        Math.max(
          0,
          Math.ceil((Date.parse(payment.expires) - Date.now()) / 1000),
        ),
      );
    tick();
    const clock = setInterval(tick, 1000);
    const poll = setInterval(async () => {
      if (Date.now() > Date.parse(payment.expires) + 30000) {
        clearInterval(poll);
        return;
      }
      try {
        const r = await fetch("/api/checkout?id=" + payment.id);
        if (r.ok && (await r.json()).status === "paid")
          location.assign("/checkout/sucesso");
      } catch {
        /* Tentar novamente no próximo intervalo. */
      }
    }, 4000);
    return () => {
      clearInterval(clock);
      clearInterval(poll);
    };
  }, [payment]);
  async function create() {
    wait(true);
    notify("");
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      if (!r.ok) throw Error();
      set(await r.json());
    } catch {
      notify(t.error);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="grid gap-4">
      {payment && seconds > 0 ? (
        <>
          <Image
            className="mx-auto"
            unoptimized
            src={payment.qr_code}
            width={240}
            height={240}
            alt={t.qr}
          />
          <p>
            {t.remaining} {Math.floor(seconds / 60)}:
            {String(seconds % 60).padStart(2, "0")}
          </p>
          <input
            aria-label={t.copy}
            className="p-3 bg-bg w-full min-w-0"
            readOnly
            value={payment.code}
            onFocus={(e) => e.target.select()}
          />
          <Button
            onClick={() =>
              navigator.clipboard
                .writeText(payment.code)
                .then(() => notify(t.copied))
                .catch(() => notify(t.error))
            }
          >
            {t.copy}
          </Button>
          {t.pending}
        </>
      ) : (
        <>
          {payment && t.expired}
          <Button disabled={busy} onClick={create}>
            {t.create}
          </Button>
        </>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
