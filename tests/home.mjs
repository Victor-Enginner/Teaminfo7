import assert from "node:assert/strict";
import { spawn } from "node:child_process";
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3417"],
  { stdio: "inherit" },
);
try {
  let response;
  for (let i = 0; i < 40 && !response; i++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (child.exitCode !== null) throw Error("Servidor indisponível");
    response = await fetch("http://127.0.0.1:3417").catch(() => null);
  }
  assert.equal(response?.status, 200);
  const html = await response.text();
  assert.match(html, /backdrop-grid/);
  assert.match(html, /bg-accent /);
  console.log("Página inicial OK");
} finally {
  child.kill();
}
