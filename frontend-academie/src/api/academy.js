import { ApiError } from "./client.js";
import { apiRequest } from "./client.js";
import { getCourse, getLesson, getLessonQuiz, completeLesson, submitQuiz } from "./courses.js";
import { GRADE_VALUES } from "../utils/grades.js";
import { safeLocalImage } from "../utils/safeUrl.js";

function notFound(message) {
  throw new ApiError(message, "NOT_FOUND", 404);
}

function withSafeImage(subject) {
  return {
    ...subject,
    imageUrl: safeLocalImage(subject.imageUrl) || null,
  };
}

export async function getAcademyOverview() {
  const payload = await apiRequest("/grades");
  return {
    title: "L'Académie",
    intro:
      "Un espace pour les élèves du collège et du lycée, calé sur le programme camerounais : de la 6e à la Terminale.",
    levels: payload.data || [],
  };
}

export async function getAcademyLevel(levelSlug) {
  if (!GRADE_VALUES.includes(levelSlug)) notFound("Niveau introuvable.");
  const payload = await apiRequest(`/grades/${encodeURIComponent(levelSlug)}/subjects`);
  return {
    level: payload.grade,
    subjects: (payload.data || []).map(withSafeImage),
  };
}

export async function getAcademySubject(levelSlug, subjectSlug) {
  const levelData = await getAcademyLevel(levelSlug);
  const subject = levelData.subjects.find((item) => item.slug === subjectSlug);
  if (!subject?.courseSlug) notFound("Parcours introuvable.");
  const { course, lessons } = await getCourse(subject.courseSlug);
  return {
    level: levelData.level,
    subject,
    course: {
      ...course,
      imageUrl: safeLocalImage(course.imageUrl) || subject.imageUrl,
      lessons,
      lessonCount: lessons.length,
    },
  };
}

function assertLessonCourse(levelSlug, subjectSlug, lesson) {
  const expected = `${levelSlug}-${subjectSlug}`;
  if (!lesson || lesson.courseSlug !== expected) notFound("Leçon introuvable.");
}

export async function getAcademyLesson(levelSlug, subjectSlug, lessonId) {
  const data = await getLesson(lessonId);
  assertLessonCourse(levelSlug, subjectSlug, data.lesson);
  const subject = await getAcademySubject(levelSlug, subjectSlug);
  const listed = subject.course.lessons.find((item) => String(item.id) === String(lessonId));
  return {
    level: subject.level,
    course: subject.course,
    lesson: {
      ...data.lesson,
      completed: listed?.completed,
      hasQuiz: listed?.hasQuiz ?? data.lesson.hasQuiz,
      chapter: data.lesson.chapter ?? listed?.chapter ?? null,
      durationMinutes: data.lesson.durationMinutes ?? listed?.durationMinutes ?? null,
    },
    prevLessonId: data.prevLessonId,
    nextLessonId: data.nextLessonId,
  };
}

export function completeAcademyLesson(_levelSlug, _subjectSlug, lessonId) {
  return completeLesson(lessonId);
}

export async function getAcademyQuiz(levelSlug, subjectSlug, lessonId) {
  const lessonData = await getAcademyLesson(levelSlug, subjectSlug, lessonId);
  const { quiz } = await getLessonQuiz(lessonId);
  return {
    course: lessonData.course,
    lesson: lessonData.lesson,
    quiz,
  };
}

export function submitAcademyQuiz(_levelSlug, _subjectSlug, quizId, answers) {
  return submitQuiz(quizId, answers);
}

export function getDashboard() {
  return apiRequest("/me/dashboard", { auth: true });
}
