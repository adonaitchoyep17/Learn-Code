import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcrypt";
import { getPool, closePool } from "../src/config/db.js";
import { seedCourses, seedUsers } from "../src/seed/data.js";
import { migrate } from "./migrate.js";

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

async function seedUsersRows(connection) {
  for (const user of seedUsers) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    await connection.query(
      `INSERT INTO users (name, email, password_hash, role, grade)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         password_hash = VALUES(password_hash),
         role = VALUES(role),
         grade = VALUES(grade),
         totp_enabled = 0,
         totp_secret_enc = NULL,
         totp_pending_secret_enc = NULL,
         token_version = 0,
         failed_login_count = 0,
         locked_until = NULL,
         password_changed_at = CURRENT_TIMESTAMP`,
      [user.name, user.email, passwordHash, user.role, user.grade],
    );
  }
}

async function seedCourse(connection, course) {
  const [courseResult] = await connection.query(
    `INSERT INTO courses
      (slug, title, description, level, image_url, track, grade, subject, language, duration_minutes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      course.slug,
      course.title,
      course.description,
      course.level,
      course.imageUrl,
      course.track,
      course.grade,
      course.subject,
      course.language,
      course.durationMinutes,
    ],
  );

  const courseId = courseResult.insertId;

  for (const [index, lesson] of course.lessons.entries()) {
    const [lessonResult] = await connection.query(
      `INSERT INTO lessons (course_id, title, \`order\`, content, duration_minutes)
       VALUES (?, ?, ?, ?, ?)`,
      [courseId, lesson.title, index + 1, lesson.content, lesson.durationMinutes],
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
  await migrate();
  const pool = getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await resetCatalog(connection);
    await seedUsersRows(connection);
    for (const course of seedCourses) {
      await seedCourse(connection, course);
    }
    await connection.commit();
    console.log(
      `Seed terminé : ${seedUsers.length} comptes, ${seedCourses.length} cours.`,
    );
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
