import { ApiError, apiRequest, getToken, setToken } from "./client.js";
import { AUTH_EVENT } from "./config.js";
import { isWrongPasswordError } from "./accountErrors.js";
import { clearAcademyStorage } from "./session.js";

export async function login({ email, password }) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (data?.token) setToken(data.token);
  return data;
}

export async function verifyTwoFactor({ twoFactorToken, code }) {
  const data = await apiRequest("/auth/2fa/verify", {
    method: "POST",
    body: { twoFactorToken, code },
  });
  if (data?.token) setToken(data.token);
  return data;
}

export async function register({ name, email, password, grade, series }) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: { name, email, password, grade, series },
  });
  if (data?.token) setToken(data.token);
  return data;
}

export async function fetchMe() {
  return apiRequest("/auth/me", { auth: true });
}

export async function logout() {
  const token = getToken();
  try {
    if (token) {
      await apiRequest("/auth/logout", { method: "POST", auth: true });
    }
  } catch {
    /* la session locale est effacée même si l'appel échoue */
  } finally {
    clearAcademyStorage();
  }
}

function endLocalSession() {
  clearAcademyStorage();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  }
}

export async function deleteAccount({ password }) {
  const value = String(password || "");
  if (!value) {
    throw new ApiError(
      "Saisis ton mot de passe pour confirmer la suppression.",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const data = await apiRequest("/me/account", {
      method: "DELETE",
      auth: true,
      body: { password: value },
      logoutOnUnauthorized: false,
    });
    clearAcademyStorage();
    return data;
  } catch (error) {
    if (error?.status === 401 && !isWrongPasswordError(error)) {
      endLocalSession();
    }
    throw error;
  }
}
