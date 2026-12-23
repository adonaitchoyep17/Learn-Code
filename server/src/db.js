import pg from "pg";
import { config } from "./config.js";
import { log } from "./logger.js";

function sslConfig() {
  const mode = config.pgSsl;
  if (["disable", "false", "0", "allow"].includes(mode)) return false;
  if (["require", "true", "1", "verify-ca", "prefer"].includes(mode))
    return { rejectUnauthorized: mode.startsWith("verify") ? true : config.pgSslRejectUnauthorized && mode !== "require" };
  if (mode === "verify-full") return { rejectUnauthorized: true };

  try {
    const url = new URL(config.databaseUrl);
    const sslmode = (url.searchParams.get("sslmode") || "").toLowerCase();
    if (sslmode === "disable") return false;
    if (sslmode === "require") return { rejectUnauthorized: false };
    if (sslmode === "verify-ca" || sslmode === "verify-full") return { rejectUnauthorized: true };
    const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    if (!local && config.isProd) return { rejectUnauthorized: config.pgSslRejectUnauthorized };
  } catch {
    /* URL postgres parfois sans protocole URL standard */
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
