import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 360]) {
    const p = await b.newPage({
      viewport: { width, height: 850 },
      baseURL: baseUrl,
      deviceScaleFactor: width === 360 ? 1 : 0.72,
    });
    p.setDefaultTimeout(60000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("/planos");
    await p.waitForSelector(".pass");
    await p.screenshot({ path: "precos-" + width + ".jpg", quality: 94 });
    for (const [i, slug] of ["basico", "intermediario", "avancado"].entries()) {
      await p.getByRole("radio").nth(i).check();
      await p.waitForSelector('a[href="/checkout/' + slug + '"]');
    }
    await p.locator(".palette").click();
    await p.waitForSelector("html[data-palette=red]");
    await p.screenshot({ path: "vermelho-" + width + ".jpg" });
    await p.locator('a[href="/experimentar"]').click();
    await p.waitForURL("**/entrar?plano=teste");
    await p.waitForSelector("html[data-palette=red]");
    await p.locator(".password button").click();
    assert.equal(await p.locator("#pass").getAttribute("type"), "text");
    await p.screenshot({ path: "login-" + width + ".jpg", quality: 94 });
    await p.locator('a[href*="/cadastro"]').click();
    await p.waitForURL("**/cadastro?plano=teste");
    await p.goto("/");
    await p.locator("#visita").scrollIntoViewIfNeeded();
    await p.waitForTimeout(1300);
    await p.screenshot({ path: "oferta-" + width + ".jpg", quality: 94 });
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await b.close();
}
