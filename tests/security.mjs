import assert from "node:assert/strict";
const origin = process.env.TEST_URL || "http://127.0.0.1:3076";
for (const route of [
  "/",
  "/entrar",
  "/planos",
  "/app",
  "/admin",
  "/checkout/12h",
]) {
  const res = await fetch(origin + route, { redirect: "manual" });
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-frame-options"), "DENY");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.match(
    res.headers.get("content-security-policy") || "",
    /frame-ancestors 'none'/,
  );
  if (route === "/app" || route === "/admin" || route.startsWith("/checkout")) {
    assert.match(res.headers.get("location") || "", /\/entrar/);
  } else assert.equal(res.status, 200);
}
const hook = origin + "/api/webhooks/abacatepay";
for (const [body, status] of [
  ["{}", 401],
  ["x".repeat(262145), 413],
]) {
  const res = await fetch(hook, { method: "POST", body });
  assert.equal(res.status, status);
  assert.match(res.headers.get("cache-control") || "", /no-store/);
}
console.log("Cabeçalhos, acesso e limites do webhook OK");
