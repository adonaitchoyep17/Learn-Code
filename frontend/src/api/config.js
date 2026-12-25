const legacyMock = import.meta.env.VITE_USE_MOCK;
const mocksFlag = import.meta.env.VITE_USE_MOCKS;

/** Données fictives par défaut ; désactivées seulement si VITE_USE_MOCKS ou VITE_USE_MOCK vaut explicitement "false". */
export const USE_MOCK =
  mocksFlag !== undefined
    ? mocksFlag !== "false"
    : legacyMock !== "false";

const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const API_BASE = apiUrl || "/api";

const academieUrl = (import.meta.env.VITE_ACADEMIE_URL || "https://academie.learn-code.example").replace(
  /\/$/,
  "",
);
/** URL publique du site L'Académie (sous-domaine distinct). */
export const ACADEMIE_URL = academieUrl;

export const TOKEN_KEY = "lc_token";
export const THEME_KEY = "lc_theme";
export const MOCK_PROGRESS_KEY = "lc_mock_progress";
export const MOCK_USERS_KEY = "lc_mock_users";
export const OBJECTIVE_KEY = "lc_objective";
export const AUTH_EVENT = "lc_unauthorized";
