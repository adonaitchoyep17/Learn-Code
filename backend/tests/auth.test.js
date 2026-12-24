import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, loginAs, startTestServer, stopTestServer } from "./helpers.js";

describe("auth", () => {
  before(async () => {
    await startTestServer();
  });

  after(async () => {
    await stopTestServer();
  });

  it("inscrit un élève et renvoie un jeton", async () => {
    const email = `nouveau-${Date.now()}@learncode.cm`;
    const result = await api("/api/auth/register", {
      method: "POST",
      body: {
        name: "Nouvel élève",
        email,
        password: "LearnCode1!",
        grade: "4e",
      },
    });

    assert.equal(result.status, 201);
    assert.equal(typeof result.body.token, "string");
    assert.equal(result.body.user.email, email);
    assert.equal(result.body.user.role, "student");
    assert.equal(result.body.user.grade, "4e");
    assert.ok(result.body.user.createdAt);
    assert.equal(result.body.user.twoFactorEnabled, false);
    assert.equal(result.body.user.password, undefined);
  });

  it("refuse une inscription invalide", async () => {
    const result = await api("/api/auth/register", {
      method: "POST",
      body: { name: "A", email: "pas-un-email", password: "123" },
    });

    assert.equal(result.status, 400);
    assert.equal(result.body.error.code, "VALIDATION_ERROR");
  });

  it("refuse un e-mail déjà utilisé", async () => {
    const result = await api("/api/auth/register", {
      method: "POST",
      body: {
        name: "Doublon",
        email: "eleve@learncode.cm",
        password: "LearnCode1!",
      },
    });

    assert.equal(result.status, 409);
    assert.equal(result.body.error.code, "CONFLICT");
  });

  it("connecte un compte seed et expose /auth/me", async () => {
    const session = await loginAs("eleve@learncode.cm", "LearnCode1!");
    assert.equal(session.user.email, "eleve@learncode.cm");
    assert.equal(session.user.role, "student");

    const me = await api("/api/auth/me", { token: session.token });
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, "eleve@learncode.cm");
    assert.equal(me.body.user.grade, "3e");
  });

  it("refuse un mot de passe incorrect", async () => {
    const result = await api("/api/auth/login", {
      method: "POST",
      body: { email: "eleve@learncode.cm", password: "mauvais-mdp" },
    });

    assert.equal(result.status, 401);
    assert.equal(result.body.error.code, "UNAUTHORIZED");
  });

  it("refuse /auth/me sans jeton", async () => {
    const result = await api("/api/auth/me");
    assert.equal(result.status, 401);
    assert.equal(result.body.error.code, "UNAUTHORIZED");
  });

  it("interdit une route admin à un élève", async () => {
    const student = await loginAs("eleve@learncode.cm", "LearnCode1!");
    const forbidden = await api("/api/admin/ping", { token: student.token });
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.body.error.code, "FORBIDDEN");

    const admin = await loginAs("admin@learncode.cm", "LearnCode1!");
    const allowed = await api("/api/admin/ping", { token: admin.token });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.body.ok, true);
  });
});
