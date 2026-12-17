import "server-only";
import { resolveMx } from "node:dns/promises";

const RESERVED_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "localhost",
  "test.com",
  "teste.com",
  "invalid.com",
  "localdomain",
]);

const RESERVED_TLDS = [
  ".example",
  ".test",
  ".invalid",
  ".localhost",
  ".local",
  ".internal",
  ".arpa",
  ".onion",
];

// Domínios descartáveis/temporários conhecidos para impedir repetição infinita de passe grátis.
const DISPOSABLE_DOMAINS = new Set([
  "10minutemail.com",
  "10minutemail.net",
  "10minutemail.org",
  "10minmail.com",
  "20minutemail.com",
  "33mail.com",
  "anonbox.net",
  "binkmail.com",
  "bobmail.info",
  "burnermail.io",
  "chammy.info",
  "crazymailing.com",
  "deadaddress.com",
  "despam.it",
  "discard.email",
  "discardmail.com",
  "discardmail.de",
  "disposableaddress.com",
  "disposableemailaddresses.com",
  "disposableinbox.com",
  "dispostable.com",
  "dodgeit.com",
  "dropmail.me",
  "e4ward.com",
  "email60.com",
  "emailfake.com",
  "emailondeck.com",
  "emailtemporario.com.br",
  "fakemailgenerator.com",
  "fakeinbox.com",
  "filzmail.com",
  "freundin.ru",
  "fux0ringduh.com",
  "garbagemail.org",
  "generator.email",
  "getairmail.com",
  "getnada.com",
  "getonemail.com",
  "gishpuppy.com",
  "grr.la",
  "guerrillamail.biz",
  "guerrillamail.com",
  "guerrillamail.de",
  "guerrillamail.info",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamailblock.com",
  "harakirimail.com",
  "hatespam.org",
  "hidemail.de",
  "incognitomail.org",
  "inboxalias.com",
  "inboxkitten.com",
  "jetable.org",
  "kasmail.com",
  "klassmaster.com",
  "klzlk.com",
  "kulturbetrieb.info",
  "kurzepost.de",
  "lhsdv.com",
  "lifebyfood.com",
  "link2mail.net",
  "litedrop.com",
  "lol.ovpn.to",
  "lookugly.com",
  "lopl.co.cc",
  "lr78.com",
  "maboard.com",
  "mail-temporaire.fr",
  "mail.by",
  "mail2rss.org",
  "mail7.io",
  "mailcatch.com",
  "maildrop.cc",
  "maileater.com",
  "mailexpire.com",
  "mailfa.tk",
  "mailforspam.com",
  "mailfreeonline.com",
  "mailimate.com",
  "mailin8r.com",
  "mailinater.com",
  "mailinator.com",
  "mailinator.net",
  "mailinator.org",
  "mailinator2.com",
  "mailincubator.com",
  "mailismagic.com",
  "mailme.lv",
  "mailmetrash.com",
  "mailmoat.com",
  "mailnesia.com",
  "mailnull.com",
  "mailshell.com",
  "mailsiphon.com",
  "mailscrap.com",
  "mailtemp.info",
  "mailtothis.com",
  "mailzilla.com",
  "meltmail.com",
  "mintemail.com",
  "moakt.com",
  "mohmal.com",
  "mt2015.com",
  "mytemp.email",
  "mytrashmail.com",
  "nada.email",
  "neomailbox.com",
  "nervmich.net",
  "nervtmich.net",
  "netmails.net",
  "nobulk.com",
  "noclickemail.com",
  "nogmailspam.info",
  "nomail.xl.cx",
  "nomail2me.com",
  "nospam.ze.tc",
  "nospam4.us",
  "nospamfor.us",
  "nowmymail.com",
  "objectmail.com",
  "obobbo.com",
  "oneoffemail.com",
  "onewaymail.com",
  "owlpic.com",
  "pokemail.net",
  "proxymail.eu",
  "punkass.com",
  "putthisinyourspamdatabase.com",
  "quickinbox.com",
  "rcpt.at",
  "recode.me",
  "recursor.net",
  "regbypass.com",
  "rmqkr.net",
  "safe-mail.net",
  "safetymail.info",
  "sandelf.de",
  "saynotospams.com",
  "selfdestructingmail.com",
  "sendspamhere.com",
  "sharklasers.com",
  "shiftmail.com",
  "shitmail.me",
  "shortmail.net",
  "sibmail.com",
  "skeefmail.com",
  "slaskpost.se",
  "slopsbox.com",
  "smellfear.com",
  "snakemail.com",
  "sneakemail.com",
  "sofimail.com",
  "soodonims.com",
  "spam.la",
  "spamavert.com",
  "spambob.com",
  "spambob.net",
  "spambob.org",
  "spambog.com",
  "spambog.de",
  "spambog.ru",
  "spambox.us",
  "spamcannon.com",
  "spamcannon.net",
  "spamcon.org",
  "spamcorptastic.com",
  "spamcowboy.com",
  "spamday.com",
  "spamex.com",
  "spamfree24.com",
  "spamfree24.de",
  "spamfree24.org",
  "spamgourmet.com",
  "spamherelots.com",
  "spamhereplease.com",
  "spamhole.com",
  "spamify.com",
  "spaminator.de",
  "spamkill.info",
  "spaml.com",
  "spammotel.com",
  "spamobox.com",
  "spamoff.de",
  "spamslicer.com",
  "spamspot.com",
  "spamthis.co.uk",
  "spamtrail.com",
  "speed.1s.fr",
  "superrito.com",
  "suremail.info",
  "temp-mail.io",
  "temp-mail.org",
  "temp-mail.ru",
  "tempalias.com",
  "tempe-mail.com",
  "tempemail.biz",
  "tempemail.com",
  "tempemail.net",
  "tempinbox.co.uk",
  "tempinbox.com",
  "tempmail.com",
  "tempmail.de",
  "tempmail.eu",
  "tempmail.net",
  "tempmail.org",
  "tempmail2.com",
  "tempmailer.com",
  "tempmailo.com",
  "tempomail.fr",
  "temporarioemail.com.br",
  "tempr.email",
  "thanksnospam.info",
  "thisisnotmyrealemail.com",
  "throwawayemailaddress.com",
  "throwawaymail.com",
  "tmailor.com",
  "tmpmail.net",
  "tmpmail.org",
  "tradermail.info",
  "trash-mail.at",
  "trash-mail.com",
  "trash-mail.de",
  "trash2009.com",
  "trashemail.de",
  "trashmail.at",
  "trashmail.com",
  "trashmail.de",
  "trashmail.me",
  "trashmail.net",
  "trashmail.org",
  "trashmailer.com",
  "trashymail.com",
  "trashymail.net",
  "turual.com",
  "twinmail.de",
  "tyldd.com",
  "uggsrock.com",
  "upliftnow.com",
  "uplipht.com",
  "venompen.com",
  "veryrealemail.com",
  "viditag.com",
  "viewcastmedia.com",
  "webm4il.info",
  "wegwerfadresse.de",
  "wegwerfemail.de",
  "wegwerfmail.de",
  "wegwerfmail.net",
  "wegwerfmail.org",
  "wetrainbayarea.com",
  "wh4f.org",
  "whyspam.me",
  "willselfdestruct.com",
  "winemaven.info",
  "wronghead.com",
  "wuzup.net",
  "wuzupmail.net",
  "www.e4ward.com",
  "xagloo.com",
  "xemaps.com",
  "xents.com",
  "xmaily.com",
  "xoxy.net",
  "yep.it",
  "yogamaven.com",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "yuurok.com",
  "zehnminutenmail.de",
  "zippymail.info",
  "zoemail.org",
]);

const SUBADDRESS_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "yahoo.com",
  "yahoo.com.br",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "fastmail.com",
]);

export function normalizeEmail(raw: string) {
  return raw.trim().toLowerCase();
}

export function extractDomain(email: string) {
  const idx = email.lastIndexOf("@");
  return idx > 0 ? email.slice(idx + 1).toLowerCase() : "";
}

export function canonicalizeEmail(raw: string) {
  const email = normalizeEmail(raw);
  const idx = email.lastIndexOf("@");
  if (idx <= 0) return email;
  let local = email.slice(0, idx);
  let domain = email.slice(idx + 1);
  if (domain === "googlemail.com") domain = "gmail.com";
  if (SUBADDRESS_DOMAINS.has(domain)) {
    const plus = local.indexOf("+");
    if (plus >= 0) local = local.slice(0, plus);
  }
  if (domain === "gmail.com") {
    local = local.replace(/\./g, "");
  }
  return `${local}@${domain}`;
}

function matchesDomainSet(domain: string, set: Set<string>) {
  if (set.has(domain)) return true;
  const parts = domain.split(".");
  for (let i = 1; i < parts.length - 1; i += 1) {
    const parent = parts.slice(i).join(".");
    if (set.has(parent)) return true;
  }
  return false;
}

export function isDisallowedEmailDomain(domain: string) {
  if (!domain || domain.length > 253) return true;
  if (domain.startsWith("[") || domain.endsWith("]")) return true;
  if (!domain.includes(".") || domain.startsWith(".") || domain.endsWith("."))
    return true;
  if (RESERVED_TLDS.some((tld) => domain.endsWith(tld) || domain === tld.slice(1)))
    return true;
  if (matchesDomainSet(domain, RESERVED_DOMAINS)) return true;
  if (matchesDomainSet(domain, DISPOSABLE_DOMAINS)) return true;
  return false;
}

async function hasValidMx(domain: string): Promise<boolean> {
  const skipMx =
    process.env.SETE_SKIP_MX_IN_TEST === "1" &&
    process.env.NETLIFY !== "true" &&
    process.env.CONTEXT !== "production";
  if (skipMx) return true;

  try {
    const records = await Promise.race([
      resolveMx(domain),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("MX_TIMEOUT")), 3000),
      ),
    ]);
    // RFC 7505 null MX ("0 .") indica explicitamente que o domínio não recebe e-mails.
    return records.some(
      (r) => typeof r.exchange === "string" && r.exchange.trim() !== "" && r.exchange.trim() !== ".",
    );
  } catch {
    return false;
  }
}

export type EmailPolicyResult =
  | { ok: true; email: string; canonical: string; domain: string }
  | { ok: false; reason: "syntax" | "domain" | "mx" };

export async function validateEmailPolicy(
  raw: string,
  options: { checkMx?: boolean } = {},
): Promise<EmailPolicyResult> {
  const email = normalizeEmail(raw);
  if (!email || email.length > 254 || /[\s\r\n<>]/.test(email)) {
    return { ok: false, reason: "syntax" };
  }
  const parts = email.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1] || parts[0].length > 64) {
    return { ok: false, reason: "syntax" };
  }
  const domain = parts[1];
  if (isDisallowedEmailDomain(domain)) {
    return { ok: false, reason: "domain" };
  }
  if (options.checkMx !== false) {
    const validMx = await hasValidMx(domain);
    if (!validMx) return { ok: false, reason: "mx" };
  }
  return {
    ok: true,
    email,
    canonical: canonicalizeEmail(email),
    domain,
  };
}
