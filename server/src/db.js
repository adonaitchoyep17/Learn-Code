import pg from "pg";
import { config } from "./config.js";
import { log } from "./logger.js";

export function sslConfig({
  mode = config.pgSsl,
  databaseUrl = config.databaseUrl,
  isProd = config.isProd,
  rejectUnauthorized = config.pgSslRejectUnauthorized,
} = {}) {
  if (["disable", "false", "0", "allow"].includes(mode)) return false;
  if (["require", "true", "1", "verify-ca", "prefer"].includes(mode))
    return { rejectUnauthorized: mode.startsWith("verify") ? true : rejectUnauthorized && mode !== "require" };
  if (mode === "verify-full") return { rejectUnauthorized: true };

  try {
    const url = new URL(databaseUrl);
    const sslmode = (url.searchParams.get("sslmode") || "").toLowerCase();
    if (sslmode === "disable") return false;
    if (sslmode === "require") return { rejectUnauthorized: false };
    if (sslmode === "verify-ca" || sslmode === "verify-full") return { rejectUnauthorized: true };
    if (isProd) {
      const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
      return { rejectUnauthorized: local ? false : rejectUnauthorized };
    }
  } catch {
    if (isProd) return { rejectUnauthorized: false };
  }
  return false;
}

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: config.pgPoolMax,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  ssl: sslConfig() || undefined,
});

pool.on("error", (err) => log.error("postgres_pool_error", { error: err.message }));

export const q = (text, params) => pool.query(text, params);

export async function ping() {
  await pool.query("SELECT 1");
}

export async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const out = await fn(c);
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
