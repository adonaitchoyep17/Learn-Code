import { COURSES, courseSummaries } from "./courses.js";
import {
  ACADEMY_LEVELS,
  academyCourseKey,
  getAcademySubjectData,
  getLevel,
  listAcademyProgressTargets,
  listSubjectsForLevel,
} from "./academy.js";
import {
  completedCount,
  findUserByEmail,
  getUsers,
  lessonStatus,
  makeToken,
  markLessonDone,
  publicUser,
  saveQuizResult,
  saveUsers,
  userFromToken,
} from "./progressStore.js";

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
  if (!user) fail(401, "Connecte-toi pour continuer.", "UNAUTHENTICATED");
  return user;
}

function paginate(items, page, limit) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(24, Math.max(1, Number(limit) || 6));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const start = (safePage - 1) * safeLimit;
  return {
    data: items.slice(start, start + safeLimit),
    pagination: { page: safePage, limit: safeLimit, total, totalPages },
  };
}

function withLessonStatus(lessons, userId, courseKey) {
  return lessons.map((lesson) => ({
    id: lesson.id,
    slug: lesson.slug,
    title: lesson.title,
    order: lesson.order,
    durationMin: lesson.durationMin,
    chapter: lesson.chapter,
    done: userId ? lessonStatus(userId, courseKey, lesson.slug) : false,
  }));
}

function neighbors(lessons, slug) {
  const index = lessons.findIndex((lesson) => lesson.slug === slug);
  return {
    previous: index > 0 ? { slug: lessons[index - 1].slug, title: lessons[index - 1].title } : null,
    next:
      index >= 0 && index < lessons.length - 1
        ? { slug: lessons[index + 1].slug, title: lessons[index + 1].title }
        : null,
  };
}

function publicQuiz(quiz) {
  return {
    id: quiz.id,
    slug: quiz.slug,
    title: quiz.title,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      choices: question.choices,
    })),
  };
}

function gradeQuiz(quiz, answers) {
  const details = quiz.questions.map((question) => {
    const given = answers?.[question.id] || null;
    return {
      questionId: question.id,
      prompt: question.prompt,
      given,
      correctChoiceId: question.correctChoiceId,
      correct: given === question.correctChoiceId,
      choices: question.choices,
    };
  });
  const score = details.filter((item) => item.correct).length;
  return { score, total: details.length, details };
}

function findCourse(slug) {
  return COURSES.find((course) => course.slug === slug) || null;
}

function parseQuery(path) {
  const [pathname, search = ""] = path.split("?");
  return { pathname, params: new URLSearchParams(search) };
}

export async function mockRequest(path, { method = "GET", body, token } = {}) {
  await delay();
  const { pathname, params } = parseQuery(path);
  const user = userFromToken(token);

  try {
    if (method === "POST" && pathname === "/auth/login") {
      const found = findUserByEmail(body?.email || "");
      if (!found || found.password !== body?.password) {
        fail(401, "E-mail ou mot de passe incorrect.", "INVALID_CREDENTIALS");
      }
      return { token: makeToken(found), user: publicUser(found) };
    }

    if (method === "POST" && pathname === "/auth/register") {
      const name = (body?.name || "").trim();
      const email = (body?.email || "").trim();
      const password = body?.password || "";
      if (name.length < 2) fail(400, "Indique ton nom (2 caractères minimum).", "VALIDATION_ERROR");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fail(400, "Indique une adresse e-mail valide.", "VALIDATION_ERROR");
      }
      if (password.length < 8) {
        fail(400, "Le mot de passe doit contenir au moins 8 caractères.", "VALIDATION_ERROR");
      }
      if (findUserByEmail(email)) {
        fail(409, "Un compte existe déjà avec cet e-mail.", "EMAIL_TAKEN");
      }
      const created = {
        id: `u-${Date.now()}`,
        name,
        email,
        password,
      };
      saveUsers([...getUsers(), created]);
      return { token: makeToken(created), user: publicUser(created) };
    }

    if (method === "GET" && pathname === "/auth/me") {
      const current = requireUser(token);
      return { user: publicUser(current) };
    }

    if (method === "GET" && pathname === "/courses") {
      let items = courseSummaries();
      const level = params.get("level");
      if (level) items = items.filter((course) => course.level === level);
      return paginate(items, params.get("page"), params.get("limit"));
    }

    const courseMatch = pathname.match(/^\/courses\/([^/]+)$/);
    if (method === "GET" && courseMatch) {
      const course = findCourse(decodeURIComponent(courseMatch[1]));
      if (!course) fail(404, "Cours introuvable.", "NOT_FOUND");
      return {
        ...courseSummaries().find((item) => item.slug === course.slug),
        lessons: withLessonStatus(course.lessons, user?.id, course.slug),
        quizzes: course.quizzes.map((quiz) => ({ id: quiz.id, slug: quiz.slug, title: quiz.title })),
      };
    }

    const lessonMatch = pathname.match(/^\/courses\/([^/]+)\/lessons\/([^/]+)$/);
    if (method === "GET" && lessonMatch) {
      const course = findCourse(decodeURIComponent(lessonMatch[1]));
      if (!course) fail(404, "Cours introuvable.", "NOT_FOUND");
      const lesson = course.lessons.find((item) => item.slug === decodeURIComponent(lessonMatch[2]));
      if (!lesson) fail(404, "Leçon introuvable.", "NOT_FOUND");
      return {
        course: { slug: course.slug, title: course.title },
        lesson: {
          ...lesson,
          done: user ? lessonStatus(user.id, course.slug, lesson.slug) : false,
        },
        ...neighbors(course.lessons, lesson.slug),
      };
    }

    const completeMatch = pathname.match(/^\/courses\/([^/]+)\/lessons\/([^/]+)\/complete$/);
    if (method === "POST" && completeMatch) {
      const current = requireUser(token);
      const course = findCourse(decodeURIComponent(completeMatch[1]));
      if (!course) fail(404, "Cours introuvable.", "NOT_FOUND");
      const lessonSlug = decodeURIComponent(completeMatch[2]);
      if (!course.lessons.some((item) => item.slug === lessonSlug)) {
        fail(404, "Leçon introuvable.", "NOT_FOUND");
      }
      markLessonDone(current.id, course.slug, lessonSlug);
      return { ok: true, done: true };
    }

    const quizMatch = pathname.match(/^\/courses\/([^/]+)\/quizzes\/([^/]+)$/);
    if (method === "GET" && quizMatch) {
      const course = findCourse(decodeURIComponent(quizMatch[1]));
      if (!course) fail(404, "Cours introuvable.", "NOT_FOUND");
      const quiz = course.quizzes.find((item) => item.slug === decodeURIComponent(quizMatch[2]));
      if (!quiz) fail(404, "Quiz introuvable.", "NOT_FOUND");
      return { course: { slug: course.slug, title: course.title }, quiz: publicQuiz(quiz) };
    }

    const submitMatch = pathname.match(/^\/courses\/([^/]+)\/quizzes\/([^/]+)\/submit$/);
    if (method === "POST" && submitMatch) {
      const current = requireUser(token);
      const course = findCourse(decodeURIComponent(submitMatch[1]));
      if (!course) fail(404, "Cours introuvable.", "NOT_FOUND");
      const quiz = course.quizzes.find((item) => item.slug === decodeURIComponent(submitMatch[2]));
      if (!quiz) fail(404, "Quiz introuvable.", "NOT_FOUND");
      const result = gradeQuiz(quiz, body?.answers || {});
      saveQuizResult(current.id, course.slug, quiz.slug, {
        score: result.score,
        total: result.total,
      });
      return result;
    }

    if (method === "GET" && pathname === "/stats") {
      const academyLessons = ACADEMY_LEVELS.length * 6 * 6;
      const academyQuizzes = ACADEMY_LEVELS.length * 6;
      const courseLessons = COURSES.reduce((sum, course) => sum + course.lessonCount, 0);
      const courseQuizzes = COURSES.reduce((sum, course) => sum + course.quizzes.length, 0);
      return {
        courses: COURSES.length,
        courseLessons,
        courseQuizzes,
        levels: ACADEMY_LEVELS.length,
        subjects: 6,
        academyLessons,
        academyQuizzes,
        quizzes: courseQuizzes + academyQuizzes,
        lessons: courseLessons + academyLessons,
      };
    }

    if (method === "GET" && pathname === "/academy") {
      return {
        title: "Académie",
        intro:
          "Un espace pour les élèves du collège et du lycée, calé sur le système francophone (Cameroun / France) : de la 6e à la Terminale.",
        levels: ACADEMY_LEVELS,
      };
    }

    const levelMatch = pathname.match(/^\/academy\/levels\/([^/]+)$/);
    if (method === "GET" && levelMatch) {
      const level = getLevel(decodeURIComponent(levelMatch[1]));
      if (!level) fail(404, "Niveau introuvable.", "NOT_FOUND");
      return { level, subjects: listSubjectsForLevel(level.slug) };
    }

    const subjectMatch = pathname.match(/^\/academy\/levels\/([^/]+)\/subjects\/([^/]+)$/);
    if (method === "GET" && subjectMatch) {
      const levelSlug = decodeURIComponent(subjectMatch[1]);
      const subjectSlug = decodeURIComponent(subjectMatch[2]);
      const subject = getAcademySubjectData(levelSlug, subjectSlug);
      const level = getLevel(levelSlug);
      if (!subject || !level) fail(404, "Parcours introuvable.", "NOT_FOUND");
      const key = academyCourseKey(levelSlug, subjectSlug);
      return {
        level,
        course: {
          id: subject.id,
          slug: subject.slug,
          title: subject.title,
          description: subject.description,
          image: subject.image,
          imageAlt: subject.imageAlt,
          level: subject.level,
          lessonCount: subject.lessonCount,
          chapters: subject.chapters,
          lessons: withLessonStatus(subject.lessons, user?.id, key),
          quizzes: subject.quizzes.map((quiz) => ({
            id: quiz.id,
            slug: quiz.slug,
            title: quiz.title,
          })),
        },
      };
    }

    const academyLessonMatch = pathname.match(
      /^\/academy\/levels\/([^/]+)\/subjects\/([^/]+)\/lessons\/([^/]+)$/,
    );
    if (method === "GET" && academyLessonMatch) {
      const levelSlug = decodeURIComponent(academyLessonMatch[1]);
      const subjectSlug = decodeURIComponent(academyLessonMatch[2]);
      const lessonSlug = decodeURIComponent(academyLessonMatch[3]);
      const subject = getAcademySubjectData(levelSlug, subjectSlug);
      const level = getLevel(levelSlug);
      if (!subject || !level) fail(404, "Parcours introuvable.", "NOT_FOUND");
      const lesson = subject.lessons.find((item) => item.slug === lessonSlug);
      if (!lesson) fail(404, "Leçon introuvable.", "NOT_FOUND");
      const key = academyCourseKey(levelSlug, subjectSlug);
      return {
        level,
        course: { slug: subject.slug, title: subject.title },
        lesson: {
          ...lesson,
          done: user ? lessonStatus(user.id, key, lesson.slug) : false,
        },
        ...neighbors(subject.lessons, lesson.slug),
      };
    }

    const academyCompleteMatch = pathname.match(
      /^\/academy\/levels\/([^/]+)\/subjects\/([^/]+)\/lessons\/([^/]+)\/complete$/,
    );
    if (method === "POST" && academyCompleteMatch) {
      const current = requireUser(token);
      const levelSlug = decodeURIComponent(academyCompleteMatch[1]);
      const subjectSlug = decodeURIComponent(academyCompleteMatch[2]);
      const lessonSlug = decodeURIComponent(academyCompleteMatch[3]);
      const subject = getAcademySubjectData(levelSlug, subjectSlug);
      if (!subject) fail(404, "Parcours introuvable.", "NOT_FOUND");
      if (!subject.lessons.some((item) => item.slug === lessonSlug)) {
        fail(404, "Leçon introuvable.", "NOT_FOUND");
      }
      markLessonDone(current.id, academyCourseKey(levelSlug, subjectSlug), lessonSlug);
      return { ok: true, done: true };
    }

    const academyQuizMatch = pathname.match(
      /^\/academy\/levels\/([^/]+)\/subjects\/([^/]+)\/quizzes\/([^/]+)$/,
    );
    if (method === "GET" && academyQuizMatch) {
      const subject = getAcademySubjectData(
        decodeURIComponent(academyQuizMatch[1]),
        decodeURIComponent(academyQuizMatch[2]),
      );
      if (!subject) fail(404, "Parcours introuvable.", "NOT_FOUND");
      const quiz = subject.quizzes.find(
        (item) => item.slug === decodeURIComponent(academyQuizMatch[3]),
      );
      if (!quiz) fail(404, "Quiz introuvable.", "NOT_FOUND");
      return {
        course: { slug: subject.slug, title: subject.title },
        quiz: publicQuiz(quiz),
      };
    }

    const academySubmitMatch = pathname.match(
      /^\/academy\/levels\/([^/]+)\/subjects\/([^/]+)\/quizzes\/([^/]+)\/submit$/,
    );
    if (method === "POST" && academySubmitMatch) {
      const current = requireUser(token);
      const levelSlug = decodeURIComponent(academySubmitMatch[1]);
      const subjectSlug = decodeURIComponent(academySubmitMatch[2]);
      const quizSlug = decodeURIComponent(academySubmitMatch[3]);
      const subject = getAcademySubjectData(levelSlug, subjectSlug);
      if (!subject) fail(404, "Parcours introuvable.", "NOT_FOUND");
      const quiz = subject.quizzes.find((item) => item.slug === quizSlug);
      if (!quiz) fail(404, "Quiz introuvable.", "NOT_FOUND");
      const result = gradeQuiz(quiz, body?.answers || {});
      saveQuizResult(current.id, academyCourseKey(levelSlug, subjectSlug), quiz.slug, {
        score: result.score,
        total: result.total,
      });
      return result;
    }

    if (method === "GET" && pathname === "/progress") {
      const current = requireUser(token);
      const codeCourses = COURSES.map((course) => {
        const done = completedCount(current.id, course.slug);
        return {
          key: course.slug,
          slug: course.slug,
          title: course.title,
          kind: "code",
          href: `/cours/${course.slug}`,
          completedLessons: done,
          totalLessons: course.lessonCount,
          percent: Math.round((done / course.lessonCount) * 100),
        };
      });
      const academy = listAcademyProgressTargets()
        .map((item) => {
          const done = completedCount(current.id, item.key);
          return {
            ...item,
            completedLessons: done,
            totalLessons: item.lessonCount,
            percent: Math.round((done / item.lessonCount) * 100),
          };
        })
        .filter((item) => item.completedLessons > 0);
      return {
        courses: [...codeCourses.filter((item) => item.completedLessons > 0), ...academy],
      };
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
