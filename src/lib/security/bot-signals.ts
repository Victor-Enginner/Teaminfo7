// Sinais de suspeita para edge/middleware. Esta função é pura e roda em runtime
// edge: não acessa Node, banco nem estado. UA e headers são spoofáveis; use o
// resultado para escolher log/challenge, nunca como prova isolada de bot.

export type RequestSignals = {
  userAgent: string;
  path: string;
  accept?: string | null;
  secFetchMode?: string | null;
};

const SCANNER_UA =
  /nmap|masscan|nikto|sqlmap|wpscan|dirbuster|gobuster|ffuf|whatweb|nuclei|acunetix|nessus|openvas|zap/i;

const SENSITIVE_PATH =
  /^(\/(?:\.env|\.git|\.svn|\.ds_store|wp-login\.php|wp-admin(?:\/|$)|xmlrpc\.php|actuator\/))/;

const HONEYPOT_PATH = /^\/__crawl\//;

export function isSensitivePath(path: string) {
  return SENSITIVE_PATH.test(path);
}

export function isHoneyPotPath(path: string) {
  return HONEYPOT_PATH.test(path);
}

/**
 * 0 = sem indício; 1 = suspeita máxima.
 * Peso é heurístico, não estatístico: .env/wp-admin confirmam tentativa de
 * acesso a recurso protegido, mas um usuário legítimo pode digitar o caminho.
 */
export function suspicionScore(signals: RequestSignals): number {
  let score = 0;

  if (SCANNER_UA.test(signals.userAgent)) score += 0.45;
  if (isSensitivePath(signals.path)) score += 0.35;
  if (isHoneyPotPath(signals.path)) score += 0.5;

  // Sec-Fetch-Mode inesperado para navegação/html sugere ferramenta ou client
  // customizado; sinal fraco porque alguns APIs também usam "cors".
  if (
    signals.secFetchMode &&
    !["navigate", "same-origin", "cors"].includes(signals.secFetchMode)
  ) {
    score += 0.1;
  }

  // Ausência de Accept típico também é fraca: curl e algumas bibliotecas
  // enviam "*/ *" ou nada. Só pontua quando existe um Accept estranho.
  if (
    signals.accept &&
    !/text\/html|application\/json|application\/x-www-form-urlencoded|\*/i.test(
      signals.accept,
    )
  ) {
    score += 0.05;
  }

  return Math.min(1, Number(score.toFixed(2)));
}