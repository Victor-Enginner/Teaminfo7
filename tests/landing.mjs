import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3419"],
  { stdio: "inherit" },
);
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });

  await new Promise((r) => setTimeout(r, 3000));
  for (const width of [360, 768, 1280]) {
    const p = await browser.newPage();
    await p.setViewportSize({ width, height: 860 });
    await p.goto("http://127.0.0.1:3419", {
      waitUntil: "load",
      timeout: 90000,
    });
    await p.locator(".scene").evaluate((img) => img.decode());
    await p.waitForTimeout(1400);
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.screenshot({ path: "vendas-" + width + ".jpg" });
    await p.locator(".watch button:visible").click();
    await p.waitForFunction(
      () => document.querySelector("video").currentTime > 0,
      {},
      { timeout: 20000 },
    );
    await p.keyboard.press("Escape");
    await p.locator("summary").first().click();
    assert.equal(await p.locator("details[open]").count(), 1);
    await p.close();
    console.log(width, "OK");
  }
} finally {
  await browser?.close();
  child.kill();
}
