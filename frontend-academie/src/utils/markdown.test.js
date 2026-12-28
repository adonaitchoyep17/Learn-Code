import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { markdownToHtml } from "./markdown.js";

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
});
