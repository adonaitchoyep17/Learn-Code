import { USE_MOCK } from "./config.js";
import { ApiError } from "./client.js";
import {
  completeLesson,
  getCourse,
  getLesson,
  getLessonQuiz,
  listCourses,
  submitQuiz,
} from "./courses.js";
import { ACADEMY_LEVELS, SUBJECT_SLUG_TO_API } from "../mocks/academy.js";
import { findCourseBySlug } from "../mocks/catalog.js";
import { mockAcademyLevel, mockAcademyOverview } from "../mocks/api.js";
import { chaptersFromLessons } from "../utils/chapters.js";

export { ACADEMY_LEVELS };

const API_SUBJECT_TO_SLUG = Object.fromEntries(
  Object.entries(SUBJECT_SLUG_TO_API).map(([ui, api]) => [api, ui]),
);

function notFound(message) {
  throw new ApiError(message, "NOT_FOUND", 404);
}

export function getAcademyOverview() {
  if (USE_MOCK) {
    return Promise.resolve(mockAcademyOverview());
  }
  return Promise.resolve({
    title: "Académie",
    intro:
      "Un espace pour les élèves du collège et du lycée, calé sur le système francophone (Cameroun / France) : de la 6e à la Terminale.",
    levels: ACADEMY_LEVELS,
  });
}

export async function getAcademyLevel(levelSlug) {
  if (USE_MOCK) {
    const data = mockAcademyLevel(levelSlug);
    if (!data) notFound("Niveau introuvable.");
    return data;
  }
  const level = ACADEMY_LEVELS.find((item) => item.slug === levelSlug);
  if (!level) notFound("Niveau introuvable.");
  const listed = await listCourses({ track: "academie", grade: levelSlug, limit: 24 });
  const subjects = listed.data.map((course) => ({
    id: course.id,
    slug: API_SUBJECT_TO_SLUG[course.subject] || course.subject || course.slug,
    courseSlug: course.slug,
    title: course.title,
    description: course.description,
    image: course.imageUrl,
    imageUrl: course.imageUrl,
    level: level.label,
    lessonCount: course.lessonCount,
  }));
  return { level, subjects };
}

async function resolveAcademyCourseSlug(levelSlug, subjectSlug) {
  const mockSlug = `${levelSlug}-${subjectSlug}`;
  if (USE_MOCK) return mockSlug;

  const apiSubject = SUBJECT_SLUG_TO_API[subjectSlug] || subjectSlug;
  const listed = await listCourses({
    track: "academie",
    grade: levelSlug,
    subject: apiSubject,
    limit: 1,
  });
  const first = listed.data?.[0];
  if (!first) notFound("Parcours introuvable.");
  return first.slug;
}

export async function getAcademySubject(levelSlug, subjectSlug) {
  const level = ACADEMY_LEVELS.find((item) => item.slug === levelSlug);
  if (!level) notFound("Parcours introuvable.");
  const courseSlug = await resolveAcademyCourseSlug(levelSlug, subjectSlug);
  const { course, lessons } = await getCourse(courseSlug);
  const chapters = USE_MOCK
    ? findCourseBySlug(courseSlug)?.chapters || chaptersFromLessons(lessons)
    : chaptersFromLessons(lessons);
  return {
    level,
    course: {
      ...course,
      image: course.imageUrl,
      imageUrl: course.imageUrl,
      chapters,
      lessons,
      lessonCount: course.lessonCount ?? lessons.length,
    },
  };
}

export async function getAcademyLesson(levelSlug, subjectSlug, lessonId) {
  const data = await getLesson(lessonId);
  const level = ACADEMY_LEVELS.find((item) => item.slug === levelSlug);
  const courseSlug = data.lesson.courseSlug;
  const full = USE_MOCK ? findCourseBySlug(courseSlug) : null;
  return {
    level,
    course: {
      slug: subjectSlug,
      courseSlug,
      title: full?.title || "Académie",
    },
    lesson: data.lesson,
    prevLessonId: data.prevLessonId,
    nextLessonId: data.nextLessonId,
  };
}

export function completeAcademyLesson(_levelSlug, _subjectSlug, lessonId) {
  return completeLesson(lessonId);
}

export async function getAcademyQuiz(_levelSlug, _subjectSlug, lessonId) {
  const lessonData = await getLesson(lessonId);
  const { quiz } = await getLessonQuiz(lessonId);
  const full = USE_MOCK ? findCourseBySlug(lessonData.lesson.courseSlug) : null;
  return {
    course: {
      slug: lessonData.lesson.courseSlug,
      title: full?.title || "Académie",
    },
    lesson: lessonData.lesson,
    quiz,
  };
}

export function submitAcademyQuiz(_levelSlug, _subjectSlug, quizId, answers) {
  return submitQuiz(quizId, answers);
}
