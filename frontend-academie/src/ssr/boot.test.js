import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NOT_FOUND_HEADING } from "./boot.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

describe("boot.js détection du shell 404", () => {
  it("fige le texte exact utilisé pour détecter 404.html", () => {
    assert.equal(NOT_FOUND_HEADING, "Page introuvable");
  });

  it("NotFoundPage affiche exactement ce marqueur dans le h1", async () => {
    const source = await readFile(path.join(root, "src/pages/NotFoundPage.jsx"), "utf8");
    assert.match(source, /<h1>\{NOT_FOUND_HEADING\}<\/h1>/);
    assert.match(source, /from "\.\.\/ssr\/boot\.js"/);
  });
});
