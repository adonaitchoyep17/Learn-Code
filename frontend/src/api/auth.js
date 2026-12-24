import { apiRequest, setToken } from "./client.js";

export async function login({ email, password }) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (data?.token) setToken(data.token);
  return data;
}

export async function register({ name, email, password, grade }) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: { name, email, password, grade: grade || undefined },
  });
  if (data?.token) setToken(data.token);
  return data;
}

export async function fetchMe() {
  return apiRequest("/auth/me", { auth: true });
}

export function logout() {
  setToken(null);
}
