import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { IDLE_MS, LAST_ACTIVITY_KEY, THEME_KEY, TOKEN_KEY } from "./config.js";
import {
  clearAcademyStorage,
  isIdleExpired,
  readLastActivity,
  recordActivityIfActive,
  remainingIdleMs,
  touchActivity,
} from "./session.js";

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

describe("session Académie", () => {
  beforeEach(() => {
    installStorage();
  });

  it("conserve le thème et efface le reste des clés academie_", () => {
    localStorage.setItem(THEME_KEY, "night");
    localStorage.setItem(TOKEN_KEY, "jeton");
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    localStorage.setItem("academie_progress", "1");
    localStorage.setItem("lc_token", "autre");
    clearAcademyStorage();
    assert.equal(localStorage.getItem(THEME_KEY), "night");
    assert.equal(localStorage.getItem(TOKEN_KEY), null);
    assert.equal(localStorage.getItem(LAST_ACTIVITY_KEY), null);
    assert.equal(localStorage.getItem("academie_progress"), null);
    assert.equal(localStorage.getItem("lc_token"), "autre");
  });

  it("expire une activité absente, invalide ou trop ancienne", () => {
    const now = 1_700_000_000_000;
    assert.equal(isIdleExpired(now), true);
    localStorage.setItem(LAST_ACTIVITY_KEY, "pas-un-nombre");
    assert.equal(readLastActivity(), null);
    assert.equal(isIdleExpired(now), true);
    touchActivity(now - IDLE_MS);
    assert.equal(isIdleExpired(now), true);
    touchActivity(now - IDLE_MS + 1_000);
    assert.equal(isIdleExpired(now), false);
    assert.equal(remainingIdleMs(now), 1_000);
  });

  it("ne prolonge pas une session déjà expirée", () => {
    const now = 1_700_000_000_000;
    const expiredAt = now - IDLE_MS - 5_000;
    touchActivity(expiredAt);
    assert.equal(recordActivityIfActive(now), false);
    assert.equal(localStorage.getItem(LAST_ACTIVITY_KEY), String(expiredAt));
    touchActivity(now - 1_000);
    assert.equal(recordActivityIfActive(now), true);
    assert.equal(localStorage.getItem(LAST_ACTIVITY_KEY), String(now));
  });
});
