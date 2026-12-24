import mysql from "mysql2/promise";
import { env } from "./env.js";

let pool;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 2000,
    });
  }

  return pool;
}

/**
 * Vérifie la connexion MySQL sans faire planter le serveur.
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function pingDatabase() {
  try {
    const connection = await getPool().getConnection();
    await connection.ping();
    connection.release();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.code || error.message || String(error) };
  }
}
