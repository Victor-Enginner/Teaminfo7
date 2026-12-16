import { createHmac } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { freePort, waitForServer } from "./harness.mjs";
const dbPort = await freePort();
const webPort = await freePort();
const db = await PGlite.create();
for (const file of [
  "auth",
  "migrations/0001_init",
  "seed",
  "payment",
  "leads",
  "trials",
])
  await db.exec(readFileSync("database/" + file + ".sql", "utf8"));
const socket = new PGLiteSocketServer({
  db,
  host: "127.0.0.1",
  port: dbPort,
  maxConnections: 6,
});
await socket.start();
const server = spawn(
  process.execPath,
  [
    "--import",
    "./tests/gateway.mjs",
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    String(webPort),
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      TELEGRAM_INVITE_URL: "https://t.me/example",
      ABACATEPAY_MODE: "test",
      ABACATEPAY_API_KEY: "fake",
      ABACATEPAY_PUBLIC_KEY: "key",
      ABACATEPAY_WEBHOOK_SECRET: "test",
      DATABASE_URL: `postgres://postgres@127.0.0.1:${dbPort}/postgres`,
    },
  },
);
import pg from "pg";
const admin = new pg.Client({
  connectionString: `postgres://postgres@127.0.0.1:${dbPort}/postgres`,
  query_timeout: 7000,
});
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ baseURL: `http://127.0.0.1:${webPort}` });
  await waitForServer(`http://127.0.0.1:${webPort}/`, { child: server });
  const check = async (path, expected) => {
    await p.goto(path);
    console.log(p.url());
    assert.ok(p.url().endsWith(expected));
  };
  await check("/admin", "/entrar");
  await check("/app/comunidade", "/entrar");
  await check("/checkout/12h", "/entrar?plano=12h");
  assert.equal(
    await p.locator('a[href*="/cadastro"]').getAttribute("href"),
    "/cadastro?plano=12h",
  );
  await p.goto("/captura");
  await p.fill("input[type=email]", "teste@example.org");
  await p.check("input[type=checkbox]");
  await p.click("form button:not([type=button])");
  await p.waitForSelector("ol li");
  assert.equal(await p.locator("ol li").count(), 5);
  console.log("Captura OK");
  await check("/app", "/entrar");
  async function submit(path) {
    await p.goto(path);
    await p.fill("input[type=email]", "aluno@example.org");
    await p.fill("input[type=password]", "exemplo-teste-01");
    await p.click("form button[type=submit]");
    await p.waitForURL(
      (url) => !url.pathname.startsWith(path) || url.search.length > 0,
      { timeout: 12000 },
    );
    console.log(p.url());
  }
  await submit("/cadastro");
  await p.waitForURL((url) => url.search === "?expirado=1", { timeout: 6000 });
  assert.ok(p.url().endsWith("expirado=1"));
  console.log("inactive ok");

  await admin.connect();
  await check("/previa", "/experimentar");
  await p.click(".gate button");
  await p.waitForURL("**/previa");
  await p.waitForSelector(".time-pass");
  await check("/app/comunidade", "/planos?expirado=1");
  await check("/experimentar", "/previa");
  assert.equal(
    (
      await admin.query(
        "select * from trials where expires_at-created_at=interval '24 hours'",
      )
    ).rowCount,
    1,
  );
  await admin.query("update trials set expires_at=now()");
  await check("/previa", "/planos?teste=fim");
  await check("/experimentar", "/planos?teste=fim");
  console.log("Teste único OK");
  await check("/checkout/12h", "/checkout/12h");
  const response = p.waitForResponse((r) => r.url().endsWith("/api/checkout"));
  await p.getByRole("button", { name: "Gerar Pix" }).click();
  const r = await response;
  assert.equal(r.status(), 200, await r.text());
  const hook =
    `http://127.0.0.1:${webPort}/api/webhooks/abacatepay?webhookSecret=test`;
  const body = JSON.stringify({
    apiVersion: 2,
    event: "transparent.completed",
    devMode: true,
    data: { transparent: { id: "pix_test", status: "PAID", amount: 990 } },
  });
  const signature = createHmac("sha256", "key").update(body).digest("base64");
  for (const sig of ["invalid", signature, signature]) {
    const result = await fetch(hook, {
      method: "POST",
      headers: { "x-webhook-signature": sig },
      body,
    });
    assert.equal(result.status, sig === "invalid" ? 401 : 200);
  }
  await p.waitForURL("**/checkout/sucesso", { timeout: 15000 });
  assert.equal((await admin.query("select * from audit_log")).rowCount, 1);
  await check("/app/comunidade", "/app/comunidade");
  assert.equal(await p.locator("a[href^='https://t.me/']").count(), 1);
  console.log("Pix simulado OK");
  await p.context().clearCookies();
  await p.goto("/checkout/12h");
  await p.fill("input[type=email]", "aluno@example.org");
  await p.fill("input[type=password]", "exemplo-teste-01");
  await p.click("form button:not([type=button])");
  await p.waitForURL("**/checkout/12h");
  await check("/admin", "/app");
  await admin.query("update profiles set role='admin'");
  await check("/admin", "/admin");
  await admin.query("update access set expira_em=now()");
  await check("/admin", "/planos?expirado=1");
} finally {
  await admin.end();
  await browser?.close();
  server.kill();
  await socket.stop();
  await db.close();
}
