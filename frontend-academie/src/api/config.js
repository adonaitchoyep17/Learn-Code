const legacyMock = import.meta.env.VITE_USE_MOCK;
const mocksFlag = import.meta.env.VITE_USE_MOCKS;

/** Données fictives par défaut ; désactivées seulement si VITE_USE_MOCKS ou VITE_USE_MOCK vaut explicitement "false". */
export const USE_MOCK =
  mocksFlag !== undefined
    ? mocksFlag !== "false"
    : legacyMock !== "false";

const apiUrl = (import.meta.env.VITE_ACADEMIE_API_URL || "").replace(/\/$/, "");
export const API_BASE = apiUrl || "/api";

const learnCodeUrl = (import.meta.env.VITE_LEARNCODE_URL || "https://learn-code.example").replace(
  /\/$/,
  "",
);
/** URL publique du site Learn & Code (domaine principal). */
export const LEARNCODE_URL = learnCodeUrl;

export const TOKEN_KEY = "academie_token";
export const THEME_KEY = "academie_theme";
export const MOCK_PROGRESS_KEY = "academie_mock_progress";
export const MOCK_USERS_KEY = "academie_mock_users";
export const AUTH_EVENT = "academie_unauthorized";
