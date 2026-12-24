import {
  findQuizById,
  insertQuizAttempt,
  listQuizAnswerKey,
} from "../models/quiz.model.js";
import { errors } from "../utils/errors.js";
import { parseId } from "../utils/validate.js";

function parseAnswers(body) {
  if (!body || !Array.isArray(body.answers)) {
    throw errors.validation("Le champ answers doit être un tableau.");
  }

  return body.answers.map((answer, index) => {
    if (!answer || typeof answer !== "object") {
      throw errors.validation(`La réponse n°${index + 1} est invalide.`);
    }
    return {
      questionId: parseId(answer.questionId, "identifiant de question"),
      choiceId: parseId(answer.choiceId, "identifiant de choix"),
    };
  });
}

export async function submitQuiz(req, res) {
  const quizId = parseId(req.params.id, "identifiant de quiz");
  const quiz = await findQuizById(quizId);
  if (!quiz) {
    throw errors.notFound("Quiz introuvable.");
  }

  const answers = parseAnswers(req.body);
  const answerKey = await listQuizAnswerKey(quiz.id);

  const questions = new Map();
  for (const row of answerKey) {
    if (!questions.has(row.question_id)) {
      questions.set(row.question_id, {
        explanation: row.explanation,
        correctChoiceId: null,
        choiceIds: new Set(),
      });
    }
    const question = questions.get(row.question_id);
    question.choiceIds.add(row.choice_id);
    if (row.is_correct) {
      question.correctChoiceId = row.choice_id;
    }
  }

  const answersByQuestion = new Map();
  for (const answer of answers) {
    if (!questions.has(answer.questionId)) {
      throw errors.validation("Une question ne fait pas partie de ce quiz.");
    }
    const question = questions.get(answer.questionId);
    if (!question.choiceIds.has(answer.choiceId)) {
      throw errors.validation("Un choix ne correspond pas à la question indiquée.");
    }
    answersByQuestion.set(answer.questionId, answer.choiceId);
  }

  const results = [];
  let score = 0;
  for (const [questionId, question] of questions) {
    const selected = answersByQuestion.get(questionId) ?? null;
    const correct = selected !== null && selected === question.correctChoiceId;
    if (correct) score += 1;
    results.push({
      questionId,
      correct,
      correctChoiceId: question.correctChoiceId,
      explanation: question.explanation,
    });
  }

  const total = questions.size;
  const percent = total === 0 ? 0 : Math.round((score / total) * 100);

  await insertQuizAttempt({
    userId: req.user.id,
    quizId: quiz.id,
    score,
    total,
    percent,
  });

  res.json({ score, total, percent, results });
}
