const env = import.meta.env || {};
const mocksFlag = env.VITE_USE_MOCKS;
const legacyMock = env.VITE_USE_MOCK;

/** Mocks désactivés par défaut. Activés seulement si une variable vaut explicitement "true". */
export const USE_MOCK = mocksFlag === "true" || (mocksFlag === undefined && legacyMock === "true");

if (env.PROD && USE_MOCK) {
  throw new Error("Les mocks sont interdits en production.");
}

function firstDefinedUrl(...values) {
  for (const value of values) {
    const trimmed = String(value || "").replace(/\/$/, "");
    if (trimmed) return trimmed;
  }
  return "";
}

const apiUrl = firstDefinedUrl(env.VITE_API_URL, env.VITE_ACADEMIE_API_URL);
export const API_BASE = apiUrl || "/api";

const learnCodeUrl = (env.VITE_LEARNCODE_URL || "https://learn-code.example").replace(
  /\/$/,
  "",
);
export const LEARNCODE_URL = learnCodeUrl;

export const TOKEN_KEY = "academie_token";
export const THEME_KEY = "academie_theme";
export const LAST_ACTIVITY_KEY = "academie_last_activity";
export const AUTH_EVENT = "academie_unauthorized";
export const IDLE_MS = 30 * 60 * 1000;
