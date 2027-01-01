import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { query, closePool } from "../../shared/src/config/db.js";
import { seedCatalog } from "../../shared/scripts/seed.js";
import { isDemoSeedAllowed } from "../../shared/src/config/env.js";

const academieRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("catalogue de production Académie", () => {
  after(async () => {
    await closePool();
  });

  it("bloque toujours le seed de démonstration en production", () => {
    assert.equal(isDemoSeedAllowed("production", false), false);

    const refused = spawnSync(
      process.execPath,
      ["--import", "./src/bootstrap-env.js", "../shared/scripts/seed.js"],
      {
        cwd: academieRoot,
        encoding: "utf8",
        env: {
          ...process.env,
          NODE_ENV: "production",
          ALLOW_DEMO_SEED: "false",
          SERVICE_ID: "academie",
          JWT_SECRET: "k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5",
          ENCRYPTION_KEY: "p3Nc8wYt1qLm6vHs9kRb2dFa7uXe4jZo",
          JWT_ISSUER: "academie",
          JWT_AUDIENCE: "academie-api",
        },
      },
    );
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /Seed de démonstration désactivé en production/);
  });

  it("charge le catalogue sans créer de compte de démonstration", async () => {
    const beforeUsers = await query("SELECT COUNT(*) AS total FROM users");
    const beforeCourses = await query("SELECT COUNT(*) AS total FROM courses");

    const result = await seedCatalog();
    assert.equal(result.total >= 42, true);
    assert.equal(result.inserted + result.skipped, result.total);

    const ready = await query(
      "SELECT COUNT(*) AS total FROM courses WHERE track = 'academie' AND content_ready = 1",
    );
    const specialties = await query(
      `SELECT subject, content_ready FROM courses
       WHERE track = 'academie' AND grade = 'terminale' AND series = 'e'
         AND subject IN (?, ?, ?, ?)`,
      [
        "construction-mecanique",
        "mecanique-appliquee",
        "technologie-et-fabrication-mecanique",
        "automatismes-et-electrotechnique",
      ],
    );
    assert.equal(Number(ready[0].total), 151);
    assert.equal(specialties.length, 4);
    assert.equal(specialties.every((row) => Number(row.content_ready) === 1), true);

    const afterUsers = await query("SELECT COUNT(*) AS total FROM users");
    const afterCourses = await query("SELECT COUNT(*) AS total FROM courses");
    const demo = await query(
      "SELECT id FROM users WHERE email IN (?, ?)",
      ["eleve@academie.learncode.cm", "admin@academie.learncode.cm"],
    );

    assert.equal(Number(afterUsers[0].total), Number(beforeUsers[0].total));
    assert.ok(Number(afterCourses[0].total) >= Number(beforeCourses[0].total));
    assert.ok(Number(afterCourses[0].total) >= 42);
    if (Number(beforeUsers[0].total) === 0) {
      assert.equal(demo.length, 0);
    }
  });
});
