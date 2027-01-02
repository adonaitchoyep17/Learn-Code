import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classFond, mappedSubjectFonds, subjectFamily, subjectFond } from "./fonds.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const fondsDir = path.join(root, "public/fonds");

function catalogSubjectSlugs() {
  const catalog = JSON.parse(readFileSync(path.join(root, "src/seo/curriculum.json"), "utf8"));
  const slugs = new Set();
  for (const grade of catalog.grades) {
    for (const subject of grade.subjects || []) slugs.add(subject.slug);
    for (const series of grade.series || []) {
      for (const subject of series.subjects || []) slugs.add(subject.slug);
    }
  }
  return [...slugs];
}

function fondFile(url) {
  assert.match(url, /^\/fonds\/[a-z0-9-]+\.webp$/);
  return path.join(fondsDir, path.basename(url));
}

describe("fonds illustrés", () => {
  it("associe chaque classe à son fond", () => {
    assert.equal(classFond("3e"), "/fonds/classe-3e.webp");
    assert.equal(classFond("2nde"), "/fonds/classe-2nde.webp");
    assert.equal(classFond("terminale"), "/fonds/classe-terminale.webp");
  });

  it("regroupe les matières par famille", () => {
    assert.equal(subjectFamily("mathematiques", "Mathématiques"), "maths");
    assert.equal(subjectFamily("physique", "Physique"), "physique-chimie");
    assert.equal(subjectFamily("chimie", "Chimie"), "physique-chimie");
    assert.equal(subjectFamily("pct", "PCT"), "physique-chimie");
    assert.equal(subjectFamily("technologie-et-fabrication-mecanique", "Technologie"), "physique-chimie");
    assert.equal(subjectFamily("svteehb", "SVTEEHB"), "svt");
    assert.equal(subjectFamily("informatique-tic", "Informatique TIC"), "informatique");
    assert.equal(subjectFamily("literature-awareness", "Literature awareness"), "francais");
    assert.equal(subjectFamily("anglais", "Anglais"), "anglais");
    assert.equal(subjectFamily("histoire", "Histoire"), null);
  });

  it("lit d'abord la table des matières, puis la famille, puis la classe", () => {
    assert.equal(subjectFond("histoire", "Histoire", "3e"), "/fonds/matiere-histoire.webp");
    assert.equal(subjectFond("latin", "Latin", "2nde"), "/fonds/matiere-latin.webp");
    assert.equal(subjectFond("informatique-tic", "Informatique TIC", "3e"), "/fonds/matiere-informatique-tic.webp");
    assert.equal(subjectFond("physique", "Physique", "1ere"), "/fonds/matiere-physique-chimie.webp");
    assert.equal(subjectFond("sciences", "Sciences", "2nde"), "/fonds/matiere-svt.webp");
    assert.equal(subjectFond("citizenship-education", "Citizenship Education", "3e"), "/fonds/matiere-ecm.webp");
    assert.equal(subjectFond("manual-labour-handicraft", "Manual Labour", "3e"), "/fonds/matiere-travail-manuel-artisanat.webp");
    assert.equal(subjectFond("biologie", "Biologie", "3e"), "/fonds/matiere-svt.webp");
    assert.equal(subjectFond("matiere-inconnue", "Matière inconnue", "3e"), "/fonds/classe-3e.webp");
    assert.equal(subjectFond("matiere-inconnue", "Matière inconnue", null), null);
  });

  it("pointe chaque matière du catalogue vers un fichier présent", () => {
    const table = mappedSubjectFonds();
    const slugs = catalogSubjectSlugs();
    assert.equal(slugs.length, 53);
    for (const slug of slugs) {
      const url = subjectFond(slug, "", "3e");
      assert.equal(url, table[slug], slug);
      assert.equal(existsSync(fondFile(url)), true, `${slug} -> ${url}`);
    }
    for (const url of new Set(Object.values(table))) {
      assert.equal(existsSync(fondFile(url)), true, url);
    }
  });
});
