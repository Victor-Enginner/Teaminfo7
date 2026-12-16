import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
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
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:3077", { timeout: 90000 });
    await p.locator(".scene").evaluate((el) => el.decode());
    await p.locator(".signal-cut").waitFor({state:"detached"});
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.screenshot({ path: "hero-" + width + ".jpg", quality: 90 });
    await p.locator(".side1").focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(1400);
    assert.equal(await p.locator("main").getAttribute("data-mode"), "1");
    await p.locator(".rail button").nth(1).click();
    await p.waitForTimeout(1300);
    await p.screenshot({ path: "map-" + width + ".jpg", quality: 88 });
    assert.match(await p.locator(".chapter").innerText(), /DNS/);
    await p.locator(".switch button").first().click();
    assert.match(await p.locator(".chapter").innerText(), /primeira conexão/i);
    await p.locator(".extras > summary").click();
    await p.locator(".board button").nth(3).click();
    await p.waitForTimeout(950);
    assert.equal(
      await p.locator(".board button").nth(3).getAttribute("aria-pressed"),
      "true",
    );
    await p.locator(".network").screenshot({ path: "chip-" + width + ".jpg" });
    await p.close();
    console.log(width, "OK");
  }
} finally {
  await browser.close();
}
