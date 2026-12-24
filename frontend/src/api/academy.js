import { apiRequest } from "./client.js";

export function getAcademyOverview() {
  return apiRequest("/academy", { auth: true });
}

export function getAcademyLevel(levelSlug) {
  return apiRequest(`/academy/levels/${encodeURIComponent(levelSlug)}`, { auth: true });
}

export function getAcademySubject(levelSlug, subjectSlug) {
  return apiRequest(
    `/academy/levels/${encodeURIComponent(levelSlug)}/subjects/${encodeURIComponent(subjectSlug)}`,
    { auth: true },
  );
}

export function getAcademyLesson(levelSlug, subjectSlug, lessonSlug) {
  return apiRequest(
    `/academy/levels/${encodeURIComponent(levelSlug)}/subjects/${encodeURIComponent(subjectSlug)}/lessons/${encodeURIComponent(lessonSlug)}`,
    { auth: true },
  );
}

export function getAcademyQuiz(levelSlug, subjectSlug, quizSlug) {
  return apiRequest(
    `/academy/levels/${encodeURIComponent(levelSlug)}/subjects/${encodeURIComponent(subjectSlug)}/quizzes/${encodeURIComponent(quizSlug)}`,
    { auth: true },
  );
}

export function completeAcademyLesson(levelSlug, subjectSlug, lessonSlug) {
  return apiRequest(
    `/academy/levels/${encodeURIComponent(levelSlug)}/subjects/${encodeURIComponent(subjectSlug)}/lessons/${encodeURIComponent(lessonSlug)}/complete`,
    { method: "POST", auth: true },
  );
}

export function submitAcademyQuiz(levelSlug, subjectSlug, quizSlug, answers) {
  return apiRequest(
    `/academy/levels/${encodeURIComponent(levelSlug)}/subjects/${encodeURIComponent(subjectSlug)}/quizzes/${encodeURIComponent(quizSlug)}/submit`,
    { method: "POST", auth: true, body: { answers } },
  );
}
