import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [1366, 830],
    [390, 844],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      deviceScaleFactor: width > 700 ? 0.72 : 1,
    });
    p.setDefaultTimeout(45000);
    await p.goto(baseUrl + "/cadastro?plano=teste");
    await p.fill("input[type=email]", crypto.randomUUID() + "@example.org");
    await p.fill("#pass", crypto.randomUUID());
    await p.click("button[type=submit]");
    await p.click(".gate button");
    await p.waitForURL("**/previa");
    await p.locator(".emblem img").evaluate((img) => img.decode());
    await p.waitForTimeout(1200);
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.screenshot({ path: "membros-" + width + ".jpg", quality: 94 });
    await p.locator(".greeting button").click();
    await p.locator("dialog video").evaluate((el) => el.play());
    await p.keyboard.press("Escape");
    await p.locator(".controls input").setInputFiles("public/intro.mp4");
    await p.waitForFunction(
      () => document.querySelector(".cinema video")?.currentTime > 0,
    );
    await p.locator(".controls button").last().click();
    assert.ok(await p.locator(".cinema video").evaluate((el) => el.paused));
    await p.locator(".controls button").nth(1).click();
    assert.equal(await p.locator(".cinema video").count(), 0);
    await p.locator(".row-title button").last().click();
    await p.waitForTimeout(850);
    assert.ok(await p.locator(".reel").evaluate((el) => el.scrollLeft > 0));
    await p.close();
    console.log(width, "OK");
  }
} finally {
  await b.close();
}
