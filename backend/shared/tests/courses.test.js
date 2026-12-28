import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, loginAs, startTestServer, stopTestServer } from "./helpers.js";
import { fixtures } from "./fixtures.js";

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
    assert.equal(result.body.service, fixtures.serviceId);
  });

  it("liste les cours avec pagination et champs catalogue", async () => {
    const result = await api("/api/courses?page=1&limit=12");
    assert.equal(result.status, 200);
    assert.ok(Array.isArray(result.body.data));
    assert.ok(result.body.data.length >= Math.min(12, fixtures.minCourses));
    assert.ok(result.body.pagination.total >= fixtures.minCourses);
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

    assert.equal(
      result.body.data.some((item) => item.slug === fixtures.forbiddenSlug),
      false,
    );
  });

  it("filtre le catalogue du service", async () => {
    if (fixtures.serviceId === "academie") {
      const academy = await api("/api/courses?track=academie&grade=3e&subject=mathematiques");
      assert.equal(academy.status, 200);
      assert.equal(academy.body.data.length, 1);
      assert.equal(academy.body.data[0].slug, "3e-mathematiques");
      assert.equal(academy.body.data[0].contentReady, false);
      assert.equal(academy.body.data[0].language, null);
      return;
    }

    const python = await api("/api/courses?track=programmation&search=Python&level=debutant");
    assert.equal(python.status, 200);
    assert.ok(python.body.data.some((course) => course.language === "python"));
  });

  it("renvoie le détail d'un cours, completed=false sans auth", async () => {
    const result = await api(`/api/courses/${fixtures.courseSlug}`);
    assert.equal(result.status, 200);
    assert.equal(result.body.course.slug, fixtures.courseSlug);
    assert.equal(result.body.course.track, fixtures.expectedTrack);
    assert.ok(result.body.lessons.length >= 1);
    assert.equal(result.body.lessons[0].completed, false);
    assert.equal(typeof result.body.lessons[0].hasQuiz, "boolean");
    assert.equal(typeof result.body.lessons[0].durationMinutes, "number");
    assert.ok(result.body.lessons[0].durationMinutes > 0);
    assert.ok("chapter" in result.body.lessons[0]);
    if (fixtures.serviceId === "academie") {
      assert.equal(typeof result.body.lessons[0].chapter, "string");
      assert.ok(result.body.lessons[0].chapter.length > 0);
    } else {
      assert.equal(result.body.lessons[0].chapter, null);
    }
  });

  it("renvoie 404 pour un cours inconnu ou appartenant à l'autre service", async () => {
    const unknown = await api("/api/courses/cours-inexistant");
    assert.equal(unknown.status, 404);
    assert.equal(unknown.body.error.code, "NOT_FOUND");

    const other = await api(`/api/courses/${fixtures.forbiddenSlug}`);
    assert.equal(other.status, 404);
    assert.equal(other.body.error.code, "NOT_FOUND");
  });

  it("renvoie une leçon Markdown avec navigation", async () => {
    const course = await api(`/api/courses/${fixtures.secondCourseSlug}`);
    const firstId = course.body.lessons[0].id;
    const lesson = await api(`/api/lessons/${firstId}`);

    assert.equal(lesson.status, 200);
    assert.equal(lesson.body.lesson.courseSlug, fixtures.secondCourseSlug);
    assert.equal(typeof lesson.body.lesson.content, "string");
    assert.ok(lesson.body.lesson.content.length > 0);
    assert.equal(lesson.body.prevLessonId, null);
    assert.equal(typeof lesson.body.nextLessonId, "number");
    assert.equal(typeof lesson.body.lesson.durationMinutes, "number");
    assert.ok("chapter" in lesson.body.lesson);
    const listed = course.body.lessons[0];
    assert.equal(lesson.body.lesson.durationMinutes, listed.durationMinutes);
    assert.equal(lesson.body.lesson.chapter, listed.chapter);
    if (fixtures.serviceId === "academie") {
      assert.equal(typeof lesson.body.lesson.chapter, "string");
    } else {
      assert.equal(lesson.body.lesson.chapter, null);
    }
  });

  it("n'expose les routes classes que sur l'Académie", async () => {
    const grades = await api("/api/grades");
    if (fixtures.serviceId === "academie") {
      assert.equal(grades.status, 200);
      return;
    }
    assert.equal(grades.status, 404);
  });

  it("expose les stats publiques du catalogue", async () => {
    const result = await api("/api/stats");
    assert.equal(result.status, 200);
    assert.ok(result.body.courses >= fixtures.minCourses);
    assert.ok(result.body.grades >= fixtures.minGrades);
    assert.ok(result.body.lessons >= 3);
    assert.ok(result.body.quizzes >= 2);
    if (fixtures.serviceId === "academie") {
      assert.equal(result.body.grades, 7);
    }
  });

  it("marque une leçon terminée pour un élève connecté", async () => {
    const session = await loginAs(fixtures.studentEmail, fixtures.password);
    const course = await api(`/api/courses/${fixtures.courseSlug}`, { token: session.token });
    const lessonId = course.body.lessons[0].id;

    const complete = await api(`/api/lessons/${lessonId}/complete`, {
      method: "POST",
      token: session.token,
    });
    assert.equal(complete.status, 200);
    assert.equal(complete.body.completed, true);
    assert.ok(complete.body.courseProgress.completedLessons >= 1);

    const refreshed = await api(`/api/courses/${fixtures.courseSlug}`, { token: session.token });
    const updated = refreshed.body.lessons.find((lesson) => lesson.id === lessonId);
    assert.equal(updated.completed, true);
  });
});
