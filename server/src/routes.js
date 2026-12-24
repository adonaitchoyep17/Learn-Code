import { Router } from "express";
import { q, ping } from "./db.js";
import { hashPassword, verifyPassword, setSession, clearSession, requireAuth, requireAdmin } from "./auth.js";
import { COURSE_COLS, loadCourse, parseCourse, saveCourse } from "./courses.js";
import { h, clean, emailOk, intParam, requireJson, dupe } from "./http.js";

const r = Router();

r.get("/health", (_req, res) => res.json({ ok: true }));
r.get("/ready", h(async (_req, res) => {
  try {
    await ping();
    res.json({ ok: true, db: true });
  } catch {
    res.status(503).json({ ok: false, db: false });
  }
}));

/* ---------- Authentification ---------- */
r.post("/auth/register", requireJson, h(async (req, res) => {
  const name = clean(req.body.name, 100);
  const email = clean(req.body.email, 254)?.toLowerCase();
  const pw = req.body.password;
  if (!name || name.length < 2 || !email || !emailOk(email) || typeof pw !== "string" || pw.length < 8 || pw.length > 72)
    return res.status(400).json({ error: "Données invalides (mot de passe : 8 à 72 caractères)" });
  const hash = await hashPassword(pw);
  try {
    const { rows } = await q(
      "INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email, role",
      [name, email, hash],
    );
    setSession(res, rows[0]);
    res.status(201).json({ user: rows[0] });
  } catch (e) { dupe(res, e, "Impossible de créer un compte avec ces informations."); }
}));

r.post("/auth/login", requireJson, h(async (req, res) => {
  const email = clean(req.body.email, 254)?.toLowerCase();
  const pw = req.body.password;
  const bad = () => res.status(401).json({ error: "E-mail ou mot de passe incorrect" });
  if (!email || typeof pw !== "string" || pw.length > 72) return bad();
  const { rows } = await q("SELECT id, name, email, role, password_hash FROM users WHERE email = $1", [email]);
  const u = rows[0];
  const ok = await verifyPassword(pw, u?.password_hash);
  if (!u || !ok) return bad();
  const { password_hash, ...user } = u;
  setSession(res, user);
  res.json({ user });
}));

r.post("/auth/logout", (_req, res) => {
  clearSession(res);
  res.status(204).end();
});

r.get("/auth/me", requireAuth, (req, res) => res.json({ user: req.user }));

/* ---------- Catalogue public ---------- */
r.get("/courses", h(async (_req, res) => {
  const { rows } = await q(
    `SELECT ${COURSE_COLS}, (SELECT count(*) FROM enrollments e WHERE e.course_id = c.id)::int AS students
       FROM courses c WHERE c.published ORDER BY c.position, c.id`);
  res.json(rows);
}));

r.get("/courses/:slug", h(async (req, res) => {
  const slug = clean(req.params.slug, 60);
  if (!slug || !/^[a-z0-9-]{2,60}$/.test(slug)) return res.status(400).json({ error: "Identifiant invalide" });
  const c = await loadCourse("c.slug = $1 AND c.published", slug);
  c ? res.json(c) : res.status(404).json({ error: "Cours introuvable" });
}));

/* ---------- Inscriptions de l'utilisateur ---------- */
r.get("/me/enrollments", requireAuth, h(async (req, res) => {
  const { rows } = await q("SELECT course_id FROM enrollments WHERE user_id = $1", [req.user.id]);
  res.json(rows.map((x) => x.course_id));
}));

r.post("/courses/:id/enroll", requireAuth, h(async (req, res) => {
  const id = intParam(req, res); if (!id) return;
  const out = await q(
    "INSERT INTO enrollments (user_id, course_id) SELECT $1, id FROM courses WHERE id = $2 AND published ON CONFLICT DO NOTHING",
    [req.user.id, id],
  );
  if (!out.rowCount && !(await q("SELECT 1 FROM enrollments WHERE user_id=$1 AND course_id=$2", [req.user.id, id])).rowCount)
    return res.status(404).json({ error: "Cours introuvable" });
  res.status(204).end();
}));

r.delete("/courses/:id/enroll", requireAuth, h(async (req, res) => {
  const id = intParam(req, res); if (!id) return;
  await q("DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2", [req.user.id, id]);
  res.status(204).end();
}));

/* ---------- Administration ---------- */
const admin = Router();
admin.use(requireAuth, requireAdmin);

admin.get("/stats", h(async (_req, res) => {
  const t = await q(`SELECT (SELECT count(*) FROM users)::int AS users, (SELECT count(*) FROM courses)::int AS courses, (SELECT count(*) FROM enrollments)::int AS enrollments`);
  const top = await q(`SELECT c.title, count(e.user_id)::int AS students FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id GROUP BY c.id ORDER BY students DESC, c.title LIMIT 5`);
  res.json({ ...t.rows[0], top: top.rows });
}));

admin.get("/courses", h(async (_req, res) => {
  const { rows } = await q(`SELECT ${COURSE_COLS}, (SELECT count(*) FROM enrollments e WHERE e.course_id = c.id)::int AS students FROM courses c ORDER BY c.position, c.id`);
  res.json(rows);
}));
admin.get("/courses/:id", h(async (req, res) => {
  const id = intParam(req, res); if (!id) return;
  const c = await loadCourse("c.id = $1", id);
  c ? res.json(c) : res.status(404).json({ error: "Cours introuvable" });
}));
admin.post("/courses", requireJson, h(async (req, res) => {
  const p = parseCourse(req.body);
  if (p.error) return res.status(400).json({ error: p.error });
  try { res.status(201).json({ id: await saveCourse(null, p.data) }); } catch (e) { dupe(res, e, "Ce slug est déjà utilisé"); }
}));
admin.put("/courses/:id", requireJson, h(async (req, res) => {
  const id = intParam(req, res); if (!id) return;
  const p = parseCourse(req.body);
  if (p.error) return res.status(400).json({ error: p.error });
  try {
    (await saveCourse(id, p.data)) ? res.json({ id }) : res.status(404).json({ error: "Cours introuvable" });
  } catch (e) { dupe(res, e, "Ce slug est déjà utilisé"); }
}));
admin.delete("/courses/:id", h(async (req, res) => {
  const id = intParam(req, res); if (!id) return;
  const out = await q("DELETE FROM courses WHERE id = $1", [id]);
  out.rowCount ? res.status(204).end() : res.status(404).json({ error: "Cours introuvable" });
}));

admin.get("/users", h(async (_req, res) => {
  const { rows } = await q(`SELECT u.id, u.name, u.email, u.role, u.created_at, (SELECT count(*) FROM enrollments e WHERE e.user_id = u.id)::int AS enrollments FROM users u ORDER BY u.created_at DESC LIMIT 500`);
  res.json(rows);
}));
admin.patch("/users/:id/role", requireJson, h(async (req, res) => {
  const id = intParam(req, res); if (!id) return;
  if (!["student", "admin"].includes(req.body.role)) return res.status(400).json({ error: "Rôle invalide" });
  if (id === req.user.id) return res.status(400).json({ error: "Tu ne peux pas modifier ton propre rôle" });
  const out = await q("UPDATE users SET role = $1, updated_at = now() WHERE id = $2", [req.body.role, id]);
  out.rowCount ? res.status(204).end() : res.status(404).json({ error: "Utilisateur introuvable" });
}));
admin.delete("/users/:id", h(async (req, res) => {
  const id = intParam(req, res); if (!id) return;
  if (id === req.user.id) return res.status(400).json({ error: "Tu ne peux pas supprimer ton propre compte" });
  const out = await q("DELETE FROM users WHERE id = $1", [id]);
  out.rowCount ? res.status(204).end() : res.status(404).json({ error: "Utilisateur introuvable" });
}));

r.use("/admin", admin);
export default r;
