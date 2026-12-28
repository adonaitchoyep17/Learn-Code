import { IDLE_MS, LAST_ACTIVITY_KEY, THEME_KEY, TOKEN_KEY } from "./config.js";

const PRESERVED_KEYS = new Set([THEME_KEY]);

export function clearAcademyStorage() {
  try {
    if (typeof localStorage === "undefined") return;
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith("academie_") && !PRESERVED_KEYS.has(key)) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(LAST_ACTIVITY_KEY);
    } catch {
      /* stockage indisponible */
    }
  }
}

export function touchActivity(now = Date.now()) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
  } catch {
    /* stockage indisponible */
  }
}

export function readLastActivity() {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(LAST_ACTIVITY_KEY);
    if (raw == null || raw === "") return null;
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) return null;
    return value;
  } catch {
    return null;
  }
}

/** Une valeur absente, invalide ou trop ancienne expire la session. */
export function isIdleExpired(now = Date.now()) {
  const last = readLastActivity();
  if (last == null) return true;
  if (last > now + 60_000) return true;
  return now - last >= IDLE_MS;
}

export function remainingIdleMs(now = Date.now()) {
  if (isIdleExpired(now)) return 0;
  return IDLE_MS - (now - readLastActivity());
}

/**
 * Prolonge la session seulement si elle n'a pas déjà expiré.
 * Une activité après veille ou onglet en arrière-plan ne doit pas ranimer une session morte.
 */
export function recordActivityIfActive(now = Date.now()) {
  if (isIdleExpired(now)) return false;
  touchActivity(now);
  return true;
}
