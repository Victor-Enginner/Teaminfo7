import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      baseURL: baseUrl,
    });
    page.setDefaultTimeout(60000);
    await page.goto("/clique");
    await page.locator(".bridge img").evaluate((img) => img.decode());
    await page.screenshot({ path: "clique-" + width + ".jpg" });
    await page.locator(".bridge a").click();
    await page.waitForURL("**/video");
    // O overlay NO SIGNAL tambem e um <video>; o alvo e o da apresentacao.
    const main = 'video[src*="apresentacao"]';
    await page.locator(main).evaluate((v) => v.play());
    await page.waitForFunction(
      () =>
        document.querySelector('video[src*="apresentacao"]').currentTime > 0,
    );
    const duration = await page.locator(main).evaluate((v) => v.duration);
    assert.ok(Math.abs(duration - 108.739) < 0.1);
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    );
    await page.locator(main).evaluate((v) => {
      v.pause();
      v.currentTime = 82;
    });
    await page.waitForFunction(
      () => !document.querySelector('video[src*="apresentacao"]').seeking,
    );
    await page.screenshot({ path: "video-" + width + ".jpg" });
    await page.locator('a[href="/planos"]').click();
    await page.waitForURL("**/planos");
    assert.equal(await page.locator("input[type=radio]").count(), 3);
    await page.locator("input[type=radio]").first().check();
    await page.waitForSelector('a[href="/checkout/basico"]');
    console.log(width, duration, "OK");
    await page.close();
  }
} finally {
  await browser.close();
}
