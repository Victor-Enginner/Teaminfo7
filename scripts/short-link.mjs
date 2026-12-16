import { mkdirSync, writeFileSync } from "node:fs";
const input = process.env.SITE_URL;
let url;
try {
  url = new URL(input);
} catch {
  throw Error("Defina SITE_URL com a origem pública HTTPS.");
}
if (
  url.protocol !== "https:" ||
  url.username ||
  url.password ||
  url.search ||
  url.hash ||
  url.pathname !== "/" ||
  !url.hostname.includes(".") ||
  url.hostname.endsWith(".pages.dev") ||
  !/^[a-z0-9.-]+\.[a-z]+$/.test(url.hostname)
) {
  throw Error(
    "Use a origem pública HTTPS da aplicação, sem caminho ou credenciais.",
  );
}
const dir = ".link-pages";
mkdirSync(dir, { recursive: true });
const redirects = [
  ["/", "/"],
  ["/ver", "/video"],
  ["/teste", "/experimentar"],
  ["/planos", "/planos"],
]
  .map(([path, target]) => path + " " + url.origin + target + " 302")
  .join("\n");
writeFileSync(dir + "/_redirects", redirects + "\n");
writeFileSync(
  dir + "/404.html",
  '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>SETE</title><a href="/">Voltar ao SETE</a></html>',
);
console.log("Atalhos preparados em .link-pages para " + url.origin);
