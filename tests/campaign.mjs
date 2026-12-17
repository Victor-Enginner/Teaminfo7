import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 390, 360, 768]) {
    const p = await browser.newPage({
      baseURL: baseUrl,
      viewport: { width, height: width === 360 ? 740 : 850 },
      deviceScaleFactor: width > 1000 ? 0.75 : 1,
      reducedMotion: width === 360 ? "reduce" : "no-preference",
      hasTouch: width < 800,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.goto("/");
    await p.waitForTimeout(2200);
    const shot = async (name, sel) => {
      await p
        .locator(sel)
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await p.waitForTimeout(420);
      await p.screenshot({
        path: "sete-" + name + "-" + width + ".jpg",
        quality: 94,
      });
    };
    await p.locator(".side0").click();
    await p.waitForTimeout(1000);
    assert.match(await p.locator(".screening").innerText(), /abre sites/i);
    await shot("venda", ".screening");
    await shot("galeria", ".library");
    await p.locator(".lib-head button").last().click();
    assert.match(await p.locator(".synopsis").innerText(), /Computadores/);
    await p.locator(".side1").focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(950);
    assert.match(await p.locator(".screening").innerText(), /demorou/i);
    await p.locator(".palette").click();
    await shot("avancado", ".screening");
    assert.ok(
      await p.locator(".sleeves [aria-pressed=true]").evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth;
      }),
    );
    await p.locator(".still").click();
    await p.waitForFunction(
      () => document.querySelector(".film video:not(.hero-bg)").currentTime > 0,
    );
    await p.locator(".siri-live").waitFor({state:"attached"});
    await p.locator(".film video:not(.hero-bg)").evaluate((v) => v.pause());
    await p.locator(".siri-live").waitFor({state:"detached"});
    assert.ok(await p.locator(".film video:not(.hero-bg)").evaluate(v=>v.controls));
    assert.equal(await p.locator('.machine[aria-hidden=true]').count(),0);
    assert.equal(await p.locator(".machine .keycap-orb canvas, .machine .sete-keycap-orb canvas").count(), 1);
    const rail = p.locator(".rail button");
    await rail.nth(1).focus();
    await p.keyboard.press("Enter");
    assert.equal(await rail.nth(1).getAttribute("aria-current"),"step");
    assert.match(await p.locator(".chapter").innerText(), /DNS/);
    await rail.first().click();
    assert.match(await p.locator(".chapter").innerText(), /Arquitetura de rede/);
    await rail.nth(1).click();
    assert.match(await p.locator(".chapter").innerText(), /DNS/);
    await shot("comparativo", ".comparison-grid");
    for(const selector of [".film", ".comparison", ".script-copy"]){
      const opacity=await p.locator(selector).first().evaluate(el=>Number(getComputedStyle(el).opacity));
      assert.ok(opacity>0, selector+" invisível");
    }
    await p.locator(".comparison-more summary").click();
    assert.equal(await p.locator(".comparison-periods a").count(),3);
    assert.ok(await p.locator(".comparison-table-wrap").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await shot("rodape","footer.sete-footer");
    assert.equal(await p.locator(".sete-coin-rack canvas").count(), 1);
    assert.equal(await p.locator(".sete-footer-meta a").count(), 2);
    await shot("precos", ".offer-grid");
    for (const [i, slug] of ["basico", "intermediario", "avancado"].entries()) {
      await p.getByRole("radio").nth(i).check();
      assert.equal(
        await p.locator(".picker a").getAttribute("href"),
        "/checkout/" + slug,
      );
    }
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width === 1280) {
      for (const slug of ["basico", "intermediario", "avancado", "teste"]) {
        const response = await p.request.get(
          slug === "teste" ? "/experimentar" : "/checkout/" + slug,
          { maxRedirects: 0 },
        );
        const target = new URL(
          response.headers().location || "",
          baseUrl,
        );
        assert.equal(target.pathname + target.search, "/entrar?plano=" + slug);
      }
    }
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
