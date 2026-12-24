import { MOCK_PROGRESS_KEY, MOCK_USERS_KEY } from "../api/config.js";

const DEMO_USER = {
  id: "u-demo",
  name: "Amina Ngo",
  email: "eleve@learncode.cm",
  password: "LearnCode1!",
  role: "student",
  createdAt: "2024-09-01T00:00:00.000Z",
};

const memory = new Map();

function storage() {
  if (typeof localStorage === "undefined") {
    return {
      getItem: (key) => (memory.has(key) ? memory.get(key) : null),
      setItem: (key, value) => memory.set(key, String(value)),
    };
  }
  return localStorage;
}

function readJson(key, fallback) {
  try {
    const raw = storage().getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function getUsers() {
  const users = readJson(MOCK_USERS_KEY, null);
  if (users?.length) return users;
  writeJson(MOCK_USERS_KEY, [DEMO_USER]);
  return [DEMO_USER];
}

export function saveUsers(users) {
  writeJson(MOCK_USERS_KEY, users);
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || "student",
    grade: user.grade ?? undefined,
    createdAt: user.createdAt || new Date(0).toISOString(),
  };
}

export function findUserByEmail(email) {
  return getUsers().find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
}

export function findUserById(id) {
  return getUsers().find((user) => user.id === id) || null;
}

function emptyProgress() {
  return { lessons: {}, quizzes: {} };
}

export function getProgressFor(userId) {
  if (!userId) return emptyProgress();
  const all = readJson(MOCK_PROGRESS_KEY, {});
  return all[userId] || emptyProgress();
}

export function saveProgressFor(userId, progress) {
  const all = readJson(MOCK_PROGRESS_KEY, {});
  all[userId] = progress;
  writeJson(MOCK_PROGRESS_KEY, all);
}

export function markLessonDone(userId, courseKey, lessonId) {
  const progress = getProgressFor(userId);
  const set = new Set(progress.lessons[courseKey] || []);
  set.add(lessonId);
  progress.lessons[courseKey] = [...set];
  saveProgressFor(userId, progress);
  return progress;
}

export function saveProgressMeta(userId, courseKey, patch) {
  const progress = getProgressFor(userId);
  progress.meta = progress.meta || {};
  progress.meta[courseKey] = { ...(progress.meta[courseKey] || {}), ...patch };
  saveProgressFor(userId, progress);
}

export function saveQuizResult(userId, courseKey, quizSlug, result) {
  const progress = getProgressFor(userId);
  progress.quizzes[courseKey] = progress.quizzes[courseKey] || {};
  progress.quizzes[courseKey][quizSlug] = result;
  saveProgressFor(userId, progress);
  return progress;
}

export function lessonStatus(userId, courseKey, lessonId) {
  const progress = getProgressFor(userId);
  return (progress.lessons[courseKey] || []).includes(lessonId);
}

export function completedCount(userId, courseKey) {
  return (getProgressFor(userId).lessons[courseKey] || []).length;
}

export function makeToken(user) {
  return `mock.${btoa(JSON.stringify({ sub: user.id, email: user.email }))}.token`;
}

export function userFromToken(token) {
  if (!token || !token.startsWith("mock.")) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return findUserById(payload.sub);
  } catch {
    return null;
  }
}
