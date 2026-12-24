import { COURSES } from "./courses.js";
import {
  ACADEMY_LEVELS,
  SUBJECT_SLUG_TO_API,
  getAcademySubjectData,
  getLevel,
  listSubjectsForLevel,
} from "./academy.js";

const LEVEL_LABEL_TO_API = {
  Débutant: "debutant",
  Intermédiaire: "intermediaire",
  Avancé: "avance",
};

const LANGUAGE_BY_COURSE_ID = {
  "c-html-css": "html-css",
  "c-javascript": "javascript",
  "c-python": "python",
  "c-git": "git",
  "c-react": "react",
  "c-sql": "sql",
  "c-java": "java",
  "c-cpp": "cpp",
  "c-arduino": "arduino",
};

function lessonMinutes(lesson) {
  return lesson.durationMinutes ?? lesson.durationMin ?? 10;
}

function publicQuizQuestion(question) {
  return {
    id: question.id,
    text: question.text ?? question.prompt,
    choices: question.choices,
  };
}

function normalizeProgrammingCourse(raw) {
  const lessons = raw.lessons.map((lesson) => ({
    id: `${raw.id}:${lesson.slug}`,
    courseId: raw.id,
    courseSlug: raw.slug,
    slug: lesson.slug,
    title: lesson.title,
    order: lesson.order,
    content: lesson.content,
    durationMinutes: lessonMinutes(lesson),
    chapter: lesson.chapter,
    hasQuiz: false,
  }));
  const quiz = raw.quizzes?.[0] || null;
  if (quiz && lessons.length) {
    lessons[lessons.length - 1].hasQuiz = true;
  }
  const durationMinutes = lessons.reduce((sum, item) => sum + item.durationMinutes, 0);
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    description: raw.description,
    level: LEVEL_LABEL_TO_API[raw.level] || "debutant",
    imageUrl: raw.imageUrl ?? raw.image,
    imageAlt: raw.imageAlt,
    lessonCount: lessons.length,
    track: "programmation",
    grade: null,
    subject: null,
    language: LANGUAGE_BY_COURSE_ID[raw.id] || "javascript",
    durationMinutes,
    lessons,
    quiz,
    chapters: null,
    academyLevel: null,
    subjectSlug: null,
  };
}

function normalizeAcademyCourse(levelSlug, subjectSlug) {
  const raw = getAcademySubjectData(levelSlug, subjectSlug);
  const level = getLevel(levelSlug);
  if (!raw || !level) return null;
  const apiSubject = SUBJECT_SLUG_TO_API[subjectSlug] || subjectSlug;
  const slug = `${levelSlug}-${subjectSlug}`;
  const lessons = raw.lessons.map((lesson) => ({
    id: lesson.id,
    courseId: raw.id,
    courseSlug: slug,
    slug: lesson.slug,
    title: lesson.title,
    order: lesson.order,
    content: lesson.content,
    durationMinutes: lessonMinutes(lesson),
    chapter: lesson.chapter,
    hasQuiz: false,
  }));
  const quiz = raw.quizzes?.[0] || null;
  if (quiz && lessons.length) {
    lessons[lessons.length - 1].hasQuiz = true;
  }
  const durationMinutes = lessons.reduce((sum, item) => sum + item.durationMinutes, 0);
  return {
    id: raw.id,
    slug,
    title: raw.title,
    description: raw.description,
    level: "debutant",
    imageUrl: raw.imageUrl ?? raw.image,
    imageAlt: raw.imageAlt,
    lessonCount: lessons.length,
    track: "academie",
    grade: levelSlug,
    subject: apiSubject,
    language: "fr",
    durationMinutes,
    lessons,
    quiz,
    chapters: raw.chapters,
    academyLevel: levelSlug,
    subjectSlug,
  };
}

let catalogCache;

function buildCatalog() {
  const programming = COURSES.map(normalizeProgrammingCourse);
  const academy = [];
  for (const level of ACADEMY_LEVELS) {
    for (const subject of listSubjectsForLevel(level.slug)) {
      const normalized = normalizeAcademyCourse(level.slug, subject.slug);
      if (normalized) academy.push(normalized);
    }
  }
  const bySlug = new Map();
  const byLessonId = new Map();
  const byQuizId = new Map();
  for (const course of [...programming, ...academy]) {
    bySlug.set(course.slug, course);
    for (const lesson of course.lessons) {
      byLessonId.set(lesson.id, { course, lesson });
    }
    if (course.quiz) {
      byQuizId.set(course.quiz.id, { course, quiz: course.quiz });
    }
  }
  return { programming, academy, all: [...programming, ...academy], bySlug, byLessonId, byQuizId };
}

export function getCatalog() {
  if (!catalogCache) catalogCache = buildCatalog();
  return catalogCache;
}

export function courseSummary(course) {
  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    description: course.description,
    level: course.level,
    imageUrl: course.imageUrl,
    imageAlt: course.imageAlt,
    lessonCount: course.lessonCount,
    track: course.track,
    grade: course.grade,
    subject: course.subject,
    language: course.language,
    durationMinutes: course.durationMinutes,
  };
}

export function listCourseSummaries(filters = {}) {
  const { track, level, search, grade, subject } = filters;
  let items = getCatalog().all.map(courseSummary);
  if (track) items = items.filter((item) => item.track === track);
  if (level) items = items.filter((item) => item.level === level);
  if (grade) items = items.filter((item) => item.grade === grade);
  if (subject) items = items.filter((item) => item.subject === subject);
  if (search) {
    const q = search.trim().toLowerCase();
    if (q) {
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q),
      );
    }
  }
  return items;
}

export function findCourseBySlug(slug) {
  return getCatalog().bySlug.get(slug) || null;
}

export function findLessonById(lessonId) {
  return getCatalog().byLessonId.get(lessonId) || null;
}

export function findQuizById(quizId) {
  return getCatalog().byQuizId.get(quizId) || null;
}

export function lessonRow(course, lesson, userId, lessonCompleted) {
  return {
    id: lesson.id,
    title: lesson.title,
    order: lesson.order,
    completed: userId ? lessonCompleted(userId, course.slug, lesson.id) : false,
    hasQuiz: Boolean(lesson.hasQuiz),
    durationMinutes: lesson.durationMinutes,
    slug: lesson.slug,
    chapter: lesson.chapter,
  };
}

export function publicQuiz(quiz) {
  return {
    id: quiz.id,
    questions: quiz.questions.map(publicQuizQuestion),
  };
}

export function gradeQuiz(quiz, answers) {
  const list = Array.isArray(answers) ? answers : [];
  const byQuestion = Object.fromEntries(list.map((item) => [item.questionId, item.choiceId]));
  const results = quiz.questions.map((question) => {
    const given = byQuestion[question.id] || null;
    const correctChoiceId = question.correctChoiceId;
    return {
      questionId: question.id,
      correct: given === correctChoiceId,
      correctChoiceId,
      explanation: question.explanation || "",
    };
  });
  const score = results.filter((item) => item.correct).length;
  const total = results.length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  return { score, total, percent, results };
}

export function courseProgressFor(userId, course, completedCountFn) {
  const completed = completedCountFn(userId, course.slug);
  return {
    completedLessons: completed,
    totalLessons: course.lessonCount,
    percent: course.lessonCount ? Math.round((completed / course.lessonCount) * 100) : 0,
  };
}