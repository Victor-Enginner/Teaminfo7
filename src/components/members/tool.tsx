"use client";
// Arquivos e textos são processados apenas no navegador.
import { useState } from "react";
import { studio as t } from "@/content/studio";
export function Tool({ slug }: { slug: string }) {
  const [out, set] = useState("");
  return (
    <>
      {slug === "checksum" ? (
        <label>
          {t.file}
          <input
            type="file"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              set("");
              if (!file) return;
              try {
                const bytes = await crypto.subtle.digest(
                  "SHA-256",
                  await file.arrayBuffer(),
                );
                set(
                  Array.from(new Uint8Array(bytes), (n) =>
                    n.toString(16).padStart(2, "0"),
                  ).join(""),
                );
              } catch {
                set(t.failed);
              }
            }}
          />
        </label>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget),
              value = String(data.get("source"));
            if (slug === "formato") {
              try {
                set(JSON.stringify(JSON.parse(value), null, 2));
              } catch {
                set(t.invalid);
              }
            } else {
              set(
                Array.from(
                  { length: Math.min(100, Number(data.get("count"))) },
                  (_, i) => value.replaceAll("{n}", String(i + 1)),
                ).join("\n"),
              );
            }
          }}
        >
          <label>
            {slug === "texto" ? t.template : t.names[2]}
            <textarea name="source" required rows={6} maxLength={10000} />
          </label>
          {slug === "texto" && (
            <label>
              {t.count}
              <input
                name="count"
                type="number"
                required
                min={1}
                max={100}
                defaultValue={5}
              />
            </label>
          )}
          <button>{slug === "texto" ? t.generate : t.format}</button>
        </form>
      )}
      {out && (
        <pre aria-label={t.result} aria-live="polite">
          {out}
        </pre>
      )}
    </>
  );
}
