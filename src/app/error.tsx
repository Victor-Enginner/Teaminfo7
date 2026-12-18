"use client";
// Última barreira: uma falha no cliente mostra recuperação em português
// em vez da tela genérica em inglês do Next.
import { useEffect } from "react";

const box: React.CSSProperties = {
  minHeight: "100dvh",
  display: "grid",
  placeItems: "center",
  padding: "24px",
  background: "#0A0A0C",
  color: "#EDEDED",
  fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  textAlign: "center",
};
const title: React.CSSProperties = {
  margin: "0 0 12px",
  fontFamily: '"Oswald", ui-sans-serif, sans-serif',
  fontSize: "clamp(28px, 6vw, 44px)",
  textTransform: "uppercase",
  letterSpacing: "0.02em",
};
const text: React.CSSProperties = {
  margin: "0 auto 24px",
  maxWidth: "46ch",
  color: "#7A7A85",
  fontSize: 15,
  lineHeight: 1.6,
};
const button: React.CSSProperties = {
  padding: "12px 22px",
  border: "1px solid #FF2B2B",
  borderRadius: 2,
  background: "#3A0F0F",
  color: "#EDEDED",
  font: "inherit",
  fontSize: 14,
  cursor: "pointer",
};

function recover(error: Error & { digest?: string }) {
  // Build antigo depois de um deploy: recarrega uma vez para buscar a versão nova.
  const stale =
    /Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed|Failed to find Server Action|An unexpected response was received from the server/i.test(
      error?.message || "",
    );
  if (!stale) return;
  try {
    const last = Number(sessionStorage.getItem("sete-reload") || 0);
    // Evita laço: só recarrega de novo depois de 15 segundos.
    if (Date.now() - last < 15_000) return;
    sessionStorage.setItem("sete-reload", String(Date.now()));
    window.location.reload();
  } catch {
    // Sem storage: não recarrega sozinho para não criar laço infinito.
  }
}

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[SETE] erro no cliente:", error?.message || error);
    try {
      void fetch("/api/client-error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: String(error?.message || error || "").slice(0, 500),
          digest: String(error?.digest || "").slice(0, 100),
          path: window.location.pathname + window.location.search,
        }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Sem rede: segue para a recuperação local.
    }
    recover(error);
  }, [error]);

  const detail = String(error?.message || error || "").replace(/\s+/g, " ").slice(0, 160);
  const code = error?.digest ? ` · ${error.digest}` : "";

  return (
    <main style={box} role="alert">
      <div>
        <h1 style={title}>Algo travou aqui</h1>
        <p style={text}>
          Não foi possível mostrar esta página. Recarregue para continuar. Se o
          erro persistir, ative cookies e dados do site no navegador.
        </p>
        {(detail || code) && (
          <p
            style={{
              margin: "0 auto 16px",
              maxWidth: "62ch",
              color: "#7A7A85",
              fontFamily: "ui-monospace, monospace",
              fontSize: 11,
              wordBreak: "break-word",
            }}
          >
            {detail}
            {code}
          </p>
        )}

        <button
          type="button"
          style={button}
          onClick={() => {
            try {
              sessionStorage.removeItem("sete-reload");
            } catch {
              // Storage indisponível.
            }
            reset();
            window.location.reload();
          }}
        >
          Recarregar página
        </button>
      </div>
    </main>
  );
}
