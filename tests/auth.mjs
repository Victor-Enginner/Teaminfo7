import { createHmac, randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import pg from "pg";
import { freePort, waitForServer } from "./harness.mjs";

const DIST = process.env.SETE_DIST || ".next-sete-local";
const TEST_SECRET = randomBytes(32).toString("hex");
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
  "migrations/0002_security",
  "migrations/0003_admin",
  "migrations/0004_plans",
  "migrations/0005_rate_limit",
  "migrations/0006_audit_log",
  "migrations/0007_email_verification_and_captcha",
  "migrations/0008_username_and_scrypt",
  "migrations/0009_password_reset",
]) {
  await db.exec(readFileSync("database/" + file + ".sql", "utf8"));
}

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
      SETE_DIST: DIST,
      TELEGRAM_INVITE_URL: "https://t.me/example",
      ABACATEPAY_MODE: "test",
      ABACATEPAY_API_KEY: "fake",
      ABACATEPAY_PUBLIC_KEY: "key",
      ABACATEPAY_WEBHOOK_SECRET: "test",
      DATABASE_URL: `postgres://postgres@127.0.0.1:${dbPort}/postgres`,
      SETE_TEST_SECRET: TEST_SECRET,
      SETE_SKIP_MX_IN_TEST: "1",
    },
  },
);

const admin = new pg.Client({
  connectionString: `postgres://postgres@127.0.0.1:${dbPort}/postgres`,
  query_timeout: 7000,
});

let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ baseURL: `http://localhost:${webPort}` });
  p.setDefaultTimeout(30000);

  let challengeCode = "";
  await p.route("**/api/auth/challenge*", async (route) => {
    const reqUrl = new URL(route.request().url());
    if (reqUrl.searchParams.has("test_verify_email")) {
      await route.continue();
      return;
    }
    const headers = { ...route.request().headers(), "x-sete-test-secret": TEST_SECRET };
    const response = await route.fetch({ headers });
    const json = await response.json();
    if (json.testCode) challengeCode = json.testCode;
    await route.fulfill({ response, body: JSON.stringify(json) });
  });

  await waitForServer(`http://localhost:${webPort}/`, { child: server });

  const check = async (path, expected) => {
    await p.goto(path);
    console.log(p.url());
    assert.ok(p.url().endsWith(expected), `Esperava ${expected}, recebeu ${p.url()}`);
  };

  await check("/admin", "/entrar");
  await check("/app/comunidade", "/entrar");
  await check("/checkout/basico", "/entrar?plano=basico");
  assert.equal(
    await p.locator('a[href*="/cadastro"]').getAttribute("href"),
    "/cadastro?plano=basico",
  );

  // Captura bloqueia example.com e aceita e-mail válido.
  await p.goto("/captura");
  await p.fill("input[type=email]", "pentest@example.com");
  await p.check("input[type=checkbox]");
  await p.click("form button:not([type=button])");
  await p.waitForURL((u) => u.searchParams.get("erro") === "dados");

  await p.fill("input[type=email]", "teste@sete-local.com.br");
  await p.check("input[type=checkbox]");
  await p.click("form button:not([type=button])");
  await p.waitForSelector("ol li");
  assert.equal(await p.locator("ol li").count(), 5);
  console.log("Captura OK");

  await check("/app", "/entrar");

  // Cadastro exige CAPTCHA e envia para verificação de e-mail antes do passe.
  challengeCode = "";
  await p.goto("/cadastro");
  await p.waitForFunction(() => Boolean(document.querySelector('input[name="pow_nonce"]')?.value));
  assert.equal(challengeCode.length, 5);
  await p.fill("input[name=username]", "aluno.teste");
  await p.fill("input[type=email]", "aluno@sete-local.com.br");
  await p.fill("input[type=password]", "exemplo-teste-01");
  await p.fill("#captcha-answer", challengeCode);
  await p.click("form button[type=submit]");
  await p.waitForURL((u) => u.pathname === "/verificar-email", { timeout: 12000 });

  // Sem confirmar e-mail, /experimentar bloqueia e devolve para /verificar-email.
  await p.goto("/experimentar");
  await p.waitForURL((u) => u.pathname === "/verificar-email");

  const mailRes = await fetch(
    `http://127.0.0.1:${webPort}/api/auth/challenge?test_verify_email=aluno@sete-local.com.br`,
    { headers: { "x-sete-test-secret": TEST_SECRET } },
  );
  assert.equal(mailRes.status, 200);
  const { url: verifyUrl } = await mailRes.json();
  await p.goto(verifyUrl);
  await p.waitForURL("**/app");
  await p.getByText("Sem plano ativo").waitFor();
  assert.equal(await p.locator(".vault, .members, video").count(), 0);
  assert.equal((await p.request.get("/api/app/intro")).status(),403);
  await check("/app/ferramentas/teste", "/planos?expirado=1");
  await check("/app", "/app");
  await p.getByRole("button", {name:"Sair", exact:true}).click();
  await p.waitForURL("**/entrar");
  await p.fill("input[name=email]", "aluno@sete-local.com.br");
  await p.fill("input[name=password]", "exemplo-teste-01");
  await p.click("form button[type=submit]");
  await p.waitForURL("**/app");
  await p.getByText("Sem plano ativo").waitFor();
  for (const width of [320, 390, 1440]) {
    await p.setViewportSize({ width, height: 850 });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (process.env.SETE_SCREEN_DIR) await p.screenshot({path: process.env.SETE_SCREEN_DIR + "/locked-" + width + ".png"});
  }
  console.log("Verificação de e-mail e login sem plano OK");

  await admin.connect();
  const created = await admin.query(
    "select username,password_hash from auth.users where email='aluno@sete-local.com.br'",
  );
  assert.equal(created.rows[0].username, "aluno.teste");
  assert.match(created.rows[0].password_hash, /^s2\$131072\$8\$1\$/);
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

  await check("/checkout/basico", "/checkout/basico");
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
    data: { transparent: { id: "pix_test", status: "PAID", amount: 10000 } },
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
  await p.goto("/checkout/basico");
  await p.fill("input[name=email]", "aluno@sete-local.com.br");
  await p.fill("input[type=password]", "exemplo-teste-01");
  await p.click("form button:not([type=button])");
  await p.waitForURL("**/checkout/basico");
  await check("/admin", "/app");
  await admin.query("update access set expira_em='infinity'::timestamptz");
  await check("/app", "/app");
  await p.getByText(/Vitalício/).first().waitFor();
  await admin.query("update access set revogado=true");
  await check("/app", "/app");
  await p.getByText("Sem plano ativo").waitFor();
  await admin.query("update access set revogado=false");
  await admin.query("update profiles set role='admin'");
  await check("/admin", "/admin");
  await check("/admin/membros", "/admin/membros");
  await p.getByText("Vitalício").first().waitFor();
  console.log("Acesso vitalício, bloqueio e revogação OK");
  await admin.query("update access set expira_em=now()");
  await check("/admin", "/admin");
  await check("/admin/membros", "/admin/membros");
  await check("/app", "/app");

  // Login só por e-mail; usuário não entra mais.
  await p.context().clearCookies();
  await p.goto("/entrar");
  assert.equal(await p.locator('input[name="identifier"]').count(), 0);
  assert.equal(await p.locator('input[name="email"]').getAttribute("type"), "email");
  await p.fill('input[name="email"]', "aluno.teste");
  await p.fill('input[type="password"]', "exemplo-teste-01");
  await p.click("form button:not([type=button])");
  await p.waitForTimeout(600);
  assert.ok(p.url().endsWith("/entrar"), "Usuário não deve entrar sem e-mail");
  assert.equal(await p.locator("form p a[href*=\"/recuperar-senha\"]").count(), 1);
  console.log("Login só por e-mail OK");

  // Recuperar senha: link por e-mail, token de uso único e sessões invalidadas.
  challengeCode = "";
  await p.goto("/recuperar-senha");
  await p.waitForFunction(() => Boolean(document.querySelector('input[name="pow_nonce"]')?.value));
  assert.equal(challengeCode.length, 5);
  await p.fill('input[name="email"]', "aluno@sete-local.com.br");
  await p.fill("#captcha-answer", challengeCode);
  await p.click("form button[type=submit]");
  await p.waitForURL((u) => u.pathname === "/recuperar-senha" && u.searchParams.get("status") === "reset_sent", { timeout: 12000 });
  const resetRes = await fetch(
    `http://127.0.0.1:${webPort}/api/auth/challenge?test_reset_email=aluno@sete-local.com.br`,
    { headers: { "x-sete-test-secret": TEST_SECRET } },
  );
  assert.equal(resetRes.status, 200);
  const { url: resetUrl } = await resetRes.json();
  await p.goto(resetUrl);
  await p.fill("#new-pass", "exemplo-teste-02");
  await p.fill("#confirm-pass", "exemplo-teste-02");
  await p.click("form button[type=submit]");
  await p.waitForURL((u) => u.pathname === "/entrar" && u.searchParams.get("status") === "reset_done", { timeout: 12000 });
  // Link é de uso único.
  await p.goto(resetUrl);
  await p.fill("#new-pass", "exemplo-teste-03");
  await p.fill("#confirm-pass", "exemplo-teste-03");
  await p.click("form button[type=submit]");
  await p.waitForURL((u) => u.pathname === "/redefinir-senha" && u.searchParams.get("status") === "reset_invalid", { timeout: 12000 });
  await p.goto("/entrar");
  await p.fill('input[name="email"]', "aluno@sete-local.com.br");
  await p.fill('input[type="password"]', "exemplo-teste-01");
  await p.click("form button:not([type=button])");
  await p.waitForURL((u) => u.searchParams.get("status") === "error", { timeout: 12000 });
  await p.fill('input[name="email"]', "aluno@sete-local.com.br");
  await p.fill('input[type="password"]', "exemplo-teste-02");
  await p.click("form button:not([type=button])");
  await p.waitForURL("**/app", { timeout: 12000 });
  console.log("Recuperação de senha OK");

  // O envio nativo deve funcionar mesmo sem hidratação.
  const plain = await browser.newPage({baseURL: `http://localhost:${webPort}`, javaScriptEnabled: false});
  await plain.goto("/entrar");
  await plain.fill('input[name="email"]', "aluno@sete-local.com.br");
  await plain.fill('input[name="password"]', "exemplo-teste-02");
  await plain.click("form button[type=submit]");
  await plain.waitForURL("**/app", { timeout: 12000 });
  await plain.close();
  const foreign = await p.request.post("/api/auth/login", {
    headers: { Origin: "https://example.com" },
    form: { email: "aluno@sete-local.com.br", password: "exemplo-teste-02" },
    maxRedirects: 0,
  });
  assert.equal(foreign.status(), 403);
  console.log("Login sem JavaScript e bloqueio de origem externa OK");

  // Cadastro exige e-mail.
  await p.context().clearCookies();
  await p.goto("/cadastro");
  assert.equal(await p.locator('input[name="email"]').getAttribute("required"), "");
  await p.unrouteAll({ behavior: "wait" });
  console.log("Cadastro exige e-mail OK");
} finally {
  await admin.end();
  await browser?.close();
  server.kill();
  await socket.stop();
  await db.close();
}
