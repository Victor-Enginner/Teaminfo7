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
])
  await db.exec(readFileSync("database/" + file + ".sql", "utf8"));
async function count(table, n) {
  const result = await db.query("select count(*)::int as n from " + table);
  assert.equal(result.rows[0].n, n, table);
  console.log(table, n);
}
for (const [t, n] of Object.entries({
  plans: 4,
  modules: 3,
  lessons: 9,
  releases: 3,
  release_items: 120,
  tools: 3,
}))
  await count(t, n);
await db.exec("set role anon");
await assert.rejects(db.query("select * from leads"), /permission denied/);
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
select '${uid}',id,preco_centavos,g from plans cross join (values ('a'),('b')) s(g) where slug='12h';`);
await assert.rejects(db.exec("select settle_pix('a',1)"), /inválida/);
await db.exec("select settle_pix('a',990);select settle_pix('a',990)");
await count("audit_log", 1);
await count("community_invites", 1);
await db.exec("select settle_pix('b',990)");
await count("audit_log", 2);
await count("community_invites", 2);
assert.equal(
  (
    await db.query(
      "select round(extract(epoch from expira_em-now())/3600)::int as horas from access",
    )
  ).rows[0].horas,
  24,
);
await db.close();
