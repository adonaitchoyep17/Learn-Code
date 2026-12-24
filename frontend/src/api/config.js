const flag = import.meta.env.VITE_USE_MOCK;

/** Données fictives tant que VITE_USE_MOCK n'est pas explicitement "false". */
export const USE_MOCK = flag !== "false";

export const API_BASE = "/api";
export const TOKEN_KEY = "lc-token";
export const THEME_KEY = "lc-theme";
export const MOCK_PROGRESS_KEY = "lc-mock-progress";
export const MOCK_USERS_KEY = "lc-mock-users";
