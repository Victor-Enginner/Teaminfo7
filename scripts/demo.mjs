import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
const db = await PGlite.create();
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
const dbPort = Number(process.env.DEMO_DB_PORT || "5468");
const socket = new PGLiteSocketServer({
  db,
  host: "127.0.0.1",
  port: dbPort,
  maxConnections: 6,
});
await socket.start();
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", process.env.DEMO_PORT || "3078"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: `postgres://postgres@127.0.0.1:${dbPort}/postgres`,
      ABACATEPAY_API_KEY: "",
      TELEGRAM_INVITE_URL: "",
      WHATSAPP_INVITE_URL: "",
    },
  },
);
child.on("exit", async () => {
  await socket.stop();
  await db.close();
});
process.on("SIGINT", () => child.kill());
