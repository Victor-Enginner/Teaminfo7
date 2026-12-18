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
  // Chunk antigo depois de um deploy: recarrega uma vez para buscar a versão nova.
  const stale =
    /Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
      error?.message || "",
    );
  if (!stale) return;
  try {
    if (sessionStorage.getItem("sete-reload") === "1") return;
    sessionStorage.setItem("sete-reload", "1");
  } catch {
    // Sem storage: evita laço recarregando só quando há sinal claro de chunk.
  }
  window.location.reload();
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
    recover(error);
  }, [error]);

  return (
    <main style={box} role="alert">
      <div>
        <h1 style={title}>Algo travou aqui</h1>
        <p style={text}>
          Não foi possível mostrar esta página. Recarregue para continuar. Se o
          erro persistir, ative cookies e dados do site no navegador.
        </p>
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
