import {
  findLessonById,
  findNeighborLessonIds,
  getCourseProgress,
  markLessonCompleted,
  markLessonViewed,
} from "../models/lesson.model.js";
import { findQuizByLessonId, listQuizQuestionsPublic } from "../models/quiz.model.js";
import { errors } from "../utils/errors.js";
import { toLessonChapter } from "../utils/serialize.js";
import { parseId } from "../utils/validate.js";

export async function getLesson(req, res) {
  const id = parseId(req.params.id, "identifiant de leçon");
  const lesson = await findLessonById(id);
  if (!lesson) {
    throw errors.notFound("Leçon introuvable.");
  }

  if (req.user) {
    await markLessonViewed(req.user.id, lesson.id);
  }

  const neighbors = await findNeighborLessonIds(lesson.course_id, lesson.order);

  res.json({
    lesson: {
      id: lesson.id,
      courseId: lesson.course_id,
      courseSlug: lesson.course_slug,
      title: lesson.title,
      chapter: toLessonChapter(lesson.chapter),
      term: lesson.term == null ? null : Number(lesson.term),
      order: lesson.order,
      content: lesson.content,
      hasQuiz: Boolean(lesson.has_quiz),
      durationMinutes: Number(lesson.duration_minutes),
    },
    prevLessonId: neighbors.prevLessonId,
    nextLessonId: neighbors.nextLessonId,
  });
}

export async function completeLesson(req, res) {
  const id = parseId(req.params.id, "identifiant de leçon");
  const lesson = await findLessonById(id);
  if (!lesson) {
    throw errors.notFound("Leçon introuvable.");
  }

  await markLessonCompleted(req.user.id, lesson.id);
  const courseProgress = await getCourseProgress(req.user.id, lesson.course_id);

  res.json({
    completed: true,
    courseProgress,
  });
}

export async function getLessonQuiz(req, res) {
  const id = parseId(req.params.id, "identifiant de leçon");
  const lesson = await findLessonById(id);
  if (!lesson) {
    throw errors.notFound("Leçon introuvable.");
  }

  const quiz = await findQuizByLessonId(lesson.id);
  if (!quiz) {
    throw errors.notFound("Aucun quiz n'est associé à cette leçon.");
  }

  const questions = await listQuizQuestionsPublic(quiz.id);
  res.json({
    quiz: {
      id: quiz.id,
      questions,
    },
  });
}
