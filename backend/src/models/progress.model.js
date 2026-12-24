import { query } from "../config/db.js";

export async function listUserProgress(userId) {
  const courses = await query(
    `SELECT c.id AS course_id, c.slug, c.title,
            COUNT(l.id) AS total_lessons,
            SUM(CASE WHEN lp.completed_at IS NULL THEN 0 ELSE 1 END) AS completed_lessons
     FROM courses c
     INNER JOIN lessons l ON l.course_id = c.id
     LEFT JOIN lesson_progress lp
       ON lp.lesson_id = l.id AND lp.user_id = ?
     GROUP BY c.id
     HAVING SUM(CASE WHEN lp.last_viewed_at IS NULL AND lp.completed_at IS NULL THEN 0 ELSE 1 END) > 0
        OR SUM(CASE WHEN lp.completed_at IS NULL THEN 0 ELSE 1 END) > 0
     ORDER BY c.title ASC`,
    [userId],
  );

  const lastLessons = await query(
    `SELECT l.course_id, lp.lesson_id
     FROM lesson_progress lp
     INNER JOIN lessons l ON l.id = lp.lesson_id
     INNER JOIN (
       SELECT l2.course_id, MAX(lp2.last_viewed_at) AS last_viewed_at
       FROM lesson_progress lp2
       INNER JOIN lessons l2 ON l2.id = lp2.lesson_id
       WHERE lp2.user_id = ? AND lp2.last_viewed_at IS NOT NULL
       GROUP BY l2.course_id
     ) latest
       ON latest.course_id = l.course_id
      AND latest.last_viewed_at = lp.last_viewed_at
     WHERE lp.user_id = ?`,
    [userId, userId],
  );

  const lastQuizScores = await query(
    `SELECT q.course_id, qa.percent
     FROM quiz_attempts qa
     INNER JOIN quizzes q ON q.id = qa.quiz_id
     INNER JOIN (
       SELECT q2.course_id, MAX(qa2.created_at) AS created_at
       FROM quiz_attempts qa2
       INNER JOIN quizzes q2 ON q2.id = qa2.quiz_id
       WHERE qa2.user_id = ?
       GROUP BY q2.course_id
     ) latest
       ON latest.course_id = q.course_id
      AND latest.created_at = qa.created_at
     WHERE qa.user_id = ?`,
    [userId, userId],
  );

  const lastLessonByCourse = new Map();
  for (const row of lastLessons) {
    lastLessonByCourse.set(row.course_id, row.lesson_id);
  }

  const lastScoreByCourse = new Map();
  for (const row of lastQuizScores) {
    lastScoreByCourse.set(row.course_id, Number(row.percent));
  }

  return courses.map((row) => {
    const totalLessons = Number(row.total_lessons);
    const completedLessons = Number(row.completed_lessons || 0);
    return {
      courseId: row.course_id,
      slug: row.slug,
      title: row.title,
      completedLessons,
      totalLessons,
      percent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
      lastQuizScore: lastScoreByCourse.has(row.course_id)
        ? lastScoreByCourse.get(row.course_id)
        : null,
      lastLessonId: lastLessonByCourse.get(row.course_id) ?? null,
    };
  });
}
