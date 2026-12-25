import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcrypt";
import { query } from "../src/config/db.js";
import { seed } from "../scripts/seed.js";
import { startTestServer, stopTestServer } from "./helpers.js";
import { fixtures } from "./fixtures.js";

describe("seed des comptes", () => {
  before(async () => {
    await startTestServer();
  });

  after(async () => {
    await stopTestServer();
  });

  it("ne réécrit pas le mot de passe ni le rôle d'un compte existant", async () => {
    const customHash = await bcrypt.hash("MotDePassePerso1", 10);
    await query(
      "UPDATE users SET password_hash = ?, role = ?, name = ? WHERE email = ?",
      [customHash, "student", "Admin conservé", fixtures.adminEmail],
    );

    await seed();

    const rows = await query(
      "SELECT name, role, password_hash FROM users WHERE email = ? LIMIT 1",
      [fixtures.adminEmail],
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, "Admin conservé");
    assert.equal(rows[0].role, "student");
    assert.equal(rows[0].password_hash, customHash);

    const restoredHash = await bcrypt.hash(fixtures.password, 10);
    await query(
      "UPDATE users SET password_hash = ?, role = ?, name = ? WHERE email = ?",
      [restoredHash, "admin", fixtures.adminName, fixtures.adminEmail],
    );
  });
});
