import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";
const browser = await chromium.launch({ channel: "chrome" });
// A tecla de tema fica fixa no topo no celular e pode cobrir o alvo
// quando o Playwright rola o mínimo; centralizar simula o uso real.
async function tap(page, locator) {
  await locator.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await page.waitForTimeout(120);
  await locator.click();
}
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [768, 1024],
    [360, 720],
    [1280, 720],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: width > 1000 ? 0.65 : 0.85,
      reducedMotion: width === 360 ? "reduce" : "no-preference",
    });
    p.on("pageerror", (error) => console.log(error.message));
    await p.goto(baseUrl + "/", { timeout: 90000 });
    await p.locator(".scene").evaluate((el) => el.decode());
    await p.waitForFunction(() => sessionStorage.getItem("sete-abertura") === "1");
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await p.locator(".signal-cut").waitFor({state:"detached"});
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.screenshot({ path: "hero-" + width + ".jpg", quality: 90 });
    await p.locator(".side1").focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(1400);
    assert.equal(await p.locator("main").getAttribute("data-mode"), "1");
    await tap(p, p.locator(".rail button").nth(1));
    await p.waitForTimeout(1300);
    await p.screenshot({ path: "map-" + width + ".jpg", quality: 88 });
    assert.match(await p.locator(".chapter").innerText(), /DNS/);
    await tap(p, p.locator(".switch button").first());
    assert.match(await p.locator(".chapter").innerText(), /primeira conexão/i);
    await tap(p, p.locator(".extras > summary"));
    const node = p.locator('.extras [data-node="servidor"]:visible');
    await tap(p, node);
    await p.waitForTimeout(950);
    assert.equal(await node.getAttribute("aria-pressed"), "true");
    await p.locator(".extras").screenshot({ path: "chip-" + width + ".jpg" });
    await p.close();
    console.log(width, "OK");
  }
} finally {
  await browser.close();
}
