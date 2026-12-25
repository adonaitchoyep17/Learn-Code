import { query } from "../config/db.js";

export async function findQuizByLessonId(lessonId) {
  const rows = await query(
    "SELECT id, course_id, lesson_id, title FROM quizzes WHERE lesson_id = ? LIMIT 1",
    [lessonId],
  );
  return rows[0] || null;
}

export async function findQuizById(id) {
  const rows = await query(
    "SELECT id, course_id, lesson_id, title FROM quizzes WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] || null;
}

export async function listQuizQuestionsPublic(quizId) {
  const questions = await query(
    `SELECT id, text, \`order\`
     FROM questions
     WHERE quiz_id = ?
     ORDER BY \`order\` ASC`,
    [quizId],
  );

  if (!questions.length) return [];

  const questionIds = questions.map((question) => question.id);
  const placeholders = questionIds.map(() => "?").join(", ");
  const choices = await query(
    `SELECT id, question_id, text, \`order\`
     FROM choices
     WHERE question_id IN (${placeholders})
     ORDER BY question_id ASC, \`order\` ASC`,
    questionIds,
  );

  const choicesByQuestion = new Map();
  for (const choice of choices) {
    const list = choicesByQuestion.get(choice.question_id) || [];
    list.push({ id: choice.id, text: choice.text });
    choicesByQuestion.set(choice.question_id, list);
  }

  return questions.map((question) => ({
    id: question.id,
    text: question.text,
    choices: choicesByQuestion.get(question.id) || [],
  }));
}

export async function listQuizAnswerKey(quizId) {
  return query(
    `SELECT q.id AS question_id, q.explanation,
            c.id AS choice_id, c.is_correct
     FROM questions q
     INNER JOIN choices c ON c.question_id = q.id
     WHERE q.quiz_id = ?
     ORDER BY q.\`order\` ASC, c.\`order\` ASC`,
    [quizId],
  );
}

export async function insertQuizAttempt({ userId, quizId, score, total, percent }) {
  await query(
    `INSERT INTO quiz_attempts (user_id, quiz_id, score, total, percent)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, quizId, score, total, percent],
  );
}
