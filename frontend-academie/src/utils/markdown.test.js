import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { markdownToHtml } from "./markdown.js";

const curriculumDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../backend/academie/seed/curriculum",
);

async function lessonContent(file, subjectSlug, title) {
  const pack = JSON.parse(await readFile(path.join(curriculumDir, file), "utf8"));
  const course = pack.courses.find((item) => item.subjectSlug === subjectSlug);
  const lesson = course.lessons.find((item) => item.title === title);
  return lesson.content;
}

describe("markdown et formules", () => {
  it("rend une formule inline et une formule en bloc", () => {
    const html = markdownToHtml("Soit $a \\in \\mathbb{N}$.\n\n$$a = bq + r$$");
    assert.match(html, /katex/);
    assert.match(html, /mathbb/);
    assert.doesNotMatch(html, /\$a/);
  });

  it("échappe le HTML brut autour d'une formule", () => {
    const html = markdownToHtml("<script>alert(1)</script> et $x$");
    assert.match(html, /&lt;script&gt;/);
    assert.doesNotMatch(html, /<script>/);
  });

  it("rend le chiffrement de César et une leçon de maths de Première C", async () => {
    const cesar = await lessonContent(
      "terminale-ti-pack.json",
      "reseaux-internet-et-securite-informatique",
      "Chiffrement de César",
    );
    assert.match(cesar, /\\bmod/);
    const cesarHtml = markdownToHtml(cesar);
    assert.match(cesarHtml, /katex/);
    assert.doesNotMatch(cesarHtml, /katex-error/);
    assert.match(cesarHtml, /mod/);

    const maths = await lessonContent(
      "premiere-c-pack.json",
      "mathematiques",
      "Équations et inéquations de degré deux dans ℝ",
    );
    const mathsHtml = markdownToHtml(maths);
    assert.match(mathsHtml, /katex/);
    assert.doesNotMatch(mathsHtml, /katex-error/);

    const matrices = await lessonContent(
      "premiere-c-pack.json",
      "mathematiques",
      "30 Matrices et applications linéaires",
    );
    const matricesHtml = markdownToHtml(matrices);
    assert.match(matricesHtml, /katex/);
    assert.doesNotMatch(matricesHtml, /katex-error/);

    const mathsD = await lessonContent(
      "premiere-d-pack.json",
      "mathematiques",
      "Équations et inéquations de degré deux dans ℝ",
    );
    const mathsDHtml = markdownToHtml(mathsD);
    assert.match(mathsDHtml, /katex/);
    assert.doesNotMatch(mathsDHtml, /katex-error/);
  });
});
