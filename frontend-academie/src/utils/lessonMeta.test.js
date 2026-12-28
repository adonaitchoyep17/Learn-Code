import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lessonMeta } from "./lessonMeta.js";

describe("lessonMeta", () => {
  it("affiche chapitre et durée quand ils sont présents", () => {
    assert.equal(
      lessonMeta({ chapter: "Nombres et calculs", durationMinutes: 20 }),
      "Nombres et calculs · 20 min",
    );
  });

  it("masque les champs absents ou nuls", () => {
    assert.equal(lessonMeta({ chapter: null, durationMinutes: 20 }), "20 min");
    assert.equal(lessonMeta({ chapter: "Nombres et calculs" }), "Nombres et calculs");
    assert.equal(lessonMeta({ chapter: null, durationMinutes: null }), "");
    assert.equal(lessonMeta({}), "");
  });
});
