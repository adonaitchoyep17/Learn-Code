import {
  findCourseBySlug,
  listCourses,
  listLessonsForCourse,
} from "../models/course.model.js";
import { errors } from "../utils/errors.js";
import { toCourseDetail, toCourseSummary } from "../utils/serialize.js";
import { parseCourseFilters } from "../utils/validate.js";

export async function getCourses(req, res) {
  const filters = parseCourseFilters(req.query);
  const { rows, total } = await listCourses(filters);
  const totalPages = total === 0 ? 0 : Math.ceil(total / filters.limit);

  res.json({
    data: rows.map(toCourseSummary),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages,
    },
  });
}

export async function getCourseBySlug(req, res) {
  const slug = String(req.params.slug || "").trim();
  if (!slug) {
    throw errors.validation("Le slug du cours est obligatoire.");
  }

  const courseRow = await findCourseBySlug(slug);
  if (!courseRow) {
    throw errors.notFound("Cours introuvable.");
  }

  const lessonRows = await listLessonsForCourse(courseRow.id, req.user?.id ?? null);

  res.json({
    course: toCourseDetail(courseRow),
    lessons: lessonRows.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      order: lesson.order,
      completed: Boolean(lesson.completed),
      hasQuiz: Boolean(lesson.has_quiz),
      chapter: lesson.chapter ?? null,
      term: lesson.term == null ? null : Number(lesson.term),
      durationMinutes: Number(lesson.duration_minutes ?? 0),
    })),
  });
}
