import { q, pool } from "./db.js";
import { saveCourse } from "./courses.js";
import { COURSES } from "./seedData.js";
import { hashPassword } from "./auth.js";
import { log } from "./logger.js";
import { config, isDemoSeedAllowed } from "./config.js";

if (!isDemoSeedAllowed(config.nodeEnv, config.allowDemoSeed)) {
  throw new Error(
    "Seed de démonstration désactivé en production. Définis ALLOW_DEMO_SEED=true uniquement pour un environnement jetable.",
  );
}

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

const { ADMIN_NAME = "Administrateur", ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  if (ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD.length > 72) throw new Error("ADMIN_PASSWORD : 12 à 72 caractères");
  const email = ADMIN_EMAIL.toLowerCase();
  const existing = await q("SELECT id FROM users WHERE email = $1", [email]);
  if (!existing.rowCount) {
    const hash = await hashPassword(ADMIN_PASSWORD);
    await q("INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'admin')", [ADMIN_NAME, email, hash]);
    log.info("admin_created", { email });
  } else {
    log.info("admin_already_present", { email });
  }
} else log.info("admin_skipped");

await pool.end();
