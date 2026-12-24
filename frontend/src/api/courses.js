import { apiRequest } from "./client.js";

export function listCourses({ page = 1, limit = 6, level } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (level) params.set("level", level);
  return apiRequest(`/courses?${params.toString()}`, { auth: true });
}

export function getCourse(slug) {
  return apiRequest(`/courses/${encodeURIComponent(slug)}`, { auth: true });
}

export function getLesson(courseSlug, lessonSlug) {
  return apiRequest(
    `/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(lessonSlug)}`,
    { auth: true },
  );
}

export function getQuiz(courseSlug, quizSlug) {
  return apiRequest(
    `/courses/${encodeURIComponent(courseSlug)}/quizzes/${encodeURIComponent(quizSlug)}`,
    { auth: true },
  );
}

export function completeLesson(courseSlug, lessonSlug) {
  return apiRequest(
    `/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(lessonSlug)}/complete`,
    { method: "POST", auth: true },
  );
}

export function submitQuiz(courseSlug, quizSlug, answers) {
  return apiRequest(
    `/courses/${encodeURIComponent(courseSlug)}/quizzes/${encodeURIComponent(quizSlug)}/submit`,
    { method: "POST", auth: true, body: { answers } },
  );
}
