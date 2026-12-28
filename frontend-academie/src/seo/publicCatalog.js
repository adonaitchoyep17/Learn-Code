import { ACADEMY_LEVELS, getAcademySubjectData, listSubjectsForLevel } from "../mocks/academy.js";

/** Catalogue public pour le pré-rendu SEO uniquement. Aucun compte, aucun mot de passe. */
export function publicGrades() {
  return ACADEMY_LEVELS.map((level) => ({
    ...level,
    subjectCount: 6,
    courseCount: 6,
    lessonCount: 36,
    quizCount: 6,
  }));
}

export function publicGradeSubjects(grade) {
  const level = ACADEMY_LEVELS.find((item) => item.slug === grade);
  if (!level) return null;
  const subjects = (listSubjectsForLevel(grade) || []).map((subject) => ({
    slug: subject.slug,
    apiSubject: subject.slug === "mathematiques" ? "maths" : subject.slug,
    title: subject.title,
    description: subject.description,
    imageUrl: subject.image,
    courseSlug: `${grade}-${subject.slug}`,
    lessonCount: subject.lessonCount,
    quizCount: 1,
  }));
  return { grade: level, subjects, data: subjects };
}

export function publicSubject(grade, subjectSlug) {
  const pack = publicGradeSubjects(grade);
  if (!pack) return null;
  const subject = pack.subjects.find((item) => item.slug === subjectSlug);
  const full = getAcademySubjectData(grade, subjectSlug);
  if (!subject || !full) return null;
  return {
    level: pack.grade,
    subject,
    course: {
      slug: subject.courseSlug,
      title: subject.title,
      description: subject.description,
      imageUrl: subject.imageUrl,
      lessons: full.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        order: lesson.order,
        completed: false,
        hasQuiz: false,
        chapter: lesson.chapter,
        durationMinutes: lesson.durationMin,
        content: lesson.content,
      })),
      chapters: full.chapters,
      lessonCount: full.lessons.length,
    },
  };
}

export function publicLesson(grade, subjectSlug, lessonId) {
  const subject = publicSubject(grade, subjectSlug);
  if (!subject) return null;
  const index = subject.course.lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0) return null;
  const lesson = subject.course.lessons[index];
  const last = index === subject.course.lessons.length - 1;
  return {
    level: subject.level,
    course: subject.course,
    lesson: { ...lesson, courseSlug: subject.course.slug, hasQuiz: last },
    prevLessonId: index > 0 ? subject.course.lessons[index - 1].id : null,
    nextLessonId: last ? null : subject.course.lessons[index + 1].id,
  };
}

export function publicQuiz(grade, subjectSlug, lessonId) {
  const lesson = publicLesson(grade, subjectSlug, lessonId);
  const full = getAcademySubjectData(grade, subjectSlug);
  if (!lesson?.lesson?.hasQuiz || !full?.quizzes?.[0]) return null;
  const quiz = full.quizzes[0];
  return {
    course: lesson.course,
    lesson: lesson.lesson,
    quiz: {
      id: quiz.id,
      questions: quiz.questions.map((question) => ({
        id: question.id,
        text: question.prompt,
        choices: question.choices,
      })),
    },
  };
}
