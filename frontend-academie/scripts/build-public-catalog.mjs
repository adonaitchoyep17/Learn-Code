import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const programme = JSON.parse(
  await readFile(path.resolve(root, "../backend/academie/seed/curriculum/programme.json"), "utf8"),
);
const packFiles = [
  "terminale-c-pack.json",
  "terminale-d-pack.json",
  "terminale-e-pack.json",
  "terminale-ti-pack.json",
  "premiere-c-pack.json",
  "premiere-d-pack.json",
  "premiere-e-pack.json",
  "premiere-ti-pack.json",
  "seconde-a-pack.json",
  "seconde-abi-pack.json",
  "seconde-ac-pack.json",
  "seconde-c-pack.json",
  "seconde-e-pack.json",
  "seconde-sh-pack.json",
  "seconde-ti-pack.json",
  "5e-pack.json",
  "6e-pack.json",
  "4e-pack.json",
  "3e-pack.json",
];
const packs = await Promise.all(
  packFiles.map(async (file) =>
    JSON.parse(
      await readFile(path.resolve(root, `../backend/academie/seed/curriculum/${file}`), "utf8"),
    ),
  ),
);

const ready = new Set(
  packs.flatMap((pack) =>
    pack.courses.map((course) => `${pack.grade}:${pack.series || ""}:${course.subjectSlug}`),
  ),
);

function subjectsOf(list, grade, series) {
  return (list || []).map((subject) => ({
    slug: subject.slug,
    title: subject.title,
    optional: Boolean(subject.optional),
    referenceStructure: Boolean(subject.referenceStructure),
    contentReady: ready.has(`${grade}:${series || ""}:${subject.slug}`),
    lessonCount: (subject.chapters || []).reduce((sum, chapter) => sum + (chapter.lessons || []).length, 0),
    chapters: (subject.chapters || []).map((chapter) => ({
      title: chapter.title,
      term: chapter.term ?? null,
      lessons: (chapter.lessons || []).map((lesson) => (typeof lesson === "string" ? lesson : lesson.title)),
    })),
  }));
}

const catalog = {
  session: programme.session,
  grades: programme.grades.map((grade) => ({
    slug: grade.slug,
    label: grade.label,
    cycle: grade.cycle,
    exam: grade.exam || null,
    subjects: grade.subjects ? subjectsOf(grade.subjects, grade.slug, null) : [],
    series: (grade.series || []).map((series) => ({
      slug: series.slug,
      label: series.label,
      name: series.name,
      subjects: subjectsOf(series.subjects, grade.slug, series.slug),
    })),
  })),
};

await writeFile(path.join(root, "src/seo/curriculum.json"), `${JSON.stringify(catalog)}\n`);
console.log(`Catalogue public : ${catalog.grades.length} classes.`);
