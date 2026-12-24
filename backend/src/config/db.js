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
      connectTimeout: 5000,
      timezone: "Z",
      charset: "utf8mb4",
      allowPublicKeyRetrieval: env.db.allowPublicKeyRetrieval,
      ssl: env.db.ssl,
    });
  }

  return pool;
}

export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

export async function withTransaction(work) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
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

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
