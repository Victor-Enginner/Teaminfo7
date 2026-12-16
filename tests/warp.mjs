import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 740 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto((process.env.TEST_URL || "http://127.0.0.1:3076") + "/#modulos");
  const stage = p.locator(".warp-stage canvas");
  await p.locator(".library").scrollIntoViewIfNeeded();
  await stage.waitFor();
  await stage.evaluate((e) =>
    e.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await p.waitForTimeout(2200);
  const b = await stage.boundingBox();
  assert.ok(Math.abs(b.x + b.width / 2 - 180) < 2);
  assert.equal(await stage.evaluate((e) => !!e.getContext("2d")), true);
  await p.locator(".warp-stage > div").focus();
  for (let i = 1; i <= 6; i++) {
    await p.keyboard.press("ArrowRight");
    await p.waitForFunction(
      (n) =>
        document
          .querySelectorAll(".sleeves button")
          [n].getAttribute("aria-pressed") === "true",
      i % 6,
    );
  }
  await p.waitForTimeout(1300);
  await p.screenshot({ path: "sete-warp-mobile.jpg" });

  const cdp = await p.context().newCDPSession(p);
  async function swipe(x, y, dx, dy) {
    for (let i = 0; i <= 10; i++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }],
      });
      await p.waitForTimeout(24);
    }
    await p.waitForTimeout(110);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  const title = p.locator(".synopsis b");
  const initial = await title.innerText();
  await swipe(290, 370, -205, 0);
  await p.waitForFunction(
    (t) => document.querySelector(".synopsis b").innerText !== t,
    initial,
    { timeout: 4000 },
  );
  const before = await p.evaluate(() => scrollY);
  await swipe(180, 420, 0, -180);
  assert.ok((await p.evaluate(() => scrollY)) > before);
  assert.deepEqual(errors, []);
  console.log("360px OK, canvas 2D, teclado, seis temas");
} finally {
  await browser.close();
}
