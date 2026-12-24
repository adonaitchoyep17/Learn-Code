import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, loginAs, startTestServer, stopTestServer } from "./helpers.js";

describe("cours et leçons", () => {
  before(async () => {
    await startTestServer();
  });

  after(async () => {
    await stopTestServer();
  });

  it("répond sur /api/health", async () => {
    const result = await api("/api/health");
    assert.equal(result.status, 200);
    assert.equal(result.body.status, "ok");
  });

  it("liste les cours avec pagination et champs catalogue", async () => {
    const result = await api("/api/courses?page=1&limit=12");
    assert.equal(result.status, 200);
    assert.ok(Array.isArray(result.body.data));
    assert.ok(result.body.data.length >= 3);
    assert.equal(result.body.pagination.page, 1);
    assert.equal(result.body.pagination.limit, 12);

    const course = result.body.data[0];
    for (const key of [
      "id",
      "slug",
      "title",
      "description",
      "level",
      "imageUrl",
      "lessonCount",
      "track",
      "grade",
      "subject",
      "language",
      "durationMinutes",
    ]) {
      assert.ok(key in course, `champ manquant: ${key}`);
    }
  });

  it("filtre par track, grade, subject, level et search", async () => {
    const academy = await api("/api/courses?track=academie&grade=3e&subject=maths");
    assert.equal(academy.status, 200);
    assert.equal(academy.body.data.length, 1);
    assert.equal(academy.body.data[0].slug, "maths-3e-nombres-calculs");
    assert.equal(academy.body.data[0].language, null);

    const python = await api("/api/courses?track=programmation&search=Python&level=debutant");
    assert.equal(python.status, 200);
    assert.ok(python.body.data.some((course) => course.language === "python"));
  });

  it("renvoie le détail d'un cours, completed=false sans auth", async () => {
    const result = await api("/api/courses/html-css-debuter");
    assert.equal(result.status, 200);
    assert.equal(result.body.course.slug, "html-css-debuter");
    assert.equal(result.body.course.track, "programmation");
    assert.ok(result.body.lessons.length >= 1);
    assert.equal(result.body.lessons[0].completed, false);
    assert.equal(typeof result.body.lessons[0].hasQuiz, "boolean");
  });

  it("renvoie 404 pour un cours inconnu", async () => {
    const result = await api("/api/courses/cours-inexistant");
    assert.equal(result.status, 404);
    assert.equal(result.body.error.code, "NOT_FOUND");
  });

  it("renvoie une leçon Markdown avec navigation", async () => {
    const course = await api("/api/courses/python-premiers-pas");
    const firstId = course.body.lessons[0].id;
    const lesson = await api(`/api/lessons/${firstId}`);

    assert.equal(lesson.status, 200);
    assert.equal(lesson.body.lesson.courseSlug, "python-premiers-pas");
    assert.equal(typeof lesson.body.lesson.content, "string");
    assert.ok(lesson.body.lesson.content.includes("Python"));
    assert.equal(lesson.body.prevLessonId, null);
    assert.equal(typeof lesson.body.nextLessonId, "number");
    assert.equal(typeof lesson.body.lesson.durationMinutes, "number");
  });

  it("expose les stats publiques du catalogue", async () => {
    const result = await api("/api/stats");
    assert.equal(result.status, 200);
    assert.ok(result.body.courses >= 3);
    assert.ok(result.body.grades >= 1);
    assert.ok(result.body.lessons >= 3);
    assert.ok(result.body.quizzes >= 3);
  });

  it("marque une leçon terminée pour un élève connecté", async () => {
    const session = await loginAs("eleve@learncode.cm", "LearnCode1!");
    const course = await api("/api/courses/html-css-debuter", { token: session.token });
    const lessonId = course.body.lessons[0].id;

    const complete = await api(`/api/lessons/${lessonId}/complete`, {
      method: "POST",
      token: session.token,
    });
    assert.equal(complete.status, 200);
    assert.equal(complete.body.completed, true);
    assert.ok(complete.body.courseProgress.completedLessons >= 1);

    const refreshed = await api("/api/courses/html-css-debuter", { token: session.token });
    const updated = refreshed.body.lessons.find((lesson) => lesson.id === lessonId);
    assert.equal(updated.completed, true);
  });
});
