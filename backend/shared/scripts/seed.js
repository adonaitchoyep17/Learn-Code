import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import bcrypt from "bcrypt";
import { getPool, closePool } from "../src/config/db.js";
import { env, isDemoSeedAllowed } from "../src/config/env.js";
import { migrate } from "./migrate.js";

async function loadSeedData() {
  const seedPath = env.seedDataPath
    ? path.resolve(env.seedDataPath)
    : process.env.SERVICE_ROOT
      ? path.resolve(process.env.SERVICE_ROOT, "seed/data.js")
      : "";

  if (!seedPath) {
    throw new Error("SEED_DATA_PATH ou SERVICE_ROOT est requis pour charger le seed du service.");
  }

  return import(pathToFileURL(seedPath).href);
}

async function resetCatalog(connection) {
  await connection.query("SET FOREIGN_KEY_CHECKS = 0");
  await connection.query("TRUNCATE TABLE quiz_attempts");
  await connection.query("TRUNCATE TABLE lesson_progress");
  await connection.query("TRUNCATE TABLE choices");
  await connection.query("TRUNCATE TABLE questions");
  await connection.query("TRUNCATE TABLE quizzes");
  await connection.query("TRUNCATE TABLE lessons");
  await connection.query("TRUNCATE TABLE courses");
  await connection.query("TRUNCATE TABLE user_recovery_codes");
  await connection.query("TRUNCATE TABLE auth_sessions");
  await connection.query("TRUNCATE TABLE login_events");
  await connection.query("SET FOREIGN_KEY_CHECKS = 1");
}

async function seedUsersRows(connection, seedUsers) {
  for (const user of seedUsers) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    await connection.query(
      `INSERT INTO users (name, email, password_hash, role, grade, series)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         grade = VALUES(grade),
         series = VALUES(series)`,
      [user.name, user.email, passwordHash, user.role, user.grade, user.series ?? null],
    );
  }
}

async function seedCourse(connection, course) {
  const [courseResult] = await connection.query(
    `INSERT INTO courses
      (slug, title, description, level, image_url, track, grade, series, optional, content_ready, outline_json, subject, language, duration_minutes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      course.slug,
      course.title,
      course.description,
      course.level,
      course.imageUrl,
      course.track,
      course.grade,
      course.series ?? null,
      course.optional ? 1 : 0,
      course.contentReady === false ? 0 : 1,
      course.outline ? JSON.stringify(course.outline) : null,
      course.subject,
      course.language,
      course.durationMinutes,
    ],
  );

  const courseId = courseResult.insertId;

  for (const [index, lesson] of course.lessons.entries()) {
    const [lessonResult] = await connection.query(
      `INSERT INTO lessons (course_id, title, chapter, term, \`order\`, content, duration_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        lesson.title,
        lesson.chapter ?? null,
        lesson.term ?? null,
        index + 1,
        lesson.content,
        lesson.durationMinutes,
      ],
    );
    const lessonId = lessonResult.insertId;

    if (!lesson.quiz) continue;

    const [quizResult] = await connection.query(
      "INSERT INTO quizzes (course_id, lesson_id, title) VALUES (?, ?, ?)",
      [courseId, lessonId, lesson.quiz.title],
    );
    const quizId = quizResult.insertId;

    for (const [questionIndex, question] of lesson.quiz.questions.entries()) {
      const [questionResult] = await connection.query(
        "INSERT INTO questions (quiz_id, text, explanation, `order`) VALUES (?, ?, ?, ?)",
        [quizId, question.text, question.explanation, questionIndex + 1],
      );
      const questionId = questionResult.insertId;

      for (const [choiceIndex, choice] of question.choices.entries()) {
        await connection.query(
          "INSERT INTO choices (question_id, text, is_correct, `order`) VALUES (?, ?, ?, ?)",
          [questionId, choice.text, choice.correct ? 1 : 0, choiceIndex + 1],
        );
      }
    }
  }
}

export async function seed() {
  if (!isDemoSeedAllowed()) {
    throw new Error(
      "Seed de démonstration désactivé en production. Définis ALLOW_DEMO_SEED=true uniquement pour un environnement jetable.",
    );
  }

  const { seedCourses, seedUsers } = await loadSeedData();

  await migrate();
  const pool = getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await resetCatalog(connection);
    await seedUsersRows(connection, seedUsers);
    for (const course of seedCourses) {
      await seedCourse(connection, course);
    }
    await connection.commit();
    console.log(
      `Seed ${env.serviceId} terminé : ${seedUsers.length} comptes (créés seulement s'ils n'existaient pas), ${seedCourses.length} cours.`,
    );
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function seedCatalog() {
  let { seedCourses } = await loadSeedData();
  await migrate();
  const pool = getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    // Le catalogue Académie est remplacé : les anciens cours d'exemple ne correspondent plus au programme.
    // Les comptes sont conservés. La progression liée aux leçons supprimées disparaît avec elles.
    if (env.serviceId === "academie") {
      await connection.query("DELETE FROM courses WHERE track = 'academie'");
    } else {
      const [existing] = await connection.query("SELECT slug FROM courses");
      const present = new Set(existing.map((row) => row.slug));
      seedCourses = seedCourses.filter((course) => !present.has(course.slug));
    }

    let inserted = 0;
    for (const course of seedCourses) {
      await seedCourse(connection, course);
      inserted += 1;
    }
    await connection.commit();
    console.log(
      `Catalogue ${env.serviceId} : ${inserted} cours ajoutés, ${seedCourses.length} cours attendus. Les comptes existants sont conservés.`,
    );
    return { inserted, skipped: 0, total: seedCourses.length };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  seed()
    .catch((error) => {
      console.error("Échec du seed :", error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closePool();
    });
}
