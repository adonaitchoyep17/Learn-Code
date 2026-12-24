import { test, before, after } from "node:test";
import assert from "node:assert/strict";

const base = process.env.TEST_API_URL;
const run = Boolean(base);

async function api(path, { method = "GET", body, cookie, csrf = true } = {}) {
  const headers = { ...(csrf ? { "X-Requested-With": "LearnAndCode" } : {}) };
  if (body) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const setCookie = res.headers.getSetCookie?.() || [];
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  return { res, data, cookie: setCookie.map((c) => c.split(";")[0]).join("; ") };
}

test("health et ready", { skip: !run }, async () => {
  const health = await api("/health");
  assert.equal(health.res.status, 200);
  assert.equal(health.data.ok, true);
  const ready = await api("/ready");
  assert.equal(ready.res.status, 200);
  assert.equal(ready.data.db, true);
});

test("inscription, session cookie, inscription cours, logout", { skip: !run }, async () => {
  const email = `eleve.${Date.now()}@exemple.com`;
  const created = await api("/auth/register", { method: "POST", body: { name: "Ada Lovelace", email, password: "motdepasse" } });
  assert.equal(created.res.status, 201);
  assert.equal(created.data.user.email, email);
  assert.match(created.cookie, /lc_session=/);

  const me = await api("/auth/me", { cookie: created.cookie });
  assert.equal(me.res.status, 200);
  assert.equal(me.data.user.email, email);

  const courses = await api("/courses");
  assert.equal(courses.res.status, 200);
  assert.ok(courses.data.length >= 1);

  const enroll = await api(`/courses/${courses.data[0].id}/enroll`, { method: "POST", cookie: created.cookie });
  assert.equal(enroll.res.status, 204);
  const mine = await api("/me/enrollments", { cookie: created.cookie });
  assert.deepEqual(mine.data, [courses.data[0].id]);

  const denied = await api("/admin/stats", { cookie: created.cookie });
  assert.equal(denied.res.status, 403);

  const csrf = await api("/auth/logout", { method: "POST", cookie: created.cookie, csrf: false });
  assert.equal(csrf.res.status, 403);

  const logout = await api("/auth/logout", { method: "POST", cookie: created.cookie });
  assert.equal(logout.res.status, 204);
});

test("login refuse un mauvais mot de passe", { skip: !run }, async () => {
  const bad = await api("/auth/login", { method: "POST", body: { email: "nobody@exemple.com", password: "wrong-password" } });
  assert.equal(bad.res.status, 401);
});
