import { apiRequest, getToken, setToken } from "./client.js";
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

export async function register({ name, email, password, grade }) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: { name, email, password, grade },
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
