import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { baseUrl } from "./harness.mjs";

const testSecret = process.env.SETE_TEST_SECRET;
assert.ok(testSecret, "SETE_TEST_SECRET obrigatório em tests/members.mjs");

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

    let challengeCode = "";
    await p.route("**/api/auth/challenge*", async (route) => {
      const reqUrl = new URL(route.request().url());
      if (reqUrl.searchParams.has("test_verify_email")) {
        await route.continue();
        return;
      }
      const headers = { ...route.request().headers(), "x-sete-test-secret": testSecret };
      const response = await route.fetch({ headers });
      const json = await response.json();
      if (json.testCode) challengeCode = json.testCode;
      await route.fulfill({ response, body: JSON.stringify(json) });
    });

    const email = `${crypto.randomUUID()}@sete-local.com.br`;
    await p.goto(baseUrl + "/cadastro?plano=teste");
    await p.waitForFunction(() => Boolean(document.querySelector('input[name="pow_nonce"]')?.value));
    assert.equal(challengeCode.length, 5);
    await p.fill("input[type=email]", email);
    await p.fill("#pass", crypto.randomUUID());
    await p.fill("#captcha-answer", challengeCode);
    await p.click("button[type=submit]");
    await p.waitForURL((u) => u.pathname === "/verificar-email");

    const mailRes = await fetch(
      `${baseUrl}/api/auth/challenge?test_verify_email=${encodeURIComponent(email)}`,
      { headers: { "x-sete-test-secret": testSecret } },
    );
    assert.equal(mailRes.status, 200);
    const { url: verifyUrl } = await mailRes.json();
    await p.goto(verifyUrl);
    await p.waitForURL("**/experimentar");

    await p.click(".gate button");
    await p.waitForURL("**/previa");
    await p.locator(".emblem img").evaluate((img) => img.decode());
    await p.waitForTimeout(1200);
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.screenshot({ path: "membros-" + width + ".jpg", quality: 94 });
    await p.getByRole("button", { name: "Abrir introdução" }).click();
    await p.locator("dialog video").evaluate((el) => el.play());
    await p.keyboard.press("Escape");
    await p.locator(".controls input").setInputFiles("public/sinal-fundo.mp4");
    await p.waitForFunction(
      () => document.querySelector(".cinema video")?.currentTime > 0,
    );
    await p.locator(".controls button").last().click();
    assert.ok(await p.locator(".cinema video").evaluate((el) => el.paused));
    await p.locator(".controls button").nth(1).click();
    assert.equal(await p.locator(".cinema video").getAttribute("src"), "/sinal-fundo.mp4");
    assert.equal(await p.locator(".studio-grid a[href='/planos']").count(), 3);
    await p.locator(".row-title button").last().click();
    await p.waitForTimeout(850);
    assert.ok(await p.locator(".reel").evaluate((el) => el.scrollLeft > 0));
    await p.close();
    console.log(width, "OK");
  }
} finally {
  await b.close();
}
