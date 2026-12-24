import { API_BASE, TOKEN_KEY, USE_MOCK } from "./config.js";
import { mockRequest } from "../mocks/api.js";

export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export function getToken() {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* stockage indisponible */
  }
}

function normalizeError(payload, status) {
  const message =
    payload?.error?.message ||
    (typeof payload?.error === "string" ? payload.error : null) ||
    "Une erreur est survenue. Réessaie dans un instant.";
  const code = payload?.error?.code || `HTTP_${status}`;
  return new ApiError(message, code, status);
}

export async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  if (USE_MOCK) {
    try {
      return await mockRequest(path, { method, body, auth, token: getToken() });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        error.message || "Une erreur est survenue.",
        error.code || "MOCK_ERROR",
        error.status || 500,
      );
    }
  }

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Impossible de joindre le serveur. Vérifie ta connexion.",
      "NETWORK_ERROR",
      0,
    );
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw normalizeError(payload, response.status);
  }

  return payload;
}
