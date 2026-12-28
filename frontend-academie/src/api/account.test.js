import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { LAST_ACTIVITY_KEY, THEME_KEY, TOKEN_KEY } from "./config.js";
import { deleteAccount } from "./auth.js";
import {
  accountDeleteErrorMessage,
  isWrongPasswordError,
} from "./accountErrors.js";

function installStorage() {
  const store = new Map();
  globalThis.localStorage = {
    get length() {
      return store.size;
    },
    key(index) {
      return [...store.keys()][index] ?? null;
    },
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

function jsonResponse(status, payload) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async text() {
      return JSON.stringify(payload);
    },
  };
}

describe("suppression de compte", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    installStorage();
    localStorage.setItem(TOKEN_KEY, "jeton-eleve");
    localStorage.setItem(THEME_KEY, "night");
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("envoie DELETE /me/account avec le mot de passe et vide la session en gardant le thème", async () => {
    let seen;
    globalThis.fetch = async (url, options) => {
      seen = { url, options };
      return jsonResponse(200, {
        ok: true,
        message: "Compte et données associées supprimés.",
      });
    };

    const data = await deleteAccount({ password: "Academie1!" });
    assert.equal(data.ok, true);
    assert.match(String(seen.url), /\/me\/account$/);
    assert.equal(seen.options.method, "DELETE");
    assert.equal(seen.options.headers.Authorization, "Bearer jeton-eleve");
    assert.equal(seen.options.body, JSON.stringify({ password: "Academie1!" }));
    assert.equal(localStorage.getItem(TOKEN_KEY), null);
    assert.equal(localStorage.getItem(LAST_ACTIVITY_KEY), null);
    assert.equal(localStorage.getItem(THEME_KEY), "night");
  });

  it("garde la session si le mot de passe est incorrect", async () => {
    globalThis.fetch = async () =>
      jsonResponse(401, {
        error: { message: "Mot de passe actuel incorrect.", code: "UNAUTHORIZED" },
      });

    await assert.rejects(() => deleteAccount({ password: "mauvais" }), (error) => {
      assert.equal(error.status, 401);
      assert.equal(isWrongPasswordError(error), true);
      assert.equal(
        accountDeleteErrorMessage(error),
        "Mot de passe incorrect. Ton compte n'a pas été supprimé.",
      );
      return true;
    });
    assert.equal(localStorage.getItem(TOKEN_KEY), "jeton-eleve");
    assert.equal(localStorage.getItem(THEME_KEY), "night");
  });

  it("refuse un mot de passe vide sans appeler l'API", async () => {
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      return jsonResponse(500, {});
    };
    await assert.rejects(() => deleteAccount({ password: "" }), (error) => {
      assert.equal(error.status, 400);
      assert.equal(error.code, "VALIDATION_ERROR");
      return true;
    });
    assert.equal(called, false);
    assert.equal(localStorage.getItem(TOKEN_KEY), "jeton-eleve");
  });

  it("affiche le message de limite de débit sans déconnecter", async () => {
    globalThis.fetch = async () =>
      jsonResponse(429, {
        error: { message: "Trop de tentatives.", code: "VALIDATION_ERROR" },
      });
    await assert.rejects(() => deleteAccount({ password: "Academie1!" }), (error) => {
      assert.equal(
        accountDeleteErrorMessage(error),
        "Trop de tentatives. Attends un moment puis réessaie.",
      );
      return true;
    });
    assert.equal(localStorage.getItem(TOKEN_KEY), "jeton-eleve");
  });
});
