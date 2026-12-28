import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { env, mysqlConnectionOptions } from "../src/config/env.js";

const migrationsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../migrations");

function quoteIdentifier(name) {
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error("Nom de base invalide.");
  }
  return `\`${name}\``;
}

async function connectToConfiguredDatabase() {
  const connection = await mysql.createConnection(mysqlConnectionOptions());
  return connection;
}

async function ensureDatabase() {
  if (!env.db.database) {
    throw new Error("DB_NAME est requis pour migrer.");
  }

  try {
    const existing = await connectToConfiguredDatabase();
    await existing.end();
    return;
  } catch (error) {
    if (error.code !== "ER_BAD_DB_ERROR") {
      throw error;
    }
  }

  if (env.nodeEnv === "production") {
    throw new Error(
      `La base ${env.db.database} est introuvable. En production, utilise la base déjà fournie par l'hébergeur : le compte MySQL ne peut pas en créer une autre.`,
    );
  }

  const connection = await mysql.createConnection(
    mysqlConnectionOptions({ database: false, multipleStatements: true }),
  );

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(env.db.database)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await connection.end();
  }
}

export async function migrate() {
  await ensureDatabase();

  const connection = await mysql.createConnection(
    mysqlConnectionOptions({ multipleStatements: true }),
  );

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id VARCHAR(255) NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const files = (await fs.readdir(migrationsDir))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      const [rows] = await connection.query(
        "SELECT id FROM schema_migrations WHERE id = ? LIMIT 1",
        [file],
      );
      if (rows.length) {
        console.log(`Migration déjà appliquée : ${file}`);
        continue;
      }

      const sql = await fs.readFile(path.join(migrationsDir, file), "utf8");
      await connection.query(sql);
      await connection.query("INSERT INTO schema_migrations (id) VALUES (?)", [file]);
      console.log(`Migration appliquée : ${file}`);
    }
  } finally {
    await connection.end();
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  migrate()
    .then(() => {
      console.log(`Migrations terminées (${env.serviceId} / ${env.db.database}).`);
    })
    .catch((error) => {
      console.error("Échec des migrations :", error.message);
      process.exit(1);
    });
}
