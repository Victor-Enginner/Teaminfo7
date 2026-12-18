"use client";
// Captura falhas na raiz (layout/hidratação), fora do alcance de error.tsx.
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

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    console.error("[SETE] erro global no cliente:", error?.message || error);
  }, [error]);
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, background: "#0A0A0C" }}>
        <main style={box} role="alert">
          <div>
            <h1 style={title}>Algo travou aqui</h1>
            <p style={text}>
              Não foi possível mostrar esta página. Recarregue para continuar.
              Se o erro persistir, ative cookies e dados do site no navegador.
            </p>
            <button
              type="button"
              style={button}
              onClick={() => window.location.reload()}
            >
              Recarregar página
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
