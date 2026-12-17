import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { baseUrl } from "./harness.mjs";

const origin = baseUrl;
const testSecret = process.env.SETE_TEST_SECRET || "";

for (const route of [
  "/",
  "/entrar",
  "/cadastro",
  "/planos",
  "/app",
  "/admin",
  "/admin/modulos",
  "/experimentar",
  "/previa",
  "/verificar-email",
  "/checkout/basico",
]) {
  const res = await fetch(origin + route, { redirect: "manual" });
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-frame-options"), "DENY", route);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff", route);
  const csp = res.headers.get("content-security-policy") || "";
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /script-src 'self' 'unsafe-inline'/);
  assert.match(csp, /img-src 'self' data: blob:(;|$)/);
  assert.match(csp, /connect-src 'self'/);
  assert.equal(res.headers.get("cross-origin-opener-policy"), "same-origin");
  assert.equal(res.headers.get("cross-origin-resource-policy"), "same-origin");
  assert.equal(res.headers.get("x-dns-prefetch-control"), "off");
  if (
    route.startsWith("/app") ||
    route.startsWith("/admin") ||
    route.startsWith("/checkout") ||
    route === "/experimentar" ||
    route === "/previa" ||
    route === "/verificar-email"
  ) {
    assert.equal(res.status, 307, route);
    assert.match(res.headers.get("location") || "", /\/entrar/);
    assert.match(res.headers.get("cache-control") || "", /no-store/);
  } else {
    assert.equal(res.status, 200, route);
  }
}

const dummy = await fetch(origin + "/admin/modulos", {
  headers: { cookie: "session=" + "a".repeat(64) },
  redirect: "manual",
});
assert.equal(dummy.status, 307);
assert.match(dummy.headers.get("location") || "", /\/entrar/);
assert.equal(dummy.headers.get("x-frame-options"), "DENY");
assert.equal(dummy.headers.get("x-content-type-options"), "nosniff");

for (const probe of ["/.env", "/wp-login.php"]) {
  const res = await fetch(origin + probe, { redirect: "manual" });
  assert.equal(res.status, 404, probe);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
}

const chRes = await fetch(origin + "/api/auth/challenge?kind=signup");
assert.equal(chRes.status, 200);
assert.match(chRes.headers.get("cache-control") || "", /no-store/);
const chBody = await chRes.json();
assert.ok(chBody.id && chBody.salt && chBody.svg);
assert.equal(chBody.testCode, undefined);
assert.doesNotMatch(chBody.svg, /<text[\s>]/i);

const hook = origin + "/api/webhooks/abacatepay";
for (const [body, status] of [
  ["{}", 401],
  ["x".repeat(262145), 413],
]) {
  const res = await fetch(hook, { method: "POST", body });
  assert.equal(res.status, status);
  assert.match(res.headers.get("cache-control") || "", /no-store/);
}

const intro = await fetch(origin + "/intro.mp4", { redirect: "manual" });
assert.equal(intro.status, 404);
const guarded = await fetch(origin + "/api/app/intro", { redirect: "manual" });
assert.equal(guarded.status, 401);
assert.equal(guarded.headers.get("cache-control"), "private, no-store");

// Valida bloqueio de CAPTCHA inválido e domínios descartáveis/example.com no cadastro.
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL: origin });
  page.setDefaultTimeout(30000);

  await page.goto("/cadastro?plano=teste");
  await page.waitForFunction(() =>
    Boolean(document.querySelector('input[name="pow_nonce"]')?.value),
  );
  await page.fill("input[type=email]", "pentest@example.com");
  await page.fill("#pass", "senha-teste-segura-01");
  await page.fill("#captcha-answer", "ZZZZZ");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.searchParams.get("status") === "captcha");

  if (testSecret) {
    let code = "";
    await page.route("**/api/auth/challenge*", async (route) => {
      const headers = { ...route.request().headers(), "x-sete-test-secret": testSecret };
      const response = await route.fetch({ headers });
      const json = await response.json();
      if (json.testCode) code = json.testCode;
      await route.fulfill({ response, body: JSON.stringify(json) });
    });

    for (const blockedEmail of [
      "pentest.setebr.20261216b@example.com",
      "descartavel@mailinator.com",
    ]) {
      code = "";
      await page.goto("/cadastro?plano=teste");
      await page.waitForFunction(() => Boolean(document.querySelector('input[name="pow_nonce"]')?.value));
      assert.ok(code.length === 5, "challenge testCode ausente");
      await page.fill("input[type=email]", blockedEmail);
      await page.fill("#pass", "senha-teste-segura-01");
      await page.fill("#captcha-answer", code);
      await page.click("button[type=submit]");
      await page.waitForURL((u) => u.searchParams.get("status") === "email_blocked");
    }
  }
  await page.close();
} finally {
  await browser.close();
}

console.log("Cabeçalhos, acesso, mídia, CAPTCHA, e-mail e limites do webhook OK");
