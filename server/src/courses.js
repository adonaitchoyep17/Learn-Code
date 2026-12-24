import { q, tx } from "./db.js";

export const LEVELS = ["Débutant", "Intermédiaire", "Avancé"];
export const COURSE_COLS = "c.id, c.slug, c.title, c.category, c.icon, c.level, c.weeks, c.description, c.image_url AS image, c.hue, c.published";

export async function loadCourse(where, param) {
  const { rows } = await q(
    `SELECT ${COURSE_COLS}, (SELECT count(*) FROM enrollments e WHERE e.course_id = c.id)::int AS students FROM courses c WHERE ${where}`, [param]);
  const c = rows[0];
  if (!c) return null;
  const m = await q(
    `SELECT m.id, m.title, m.description,
            COALESCE(json_agg(json_build_object('title', r.title, 'url', r.url) ORDER BY r.position) FILTER (WHERE r.id IS NOT NULL), '[]') AS resources
       FROM modules m LEFT JOIN resources r ON r.module_id = m.id
      WHERE m.course_id = $1 GROUP BY m.id ORDER BY m.position`, [c.id]);
  return { ...c, modules: m.rows };
}

// Valide et nettoie le corps d'une requête admin. Retourne { data } ou { error }.
export function parseCourse(b = {}) {
  const t = (v, max) => (typeof v === "string" && v.trim() && v.length <= max ? v.trim() : null);
  const isUrl = (v) => typeof v === "string" && v.length <= 500 && /^https?:\/\/[^\s"'<>\\]+$/i.test(v);
  const d = {
    slug: t(b.slug, 60)?.toLowerCase(), title: t(b.title, 200), category: t(b.category, 80), icon: t(b.icon, 8) || "🎯",
    level: b.level, weeks: Number(b.weeks), description: t(b.description, 2000), hue: Number(b.hue), published: b.published !== false,
  };
  const img = typeof b.image === "string" ? b.image.trim() : "";
  const localImg = /^\/[\w./-]{1,200}$/.test(img) && !img.includes("..");
  if (img && !(isUrl(img) || localImg)) return { error: "Image : URL http(s) ou chemin commençant par /" };
  d.image = img || null;
  if (!d.slug || !/^[a-z0-9-]{2,60}$/.test(d.slug)) return { error: "Identifiant (slug) invalide : minuscules, chiffres et tirets" };
  if (!d.title || !d.category || !d.description) return { error: "Titre, catégorie et description sont obligatoires" };
  if (!LEVELS.includes(d.level)) return { error: "Niveau invalide" };
  if (!Number.isInteger(d.weeks) || d.weeks < 1 || d.weeks > 52) return { error: "Durée : entre 1 et 52 semaines" };
  if (!Number.isInteger(d.hue) || d.hue < 0 || d.hue > 360) return { error: "Teinte : entre 0 et 360" };
  const mods = Array.isArray(b.modules) ? b.modules : [];
  if (mods.length > 30) return { error: "30 modules maximum" };
  d.modules = [];
  for (const m of mods) {
    const title = t(m?.title, 200);
    const rs = Array.isArray(m?.resources) ? m.resources : [];
    if (!title || rs.length > 20) return { error: "Module invalide (titre requis, 20 ressources maximum)" };
    const resources = [];
    for (const x of rs) {
      const rt = t(x?.title, 200);
      const ru = typeof x?.url === "string" ? x.url.trim() : "";
      if (!rt || !isUrl(ru)) return { error: "Ressource invalide (titre et URL http(s) requis)" };
      resources.push({ title: rt, url: ru });
    }
    d.modules.push({ title, description: typeof m.description === "string" ? m.description.slice(0, 2000) : "", resources });
  }
  return { data: d };
}

// Crée (id absent) ou remplace (id fourni) un cours avec ses modules et ressources, dans une transaction.
export function saveCourse(id, d) {
  const f = [d.slug, d.title, d.category, d.icon, d.level, d.weeks, d.description, d.image, d.hue, d.published];
  return tx(async (c) => {
    let cid = id;
    if (id) {
      const r = await c.query(
        `UPDATE courses SET slug=$1, title=$2, category=$3, icon=$4, level=$5, weeks=$6, description=$7, image_url=$8, hue=$9, published=$10, updated_at=now() WHERE id=$11`, [...f, id]);
      if (!r.rowCount) return null;
      await c.query("DELETE FROM modules WHERE course_id = $1", [id]);
    } else {
      const r = await c.query(
        `INSERT INTO courses (slug, title, category, icon, level, weeks, description, image_url, hue, published, position)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`, [...f, d.position ?? 0]);
      cid = r.rows[0].id;
    }
    for (const [i, m] of d.modules.entries()) {
      const mr = await c.query("INSERT INTO modules (course_id, position, title, description) VALUES ($1,$2,$3,$4) RETURNING id", [cid, i, m.title, m.description]);
      for (const [j, x] of m.resources.entries())
        await c.query("INSERT INTO resources (module_id, position, title, url) VALUES ($1,$2,$3,$4)", [mr.rows[0].id, j, x.title, x.url]);
    }
    return cid;
  });
}
