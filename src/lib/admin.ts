import "server-only";
import type { PoolClient } from "pg";
import { requireAdmin } from "./access";
import { transaction } from "./db";

export async function adminRun<T>(
  run: (client: PoolClient, userId: string) => Promise<T>,
) {
  const user = await requireAdmin();
  return transaction(null, (client) => run(client, user.id));
}

export async function adminRead<T>(run: (client: PoolClient) => Promise<T>) {
  await requireAdmin();
  return transaction(null, run);
}

export async function audit(
  client: PoolClient,
  userId: string,
  evento: string,
  dados: object = {},
) {
  await client.query(
    "insert into audit_log(user_id,evento,dados) values($1,$2,$3::jsonb)",
    [userId, evento, JSON.stringify(dados)],
  );
}
