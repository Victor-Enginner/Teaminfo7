import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";

const DIST = process.env.SETE_DIST || ".next-sete-local";

async function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function fetchHome(url, child) {
  let response;
  for (let i = 0; i < 40 && !response; i++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (child && child.exitCode !== null) throw Error("Servidor indisponível");
    response = await fetch(url).catch(() => null);
  }
  return response;
}

let child;
try {
  let baseUrl = process.env.TEST_URL;
  if (baseUrl) {
    console.log(`Usando TEST_URL=${baseUrl} (build informado pelo chamador)`);
  } else {
    assert.notEqual(DIST, ".next", "Use SETE_DIST com um build explícito, não .next");
    assert.ok(
      existsSync(`${DIST}/BUILD_ID`),
      `Build não encontrado em ${DIST}. Rode: $env:SETE_DIST='${DIST}'; npm.cmd run build`,
    );
    const port = await freePort();
    baseUrl = `http://localhost:${port}`;
    console.log(`Subindo build ${DIST} em ${baseUrl}`);
    child = spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
      { stdio: "inherit", env: { ...process.env, SETE_DIST: DIST } },
    );
  }
  const response = await fetchHome(baseUrl, child);
  assert.equal(response?.status, 200);
  const html = await response.text();
  assert.match(html, /backdrop-grid/);
  assert.match(html, /class="hero"/);
  assert.match(html, /class="scene"/);
  assert.match(html, /vt-cta/);
  console.log("Página inicial OK");
} finally {
  child?.kill();
}
