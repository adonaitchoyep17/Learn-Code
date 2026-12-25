import mysql from "mysql2/promise";

const rootPassword = process.env.MYSQL_ROOT_PASSWORD || process.env.DB_ROOT_PASSWORD || "";
const host = process.env.DB_HOST || "127.0.0.1";
const port = Number(process.env.DB_PORT || 3306);

const services = [
  {
    user: "learncode",
    password: process.env.LEARNCODE_DB_PASSWORD || "change-me",
    databases: [
      "learncode",
      (process.env.LEARNCODE_DB_NAME_TEST || "learncode_test").replace(/[^a-zA-Z0-9_]/g, ""),
    ],
  },
  {
    user: "academie",
    password: process.env.ACADEMIE_DB_PASSWORD || "change-me",
    databases: [
      "learncode_academie",
      (process.env.ACADEMIE_DB_NAME_TEST || "learncode_academie_test").replace(/[^a-zA-Z0-9_]/g, ""),
    ],
  },
];

async function ensureUser(admin, user, password) {
  const safeUser = user.replace(/[^a-zA-Z0-9_]/g, "");
  const escapedPassword = admin.escape(password);
  for (const dbHost of ["%", "localhost"]) {
    await admin.query(
      `CREATE USER IF NOT EXISTS '${safeUser}'@'${dbHost}' IDENTIFIED BY ${escapedPassword}`,
    );
  }
  return safeUser;
}

async function grantDatabase(admin, database, user) {
  for (const dbHost of ["%", "localhost"]) {
    const [rows] = await admin.query(
      "SELECT 1 FROM mysql.user WHERE user = ? AND host = ? LIMIT 1",
      [user, dbHost],
    );
    if (!rows.length) continue;
    await admin.query(`GRANT ALL PRIVILEGES ON \`${database}\`.* TO '${user}'@'${dbHost}'`);
  }
}

async function prepare() {
  const admin = await mysql.createConnection({
    host,
    port,
    user: process.env.MYSQL_ROOT_USER || "root",
    password: rootPassword,
    allowPublicKeyRetrieval: true,
  });

  try {
    for (const service of services) {
      const user = await ensureUser(admin, service.user, service.password);
      for (const database of service.databases) {
        if (!database) {
          throw new Error("Nom de base invalide.");
        }
        await admin.query(
          `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
        );
        await grantDatabase(admin, database, user);
        console.log(`Base prête : ${database} (${user})`);
      }
    }
    await admin.query("FLUSH PRIVILEGES");
  } finally {
    await admin.end();
  }
}

prepare().catch((error) => {
  console.error("Impossible de préparer les bases de test :", error.message);
  process.exit(1);
});
