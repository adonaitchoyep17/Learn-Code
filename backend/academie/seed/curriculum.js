import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

const programme = JSON.parse(readFileSync(path.join(dir, "curriculum/programme.json"), "utf8"));
const PACKS = {
  terminale: {
    c: JSON.parse(readFileSync(path.join(dir, "curriculum/terminale-c-pack.json"), "utf8")),
    d: JSON.parse(readFileSync(path.join(dir, "curriculum/terminale-d-pack.json"), "utf8")),
    e: JSON.parse(readFileSync(path.join(dir, "curriculum/terminale-e-pack.json"), "utf8")),
    ti: JSON.parse(readFileSync(path.join(dir, "curriculum/terminale-ti-pack.json"), "utf8")),
  },
  "1ere": {
    c: JSON.parse(readFileSync(path.join(dir, "curriculum/premiere-c-pack.json"), "utf8")),
    d: JSON.parse(readFileSync(path.join(dir, "curriculum/premiere-d-pack.json"), "utf8")),
    e: JSON.parse(readFileSync(path.join(dir, "curriculum/premiere-e-pack.json"), "utf8")),
    ti: JSON.parse(readFileSync(path.join(dir, "curriculum/premiere-ti-pack.json"), "utf8")),
  },
  "2nde": {
    a: JSON.parse(readFileSync(path.join(dir, "curriculum/seconde-a-pack.json"), "utf8")),
    abi: JSON.parse(readFileSync(path.join(dir, "curriculum/seconde-abi-pack.json"), "utf8")),
    ac: JSON.parse(readFileSync(path.join(dir, "curriculum/seconde-ac-pack.json"), "utf8")),
    c: JSON.parse(readFileSync(path.join(dir, "curriculum/seconde-c-pack.json"), "utf8")),
    e: JSON.parse(readFileSync(path.join(dir, "curriculum/seconde-e-pack.json"), "utf8")),
    sh: JSON.parse(readFileSync(path.join(dir, "curriculum/seconde-sh-pack.json"), "utf8")),
    ti: JSON.parse(readFileSync(path.join(dir, "curriculum/seconde-ti-pack.json"), "utf8")),
  },
  "5e": JSON.parse(readFileSync(path.join(dir, "curriculum/5e-pack.json"), "utf8")),
  "6e": JSON.parse(readFileSync(path.join(dir, "curriculum/6e-pack.json"), "utf8")),
  "4e": JSON.parse(readFileSync(path.join(dir, "curriculum/4e-pack.json"), "utf8")),
  "3e": JSON.parse(readFileSync(path.join(dir, "curriculum/3e-pack.json"), "utf8")),
};

const EXISTING_COVERS = new Set([
  "/covers/anglais.webp",
  "/covers/francais.webp",
  "/covers/informatique.webp",
  "/covers/mathematiques.webp",
  "/covers/physique-chimie.webp",
  "/covers/svt.webp",
]);

const COVER_BY_SUBJECT = {
  mathematiques: "/covers/mathematiques.webp",
  physique: "/covers/physique-chimie.webp",
  chimie: "/covers/physique-chimie.webp",
  pct: "/covers/physique-chimie.webp",
  sciences: "/covers/physique-chimie.webp",
  "physique-chimie": "/covers/physique-chimie.webp",
  "construction-mecanique": "/covers/physique-chimie.webp",
  "mecanique-appliquee": "/covers/physique-chimie.webp",
  "technologie-et-fabrication-mecanique": "/covers/physique-chimie.webp",
  svt: "/covers/svt.webp",
  svteehb: "/covers/svt.webp",
  "travail-manuel-production-animale": "/covers/svt.webp",
  "travail-manuel-production-vegetale": "/covers/svt.webp",
  informatique: "/covers/informatique.webp",
  "informatique-tic": "/covers/informatique.webp",
  "informatique-fondamentale": "/covers/informatique.webp",
  programmation: "/covers/informatique.webp",
  "systeme-d-information": "/covers/informatique.webp",
  "algorithmique-et-programmation": "/covers/informatique.webp",
  "maintenance-et-multimedia": "/covers/informatique.webp",
  "cultures-nationales": "/covers/francais.webp",
  "reseaux-internet-et-securite-informatique": "/covers/informatique.webp",
  "automatismes-et-electrotechnique": "/covers/informatique.webp",
  francais: "/covers/francais.webp",
  philosophie: "/covers/francais.webp",
  histoire: "/covers/francais.webp",
  geographie: "/covers/francais.webp",
  ecm: "/covers/francais.webp",
  "orientation-conseil": "/covers/francais.webp",
  "travail-manuel-artisanat": "/covers/francais.webp",
  anglais: "/covers/anglais.webp",
};

function coverFor(subjectSlug, packImage) {
  if (packImage && EXISTING_COVERS.has(packImage)) return packImage;
  return COVER_BY_SUBJECT[subjectSlug] || "/covers/francais.webp";
}

const SERIES_GRADES = new Set(["2nde", "1ere", "terminale"]);

const REFERENCE_STRUCTURE_SUBJECTS = new Set([
  "construction-mecanique",
  "mecanique-appliquee",
  "technologie-et-fabrication-mecanique",
  "automatismes-et-electrotechnique",
]);

function isReferenceStructure(grade, series, subjectSlug) {
  return (grade === "terminale" || grade === "1ere") && series === "e" && REFERENCE_STRUCTURE_SUBJECTS.has(subjectSlug);
}

function referenceDescription(description, grade) {
  const exam = grade === "1ere" ? "Probatoire" : "Baccalauréat";
  const note = `Structure de référence, non officielle : le découpage suit les épreuves du ${exam} E publiées par l'Office du Bac, et les chapitres suivent les annales. Aucun référentiel officiel MINESEC n'est disponible.`;
  const cleaned = String(description || "")
    .replace(/\s*\(programme officiel[^)]*\)\.?\s*$/i, "")
    .trim();
  const sentence = /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
  return `${sentence} ${note}`.trim();
}

export function seriesRequired(grade) {
  return SERIES_GRADES.has(grade);
}

export function listProgrammeGrades() {
  return programme.grades;
}

export function findProgrammeGrade(slug) {
  return programme.grades.find((grade) => grade.slug === slug) || null;
}

export function findProgrammeSeries(gradeSlug, seriesSlug) {
  const grade = findProgrammeGrade(gradeSlug);
  return grade?.series?.find((series) => series.slug === seriesSlug) || null;
}

function outlineFromSubject(subject) {
  return (subject.chapters || []).map((chapter) => ({
    title: chapter.title,
    term: chapter.term ?? null,
    lessons: (chapter.lessons || []).map((lesson) =>
      typeof lesson === "string" ? lesson : lesson.title,
    ),
  }));
}

function lessonCount(outline) {
  return outline.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
}

function packCourse(grade, series, subjectSlug) {
  const gradePacks = PACKS[grade];
  if (!gradePacks) return null;
  const pack = series ? gradePacks[series] : gradePacks;
  if (!pack?.courses) return null;
  return pack.courses.find((course) => course.subjectSlug === subjectSlug) || null;
}

function courseSlug(grade, series, subjectSlug) {
  return series ? `${grade}-${series}-${subjectSlug}` : `${grade}-${subjectSlug}`;
}

function buildCourse(grade, series, subject) {
  const ready = packCourse(grade.slug, series?.slug || null, subject.slug);
  const outline = outlineFromSubject(subject);
  const slug = courseSlug(grade.slug, series?.slug || null, subject.slug);
  const title = series
    ? `${subject.title} — ${grade.label} ${series.label}`
    : `${subject.title} — ${grade.label}`;

  if (ready) {
    return {
      slug,
      title: ready.title || title,
      description: isReferenceStructure(grade.slug, series?.slug || null, subject.slug)
        ? referenceDescription(ready.description, grade.slug)
        : ready.description,
      level: ready.level || "avance",
      imageUrl: coverFor(subject.slug, ready.imageUrl),
      track: "academie",
      grade: grade.slug,
      series: series?.slug || null,
      subject: subject.slug,
      language: null,
      durationMinutes: ready.durationMinutes,
      optional: Boolean(subject.optional),
      contentReady: true,
      referenceStructure: isReferenceStructure(grade.slug, series?.slug || null, subject.slug),
      outline,
      lessons: ready.lessons.map((lesson, index, all) => ({
        title: lesson.title,
        chapter: lesson.chapter || null,
        term: lesson.term ?? null,
        durationMinutes: lesson.durationMinutes || 0,
        content: lesson.content,
        quiz:
          index === all.length - 1 && ready.quiz
            ? {
                title: ready.quiz.title,
                questions: ready.quiz.questions.map((question) => ({
                  text: question.text,
                  explanation: question.explanation,
                  choices: question.choices,
                })),
              }
            : null,
      })),
    };
  }

  return {
    slug,
    title,
    description: `${subject.title} — programme officiel MINESEC ${programme.session}. Les leçons rédigées seront bientôt disponibles.`,
    level: grade.cycle === "second-cycle" ? "avance" : "intermediaire",
    imageUrl: coverFor(subject.slug),
    track: "academie",
    grade: grade.slug,
    series: series?.slug || null,
    subject: subject.slug,
    language: null,
    durationMinutes: 0,
    optional: Boolean(subject.optional),
    contentReady: false,
    referenceStructure: isReferenceStructure(grade.slug, series?.slug || null, subject.slug),
    outline,
    lessons: [],
    lessonCount: lessonCount(outline),
  };
}

export function buildAcademyCourses() {
  const courses = [];
  for (const grade of programme.grades) {
    if (grade.subjects) {
      for (const subject of grade.subjects) {
        courses.push(buildCourse(grade, null, subject));
      }
    }
    for (const series of grade.series || []) {
      for (const subject of series.subjects || []) {
        courses.push(buildCourse(grade, series, subject));
      }
    }
  }
  return courses;
}

export function programmeMeta() {
  return {
    source: programme.source,
    session: programme.session,
  };
}
