import { q, pool } from "./db.js";
import { saveCourse } from "./courses.js";
import { COURSES } from "./seedData.js";
import { hashPassword } from "./auth.js";
import { log } from "./logger.js";

// Ne remplace jamais un cours existant : les modifications faites via l'interface admin sont conservées.
for (const [i, c] of COURSES.entries()) {
  if ((await q("SELECT 1 FROM courses WHERE slug = $1", [c.id])).rowCount) continue;
  await saveCourse(null, {
    slug: c.id, title: c.title, category: c.cat, icon: c.icon, level: c.level, weeks: c.weeks, description: c.text,
    image: null, hue: c.hue, published: true, position: i,
    modules: (c.modules || []).map((m) => ({ title: m.title, description: m.text, resources: m.links.map(([title, url]) => ({ title, url })) })),
  });
}
log.info("courses_seeded", { count: COURSES.length });

const { ADMIN_NAME = "Administrateur", ADMIN_EMAIL, ADMIN_PASSWORD, RESET_ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  if (ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD.length > 72) throw new Error("ADMIN_PASSWORD : 12 à 72 caractères");
  const email = ADMIN_EMAIL.toLowerCase();
  const existing = await q("SELECT id FROM users WHERE email = $1", [email]);
  if (!existing.rowCount) {
    const hash = await hashPassword(ADMIN_PASSWORD);
    await q("INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'admin')", [ADMIN_NAME, email, hash]);
    log.info("admin_created", { email });
  } else if (RESET_ADMIN_PASSWORD === "true") {
    const hash = await hashPassword(ADMIN_PASSWORD);
    await q("UPDATE users SET name = $1, password_hash = $2, role = 'admin', updated_at = now() WHERE email = $3", [ADMIN_NAME, hash, email]);
    log.info("admin_password_reset", { email });
  } else {
    await q("UPDATE users SET role = 'admin', updated_at = now() WHERE email = $1 AND role <> 'admin'", [email]);
    log.info("admin_already_present", { email });
  }
} else log.info("admin_skipped");

await pool.end();
