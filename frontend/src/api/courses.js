import { apiRequest } from "./client.js";

export function listCourses({
  page = 1,
  limit = 12,
  level,
  track = "programmation",
  search,
  grade,
  subject,
} = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (track) params.set("track", track);
  if (level) params.set("level", level);
  if (search) params.set("search", search);
  if (grade) params.set("grade", grade);
  if (subject) params.set("subject", subject);
  return apiRequest(`/courses?${params.toString()}`);
}

export function getCourse(slug) {
  return apiRequest(`/courses/${encodeURIComponent(slug)}`);
}

export function getLesson(lessonId) {
  return apiRequest(`/lessons/${encodeURIComponent(lessonId)}`);
}

export function completeLesson(lessonId) {
  return apiRequest(`/lessons/${encodeURIComponent(lessonId)}/complete`, {
    method: "POST",
    auth: true,
  });
}

export function getLessonQuiz(lessonId) {
  return apiRequest(`/lessons/${encodeURIComponent(lessonId)}/quiz`);
}

export function submitQuiz(quizId, answers) {
  return apiRequest(`/quizzes/${encodeURIComponent(quizId)}/submit`, {
    method: "POST",
    auth: true,
    body: { answers },
  });
}