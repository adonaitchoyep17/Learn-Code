import { createApp } from "../src/app.js";
import { closePool } from "../src/config/db.js";
import { seed } from "../scripts/seed.js";

let server;
let baseUrl;

export async function startTestServer() {
  if (server) return baseUrl;

  await seed();
  const app = createApp();

  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
  return baseUrl;
}

export async function stopTestServer() {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    server = undefined;
    baseUrl = undefined;
  }
  await closePool();
}

export async function api(path, { method = "GET", token, body, headers: extraHeaders } = {}) {
  const headers = { Accept: "application/json", ...(extraHeaders || {}) };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;
  return { status: response.status, body: payload, headers: response.headers };
}

export async function loginAs(email, password) {
  const result = await api("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (result.status !== 200) {
    throw new Error(`Login failed for ${email}: ${JSON.stringify(result.body)}`);
  }
  return result.body;
}
