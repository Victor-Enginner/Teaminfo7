import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 390]) {
    const p = await browser.newPage({
      baseURL: baseUrl,
      viewport: { width, height: 850 },
      deviceScaleFactor: width === 390 ? 1 : 0.72,
      reducedMotion: width === 390 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(45000);
    const errors = [];
    await p.addInitScript(() => {
      new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (node instanceof Element && node.matches(".signal-cut")) {
              sessionStorage.testOpenings = Number(sessionStorage.testOpenings || 0) + 1;
            }
          }
        }
      }).observe(document, { childList: true, subtree: true });
    });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("/", { waitUntil: "domcontentloaded" });
    const signal = p.locator(".signal-cut");
    if (width === 1280) {
      await signal.waitFor({ state: "visible" });
      await p.waitForFunction(() => {
        const video = document.querySelector(".signal-cut.playing video");
        return video && video.currentTime >= 1 && video.currentTime < 1.2 &&
          getComputedStyle(video.parentElement).opacity === "1";
      }, null, { timeout: 5000 });
      await signal.waitFor({ state: "detached", timeout: 4500 });
      await p.reload();
    } else {
      await p.waitForTimeout(600);
      assert.equal(await signal.count(), 0);
    }
    await p.waitForTimeout(800);
    await p.screenshot({ path: "neon-" + width + ".jpg", quality: 94 });
    await p.locator(".play-phone").click();
    await p
      .locator(".inbox")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await p.waitForTimeout(850);
    for (const icon of [".exit-game svg", ".inbox strong svg"]) {
      const box = await p.locator(icon).boundingBox();
      assert.ok(box && box.width > 0 && box.width <= 20, icon);
    }
    await p.screenshot({ path: "game-" + width + ".jpg", quality: 94 });
    const next = () => p.locator(".inbox button").last().click();
    const fail = async (path) => {
      await p.locator(".bait").click();
      await p.waitForURL("**/" + path);
      await p.locator(".trap").waitFor();
      await signal.waitFor({ state: "detached" });
      await p.screenshot({ path: "alert-" + width + ".jpg" });
      await p.locator(".trap a").click();
      await p.locator(".inbox").waitFor();
    };
    await fail("clique");
    for (let i = 0; i < 4; i++) await next();
    await fail("video");
    for (let i = 0; i < 6; i++) await next();
    assert.match(await p.locator(".inbox").innerText(), /passou pelas/);
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    assert.equal(await p.evaluate(() => Number(sessionStorage.testOpenings || 0)), width === 1280 ? 1 : 0);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
