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

  it("liste les classes avec examen et cycles du programme camerounais", async () => {
    const result = await api("/api/grades");
    assert.equal(result.status, 200);
    assert.equal(result.body.data.length, 7);
    const troisieme = result.body.data.find((grade) => grade.slug === "3e");
    assert.equal(troisieme.exam, "BEPC");
    assert.equal(troisieme.cycleLabel, "Premier cycle");
    const premiere = result.body.data.find((grade) => grade.slug === "1ere");
    assert.equal(premiere.exam, "Probatoire");
    const terminale = result.body.data.find((grade) => grade.slug === "terminale");
    assert.equal(terminale.exam, "Baccalauréat");
    assert.equal(terminale.cycleLabel, "Second cycle");
    assert.doesNotMatch(terminale.description, /Année de détermination|épreuves anticipées/);
  });

  it("publie les leçons de 6e sans série", async () => {
    const grades = await api("/api/grades");
    const sixieme = grades.body.data.find((grade) => grade.slug === "6e");
    assert.equal(sixieme.cycle, "college");
    assert.equal(sixieme.cycleLabel, "Premier cycle");
    assert.equal(sixieme.exam, null);

    const series = await api("/api/grades/6e/series");
    assert.equal(series.status, 404);

    const subjects = await api("/api/grades/6e/subjects");
    assert.equal(subjects.status, 200);
    assert.equal(subjects.body.data.length, 22);
    assert.equal(subjects.body.data.filter((subject) => subject.contentReady).length, 22);

    const maths = subjects.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "6e-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 75);
    assert.match(maths.imageUrl, /^\/covers\/[a-z0-9-]+\.webp$/);

    const course = await api("/api/courses/6e-mathematiques");
    assert.equal(course.body.course.series, null);
    assert.equal(course.body.lessons.length, 75);
    const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
    assert.equal(lesson.body.lesson.courseSlug, "6e-mathematiques");
  });

  it("publie les leçons de 5e sans série", async () => {
    const series = await api("/api/grades/5e/series");
    assert.equal(series.status, 404);

    const subjects = await api("/api/grades/5e/subjects");
    assert.equal(subjects.status, 200);
    assert.equal(subjects.body.data.length, 22);
    assert.equal(subjects.body.data.filter((subject) => subject.contentReady).length, 22);

    const maths = subjects.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "5e-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 54);
    assert.match(maths.imageUrl, /^\/covers\/[a-z0-9-]+\.webp$/);

    const course = await api("/api/courses/5e-mathematiques");
    assert.equal(course.status, 200);
    assert.equal(course.body.course.series, null);
    assert.equal(course.body.course.contentReady, true);
    assert.equal(course.body.lessons.length, 54);
    assert.match(course.body.course.imageUrl, /^\/covers\/(anglais|francais|informatique|mathematiques|physique-chimie|svt)\.webp$/);

    const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
    assert.equal(lesson.status, 200);
    assert.equal(lesson.body.lesson.courseSlug, "5e-mathematiques");
    assert.ok(lesson.body.lesson.content.length > 40);

    const optional = subjects.body.data.find((subject) => subject.slug === "latin");
    assert.equal(optional.optional, true);
    assert.equal(optional.contentReady, true);
  });

  it("publie les leçons de 4e et laisse les options sans contenu", async () => {
    const grades = await api("/api/grades");
    const quatrieme = grades.body.data.find((grade) => grade.slug === "4e");
    assert.equal(quatrieme.exam, null);
    assert.equal(quatrieme.cycle, "college");

    const series = await api("/api/grades/4e/series");
    assert.equal(series.status, 404);

    const result = await api("/api/grades/4e/subjects");
    assert.equal(result.status, 200);
    assert.equal(result.body.data.length, 29);
    assert.equal(result.body.data.filter((subject) => subject.contentReady).length, 12);

    const maths = result.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "4e-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 48);
    assert.match(maths.imageUrl, /^\/covers\/[a-z0-9-]+\.webp$/);

    const course = await api("/api/courses/4e-mathematiques");
    assert.equal(course.status, 200);
    assert.equal(course.body.course.series, null);
    assert.equal(course.body.course.contentReady, true);
    assert.equal(course.body.lessons.length, 48);
    const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
    assert.equal(lesson.body.lesson.courseSlug, "4e-mathematiques");
    assert.ok(lesson.body.lesson.content.length > 40);
    const quizLesson = course.body.lessons.find((entry) => entry.hasQuiz);
    const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`);
    assert.equal(quiz.status, 200);
    assert.equal(quiz.body.quiz.questions.length, 10);
    assert.equal(quiz.body.quiz.questions[0].choices.length, 4);

    const option = result.body.data.find((subject) => subject.slug === "latin");
    assert.equal(option.optional, true);
    assert.equal(option.contentReady, false);
    const optionCourse = await api("/api/courses/4e-latin");
    assert.equal(optionCourse.body.course.contentReady, false);
    assert.equal(optionCourse.body.lessons.length, 0);
    assert.ok(optionCourse.body.course.outline.length > 0);
  });

  it("publie les leçons de 3e et laisse les options sans contenu", async () => {
    const grades = await api("/api/grades");
    const troisieme = grades.body.data.find((grade) => grade.slug === "3e");
    assert.equal(troisieme.exam, "BEPC");
    assert.equal(troisieme.cycle, "college");

    const series = await api("/api/grades/3e/series");
    assert.equal(series.status, 404);

    const result = await api("/api/grades/3e/subjects");
    assert.equal(result.status, 200);
    assert.equal(result.body.data.length, 28);
    assert.equal(result.body.data.filter((subject) => subject.contentReady).length, 12);

    const maths = result.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "3e-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 49);
    assert.match(maths.imageUrl, /^\/covers\/[a-z0-9-]+\.webp$/);

    const course = await api("/api/courses/3e-mathematiques");
    assert.equal(course.status, 200);
    assert.equal(course.body.course.series, null);
    assert.equal(course.body.course.contentReady, true);
    assert.equal(course.body.lessons.length, 49);
    const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
    assert.equal(lesson.body.lesson.courseSlug, "3e-mathematiques");

    const option = result.body.data.find((subject) => subject.slug === "latin");
    assert.equal(option.optional, true);
    assert.equal(option.contentReady, false);
    const optionCourse = await api("/api/courses/3e-latin");
    assert.equal(optionCourse.body.course.contentReady, false);
    assert.equal(optionCourse.body.lessons.length, 0);
    assert.ok(optionCourse.body.course.outline.length > 0);
  });

  it("liste les séries de Terminale puis les matières de la série C", async () => {
    const series = await api("/api/grades/terminale/series");
    assert.equal(series.status, 200);
    assert.deepEqual(
      series.body.data.map((item) => item.slug),
      ["a", "abi", "ac", "c", "d", "e", "sh", "ti"],
    );
    const subjects = await api("/api/grades/terminale/series/c/subjects");
    assert.equal(subjects.status, 200);
    const maths = subjects.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "terminale-c-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 61);

    const course = await api("/api/courses/terminale-c-mathematiques");
    assert.equal(course.body.lessons.length, 61);
    assert.equal(course.body.lessons[0].chapter != null, true);
    const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
    assert.match(lesson.body.lesson.content, /\$/);
    const quizLesson = course.body.lessons.find((item) => item.hasQuiz);
    const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`);
    assert.equal(quiz.status, 200);
    assert.ok(quiz.body.quiz.questions.length >= 1);
    assert.equal(quiz.body.quiz.questions[0].choices[0].correct, undefined);
  });

  it("publie les leçons rédigées des Secondes", async () => {
    const grades = await api("/api/grades");
    const seconde = grades.body.data.find((grade) => grade.slug === "2nde");
    assert.equal(seconde.exam, null);
    assert.equal(seconde.cycleLabel, "Second cycle");

    const series = await api("/api/grades/2nde/series");
    assert.equal(series.status, 200);
    assert.equal(series.body.data.some((item) => item.slug === "d"), false);

    const cases = [
      { series: "c", ready: 10, subject: "mathematiques", slug: "2nde-c-mathematiques", lessons: 39, option: "travail-manuel-artisanat" },
      { series: "e", ready: 7, subject: "mathematiques", slug: "2nde-e-mathematiques", lessons: 39, option: null },
      { series: "ti", ready: 3, subject: "anglais", slug: "2nde-ti-anglais", lessons: 59, option: "travail-manuel-artisanat" },
      { series: "sh", ready: 11, subject: "mathematiques", slug: "2nde-sh-mathematiques", lessons: 23, option: "langues-nationales" },
      { series: "a", ready: 12, subject: "mathematiques", slug: "2nde-a-mathematiques", lessons: 23, option: "allemand" },
      { series: "abi", ready: 11, subject: "literature-awareness", slug: "2nde-abi-literature-awareness", lessons: 24, option: "allemand" },
      { series: "ac", ready: 10, subject: "histoire-du-cinema", slug: "2nde-ac-histoire-du-cinema", lessons: 20, option: "langues-nationales" },
    ];

    for (const item of cases) {
      const subjects = await api(`/api/grades/2nde/series/${item.series}/subjects`);
      assert.equal(subjects.status, 200);
      assert.equal(subjects.body.data.filter((subject) => subject.contentReady).length, item.ready);

      const card = subjects.body.data.find((subject) => subject.slug === item.subject);
      assert.equal(card.courseSlug, item.slug);
      assert.equal(card.contentReady, true);
      assert.equal(card.lessonCount, item.lessons);
      assert.match(card.imageUrl, /^\/covers\/[a-z0-9-]+\.webp$/);

      const course = await api(`/api/courses/${item.slug}`);
      assert.equal(course.status, 200);
      assert.equal(course.body.course.grade, "2nde");
      assert.equal(course.body.course.series, item.series);
      assert.equal(course.body.course.contentReady, true);
      assert.equal(course.body.lessons.length, item.lessons);
      const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
      assert.equal(lesson.status, 200);
      assert.equal(lesson.body.lesson.courseSlug, item.slug);
      assert.ok(lesson.body.lesson.content.length > 40);
      const quizLesson = course.body.lessons.find((entry) => entry.hasQuiz);
      const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`);
      assert.equal(quiz.status, 200);
      assert.equal(quiz.body.quiz.questions.length, 10);
      assert.equal(quiz.body.quiz.questions[0].choices.length, 4);
      assert.equal(quiz.body.quiz.questions[0].choices[0].correct, undefined);

      if (item.option) {
        const manual = subjects.body.data.find((subject) => subject.slug === item.option);
        assert.equal(manual.contentReady, false);
        assert.equal(manual.optional, true);
        const manualCourse = await api(`/api/courses/2nde-${item.series}-${item.option}`);
        assert.equal(manualCourse.body.course.contentReady, false);
        assert.equal(manualCourse.body.lessons.length, 0);
        assert.ok(manualCourse.body.course.outline.length > 0);
      }
    }
  });

  it("publie les leçons rédigées de la Première C", async () => {
    const grades = await api("/api/grades");
    const premiere = grades.body.data.find((grade) => grade.slug === "1ere");
    assert.equal(premiere.exam, "Probatoire");

    const subjects = await api("/api/grades/1ere/series/c/subjects");
    assert.equal(subjects.status, 200);
    const ready = subjects.body.data.filter((subject) => subject.contentReady);
    assert.equal(ready.length, 11);
    const maths = subjects.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "1ere-c-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 78);

    const course = await api("/api/courses/1ere-c-mathematiques");
    assert.equal(course.status, 200);
    assert.equal(course.body.course.contentReady, true);
    assert.equal(course.body.lessons.length, 78);
    const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
    assert.match(lesson.body.lesson.content, /\$/);
    const quizLesson = course.body.lessons.find((item) => item.hasQuiz);
    const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`);
    assert.equal(quiz.status, 200);
    assert.equal(quiz.body.quiz.questions[0].choices.length, 4);

    const manual = subjects.body.data.find((subject) => subject.slug === "travail-manuel-artisanat");
    assert.equal(manual.contentReady, false);
    assert.equal(manual.optional, true);
  });

  it("publie les leçons rédigées de la Première D", async () => {
    const subjects = await api("/api/grades/1ere/series/d/subjects");
    assert.equal(subjects.status, 200);
    const ready = subjects.body.data.filter((subject) => subject.contentReady);
    assert.equal(ready.length, 11);
    const maths = subjects.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "1ere-d-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 46);

    const course = await api("/api/courses/1ere-d-mathematiques");
    assert.equal(course.status, 200);
    assert.equal(course.body.lessons.length, 46);
    const quizLesson = course.body.lessons.find((item) => item.hasQuiz);
    const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`);
    assert.equal(quiz.status, 200);
    assert.equal(quiz.body.quiz.questions[0].choices.length, 4);

    const manual = subjects.body.data.find((subject) => subject.slug === "travail-manuel-artisanat");
    assert.equal(manual.contentReady, false);
    assert.equal(manual.optional, true);
  });

  it("publie les leçons rédigées de la Première TI", async () => {
    const subjects = await api("/api/grades/1ere/series/ti/subjects");
    assert.equal(subjects.status, 200);
    assert.equal(subjects.body.data.filter((subject) => subject.contentReady).length, 14);
    const maths = subjects.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "1ere-ti-mathematiques");
    assert.equal(maths.contentReady, true);
    assert.equal(maths.lessonCount, 33);

    const histoire = subjects.body.data.find((subject) => subject.slug === "histoire");
    assert.equal(histoire.contentReady, true);
    assert.equal(histoire.imageUrl, "/covers/francais.webp");

    const course = await api("/api/courses/1ere-ti-histoire");
    assert.equal(course.body.course.imageUrl, "/covers/francais.webp");
    assert.equal(course.body.lessons.length > 0, true);

    const manual = subjects.body.data.find((subject) => subject.slug === "travail-manuel-artisanat");
    assert.equal(manual.contentReady, false);
  });

  it("publie les leçons rédigées de la Première E", async () => {
    const subjects = await api("/api/grades/1ere/series/e/subjects");
    assert.equal(subjects.status, 200);
    assert.equal(subjects.body.data.filter((subject) => subject.contentReady).length, 12);
    const maths = subjects.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(maths.courseSlug, "1ere-e-mathematiques");
    assert.equal(maths.lessonCount, 79);

    for (const slug of [
      "construction-mecanique",
      "mecanique-appliquee",
      "technologie-et-fabrication-mecanique",
      "automatismes-et-electrotechnique",
    ]) {
      const card = subjects.body.data.find((subject) => subject.slug === slug);
      assert.equal(card.contentReady, true);
      assert.equal(card.referenceStructure, true);
      assert.match(card.description, /Structure de référence, non officielle/);
    }

    const manual = subjects.body.data.find((subject) => subject.slug === "travail-manuel-artisanat");
    assert.equal(manual.contentReady, false);
  });

  it("publie les leçons rédigées des Terminales D, E et TI", async () => {
    const cases = [
      { series: "d", subject: "svteehb", slug: "terminale-d-svteehb" },
      { series: "e", subject: "construction-mecanique", slug: "terminale-e-construction-mecanique" },
      { series: "ti", subject: "programmation", slug: "terminale-ti-programmation" },
    ];

    for (const item of cases) {
      const subjects = await api(`/api/grades/terminale/series/${item.series}/subjects`);
      assert.equal(subjects.status, 200);
      const card = subjects.body.data.find((subject) => subject.slug === item.subject);
      assert.equal(card.contentReady, true);
      assert.ok(card.lessonCount > 0);

      const course = await api(`/api/courses/${item.slug}`);
      assert.equal(course.status, 200);
      assert.equal(course.body.course.contentReady, true);
      assert.equal(course.body.lessons.length, card.lessonCount);
      assert.equal(course.body.lessons[0].chapter != null, true);
      const lesson = await api(`/api/lessons/${course.body.lessons[0].id}`);
      assert.ok(lesson.body.lesson.content.length > 40);
      const quizLesson = course.body.lessons.find((entry) => entry.hasQuiz);
      const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`);
      assert.equal(quiz.status, 200);
      assert.equal(quiz.body.quiz.questions[0].choices.length, 4);
      assert.equal(quiz.body.quiz.questions[0].choices[0].correct, undefined);
    }

    const serieE = await api("/api/grades/terminale/series/e/subjects");
    const specialties = [
      "construction-mecanique",
      "mecanique-appliquee",
      "technologie-et-fabrication-mecanique",
      "automatismes-et-electrotechnique",
    ];
    for (const slug of specialties) {
      const card = serieE.body.data.find((subject) => subject.slug === slug);
      assert.ok(card, slug);
      assert.equal(card.contentReady, true);
      assert.equal(card.referenceStructure, true);
      assert.match(card.description, /Structure de référence, non officielle/);
      assert.doesNotMatch(card.description, /programme officiel/i);
      assert.match(card.imageUrl, /^\/covers\/(physique-chimie|informatique)\.webp$/);
      const detail = await api(`/api/courses/terminale-e-${slug}`);
      assert.equal(detail.body.course.referenceStructure, true);
    }

    const mathsE = serieE.body.data.find((subject) => subject.slug === "mathematiques");
    assert.equal(mathsE.referenceStructure, false);

    const manual = serieE.body.data.find((subject) => subject.slug === "travail-manuel-artisanat");
    assert.equal(manual.contentReady, false);
    assert.equal(manual.optional, true);
    assert.equal(manual.referenceStructure, false);

    const seconde = await api("/api/grades/2nde/series/c/subjects");
    assert.equal(
      seconde.body.data.some((subject) => specialties.includes(subject.slug)),
      false,
    );
  });

  it("refuse une série pour la 3e et la série D en 2nde", async () => {
    const college = await api("/api/grades/3e/series");
    assert.equal(college.status, 404);
    const secondeD = await api("/api/grades/2nde/series/d/subjects");
    assert.equal(secondeD.status, 404);
    const missingSeries = await api("/api/grades/terminale/subjects");
    assert.equal(missingSeries.status, 400);
  });

  it("exige la série à l'inscription en Terminale", async () => {
    const email = `serie-${Date.now()}@academie.learncode.cm`;
    const missing = await api("/api/auth/register", {
      method: "POST",
      body: { name: "Sans série", email, password: "Academie1!", grade: "terminale" },
    });
    assert.equal(missing.status, 400);

    const created = await api("/api/auth/register", {
      method: "POST",
      body: { name: "Avec série", email, password: "Academie1!", grade: "terminale", series: "c" },
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.user.series, "c");
  });

  it("agrège le tableau de bord de l'élève de Terminale C", async () => {
    const session = await loginAs("eleve@academie.learncode.cm", "Academie1!");
    const course = await api("/api/courses/terminale-c-mathematiques", { token: session.token });
    const lessonId = course.body.lessons[0].id;
    const lessonDetail = await api(`/api/lessons/${lessonId}`, { token: session.token });
    await api(`/api/lessons/${lessonId}/complete`, { method: "POST", token: session.token });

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
    assert.equal(dashboard.body.user.grade, "terminale");
    assert.equal(dashboard.body.user.series, "c");
    assert.ok(dashboard.body.overview.completedLessons >= 1);
    assert.ok(dashboard.body.subjects.length >= 11);
    assert.equal(dashboard.body.resume.lessonId, lessonId);
    assert.equal(dashboard.body.resume.courseSlug, "terminale-c-mathematiques");
    assert.equal(dashboard.body.resume.durationMinutes, lessonDetail.body.lesson.durationMinutes);
    assert.equal(typeof dashboard.body.resume.durationMinutes, "number");
    assert.ok(dashboard.body.recentQuizzes.length >= 1);
    assert.equal(dashboard.body.recentQuizzes[0].courseSlug, "terminale-c-mathematiques");
  });

  it("expose le chapitre, le trimestre et la durée de chaque leçon rédigée", async () => {
    const course = await api("/api/courses/terminale-c-mathematiques");
    assert.equal(course.status, 200);
    assert.equal(course.body.lessons.length, 61);

    for (const lesson of course.body.lessons) {
      assert.equal(typeof lesson.chapter, "string");
      assert.ok(lesson.chapter.length > 0);
      assert.equal(typeof lesson.durationMinutes, "number");
      assert.ok(lesson.durationMinutes > 0);

      const detail = await api(`/api/lessons/${lesson.id}`);
      assert.equal(detail.status, 200);
      assert.equal(detail.body.lesson.chapter, lesson.chapter);
      assert.equal(detail.body.lesson.term, lesson.term);
      assert.equal(detail.body.lesson.durationMinutes, lesson.durationMinutes);
    }
  });

  it("refuse le tableau de bord sans authentification", async () => {
    const result = await api("/api/me/dashboard");
    assert.equal(result.status, 401);
  });
});
