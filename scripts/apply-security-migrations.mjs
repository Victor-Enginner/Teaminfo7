import pg from "pg";
import { readFileSync } from "node:fs";

// Aplica só as migrations de segurança novas, de forma idempotente.
// Uso:
//   $env:DATABASE_DIRECT_URL="..."; node scripts/apply-security-migrations.mjs
//   npx netlify-cli env:get DATABASE_DIRECT_URL --context production |
//     node scripts/apply-security-migrations.mjs
// A string de conexão nunca é impressa.

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8").trim();
}

const connectionString =
  process.env.DATABASE_DIRECT_URL ||
  process.env.DATABASE_URL ||
  (await readStdin());
if (!connectionString) {
  throw Error("Defina DATABASE_DIRECT_URL ou pipe a URL do Netlify para stdin.");
}

const url = new URL(connectionString);
url.searchParams.set("sslmode", "verify-full");

const client = new pg.Client({ connectionString: url.href });
await client.connect();
try {
  for (const file of [
    "database/migrations/0005_rate_limit.sql",
    "database/migrations/0006_audit_log.sql",
    "database/migrations/0007_email_verification_and_captcha.sql",
    "database/migrations/0008_username_and_scrypt.sql",
    "database/migrations/0009_password_reset.sql",
  ]) {
    await client.query(readFileSync(file, "utf8"));
  }

  const result = await client.query(
    `select
      to_regclass('public.rate_limits') as rate_limits,
      to_regclass('public.auth_challenges') as auth_challenges,
      to_regclass('auth.email_verifications') as email_verifications,
      to_regclass('auth.password_resets') as password_resets,
      to_regprocedure('public.rate_limit_hit(text,integer,integer)') as function`,
  );
  const row = result.rows[0];
  if (
    !row.rate_limits ||
    !row.auth_challenges ||
    !row.email_verifications ||
    !row.password_resets ||
    !row.function
  ) {
    throw Error("Migrations aplicadas, mas objetos esperados não existem.");
  }
  console.log(
    "Migrations de segurança aplicadas: rate_limits, rate_limit_hit, audit_log append-only, email_verifications, password_resets e auth_challenges.",
  );
} finally {
  await client.end();
}