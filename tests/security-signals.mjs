import assert from "node:assert/strict";
import {
  isHoneyPotPath,
  isSensitivePath,
  suspicionScore,
} from "../src/lib/security/bot-signals.ts";

const browser = {
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
  path: "/app/aulas/123",
  accept: "text/html,application/xhtml+xml",
  secFetchMode: "navigate",
};

assert.equal(suspicionScore(browser), 0);
assert.equal(isSensitivePath("/.env"), true);
assert.equal(isSensitivePath("/wp-login.php"), true);
assert.equal(isSensitivePath("/actuator/env"), true);
assert.equal(isSensitivePath("/app/aulas/123"), false);
assert.equal(isHoneyPotPath("/__crawl/abc"), true);
assert.equal(isHoneyPotPath("/app"), false);

assert.equal(suspicionScore({ ...browser, path: "/.env" }), 0.35);
assert.ok(
  suspicionScore({ ...browser, userAgent: "nmap/-oN", path: "/" }) >= 0.45,
);
assert.ok(
  suspicionScore({
    ...browser,
    userAgent: "nmap/-oN",
    path: "/.git/config",
  }) >= 0.8,
);
assert.equal(suspicionScore({ ...browser, path: "/__crawl/abc" }), 0.5);

// Sinal fraco de header não deve sozinho virar bloqueio.
assert.equal(
  suspicionScore({ ...browser, secFetchMode: "websocket" }),
  0.1,
);

console.log("Sinais de scanner/honeypot OK");