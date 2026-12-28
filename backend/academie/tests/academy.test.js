import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, loginAs, startTestServer, stopTestServer } from "../../shared/tests/helpers.js";

describe("spécificités Académie", () => {
  before(async () => {
    await startTestServer();
  });

  after(async () => {
    await stopTestServer();
  });

  it("liste les classes de la 6e à la Terminale avec des compteurs", async () => {
    const result = await api("/api/grades");
    assert.equal(result.status, 200);
    assert.equal(result.body.data.length, 7);
    assert.deepEqual(
      result.body.data.map((grade) => grade.slug),
      ["6e", "5e", "4e", "3e", "2nde", "1ere", "terminale"],
    );

    const troisieme = result.body.data.find((grade) => grade.slug === "3e");
    assert.equal(troisieme.name, "Troisième");
    assert.equal(troisieme.cycle, "college");
    assert.ok(troisieme.subjectCount >= 6);
    assert.ok(troisieme.courseCount >= 6);
    assert.ok(troisieme.lessonCount >= 12);
    assert.ok(troisieme.quizCount >= 6);
  });

  it("liste les matières d'une classe pour les cartes du front", async () => {
    const result = await api("/api/grades/3e/subjects");
    assert.equal(result.status, 200);
    assert.equal(result.body.grade.slug, "3e");
    assert.equal(result.body.data.length, 6);

    const maths = result.body.data.find((subject) => subject.apiSubject === "maths");
    assert.equal(maths.slug, "mathematiques");
    assert.equal(maths.courseSlug, "3e-mathematiques");
    assert.ok(maths.lessonCount >= 2);
    assert.ok(maths.quizCount >= 1);

    const detail = await api("/api/grades/3e");
    assert.equal(detail.status, 200);
    assert.equal(detail.body.subjects.length, 6);
  });

  it("renvoie 404 pour une classe inconnue", async () => {
    const result = await api("/api/grades/tle/subjects");
    assert.equal(result.status, 404);
    assert.equal(result.body.error.code, "NOT_FOUND");
  });

  it("empêche un élève de vider sa classe", async () => {
    const session = await loginAs("eleve@academie.learncode.cm", "Academie1!");
    const cleared = await api("/api/me/account", {
      method: "PATCH",
      token: session.token,
      body: { grade: "" },
    });
    assert.equal(cleared.status, 400);
    assert.equal(cleared.body.error.code, "VALIDATION_ERROR");

    const moved = await api("/api/me/account", {
      method: "PATCH",
      token: session.token,
      body: { grade: "2nde" },
    });
    assert.equal(moved.status, 200);
    assert.equal(moved.body.user.grade, "2nde");

    await api("/api/me/account", {
      method: "PATCH",
      token: session.token,
      body: { grade: "3e" },
    });
  });

  it("agrège le tableau de bord de l'élève connecté", async () => {
    const session = await loginAs("eleve@academie.learncode.cm", "Academie1!");
    const course = await api("/api/courses/3e-mathematiques", { token: session.token });
    const lessonId = course.body.lessons[0].id;
    const lessonDetail = await api(`/api/lessons/${lessonId}`, { token: session.token });
    await api(`/api/lessons/${lessonId}/complete`, {
      method: "POST",
      token: session.token,
    });

    const quizLesson = course.body.lessons.find((lesson) => lesson.hasQuiz);
    const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`);
    await api(`/api/quizzes/${quiz.body.quiz.id}/submit`, {
      method: "POST",
      token: session.token,
      body: {
        answers: quiz.body.quiz.questions.map((question) => ({
          questionId: question.id,
          choiceId: question.choices[0].id,
        })),
      },
    });

    const dashboard = await api("/api/me/dashboard", { token: session.token });
    assert.equal(dashboard.status, 200);
    assert.equal(dashboard.body.user.grade, "3e");
    assert.equal(dashboard.body.grade.slug, "3e");
    assert.ok(dashboard.body.overview.totalLessons >= 12);
    assert.ok(dashboard.body.overview.completedLessons >= 1);
    assert.equal(dashboard.body.subjects.length, 6);
    assert.equal(dashboard.body.resume.lessonId, lessonId);
    assert.equal(dashboard.body.resume.courseSlug, "3e-mathematiques");
    assert.equal(dashboard.body.resume.durationMinutes, lessonDetail.body.lesson.durationMinutes);
    assert.equal(typeof dashboard.body.resume.durationMinutes, "number");
    assert.ok(dashboard.body.recentQuizzes.length >= 1);
    assert.equal(dashboard.body.recentQuizzes[0].courseSlug, "3e-mathematiques");
  });

  it("expose le chapitre et la durée de chaque leçon du parcours", async () => {
    const course = await api("/api/courses/3e-mathematiques");
    assert.equal(course.status, 200);
    assert.ok(course.body.lessons.length >= 2);

    for (const lesson of course.body.lessons) {
      assert.equal(typeof lesson.chapter, "string");
      assert.ok(lesson.chapter.length > 0);
      assert.equal(typeof lesson.durationMinutes, "number");
      assert.ok(lesson.durationMinutes > 0);

      const detail = await api(`/api/lessons/${lesson.id}`);
      assert.equal(detail.status, 200);
      assert.equal(detail.body.lesson.chapter, lesson.chapter);
      assert.equal(detail.body.lesson.durationMinutes, lesson.durationMinutes);
    }

    assert.equal(course.body.lessons[0].chapter, "Racines carrées et équations");
    assert.equal(course.body.lessons[0].durationMinutes, 20);
    assert.equal(course.body.lessons[1].durationMinutes, 25);

    const sixieme = await api("/api/courses/6e-francais");
    assert.equal(sixieme.body.lessons[0].chapter, "Lire et comprendre un récit");
  });

  it("refuse le tableau de bord sans authentification", async () => {
    const result = await api("/api/me/dashboard");
    assert.equal(result.status, 401);
    assert.equal(result.body.error.code, "UNAUTHORIZED");
  });
});
