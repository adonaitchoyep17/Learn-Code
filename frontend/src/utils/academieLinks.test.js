import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_ACADEMIE_URL,
  academieHref,
  academieRedirectUrl,
  mapLearnCodeAcademiePath,
  normalizeAcademieBase,
} from "./academieLinks.js";

describe("normalizeAcademieBase", () => {
  it("utilise l'URL Netlify par défaut", () => {
    assert.equal(DEFAULT_ACADEMIE_URL, "https://learn-code-academie.netlify.app");
    assert.equal(normalizeAcademieBase(""), DEFAULT_ACADEMIE_URL);
    assert.equal(normalizeAcademieBase(undefined), DEFAULT_ACADEMIE_URL);
  });

  it("retire le slash final", () => {
    assert.equal(
      normalizeAcademieBase("https://learn-code-academie.netlify.app/"),
      "https://learn-code-academie.netlify.app",
    );
  });
});

describe("academieHref", () => {
  it("compose l'accueil et les pages profondes", () => {
    const base = "https://learn-code-academie.netlify.app";
    assert.equal(academieHref(base), "https://learn-code-academie.netlify.app/");
    assert.equal(academieHref(base, "/"), "https://learn-code-academie.netlify.app/");
    assert.equal(academieHref(base, "/6e"), "https://learn-code-academie.netlify.app/6e");
    assert.equal(
      academieHref(base, "/inscription"),
      "https://learn-code-academie.netlify.app/inscription",
    );
  });
});

describe("mapLearnCodeAcademiePath", () => {
  it("envoie l'accueil Académie intégré vers l'accueil du site dédié", () => {
    assert.equal(mapLearnCodeAcademiePath("/academie"), "/");
    assert.equal(mapLearnCodeAcademiePath("/academie/"), "/");
  });

  it("conserve les classes, matières, leçons et quiz équivalents", () => {
    assert.equal(mapLearnCodeAcademiePath("/academie/6e"), "/6e");
    assert.equal(mapLearnCodeAcademiePath("/academie/1ere"), "/1ere");
    assert.equal(mapLearnCodeAcademiePath("/academie/terminale"), "/terminale");
    assert.equal(mapLearnCodeAcademiePath("/academie/6e/mathematiques"), "/6e/mathematiques");
    assert.equal(
      mapLearnCodeAcademiePath("/academie/6e/physique-chimie"),
      "/6e/physique-chimie",
    );
    assert.equal(
      mapLearnCodeAcademiePath("/academie/6e/mathematiques/lecons/6e-mathematiques-nombres-1"),
      "/6e/mathematiques/lecons/6e-mathematiques-nombres-1",
    );
    assert.equal(
      mapLearnCodeAcademiePath("/academie/6e/mathematiques/lecons/6e-mathematiques-proportion-2/quiz"),
      "/6e/mathematiques/lecons/6e-mathematiques-proportion-2/quiz",
    );
  });

  it("conserve les pages compte équivalentes", () => {
    assert.equal(mapLearnCodeAcademiePath("/academie/inscription"), "/inscription");
    assert.equal(mapLearnCodeAcademiePath("/academie/connexion"), "/connexion");
  });

  it("conserve les chemins Académie avec série", () => {
    assert.equal(mapLearnCodeAcademiePath("/academie/1ere/c"), "/1ere/c");
    assert.equal(mapLearnCodeAcademiePath("/academie/1ere/c/mathematiques"), "/1ere/c/mathematiques");
  });

  it("retombe sur l'accueil si aucune page équivalente n'existe", () => {
    assert.equal(mapLearnCodeAcademiePath("/academie/inconnu"), "/");
    assert.equal(mapLearnCodeAcademiePath("/academie/6e/mathematiques/autre"), "/");
    assert.equal(mapLearnCodeAcademiePath("/academie/6e/mathematiques/lecons"), "/");
    assert.equal(mapLearnCodeAcademiePath("/cours"), "/");
    assert.equal(mapLearnCodeAcademiePath(null), "/");
  });
});

describe("academieRedirectUrl", () => {
  it("préfixe le chemin mappé avec l'URL configurable", () => {
    assert.equal(
      academieRedirectUrl("https://learn-code-academie.netlify.app", "/academie/3e"),
      "https://learn-code-academie.netlify.app/3e",
    );
    assert.equal(
      academieRedirectUrl("https://exemple.test/", "/academie/inconnu"),
      "https://exemple.test/",
    );
  });
});
