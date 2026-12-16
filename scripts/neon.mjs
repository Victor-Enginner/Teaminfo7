import pg from "pg";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const url = new URL(process.env.DATABASE_DIRECT_URL);
assert.ok(
  url.hostname.endsWith(".neon.tech") && !url.hostname.includes("-pooler"),
  "Use uma conexão direta Neon",
);
url.searchParams.set("sslmode", "verify-full");
const client = new pg.Client({ connectionString: url.href });
await client.connect();
try {
  await client.query("begin");
  const previous = await client.query(
    "select 1 from pg_tables where schemaname in ('public','auth') limit 1",
  );
  assert.equal(previous.rowCount, 0, "Use um banco vazio");
  for (const name of [
    "auth",
    "migrations/0001_init",
    "seed",
    "payment",
    "leads",
    "trials",
  ]) {
    const sql = readFileSync("database/" + name + ".sql", "utf8")
      .trim()
      .replace(/^begin;/i, "")
      .replace(/commit;$/i, "");
    await client.query(sql);
  }
  await client.query("set local role anon");
  assert.equal((await client.query("select * from lessons")).rowCount, 0);
  await client.query("reset role");
  assert.equal((await client.query("select id from lessons")).rowCount, 9);
  const save = process.argv.includes("--apply");
  await client.query(save ? "commit" : "rollback");
  console.log(
    save
      ? "Banco inicializado"
      : "Validação concluída sem persistir alterações",
  );
} finally {
  await client.end();
}
