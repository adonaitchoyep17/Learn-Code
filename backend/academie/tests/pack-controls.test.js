import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const curriculumDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../seed/curriculum");

function formulas(text) {
  const found = [];
  const source = String(text || "");
  for (const match of source.matchAll(/\$\$([\s\S]+?)\$\$/g)) found.push(match[1]);
  for (const match of source.matchAll(/\$([^$\n]+?)\$/g)) found.push(match[1]);
  return found;
}

function controlIssue(text) {
  const source = String(text || "");
  for (let index = 0; index < source.length; index += 1) {
    const code = source.charCodeAt(index);
    if (code < 32 && source[index] !== "\n") {
      return `caractère de contrôle U+${code.toString(16).padStart(4, "0")}`;
    }
  }
  for (const formula of formulas(source)) {
    if (/[\t\r][A-Za-z]/.test(formula)) {
      return "tabulation ou retour chariot suivi d'une lettre dans une formule";
    }
  }
  return null;
}

function visitQuiz(quiz, where, issues) {
  if (!quiz) return;
  const fields = [quiz.title];
  for (const question of quiz.questions || []) {
    fields.push(question.text, question.explanation);
    for (const choice of question.choices || []) fields.push(choice.text);
  }
  for (const field of fields) {
    const issue = controlIssue(field);
    if (issue) issues.push(`${where}: ${issue}`);
  }
}

describe("contenus des packs", () => {
  it("refuse les caractères de contrôle dans les leçons et les quiz", async () => {
    const files = (await readdir(curriculumDir)).filter((file) => file.endsWith("-pack.json"));
    for (const required of ["premiere-c-pack.json", "premiere-d-pack.json", "premiere-e-pack.json", "premiere-ti-pack.json", "seconde-a-pack.json", "seconde-abi-pack.json", "seconde-ac-pack.json", "seconde-c-pack.json", "seconde-e-pack.json", "seconde-sh-pack.json", "seconde-ti-pack.json", "5e-pack.json", "6e-pack.json", "4e-pack.json", "3e-pack.json"]) {
      assert.ok(files.includes(required), required);
    }
    assert.ok(files.length >= 6);
    const issues = [];

    for (const file of files) {
      const pack = JSON.parse(await readFile(path.join(curriculumDir, file), "utf8"));
      for (const course of pack.courses || []) {
        for (const lesson of course.lessons || []) {
          const issue = controlIssue(lesson.content);
          if (issue) issues.push(`${file} ${course.subjectSlug} / ${lesson.title}: ${issue}`);
        }
        visitQuiz(course.quiz, `${file} ${course.subjectSlug} quiz`, issues);
      }
    }

    assert.deepEqual(issues, []);
  });
});
