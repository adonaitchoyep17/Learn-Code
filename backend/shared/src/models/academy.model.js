import { query } from "../config/db.js";
import { GRADE_CATALOG, SUBJECT_CATALOG, findGradeMeta, findSubjectMeta } from "../utils/constants.js";

export async function listGradeStats() {
  const rows = await query(
    `SELECT c.grade,
            COUNT(DISTINCT c.id) AS course_count,
            COUNT(DISTINCT c.subject) AS subject_count,
            COUNT(l.id) AS lesson_count,
            COUNT(DISTINCT q.id) AS quiz_count
     FROM courses c
     LEFT JOIN lessons l ON l.course_id = c.id
     LEFT JOIN quizzes q ON q.course_id = c.id
     WHERE c.track = 'academie' AND c.grade IS NOT NULL
     GROUP BY c.grade`,
  );

  const byGrade = new Map(rows.map((row) => [row.grade, row]));

  return GRADE_CATALOG.map((grade) => {
    const stats = byGrade.get(grade.slug);
    return {
      ...grade,
      subjectCount: Number(stats?.subject_count || 0),
      courseCount: Number(stats?.course_count || 0),
      lessonCount: Number(stats?.lesson_count || 0),
      quizCount: Number(stats?.quiz_count || 0),
    };
  });
}

export async function listSubjectsForGrade(grade) {
  const meta = findGradeMeta(grade);
  if (!meta) return null;

  const rows = await query(
    `SELECT c.subject,
            MIN(c.id) AS course_id,
            MIN(c.slug) AS course_slug,
            COUNT(DISTINCT c.id) AS course_count,
            COUNT(l.id) AS lesson_count,
            COUNT(DISTINCT q.id) AS quiz_count
     FROM courses c
     LEFT JOIN lessons l ON l.course_id = c.id
     LEFT JOIN quizzes q ON q.course_id = c.id
     WHERE c.track = 'academie' AND c.grade = ? AND c.subject IS NOT NULL
     GROUP BY c.subject`,
    [grade],
  );

  const bySubject = new Map(rows.map((row) => [row.subject, row]));

  return {
    grade: meta,
    subjects: SUBJECT_CATALOG.map((subject) => {
      const stats = bySubject.get(subject.apiSubject);
      return {
        slug: subject.slug,
        apiSubject: subject.apiSubject,
        title: subject.title,
        description: subject.description,
        imageUrl: subject.imageUrl,
        courseId: stats ? Number(stats.course_id) : null,
        courseSlug: stats?.course_slug ?? null,
        courseCount: Number(stats?.course_count || 0),
        lessonCount: Number(stats?.lesson_count || 0),
        quizCount: Number(stats?.quiz_count || 0),
      };
    }).filter((subject) => subject.courseCount > 0),
  };
}

export async function getStudentDashboard(user) {
  const gradeMeta = user.grade ? findGradeMeta(user.grade) : null;

  const subjectRows = user.grade
    ? await query(
        `SELECT c.id AS course_id, c.slug, c.title, c.subject, c.grade,
                COUNT(l.id) AS total_lessons,
                SUM(CASE WHEN lp.completed_at IS NULL THEN 0 ELSE 1 END) AS completed_lessons
         FROM courses c
         INNER JOIN lessons l ON l.course_id = c.id
         LEFT JOIN lesson_progress lp
           ON lp.lesson_id = l.id AND lp.user_id = ?
         WHERE c.track = 'academie' AND c.grade = ?
         GROUP BY c.id
         ORDER BY c.subject ASC, c.title ASC`,
        [user.id, user.grade],
      )
    : [];

  const lastQuizRows = await query(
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
    [user.id, user.id],
  );
  const lastScoreByCourse = new Map(lastQuizRows.map((row) => [row.course_id, Number(row.percent)]));

  const subjects = subjectRows.map((row) => {
    const totalLessons = Number(row.total_lessons);
    const completedLessons = Number(row.completed_lessons || 0);
    const meta = findSubjectMeta(row.subject);
    return {
      subject: row.subject,
      slug: meta?.slug || row.subject,
      title: meta?.title || row.title,
      courseId: row.course_id,
      courseSlug: row.slug,
      courseTitle: row.title,
      completedLessons,
      totalLessons,
      percent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
      lastQuizScore: lastScoreByCourse.has(row.course_id)
        ? lastScoreByCourse.get(row.course_id)
        : null,
    };
  });

  const completedLessons = subjects.reduce((sum, item) => sum + item.completedLessons, 0);
  const totalLessons = subjects.reduce((sum, item) => sum + item.totalLessons, 0);

  const resumeRows = await query(
    `SELECT l.id AS lesson_id, l.title AS lesson_title, l.duration_minutes,
            c.slug AS course_slug, c.title AS course_title, c.subject, c.grade,
            lp.last_viewed_at
     FROM lesson_progress lp
     INNER JOIN lessons l ON l.id = lp.lesson_id
     INNER JOIN courses c ON c.id = l.course_id
     WHERE lp.user_id = ? AND lp.last_viewed_at IS NOT NULL
     ORDER BY lp.last_viewed_at DESC
     LIMIT 1`,
    [user.id],
  );

  const recentQuizRows = await query(
    `SELECT qa.id, qa.quiz_id, qa.score, qa.total, qa.percent, qa.created_at,
            q.lesson_id, q.title AS quiz_title,
            c.slug AS course_slug, c.title AS course_title, c.subject, c.grade
     FROM quiz_attempts qa
     INNER JOIN quizzes q ON q.id = qa.quiz_id
     INNER JOIN courses c ON c.id = q.course_id
     WHERE qa.user_id = ?
     ORDER BY qa.created_at DESC
     LIMIT 5`,
    [user.id],
  );

  const resume = resumeRows[0]
    ? {
        lessonId: resumeRows[0].lesson_id,
        lessonTitle: resumeRows[0].lesson_title,
        durationMinutes: Number(resumeRows[0].duration_minutes),
        courseSlug: resumeRows[0].course_slug,
        courseTitle: resumeRows[0].course_title,
        subject: resumeRows[0].subject,
        grade: resumeRows[0].grade,
      }
    : null;

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      grade: user.grade ?? null,
    },
    grade: gradeMeta,
    overview: {
      completedLessons,
      totalLessons,
      percent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
      subjectsStarted: subjects.filter((item) => item.completedLessons > 0).length,
      subjectsCompleted: subjects.filter(
        (item) => item.totalLessons > 0 && item.completedLessons === item.totalLessons,
      ).length,
    },
    subjects,
    resume,
    recentQuizzes: recentQuizRows.map((row) => ({
      id: row.id,
      quizId: row.quiz_id,
      quizTitle: row.quiz_title,
      lessonId: row.lesson_id,
      courseSlug: row.course_slug,
      courseTitle: row.course_title,
      subject: row.subject,
      grade: row.grade,
      score: Number(row.score),
      total: Number(row.total),
      percent: Number(row.percent),
      createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    })),
  };
}
