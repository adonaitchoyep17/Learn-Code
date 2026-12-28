import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateTotp } from "../src/utils/totp.js";
import { api, startTestServer, stopTestServer } from "./helpers.js";
import { fixtures } from "./fixtures.js";

function currentCode(secret) {
  const counter = Math.floor(Date.now() / 1000 / 30);
  return generateTotp(secret, counter);
}

describe("compte et 2FA", () => {
  let token;
  let email;

  before(async () => {
    await startTestServer();
    email = `compte-${Date.now()}@${fixtures.emailDomain}`;
    const register = await api("/api/auth/register", {
      method: "POST",
      body: {
        name: "Compte Test",
        email,
        password: fixtures.password,
        grade: "2nde",
        ...(fixtures.serviceId === "academie" ? { series: "c" } : {}),
      },
    });
    token = register.body.token;
  });

  after(async () => {
    await stopTestServer();
  });

  it("expose l'espace d'information du compte", async () => {
    const result = await api("/api/me/account", { token });
    assert.equal(result.status, 200);
    assert.equal(result.body.user.email, email);
    assert.equal(result.body.user.twoFactorEnabled, false);
    assert.equal(result.body.security.twoFactorEnabled, false);
    assert.ok(Array.isArray(result.body.sessions));
    assert.ok(result.body.sessions.length >= 1);
    assert.equal(result.body.sessions[0].current, true);
    assert.ok(Array.isArray(result.body.recentLogins));
    assert.ok(Array.isArray(result.body.progress));
  });

  it("met à jour le profil", async () => {
    const result = await api("/api/me/account", {
      method: "PATCH",
      token,
      body: {
        name: "Compte Modifié",
        grade: "1ere",
        ...(fixtures.serviceId === "academie" ? { series: "c" } : {}),
      },
    });
    assert.equal(result.status, 200);
    assert.equal(result.body.user.name, "Compte Modifié");
    assert.equal(result.body.user.grade, "1ere");
  });

  it("active la 2FA, exige le code à la connexion, puis accepte un code TOTP", async () => {
    const setup = await api("/api/me/2fa/setup", { method: "POST", token });
    assert.equal(setup.status, 200);
    assert.equal(typeof setup.body.secret, "string");
    assert.match(setup.body.otpauthUrl, /^otpauth:\/\/totp\//);

    const enable = await api("/api/me/2fa/enable", {
      method: "POST",
      token,
      body: { code: currentCode(setup.body.secret) },
    });
    assert.equal(enable.status, 200);
    assert.equal(enable.body.enabled, true);
    assert.equal(enable.body.recoveryCodes.length, 8);

    const login = await api("/api/auth/login", {
      method: "POST",
      body: { email, password: fixtures.password },
    });
    assert.equal(login.status, 200);
    assert.equal(login.body.requiresTwoFactor, true);
    assert.equal(typeof login.body.twoFactorToken, "string");
    assert.equal(login.body.token, undefined);

    const denied = await api("/api/auth/2fa/verify", {
      method: "POST",
      body: { twoFactorToken: login.body.twoFactorToken, code: "000000" },
    });
    assert.equal(denied.status, 401);

    const verified = await api("/api/auth/2fa/verify", {
      method: "POST",
      body: {
        twoFactorToken: login.body.twoFactorToken,
        code: currentCode(setup.body.secret),
      },
    });
    assert.equal(verified.status, 200);
    assert.equal(typeof verified.body.token, "string");
    assert.equal(verified.body.user.twoFactorEnabled, true);
    token = verified.body.token;

    const recoveryLogin = await api("/api/auth/login", {
      method: "POST",
      body: { email, password: fixtures.password },
    });
    const recovered = await api("/api/auth/2fa/verify", {
      method: "POST",
      body: {
        twoFactorToken: recoveryLogin.body.twoFactorToken,
        code: enable.body.recoveryCodes[0],
      },
    });
    assert.equal(recovered.status, 200);
    token = recovered.body.token;

    const reuse = await api("/api/auth/login", {
      method: "POST",
      body: { email, password: fixtures.password },
    });
    const reused = await api("/api/auth/2fa/verify", {
      method: "POST",
      body: {
        twoFactorToken: reuse.body.twoFactorToken,
        code: enable.body.recoveryCodes[0],
      },
    });
    assert.equal(reused.status, 401);
  });

  it("révoque la session au logout", async () => {
    const logout = await api("/api/auth/logout", { method: "POST", token });
    assert.equal(logout.status, 200);
    const me = await api("/api/auth/me", { token });
    assert.equal(me.status, 401);
  });

  it("verrouille un compte après trop d'échecs", async () => {
    const lockedEmail = `lock-${Date.now()}@${fixtures.emailDomain}`;
    await api("/api/auth/register", {
      method: "POST",
      body: {
        name: "Lock User",
        email: lockedEmail,
        password: fixtures.password,
        grade: fixtures.registerGrade,
      },
    });

    for (let i = 0; i < 5; i += 1) {
      const fail = await api("/api/auth/login", {
        method: "POST",
        body: { email: lockedEmail, password: "WrongPass1" },
      });
      assert.equal(fail.status, 401);
    }

    const locked = await api("/api/auth/login", {
      method: "POST",
      body: { email: lockedEmail, password: fixtures.password },
    });
    assert.equal(locked.status, 401);
    assert.match(locked.body.error.message, /verrouillé/);
  });

  it("refuse l'espace compte sans authentification", async () => {
    const result = await api("/api/me/account");
    assert.equal(result.status, 401);
    assert.equal(result.body.error.code, "UNAUTHORIZED");
  });
});
