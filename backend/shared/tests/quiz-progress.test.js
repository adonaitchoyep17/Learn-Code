import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, startTestServer, stopTestServer } from "./helpers.js";
import { fixtures } from "./fixtures.js";

describe("quiz et progression", () => {
  let token;
  let lessonWithQuiz;
  let quiz;

  before(async () => {
    await startTestServer();
    const email = `quiz-${Date.now()}@${fixtures.emailDomain}`;
    const register = await api("/api/auth/register", {
      method: "POST",
      body: { name: "Quiz élève", email, password: fixtures.password, grade: fixtures.registerGrade },
    });
    token = register.body.token;

    const course = await api(`/api/courses/${fixtures.quizCourseSlug}`);
    lessonWithQuiz = course.body.lessons.find((lesson) => lesson.hasQuiz);
    const quizResponse = await api(`/api/lessons/${lessonWithQuiz.id}/quiz`);
    quiz = quizResponse.body.quiz;
  });

  after(async () => {
    await stopTestServer();
  });

  it("renvoie le quiz sans les bonnes réponses", async () => {
    const result = await api(`/api/lessons/${lessonWithQuiz.id}/quiz`);
    assert.equal(result.status, 200);
    assert.equal(result.body.quiz.id, quiz.id);
    assert.ok(result.body.quiz.questions.length >= 1);

    const serialized = JSON.stringify(result.body);
    assert.equal(serialized.includes("is_correct"), false);
    assert.equal(serialized.includes("correctChoiceId"), false);
    assert.equal(serialized.includes("explanation"), false);

    for (const question of result.body.quiz.questions) {
      assert.ok(question.choices.length >= 2);
      for (const choice of question.choices) {
        assert.deepEqual(Object.keys(choice).sort(), ["id", "text"]);
      }
    }
  });

  it("refuse la soumission sans authentification", async () => {
    const result = await api(`/api/quizzes/${quiz.id}/submit`, {
      method: "POST",
      body: { answers: [] },
    });
    assert.equal(result.status, 401);
    assert.equal(result.body.error.code, "UNAUTHORIZED");
  });

  it("corrige un quiz et enregistre la progression", async () => {
    const answers = [];
    for (const question of quiz.questions) {
      answers.push({
        questionId: question.id,
        choiceId: question.choices[0].id,
      });
    }

    const submit = await api(`/api/quizzes/${quiz.id}/submit`, {
      method: "POST",
      token,
      body: { answers },
    });

    assert.equal(submit.status, 200);
    assert.equal(submit.body.total, quiz.questions.length);
    assert.equal(typeof submit.body.score, "number");
    assert.equal(typeof submit.body.percent, "number");
    assert.equal(submit.body.results.length, quiz.questions.length);
    for (const item of submit.body.results) {
      assert.equal(typeof item.correct, "boolean");
      assert.equal(typeof item.correctChoiceId, "number");
      assert.equal(typeof item.explanation, "string");
    }

    await api(`/api/lessons/${lessonWithQuiz.id}`, { token });
    await api(`/api/lessons/${lessonWithQuiz.id}/complete`, {
      method: "POST",
      token,
    });

    const progress = await api("/api/me/progress", { token });
    assert.equal(progress.status, 200);
    const courseProgress = progress.body.courses.find(
      (course) => course.slug === fixtures.quizCourseSlug,
    );
    assert.ok(courseProgress);
    assert.equal(courseProgress.lastLessonId, lessonWithQuiz.id);
    assert.equal(courseProgress.lastQuizScore, submit.body.percent);
    assert.ok(courseProgress.completedLessons >= 1);
  });

  it("exige l'authentification pour la progression", async () => {
    const result = await api("/api/me/progress");
    assert.equal(result.status, 401);
    assert.equal(result.body.error.code, "UNAUTHORIZED");
  });
});
