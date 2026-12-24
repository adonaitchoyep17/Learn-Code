import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import bcrypt from "bcryptjs";

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl =
  process.env.TEST_DATABASE_URL ||
  "postgres://learncode:change-moi-avec-un-mot-de-passe-long@127.0.0.1:5432/learncode";

function runSeed(extraEnv) {
  return spawnSync(process.execPath, ["src/seed.js"], {
    cwd: serverRoot,
    encoding: "utf8",
    env: {
      ...process.env,
      JWT_SECRET: "k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5",
      DATABASE_URL: databaseUrl,
      CLIENT_ORIGIN: "http://localhost:5173",
      LOG_REQUESTS: "false",
      ...extraEnv,
    },
  });
}

describe("garde du seed", () => {
  it("refuse le seed en production sans ALLOW_DEMO_SEED", () => {
    const result = runSeed({
      NODE_ENV: "production",
      ALLOW_DEMO_SEED: "false",
      CLIENT_ORIGIN: "https://learn-code-app-opal.vercel.app",
      DATABASE_URL: "postgres://learncode:local-dev-password@127.0.0.1:5432/learncode",
    });
    assert.notEqual(result.status, 0);
    assert.match(`${result.stderr}\n${result.stdout}`, /Seed de démonstration désactivé en production/);
  });

  it("ne réécrit pas le mot de passe ni le rôle d'un compte existant", async () => {
    const pool = new pg.Pool({ connectionString: databaseUrl });
    const email = "admin-seed-guard@exemple.com";
    const originalHash = await bcrypt.hash("MotDePassePerso1", 12);
    try {
      await pool.query("DELETE FROM users WHERE email = $1", [email]);
      await pool.query(
        "INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'student')",
        ["Compte conservé", email, originalHash],
      );

      const seeded = runSeed({
        NODE_ENV: "development",
        ADMIN_EMAIL: email,
        ADMIN_PASSWORD: "NouveauPassAdmin1",
        ADMIN_NAME: "Admin écrasé",
        RESET_ADMIN_PASSWORD: "true",
      });
      assert.equal(seeded.status, 0, seeded.stderr || seeded.stdout);

      const { rows } = await pool.query(
        "SELECT name, role, password_hash FROM users WHERE email = $1",
        [email],
      );
      assert.equal(rows.length, 1);
      assert.equal(rows[0].name, "Compte conservé");
      assert.equal(rows[0].role, "student");
      assert.equal(rows[0].password_hash, originalHash);
    } finally {
      await pool.query("DELETE FROM users WHERE email = $1", [email]);
      await pool.end();
    }
  });
});
