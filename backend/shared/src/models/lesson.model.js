import { query } from "../config/db.js";

export async function findLessonById(id) {
  const rows = await query(
    `SELECT l.id, l.course_id, l.title, l.chapter, l.term, l.\`order\`, l.content, l.duration_minutes,
            c.slug AS course_slug,
            CASE WHEN q.id IS NULL THEN 0 ELSE 1 END AS has_quiz
     FROM lessons l
     INNER JOIN courses c ON c.id = l.course_id
     LEFT JOIN quizzes q ON q.lesson_id = l.id
     WHERE l.id = ?
     LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}

export async function findNeighborLessonIds(courseId, order) {
  const prevRows = await query(
    `SELECT id FROM lessons
     WHERE course_id = ? AND \`order\` < ?
     ORDER BY \`order\` DESC
     LIMIT 1`,
    [courseId, order],
  );
  const nextRows = await query(
    `SELECT id FROM lessons
     WHERE course_id = ? AND \`order\` > ?
     ORDER BY \`order\` ASC
     LIMIT 1`,
    [courseId, order],
  );

  return {
    prevLessonId: prevRows[0]?.id ?? null,
    nextLessonId: nextRows[0]?.id ?? null,
  };
}

export async function markLessonViewed(userId, lessonId) {
  await query(
    `INSERT INTO lesson_progress (user_id, lesson_id, last_viewed_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON DUPLICATE KEY UPDATE last_viewed_at = CURRENT_TIMESTAMP`,
    [userId, lessonId],
  );
}

export async function markLessonCompleted(userId, lessonId) {
  await query(
    `INSERT INTO lesson_progress (user_id, lesson_id, last_viewed_at, completed_at)
     VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
     ON DUPLICATE KEY UPDATE
       last_viewed_at = CURRENT_TIMESTAMP,
       completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)`,
    [userId, lessonId],
  );
}

export async function getCourseProgress(userId, courseId) {
  const rows = await query(
    `SELECT
       COUNT(l.id) AS total_lessons,
       SUM(CASE WHEN lp.completed_at IS NULL THEN 0 ELSE 1 END) AS completed_lessons
     FROM lessons l
     LEFT JOIN lesson_progress lp
       ON lp.lesson_id = l.id AND lp.user_id = ?
     WHERE l.course_id = ?`,
    [userId, courseId],
  );

  const totalLessons = Number(rows[0].total_lessons);
  const completedLessons = Number(rows[0].completed_lessons || 0);
  const percent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

  return { completedLessons, totalLessons, percent };
}
