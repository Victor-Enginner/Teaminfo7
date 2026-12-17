import "server-only";
import { isIP } from "node:net";
import { transaction } from "./db";

// Netlify informa o cliente no header de conexão; XFF não é confiável quando
// vem com valor sugerido pelo cliente. Fora de produção, aceita XFF para os
// testes locais, que não passam pela edge.
export function clientIp(headers: Headers) {
  const candidates = [
    headers.get("x-nf-client-connection-ip"),
    headers.get("x-real-ip"),
    process.env.NODE_ENV === "production" ? null : headers.get("x-forwarded-for"),
  ];

  for (const candidate of candidates) {
    const value = candidate?.trim().split("%")[0];
    if (value && (isIP(value) === 4 || isIP(value) === 6)) return value;
  }

  return "unknown";
}

/**
 * Contador global no Neon. A versão anterior ficava em memória do processo e
 * não limitava o serviço real quando havia várias instâncias.
 * Falha fechado: sem banco, não há como afirmar que a requisição é permitida.
 */
export async function limited(key: string, max: number, windowMs: number) {
  try {
    const result = await transaction(null, async (c) => {
      const response = await c.query<{ limited: boolean }>(
        "select public.rate_limit_hit($1, $2, $3) as limited",
        [key, windowMs, max],
      );
      return response.rows[0].limited;
    });
    return result;
  } catch {
    return true;
  }
}