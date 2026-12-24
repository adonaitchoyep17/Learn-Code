const legacyMock = import.meta.env.VITE_USE_MOCK;
const mocksFlag = import.meta.env.VITE_USE_MOCKS;

/** Données fictives par défaut ; désactivées seulement si VITE_USE_MOCKS ou VITE_USE_MOCK vaut explicitement "false". */
export const USE_MOCK =
  mocksFlag !== undefined
    ? mocksFlag !== "false"
    : legacyMock !== "false";

const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const API_BASE = apiUrl || "/api";

export const TOKEN_KEY = "lc-token";
export const THEME_KEY = "lc-theme";
export const MOCK_PROGRESS_KEY = "lc-mock-progress";
export const MOCK_USERS_KEY = "lc-mock-users";