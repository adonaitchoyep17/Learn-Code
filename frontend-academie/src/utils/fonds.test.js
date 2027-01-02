import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { classFond, subjectFamily, subjectFond } from "./fonds.js";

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

  it("reprend le fond de classe quand la matière n'en a pas", () => {
    assert.equal(subjectFond("svteehb", "SVTEEHB", "3e"), "/fonds/matiere-svt.webp");
    assert.equal(subjectFond("histoire", "Histoire", "3e"), "/fonds/classe-3e.webp");
    assert.equal(subjectFond("histoire", "Histoire", null), null);
  });
});
