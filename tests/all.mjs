// Fila completa de testes em um comando.
//
//   $env:SETE_DIST='.next-audit'; node tests/all.mjs
//
// Sem TEST_URL o próprio script sobe uma demo com PGlite em portas livres,
// então nunca briga com processos que o usuário já tem abertos.
// Com TEST_URL, roda contra o endereço informado e não sobe nada.
//
// --only warp,funnel  roda apenas os testes listados.

import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { baseUrl, externalServer, freePort, waitForServer } from "./harness.mjs";

const DIST = process.env.SETE_DIST || ".next-sete-local";
const TEST_SECRET = process.env.SETE_TEST_SECRET || randomBytes(32).toString("hex");
const ORDER = [
  "home",
  "warp",
  "journey",
  "campaign",
  "landing",
  "offer",
  "funnel",
  "game",
  "assets",
  "security",
  "members",
  "auth",
  "db",
];
const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const only = onlyArg ? onlyArg.slice(7).split(",").map((s) => s.trim()) : null;
const queue = only ? ORDER.filter((name) => only.includes(name)) : ORDER;

let db, socket, server;
let url = baseUrl;

async function startLocalServer() {
  if (!existsSync(`${DIST}/BUILD_ID`))
    throw new Error(
      `Build não encontrado em ${DIST}. Rode: $env:SETE_DIST='${DIST}'; npm.cmd run build`,
    );
  const dbPort = await freePort();
  const webPort = await freePort();
  db = await PGlite.create();
  for (const file of ["auth", "migrations/0001_init", "seed", "payment", "leads", "trials", "migrations/0002_security", "migrations/0003_admin", "migrations/0004_plans", "migrations/0005_rate_limit", "migrations/0006_audit_log", "migrations/0007_email_verification_and_captcha", "migrations/0008_username_and_scrypt"])
    await db.exec(readFileSync("database/" + file + ".sql", "utf8"));
  socket = new PGLiteSocketServer({ db, host: "127.0.0.1", port: dbPort, maxConnections: 6 });
  await socket.start();
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(webPort)],
    {
      stdio: ["ignore", "ignore", "inherit"],
      env: {
        ...process.env,
        SETE_DIST: DIST,
        DATABASE_URL: `postgres://postgres@127.0.0.1:${dbPort}/postgres`,
        ABACATEPAY_API_KEY: "",
        TELEGRAM_INVITE_URL: "",
        WHATSAPP_INVITE_URL: "",
        SETE_TEST_SECRET: TEST_SECRET,
        SETE_SKIP_MX_IN_TEST: "1",
      },
    },
  );
  url = `http://localhost:${webPort}`;
  await waitForServer(url, { child: server });
  console.log(`Build ${DIST} servido em ${url} (PGlite na porta ${dbPort})`);
}

function run(name) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(process.execPath, [`tests/${name}.mjs`], {
      stdio: "inherit",
      env: {
        ...process.env,
        SETE_DIST: DIST,
        TEST_URL: url,
        ...(externalServer ? {} : { SETE_TEST_SECRET: TEST_SECRET }),
      },
    });
    child.on("exit", (code) => resolve({ name, code, ms: Date.now() - started }));
  });
}

async function cleanup() {
  server?.kill();
  if (socket) await socket.stop().catch(() => {});
  await db?.close().catch(() => {});
}

process.on("SIGINT", async () => {
  await cleanup();
  process.exit(130);
});

try {
  if (!externalServer) await startLocalServer();
  else console.log(`Rodando contra TEST_URL=${url}`);

  const started = Date.now();
  const results = [];
  for (const name of queue) {
    console.log(`\n### ${name}`);
    const result = await run(name);
    results.push(result);
    console.log(
      result.code === 0
        ? `OK ${name} (${(result.ms / 1000).toFixed(1)}s)`
        : `FALHOU ${name} (código ${result.code})`,
    );
  }

  const failed = results.filter((r) => r.code !== 0);
  console.log(`\n═══ Fila: ${results.length - failed.length}/${results.length} ok em ${((
    Date.now() - started) / 1000).toFixed(1)}s`);
  for (const r of failed) console.log(`  falhou: ${r.name}`);
  if (!externalServer) console.log(`  build: ${DIST}`);
  process.exitCode = failed.length ? 1 : 0;
} finally {
  await cleanup();
}
