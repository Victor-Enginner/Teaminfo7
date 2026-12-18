import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();

for (const file of [
  "auth",
  "migrations/0001_init",
  "seed",
  "payment",
  "leads",
  "trials",
  "migrations/0002_security",
  "migrations/0003_admin",
  "migrations/0004_plans",
  "migrations/0005_rate_limit",
  "migrations/0006_audit_log",
  "migrations/0007_email_verification_and_captcha",
  "migrations/0008_username_and_scrypt",
])
  await db.exec(readFileSync("database/" + file + ".sql", "utf8"));
async function count(table, n) {
  const result = await db.query("select count(*)::int as n from " + table);
  assert.equal(result.rows[0].n, n, table);
  console.log(table, n);
}
for (const [t, n] of Object.entries({
  plans: 3,
  modules: 3,
  lessons: 9,
  releases: 3,
  release_items: 120,
  tools: 3,
}))
  await count(t, n);
await db.exec("set role anon");
await assert.rejects(db.query("select * from leads"), /permission denied/);
await assert.rejects(db.query("select * from rate_limits"), /permission denied/);
await assert.rejects(db.query("select * from auth_challenges"), /permission denied/);
await assert.rejects(db.query("select * from auth.email_verifications"), /permission denied/);
await count("lessons", 0);
await count("release_items", 0);
const uid = crypto.randomUUID();
await db.exec(
  `reset role;insert into auth.users values('${uid}','aluno@example.org','test');set app.uid='${uid}';set role authenticated`,
);
await count("lessons", 0);
for (const t of ["orders", "access", "audit_log"])
  await assert.rejects(
    db.exec("insert into " + t + " default values"),
    /permission denied/,
  );
await db.exec(
  `reset role;insert into access(user_id,plan_id,expira_em) select '${uid}',id,now()+interval '1 hour' from plans limit 1;set role authenticated`,
);
await count("lessons", 1);
await count("release_items", 120);
await db.exec(
  "reset role;update access set revogado=true;set role authenticated",
);
await count("lessons", 0);
await db.exec(`reset role;set role service_role;
insert into orders(user_id,plan_id,valor_centavos,gateway_id)
select '${uid}',id,preco_centavos,g from plans cross join (values ('a'),('b')) s(g) where slug='basico';`);
const hits = [];
for (let i = 0; i < 3; i += 1) {
  const result = await db.query(
    "select public.rate_limit_hit('teste-ratelimit', 60000, 2) as limited",
  );
  hits.push(result.rows[0].limited);
}
assert.deepEqual(hits, [false, false, true]);
const bucket = await db.query(
  "select extract(epoch from (expires_at - window_start))::int as span from rate_limits where id='teste-ratelimit'",
);
assert.ok(bucket.rows[0].span >= 60 && bucket.rows[0].span <= 120, "janela rate_limit em segundos");
await db.exec(
  `insert into trials(user_id,canonical_email) values('${uid}','repetido@gmail.com')`,
);
const uid2 = crypto.randomUUID();
await db.exec(
  `insert into auth.users(id,email,email_canonical,password_hash) values('${uid2}','r.epetido+2@gmail.com','repetido@gmail.com','test')`,
);
await assert.rejects(
  db.exec(
    `insert into trials(user_id,canonical_email) values('${uid2}','repetido@gmail.com')`,
  ),
  /unique|duplicate/i,
);
await assert.rejects(db.exec("select settle_pix('a',1)"), /inválida/);
await db.exec("select settle_pix('a',10000);select settle_pix('a',10000)");
await count("audit_log", 1);
await count("community_invites", 1);
await db.exec("select settle_pix('b',10000)");
await count("audit_log", 2);
await count("community_invites", 2);
await db.exec(`reset role;set role service_role`);
await assert.rejects(db.exec("delete from audit_log"), /permission denied/);
await assert.rejects(
  db.exec("update audit_log set evento='x'"),
  /permission denied/,
);
assert.equal(
  (
    await db.query(
      "select round(extract(epoch from expira_em-now())/3600)::int as horas from access",
    )
  ).rows[0].horas,
  1440,
);
await db.close();
