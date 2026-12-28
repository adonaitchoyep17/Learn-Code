import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { safeHref, safeLocalImage } from "./safeUrl.js";

describe("safeHref", () => {
  it("accepte un chemin interne ou https", () => {
    assert.equal(safeHref("/3e/mathematiques"), "/3e/mathematiques");
    assert.equal(safeHref("https://learn-code.example/cours"), "https://learn-code.example/cours");
  });

  it("refuse les schémas dangereux et les URL ambiguës", () => {
    assert.equal(safeHref("javascript:alert(1)"), null);
    assert.equal(safeHref("http://example.com"), null);
    assert.equal(safeHref("//evil.example"), null);
    assert.equal(safeHref("\\3e"), null);
  });

  it("refuse les caractères de contrôle", () => {
    assert.equal(safeHref("/3e/\u0000mathematiques"), null);
    assert.equal(safeHref("https://learn-code.example/\n"), null);
    assert.equal(safeHref("/3e/\u007f"), null);
  });
});

describe("safeLocalImage", () => {
  it("n'accepte qu'un fichier sous /covers/", () => {
    assert.equal(safeLocalImage("/covers/mathematiques.webp"), "/covers/mathematiques.webp");
    assert.equal(safeLocalImage("/logo.svg"), null);
    assert.equal(safeLocalImage("/covers/../logo.svg"), null);
    assert.equal(safeLocalImage("https://cdn.example/x.webp"), null);
    assert.equal(safeLocalImage("//cdn.example/x.webp"), null);
  });

  it("refuse les caractères de contrôle", () => {
    assert.equal(safeLocalImage("/covers/mathematiques.webp\u0000"), null);
    assert.equal(safeLocalImage("/covers/\nanglais.webp"), null);
  });
});
