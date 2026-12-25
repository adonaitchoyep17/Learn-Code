import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  assertInlineScriptsAllowed,
  sha256CspHash,
} from "./inlineScripts.js";

const theme = `
      (function () {
        document.documentElement.setAttribute("data-theme", "day");
      })();
    `;

describe("assertInlineScriptsAllowed", () => {
  it("accepte le script de thème hashé et ignore JSON / JSON-LD", () => {
    const hash = sha256CspHash(theme);
    const html = `<script>${theme}</script>
      <script type="application/json" id="academie-data">{"ok":true}</script>
      <script type="application/ld+json">{"name":"x"}</script>
      <script type="module" src="/assets/index.js"></script>`;
    const hashes = assertInlineScriptsAllowed(
      html,
      `script-src 'self' '${hash}'`,
    );
    assert.deepEqual(hashes, [hash]);
  });

  it("échoue si un second script inline exécutable n'est pas hashé", () => {
    const hash = sha256CspHash(theme);
    const html = `<script>${theme}</script><script>alert(1)</script>`;
    assert.throws(
      () => assertInlineScriptsAllowed(html, `script-src 'self' '${hash}'`),
      /non autorisé/,
    );
  });
});
