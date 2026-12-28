import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, loginAs, startTestServer, stopTestServer } from "./helpers.js";
import { fixtures } from "./fixtures.js";

describe("auth", () => {
  before(async () => {
    await startTestServer();
  });

  after(async () => {
    await stopTestServer();
  });

  it("inscrit un élève et renvoie un jeton", async () => {
    const email = `nouveau-${Date.now()}@${fixtures.emailDomain}`;
    const result = await api("/api/auth/register", {
      method: "POST",
      body: {
        name: "Nouvel élève",
        email,
        password: fixtures.password,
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

  it("applique la règle de classe à l'inscription", async () => {
    const email = `classe-${Date.now()}@${fixtures.emailDomain}`;
    const withoutGrade = await api("/api/auth/register", {
      method: "POST",
      body: {
        name: "Sans classe",
        email,
        password: fixtures.password,
      },
    });

    if (fixtures.serviceId === "academie") {
      assert.equal(withoutGrade.status, 400);
      assert.equal(withoutGrade.body.error.code, "VALIDATION_ERROR");
      return;
    }

    assert.equal(withoutGrade.status, 201);
    assert.equal(withoutGrade.body.user.grade, null);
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
        email: fixtures.studentEmail,
        password: fixtures.password,
        grade: fixtures.registerGrade,
      },
    });

    assert.equal(result.status, 409);
    assert.equal(result.body.error.code, "CONFLICT");
  });

  it("connecte un compte seed et expose /auth/me", async () => {
    const session = await loginAs(fixtures.studentEmail, fixtures.password);
    assert.equal(session.user.email, fixtures.studentEmail);
    assert.equal(session.user.role, "student");

    const me = await api("/api/auth/me", { token: session.token });
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, fixtures.studentEmail);
    assert.equal(me.body.user.grade, fixtures.studentGrade);
  });

  it("refuse un mot de passe incorrect", async () => {
    const result = await api("/api/auth/login", {
      method: "POST",
      body: { email: fixtures.studentEmail, password: "mauvais-mdp" },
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
    const student = await loginAs(fixtures.studentEmail, fixtures.password);
    const forbidden = await api("/api/admin/ping", { token: student.token });
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.body.error.code, "FORBIDDEN");

    const admin = await loginAs(fixtures.adminEmail, fixtures.password);
    const allowed = await api("/api/admin/ping", { token: admin.token });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.body.ok, true);
  });
});
