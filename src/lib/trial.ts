import "server-only";
import { transaction } from "./db";
export async function getTrial(uid: string) {
  return transaction(
    null,
    async (c) =>
      (
        await c.query<{ seconds: number }>(
          "select case when revoked then 0 else greatest(0,ceil(extract(epoch from expires_at-now())))::int end as seconds from trials where user_id=$1",
          [uid],
        )
      ).rows[0],
  );
}
export async function startTrial(uid: string) {
  await transaction(null, (c) =>
    c.query(
      "insert into trials(user_id) values($1) on conflict(user_id) do nothing",
      [uid],
    ),
  );
}
