import { apiRequest } from "./client.js";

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
