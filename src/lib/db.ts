import "server-only";
import { Pool, type PoolClient } from "pg";
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
  connectionTimeoutMillis: 5000,
});
export async function transaction<T>(
  uid: string | null,
  run: (client: PoolClient) => Promise<T>,
) {
  if (!process.env.DATABASE_URL) throw Error("Banco não configurado");
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(
      uid ? "set local role authenticated" : "set local role service_role",
    );
    if (uid) await c.query("select set_config('app.uid',$1,true)", [uid]);
    const result = await run(c);
    await c.query("commit");
    return result;
  } catch (error) {
    await c.query("rollback");
    throw error;
  } finally {
    c.release();
  }
}
