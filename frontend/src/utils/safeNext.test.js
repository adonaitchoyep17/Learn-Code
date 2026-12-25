import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./safeNext.js";

describe("safeNext", () => {
  it("accepte un chemin interne", () => {
    assert.equal(safeNext("/tableau-de-bord"), "/tableau-de-bord");
    assert.equal(safeNext("/cours/html-css-debuter"), "/cours/html-css-debuter");
    assert.equal(safeNext("/cours/html-css-debuter?x=1"), "/cours/html-css-debuter?x=1");
  });

  it("refuse les redirections ouvertes", () => {
    assert.equal(safeNext("https://evil.example"), "/tableau-de-bord");
    assert.equal(safeNext("//evil.example"), "/tableau-de-bord");
    assert.equal(safeNext("/\\evil.example"), "/tableau-de-bord");
    assert.equal(safeNext("/\\example.com"), "/tableau-de-bord");
    assert.equal(safeNext("/\\/evil.example"), "/tableau-de-bord");
    assert.equal(safeNext("\\evil.example"), "/tableau-de-bord");
    assert.equal(safeNext("/\tevil"), "/tableau-de-bord");
    assert.equal(safeNext("/%2f%2fevil.example"), "/tableau-de-bord");
    assert.equal(safeNext("//example.com"), "/tableau-de-bord");
    assert.equal(safeNext("https://example.com/piege"), "/tableau-de-bord");
    assert.equal(safeNext("javascript:alert(1)"), "/tableau-de-bord");
  });

  it("retombe sur le défaut si la valeur est absente", () => {
    assert.equal(safeNext(null), "/tableau-de-bord");
    assert.equal(safeNext(undefined), "/tableau-de-bord");
    assert.equal(safeNext(""), "/tableau-de-bord");
    assert.equal(safeNext("/connexion", "/accueil"), "/connexion");
  });
});
