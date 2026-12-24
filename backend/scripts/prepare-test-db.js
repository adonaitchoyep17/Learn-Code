import mysql from "mysql2/promise";
import { env } from "../src/config/env.js";

const testDatabase = (process.env.DB_NAME_TEST || "learncode_test").replace(/[^a-zA-Z0-9_]/g, "");
const rootPassword = process.env.MYSQL_ROOT_PASSWORD || process.env.DB_ROOT_PASSWORD || "";

if (!testDatabase) {
  throw new Error("DB_NAME_TEST est invalide.");
}

async function grantExistingUser(admin, dbUser, host) {
  const [rows] = await admin.query(
    "SELECT 1 FROM mysql.user WHERE user = ? AND host = ? LIMIT 1",
    [dbUser, host],
  );
  if (!rows.length) return;
  await admin.query(`GRANT ALL PRIVILEGES ON \`${testDatabase}\`.* TO '${dbUser}'@'${host}'`);
}

async function prepare() {
  const admin = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: process.env.MYSQL_ROOT_USER || "root",
    password: rootPassword,
    allowPublicKeyRetrieval: true,
  });

  try {
    await admin.query(
      `CREATE DATABASE IF NOT EXISTS \`${testDatabase}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    const dbUser = env.db.user.replace(/[^a-zA-Z0-9_]/g, "");
    await grantExistingUser(admin, dbUser, "%");
    await grantExistingUser(admin, dbUser, "localhost");
    await admin.query("FLUSH PRIVILEGES");
    console.log(`Base de test prête : ${testDatabase}`);
  } finally {
    await admin.end();
  }
}

prepare().catch((error) => {
  console.error("Impossible de préparer la base de test :", error.message);
  process.exit(1);
});
