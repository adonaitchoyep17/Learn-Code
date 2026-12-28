import { query } from "../config/db.js";
import { escapeLike } from "../utils/validate.js";

const COURSE_COLUMNS = `
  c.id, c.slug, c.title, c.description, c.level, c.image_url,
  c.track, c.grade, c.series, c.optional, c.content_ready, c.outline_json,
  c.subject, c.language, c.duration_minutes
`;

function buildFilters({ level, track, grade, subject, search }) {
  const where = [];
  const params = [];

  if (level) {
    where.push("c.level = ?");
    params.push(level);
  }
  if (track) {
    where.push("c.track = ?");
    params.push(track);
  }
  if (grade) {
    where.push("c.grade = ?");
    params.push(grade);
  }
  if (subject) {
    where.push("c.subject = ?");
    params.push(subject);
  }
  if (search) {
    where.push("(c.title LIKE ? ESCAPE '\\\\' OR c.description LIKE ? ESCAPE '\\\\')");
    const pattern = `%${escapeLike(search)}%`;
    params.push(pattern, pattern);
  }

  return {
    clause: where.length ? `WHERE ${where.join(" AND ")}` : "",
    params,
  };
}

export async function listCourses(filters) {
  const { clause, params } = buildFilters(filters);
  const offset = (filters.page - 1) * filters.limit;

  const countRows = await query(
    `SELECT COUNT(*) AS total FROM courses c ${clause}`,
    params,
  );
  const total = Number(countRows[0].total);

  const rows = await query(
    `SELECT ${COURSE_COLUMNS}, COUNT(l.id) AS lesson_count
     FROM courses c
     LEFT JOIN lessons l ON l.course_id = c.id
     ${clause}
     GROUP BY c.id
     ORDER BY c.track ASC, c.title ASC
     LIMIT ${filters.limit} OFFSET ${offset}`,
    params,
  );

  return { rows, total };
}

export async function findCourseBySlug(slug) {
  const rows = await query(
    `SELECT ${COURSE_COLUMNS}
     FROM courses c
     WHERE c.slug = ?
     LIMIT 1`,
    [slug],
  );
  return rows[0] || null;
}

export async function listLessonsForCourse(courseId, userId) {
  if (userId) {
    return query(
      `SELECT l.id, l.title, l.chapter, l.term, l.duration_minutes, l.\`order\`,
              CASE WHEN q.id IS NULL THEN 0 ELSE 1 END AS has_quiz,
              CASE WHEN lp.completed_at IS NULL THEN 0 ELSE 1 END AS completed
       FROM lessons l
       LEFT JOIN quizzes q ON q.lesson_id = l.id
       LEFT JOIN lesson_progress lp
         ON lp.lesson_id = l.id AND lp.user_id = ?
       WHERE l.course_id = ?
       ORDER BY l.\`order\` ASC`,
      [userId, courseId],
    );
  }

  return query(
    `SELECT l.id, l.title, l.chapter, l.term, l.duration_minutes, l.\`order\`,
            CASE WHEN q.id IS NULL THEN 0 ELSE 1 END AS has_quiz,
            0 AS completed
     FROM lessons l
     LEFT JOIN quizzes q ON q.lesson_id = l.id
     WHERE l.course_id = ?
     ORDER BY l.\`order\` ASC`,
    [courseId],
  );
}

export async function getCatalogStats() {
  const [courseRows, gradeRows, lessonRows, quizRows] = await Promise.all([
    query("SELECT COUNT(*) AS total FROM courses"),
    query("SELECT COUNT(DISTINCT grade) AS total FROM courses WHERE track = 'academie' AND grade IS NOT NULL"),
    query("SELECT COUNT(*) AS total FROM lessons"),
    query("SELECT COUNT(*) AS total FROM quizzes"),
  ]);

  return {
    courses: Number(courseRows[0].total),
    grades: Number(gradeRows[0].total),
    lessons: Number(lessonRows[0].total),
    quizzes: Number(quizRows[0].total),
  };
}
