import fs from "node:fs";
import { spawnSync } from "node:child_process";

function readEnv(file) {
  const out = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i > 0) out[line.slice(0, i)] = line.slice(i + 1);
  }
  return out;
}

const local = readEnv(".env.local");
const pooled = local.DATABASE_URL;
if (!pooled) throw Error("DATABASE_URL não encontrada em .env.local");

const direct = new URL(pooled);
direct.hostname = direct.hostname.replace(/-pooler(?=\.)/, "");
direct.searchParams.set("sslmode", "verify-full");

const pairs = {
  DATABASE_URL: pooled,
  DATABASE_DIRECT_URL: direct.href,
};

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
for (const [key, value] of Object.entries(pairs)) {
  const result = spawnSync(
    npx,
    [
      "--yes",
      "netlify-cli@latest",
      "env:set",
      key,
      value,
      "--context",
      "production",
      "--force",
    ],
    { stdio: "inherit" },
  );
  if (result.status !== 0) {
    throw Error(`Falha ao configurar ${key} em produção`);
  }
}

console.log("Netlify: DATABASE_URL e DATABASE_DIRECT_URL configurados em builds/runtime (produção).");