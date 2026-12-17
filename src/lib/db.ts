import "server-only";
import { Pool, type PoolClient } from "pg";

function resolveDbConfig() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    const local =
      url.hostname === "127.0.0.1" ||
      url.hostname === "localhost" ||
      url.hostname === "::1";
    if (!local) {
      url.searchParams.set("sslmode", "verify-full");
      return {
        connectionString: url.href,
        ssl: { rejectUnauthorized: true },
      };
    }
    return { connectionString: url.href };
  } catch {
    return { connectionString: raw };
  }
}

const config = resolveDbConfig();
const pool = new Pool({
  ...config,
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
    await c.query("set local statement_timeout = '8s'");
    await c.query("set local lock_timeout = '3s'");
    await c.query("set local idle_in_transaction_session_timeout = '15s'");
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
