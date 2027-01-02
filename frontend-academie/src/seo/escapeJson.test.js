import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { escapeJsonForHtml } from "./escapeJson.js";
import { renderHead } from "./renderHead.js";

describe("escapeJsonForHtml", () => {
  it("échappe < > & et les séparateurs de ligne", () => {
    const encoded = escapeJsonForHtml({
      title: "Piège </script><script>alert(1)</script>",
      amp: "a&b",
      line: "a\u2028b\u2029c",
    });
    assert.equal(encoded.includes("</script>"), false);
    assert.equal(encoded.includes("<"), false);
    assert.equal(encoded.includes(">"), false);
    assert.equal(encoded.includes("&"), false);
    assert.equal(encoded.includes("\u2028"), false);
    assert.equal(encoded.includes("\u2029"), false);
    assert.match(encoded, /\\u003c\/script\\u003e/);
    assert.match(encoded, /\\u0026/);
    assert.match(encoded, /\\u2028/);
    assert.match(encoded, /\\u2029/);
    assert.deepEqual(JSON.parse(encoded), {
      title: "Piège </script><script>alert(1)</script>",
      amp: "a&b",
      line: "a\u2028b\u2029c",
    });
  });
});

describe("renderHead JSON-LD", () => {
  it("n'injecte pas de balise script si le titre contient </script>", () => {
    const html = renderHead({
      title: "Cours",
      description: "Desc",
      path: "/cours/demo",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Course",
          name: "Titre </script><script>alert(1)</script>",
        },
      ],
    });
    assert.equal(html.includes("</script><script>"), false);
    assert.equal(html.includes("<script>alert(1)</script>"), false);
    assert.match(html, /\\u003c\/script\\u003e/);
    const match = html.match(
      /<script type="application\/ld\+json" data-academie-jsonld="0">([\s\S]*?)<\/script>/,
    );
    assert.ok(match);
    assert.equal(JSON.parse(match[1]).name, "Titre </script><script>alert(1)</script>");
  });

  it("précharge le fond illustré du bandeau", () => {
    const html = renderHead({
      title: "3e",
      description: "Classe",
      path: "/3e",
      preload: "/fonds/classe-3e.webp",
    });
    assert.match(html, /<link rel="preload" as="image" href="\/fonds\/classe-3e\.webp" \/>/);
  });
});
