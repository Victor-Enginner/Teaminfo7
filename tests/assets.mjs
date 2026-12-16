import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 360]) {
    const p = await browser.newPage({
      baseURL: baseUrl,
      viewport: { width, height: 840 },
      reducedMotion: width === 360 ? "reduce" : "no-preference",
      hasTouch: width === 360,
    });
    p.setDefaultTimeout(15000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => sessionStorage.setItem("sete-abertura", "1"));
    await p.goto("/");
    await p.locator(".watch .glass-lens[data-refract=true]").waitFor();
    if (width === 360) {
      const key = await p.locator(".palette").boundingBox();
      const logo = await p.locator(".logo").boundingBox();
      const sound = await p.locator(".sound").boundingBox();
      assert.ok(logo.x + logo.width <= key.x && key.x + key.width <= sound.x);
      await p.screenshot({ path: "mobile-header.jpg", quality: 95 });
    }
    await p.locator(".watch > button").click();
    await p.locator(".watch dialog[open]").waitFor();
    await p.keyboard.press("Escape");
    const trial = p.locator(".screening .vt-cta");
    await trial.scrollIntoViewIfNeeded();
    await p.waitForTimeout(450);
    if (width === 1280) {
      await trial.hover();
      await p.mouse.down();
      await trial.locator(".vt-ripple").waitFor({ state: "attached" });
      await p.mouse.move(0, 0);
      await p.mouse.up();
    }
    await trial.focus();
    await p.keyboard.press("Enter");
    await p.waitForURL("**/entrar?plano=teste");
    await p.locator(".smoke .glass-lens[data-refract=true]").waitFor();
    await p.goto("/planos");
    await p.locator(".nc-scene").waitFor();
    console.log(
      "WebGL",
      width,
      await p.locator(".nc-scene").getAttribute("data-gl"),
    );
    for (const i of [0, 1, 2, 3]) {
      await p.getByRole("radio").nth(i).check();
      const price = (await p.locator(".amount").innerText())
        .split("\n")[0]
        .trim();
      assert.ok(
        (await p.locator(".picker a").getAttribute("aria-label"))
          .replaceAll(/\s/g, "")
          .includes(price.replaceAll(/\s/g, "")),
      );
    }
    await p.waitForTimeout(800);
    await p.screenshot({ path: "passe-" + width + ".jpg", quality: 95 });
    const key = await p.locator(".palette").boundingBox();
    const pay = await p.locator(".picker a").boundingBox();
    assert.ok(
      key.y + key.height <= pay.y ||
        key.y >= pay.y + pay.height ||
        key.x >= pay.x + pay.width,
    );
    await p.locator(".palette").focus();
    await p.keyboard.press("Space");
    await p.waitForSelector("html[data-palette=red]");
    await p.locator(".picker a").click();
    await p.waitForURL("**/entrar?plano=mensal");
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
