import { ACADEMY_LEVELS, getLevel, listSubjectsForLevel } from "./academy.js";
import {
  courseProgressFor,
  courseSummary,
  findCourseBySlug,
  findLessonById,
  findQuizById,
  gradeQuiz,
  lessonRow,
  listCourseSummaries,
  publicQuiz,
} from "./catalog.js";
import {
  completedCount,
  findUserByEmail,
  getProgressFor,
  getUsers,
  lessonStatus,
  makeToken,
  markLessonDone,
  publicUser,
  saveProgressMeta,
  saveQuizResult,
  saveUsers,
  userFromToken,
} from "./progressStore.js";
import { GRADE_VALUES } from "../utils/grades.js";

function delay(ms = 180) {
  if (import.meta.env.SSR) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fail(status, message, code) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  error.payload = { error: { message, code } };
  throw error;
}

function requireUser(token) {
  const user = userFromToken(token);
  if (!user) fail(401, "Connecte-toi pour continuer.", "UNAUTHORIZED");
  return user;
}

function paginate(items, page, limit) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(24, Math.max(1, Number(limit) || 12));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const start = (safePage - 1) * safeLimit;
  return {
    data: items.slice(start, start + safeLimit),
    pagination: { page: safePage, limit: safeLimit, total, totalPages },
  };
}

function parseQuery(path) {
  const [pathname, search = ""] = path.split("?");
  return { pathname, params: new URLSearchParams(search) };
}

function neighbors(course, lessonId) {
  const lessons = course.lessons;
  const index = lessons.findIndex((item) => item.id === lessonId);
  return {
    prevLessonId: index > 0 ? lessons[index - 1].id : null,
    nextLessonId: index >= 0 && index < lessons.length - 1 ? lessons[index + 1].id : null,
  };
}

export async function mockRequest(path, { method = "GET", body, token } = {}) {
  await delay();
  const { pathname, params } = parseQuery(path);
  const user = userFromToken(token);

  try {
    if (method === "GET" && pathname === "/health") {
      return { status: "ok" };
    }

    if (method === "POST" && pathname === "/auth/login") {
      const found = findUserByEmail(body?.email || "");
      if (!found || found.password !== body?.password) {
        fail(401, "E-mail ou mot de passe incorrect.", "UNAUTHORIZED");
      }
      return { token: makeToken(found), user: publicUser(found) };
    }

    if (method === "POST" && pathname === "/auth/register") {
      const name = (body?.name || "").trim();
      const email = (body?.email || "").trim();
      const password = body?.password || "";
      const grade = body?.grade || undefined;
      if (name.length < 2) fail(400, "Indique ton nom (2 caractères minimum).", "VALIDATION_ERROR");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fail(400, "Indique une adresse e-mail valide.", "VALIDATION_ERROR");
      }
      if (password.length < 8) {
        fail(400, "Le mot de passe doit contenir au moins 8 caractères.", "VALIDATION_ERROR");
      }
      if (!/[A-Za-zÀ-ÿ]/.test(password) || !/\d/.test(password)) {
        fail(400, "Le mot de passe doit contenir au moins une lettre et un chiffre.", "VALIDATION_ERROR");
      }
      if (grade && !GRADE_VALUES.includes(grade)) {
        fail(400, "Le niveau scolaire (grade) est invalide.", "VALIDATION_ERROR");
      }
      if (findUserByEmail(email)) {
        fail(409, "Un compte existe déjà avec cet e-mail.", "CONFLICT");
      }
      const created = {
        id: `u-${Date.now()}`,
        name,
        email,
        password,
        role: "student",
        grade,
        createdAt: new Date().toISOString(),
      };
      saveUsers([...getUsers(), created]);
      return { token: makeToken(created), user: publicUser(created) };
    }

    if (method === "GET" && pathname === "/auth/me") {
      const current = requireUser(token);
      return { user: publicUser(current) };
    }

    if (method === "GET" && pathname === "/courses") {
      const items = listCourseSummaries({
        track: params.get("track") || undefined,
        level: params.get("level") || undefined,
        search: params.get("search") || undefined,
        grade: params.get("grade") || undefined,
        subject: params.get("subject") || undefined,
      });
      return paginate(items, params.get("page"), params.get("limit"));
    }

    const courseMatch = pathname.match(/^\/courses\/([^/]+)$/);
    if (method === "GET" && courseMatch) {
      const course = findCourseBySlug(decodeURIComponent(courseMatch[1]));
      if (!course) fail(404, "Cours introuvable.", "NOT_FOUND");
      return {
        course: courseSummary(course),
        lessons: course.lessons.map((lesson) => lessonRow(course, lesson, user?.id, lessonStatus)),
      };
    }

    const lessonMatch = pathname.match(/^\/lessons\/([^/]+)$/);
    if (method === "GET" && lessonMatch) {
      const found = findLessonById(decodeURIComponent(lessonMatch[1]));
      if (!found) fail(404, "Leçon introuvable.", "NOT_FOUND");
      const { course, lesson } = found;
      if (user) saveProgressMeta(user.id, course.slug, { lastLessonId: lesson.id });
      return {
        lesson: {
          id: lesson.id,
          courseId: course.id,
          courseSlug: course.slug,
          title: lesson.title,
          order: lesson.order,
          content: lesson.content,
          hasQuiz: Boolean(lesson.hasQuiz),
          durationMinutes: lesson.durationMinutes,
          completed: user ? lessonStatus(user.id, course.slug, lesson.id) : false,
        },
        ...neighbors(course, lesson.id),
      };
    }

    const completeMatch = pathname.match(/^\/lessons\/([^/]+)\/complete$/);
    if (method === "POST" && completeMatch) {
      const current = requireUser(token);
      const found = findLessonById(decodeURIComponent(completeMatch[1]));
      if (!found) fail(404, "Leçon introuvable.", "NOT_FOUND");
      const { course, lesson } = found;
      markLessonDone(current.id, course.slug, lesson.id);
      saveProgressMeta(current.id, course.slug, { lastLessonId: lesson.id });
      return {
        completed: true,
        courseProgress: courseProgressFor(current.id, course, completedCount),
      };
    }

    const lessonQuizMatch = pathname.match(/^\/lessons\/([^/]+)\/quiz$/);
    if (method === "GET" && lessonQuizMatch) {
      const found = findLessonById(decodeURIComponent(lessonQuizMatch[1]));
      if (!found) fail(404, "Leçon introuvable.", "NOT_FOUND");
      const { course, lesson } = found;
      if (!lesson.hasQuiz || !course.quiz) fail(404, "Quiz introuvable.", "NOT_FOUND");
      return { quiz: publicQuiz(course.quiz) };
    }

    const quizSubmitMatch = pathname.match(/^\/quizzes\/([^/]+)\/submit$/);
    if (method === "POST" && quizSubmitMatch) {
      const current = requireUser(token);
      const found = findQuizById(decodeURIComponent(quizSubmitMatch[1]));
      if (!found) fail(404, "Quiz introuvable.", "NOT_FOUND");
      const { course, quiz } = found;
      const result = gradeQuiz(quiz, body?.answers || []);
      saveQuizResult(current.id, course.slug, quiz.id, {
        score: result.score,
        total: result.total,
        percent: result.percent,
      });
      saveProgressMeta(current.id, course.slug, { lastQuizScore: result.percent });
      return result;
    }

    if (method === "GET" && pathname === "/stats") {
      const programming = listCourseSummaries({ track: "programmation" });
      const academy = listCourseSummaries({ track: "academie" });
      let lessons = 0;
      let quizzes = 0;
      for (const item of [...programming, ...academy]) {
        const full = findCourseBySlug(item.slug);
        lessons += full.lessonCount;
        if (full.quiz) quizzes += 1;
      }
      return {
        courses: programming.length,
        grades: ACADEMY_LEVELS.length,
        lessons,
        quizzes,
      };
    }

    if (method === "GET" && pathname === "/me/progress") {
      const current = requireUser(token);
      const progress = getProgressFor(current.id);
      const courses = listCourseSummaries()
        .map((summary) => {
          const done = completedCount(current.id, summary.slug);
          if (!done) return null;
          const meta = progress.meta?.[summary.slug] || {};
          return {
            courseId: summary.id,
            slug: summary.slug,
            title: summary.title,
            completedLessons: done,
            totalLessons: summary.lessonCount,
            percent: summary.lessonCount ? Math.round((done / summary.lessonCount) * 100) : 0,
            lastQuizScore: meta.lastQuizScore ?? null,
            lastLessonId: meta.lastLessonId ?? null,
          };
        })
        .filter(Boolean);
      return { courses };
    }

    fail(404, "Route introuvable.", "NOT_FOUND");
  } catch (error) {
    if (error.payload) {
      const wrapped = new Error(error.payload.error.message);
      wrapped.name = "ApiError";
      wrapped.code = error.payload.error.code;
      wrapped.status = error.status;
      throw wrapped;
    }
    throw error;
  }
}

export function mockAcademyOverview() {
  return {
    title: "Académie",
    intro:
      "Un espace pour les élèves du collège et du lycée, calé sur le système francophone (Cameroun / France) : de la 6e à la Terminale.",
    levels: ACADEMY_LEVELS,
  };
}

export function mockAcademyLevel(levelSlug) {
  const level = getLevel(levelSlug);
  if (!level) return null;
  return {
    level,
    subjects: listSubjectsForLevel(levelSlug),
  };
}