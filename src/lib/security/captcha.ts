import "server-only";
import {
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import { transaction } from "@/lib/db";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CHALLENGE_TTL_SECONDS = 600;
const POW_DIFFICULTY = 12;

// Fonte vetorial minimalista 4x6 em coordenadas locais para gerar SVG sem <text>.
const GLYPHS: Record<string, string[]> = {
  A: ["M0 6 L2 0 L4 6", "M0.7 4 L3.3 4"],
  B: ["M0 0 L0 6 L2.8 6 L3.6 5.2 L3.6 3.5 L2.8 3 L0 3", "M2.8 3 L3.4 2.4 L3.4 0.7 L2.8 0 L0 0"],
  C: ["M3.8 0.9 L2.9 0 L1.1 0 L0 1.2 L0 4.8 L1.1 6 L2.9 6 L3.8 5.1"],
  D: ["M0 0 L2.4 0 L3.8 1.4 L3.8 4.6 L2.4 6 L0 6 Z"],
  E: ["M3.6 0 L0 0 L0 6 L3.6 6", "M0 3 L2.8 3"],
  F: ["M3.6 0 L0 0 L0 6", "M0 3 L2.8 3"],
  G: ["M3.6 1 L2.8 0 L1 0 L0 1.2 L0 4.8 L1 6 L3 6 L3.8 5 L3.8 3.2 L2.1 3.2"],
  H: ["M0 0 L0 6", "M3.8 0 L3.8 6", "M0 3 L3.8 3"],
  J: ["M3.4 0 L3.4 4.8 L2.4 6 L1 6 L0 4.8"],
  K: ["M0 0 L0 6", "M3.8 0 L0.3 3 L3.8 6"],
  M: ["M0 6 L0 0 L2 3.2 L4 0 L4 6"],
  N: ["M0 6 L0 0 L3.8 6 L3.8 0"],
  P: ["M0 6 L0 0 L2.8 0 L3.8 0.9 L3.8 2.3 L2.8 3.2 L0 3.2"],
  Q: ["M1.9 0 L3.6 1.2 L3.6 4.8 L1.9 6 L0.2 4.8 L0.2 1.2 Z", "M2.3 4.2 L4 6"],
  R: ["M0 6 L0 0 L2.8 0 L3.8 0.9 L3.8 2.3 L2.8 3.2 L0 3.2", "M2 3.2 L3.8 6"],
  S: ["M3.6 0.8 L2.8 0 L1 0 L0 0.9 L0 2.3 L1 3 L2.8 3 L3.8 3.9 L3.8 5.1 L2.8 6 L1 6 L0 5.1"],
  T: ["M0 0 L4 0", "M2 0 L2 6"],
  U: ["M0 0 L0 4.8 L1.1 6 L2.9 6 L3.8 4.8 L3.8 0"],
  V: ["M0 0 L2 6 L4 0"],
  W: ["M0 0 L1 6 L2 2.4 L3 6 L4 0"],
  X: ["M0 0 L4 6", "M4 0 L0 6"],
  Y: ["M0 0 L2 3 L4 0", "M2 3 L2 6"],
  Z: ["M0 0 L4 0 L0 6 L4 6"],
  "2": ["M0.2 1.2 L1.1 0 L2.9 0 L3.8 1 L3.8 2.3 L0 6 L3.8 6"],
  "3": ["M0.2 0.8 L1.2 0 L2.9 0 L3.7 1 L3.7 2.2 L2.7 3 L1.3 3", "M2.7 3 L3.8 3.9 L3.8 5.1 L2.8 6 L1.1 6 L0.2 5.1"],
  "4": ["M2.9 6 L2.9 0 L0 4 L4 4"],
  "5": ["M3.6 0 L0.2 0 L0.2 2.7 L2.9 2.7 L3.8 3.6 L3.8 5.1 L2.8 6 L0.8 6 L0 5.2"],
  "6": ["M3.4 0.8 L2.5 0 L1 0 L0 1.2 L0 4.9 L1 6 L2.9 6 L3.8 5 L3.8 3.6 L2.9 2.8 L0 2.8"],
  "7": ["M0 0 L4 0 L1.4 6"],
  "8": ["M1 3 L0.2 2.2 L0.2 0.9 L1 0 L2.9 0 L3.7 0.9 L3.7 2.2 L2.9 3 Z", "M1 3 L0 3.9 L0 5.1 L1 6 L2.9 6 L3.9 5.1 L3.9 3.9 L2.9 3"],
  "9": ["M3.8 3 L1 3 L0.1 2.2 L0.1 0.9 L1 0 L2.9 0 L3.8 1.1 L3.8 4.8 L2.9 6 L1.1 6 L0.3 5.2"],
};

export function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function renderSvgChallenge(code: string) {
  const width = 228;
  const height = 68;
  const paths: string[] = [];

  // Linhas de ruído para impedir leitura trivial por contorno simples.
  for (let i = 0; i < 6; i += 1) {
    const x1 = randomInt(0, 40);
    const y1 = randomInt(8, height - 8);
    const cx = randomInt(70, 160);
    const cy = randomInt(4, height - 4);
    const x2 = randomInt(180, width);
    const y2 = randomInt(8, height - 8);
    const opacity = (0.18 + randomInt(0, 16) / 100).toFixed(2);
    paths.push(
      `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="currentColor" stroke-width="1.2" opacity="${opacity}" />`,
    );
  }

  for (let i = 0; i < 18; i += 1) {
    const cx = randomInt(6, width - 6);
    const cy = randomInt(6, height - 6);
    const r = (0.8 + randomInt(0, 10) / 10).toFixed(1);
    paths.push(
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" opacity="0.22" />`,
    );
  }

  code.split("").forEach((ch, idx) => {
    const strokes = GLYPHS[ch] ?? [];
    const tx = 20 + idx * 38 + randomInt(-3, 4);
    const ty = 15 + randomInt(-4, 5);
    const rot = randomInt(-15, 16);
    const scale = (5.4 + randomInt(-4, 5) / 10).toFixed(2);
    for (const d of strokes) {
      paths.push(
        `<g transform="translate(${tx} ${ty}) rotate(${rot} 12 18) scale(${scale})"><path d="${d}" fill="none" stroke="currentColor" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" /></g>`,
      );
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Código de verificação visual">${paths.join("")}</svg>`;
}

export function hasLeadingZeroBits(hexDigest: string, bits: number) {
  let remaining = bits;
  for (let i = 0; i < hexDigest.length && remaining > 0; i += 1) {
    const nibble = Number.parseInt(hexDigest[i], 16);
    if (Number.isNaN(nibble)) return false;
    if (remaining >= 4) {
      if (nibble !== 0) return false;
      remaining -= 4;
    } else {
      const mask = 0xf << (4 - remaining);
      if ((nibble & mask) !== 0) return false;
      remaining = 0;
    }
  }
  return remaining === 0;
}

export function isTurnstileEnabled() {
  return Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
      process.env.TURNSTILE_SECRET_KEY,
  );
}

export function canExposeTestCode(providedSecret: string | null) {
  const expected = process.env.SETE_TEST_SECRET;
  if (
    !expected ||
    !providedSecret ||
    process.env.NETLIFY === "true" ||
    process.env.CONTEXT === "production"
  ) {
    return false;
  }
  const a = createHash("sha256").update(providedSecret).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function createChallenge(
  kind: "signup" | "capture" | "resend",
  ip: string,
  testSecretHeader: string | null = null,
) {
  let code = "";
  for (let i = 0; i < 5; i += 1) {
    code += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  const salt = randomBytes(16).toString("hex");
  const answerHash = hashValue(`${salt}:${code}`);
  const ipHash = hashValue(`ip:${ip}`);
  const svg = renderSvgChallenge(code);

  const row = await transaction(null, async (c) => {
    if (Math.random() < 0.08) {
      await c.query(
        "delete from public.auth_challenges where expires_at < now() - interval '1 hour'",
      );
    }
    const res = await c.query<{ id: string }>(
      `insert into public.auth_challenges(kind, salt, answer_hash, difficulty, ip_hash, expires_at)
       values($1, $2, $3, $4, $5, now() + ($6 * interval '1 second'))
       returning id`,
      [kind, salt, answerHash, POW_DIFFICULTY, ipHash, CHALLENGE_TTL_SECONDS],
    );
    return res.rows[0];
  });

  const result: {
    id: string;
    salt: string;
    difficulty: number;
    svg: string;
    turnstileSiteKey: string | null;
    testCode?: string;
  } = {
    id: row.id,
    salt,
    difficulty: POW_DIFFICULTY,
    svg,
    turnstileSiteKey: isTurnstileEnabled()
      ? (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null)
      : null,
  };

  if (canExposeTestCode(testSecretHeader)) {
    result.testCode = code;
  }
  return result;
}

async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token || token.length > 4096) return false;

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      ...(ip && ip !== "unknown" ? { remoteip: ip } : {}),
    });
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function verifyChallengeInput(params: {
  kind: "signup" | "capture" | "resend";
  challengeId: string;
  answer: string;
  powNonce: string;
  honeypot: string;
  turnstileToken: string;
  ip: string;
}) {
  if (params.honeypot.trim() !== "") return false;
  if (
    !/^[0-9a-f-]{36}$/i.test(params.challengeId) ||
    !/^[A-Za-z0-9]{4,10}$/.test(params.answer.trim()) ||
    !/^[0-9]{1,12}$/.test(params.powNonce.trim())
  ) {
    return false;
  }

  if (isTurnstileEnabled()) {
    const turnstileOk = await verifyTurnstile(params.turnstileToken, params.ip);
    if (!turnstileOk) return false;
  }

  const normalizedAnswer = params.answer.trim().toUpperCase();
  const row = await transaction(null, async (c) => {
    const current = await c.query<{
      id: string;
      salt: string;
      answer_hash: string;
      difficulty: number;
    }>(
      `select id, salt, answer_hash, difficulty
       from public.auth_challenges
       where id = $1 and kind = $2 and used_at is null and expires_at > now()`,
      [params.challengeId, params.kind],
    );
    const ch = current.rows[0];
    if (!ch) return null;

    const expectedHash = hashValue(`${ch.salt}:${normalizedAnswer}`);
    const match = timingSafeEqual(
      Buffer.from(expectedHash, "hex"),
      Buffer.from(ch.answer_hash, "hex"),
    );
    if (!match) return null;

    const powDigest = hashValue(`${ch.salt}:${params.powNonce.trim()}`);
    if (!hasLeadingZeroBits(powDigest, ch.difficulty)) return null;

    const consumed = await c.query(
      `update public.auth_challenges
       set used_at = now()
       where id = $1 and used_at is null
       returning id`,
      [ch.id],
    );
    return consumed.rowCount ? ch.id : null;
  });

  return Boolean(row);
}
