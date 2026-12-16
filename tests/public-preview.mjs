import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname);
  });
  const r = await page.goto("https://setebr.pages.dev/", {
    timeout: 60000,
    waitUntil: "domcontentloaded",
  });
  console.log(page.url(), r.status(), r.headers()["x-frame-options"]);
  assert.equal(r.status(), 200);
  await page
    .locator(".scene")
    .evaluate((el) => el.decode(), null, { timeout: 15000 });
  await page.locator(".side0").tap();
  await page.locator(".screening .vt-cta").waitFor();
  await page.locator(".palette").tap();
  await page.waitForSelector("html[data-palette=red]", { timeout: 10000 });
  await page
    .locator(".screening")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "celular-publicado.jpg", quality: 94 });
  await page.locator(".screening .vt-cta").tap();
  await page.waitForURL("**/entrar?plano=teste", { timeout: 20000 });
  console.log("Login", page.url());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
