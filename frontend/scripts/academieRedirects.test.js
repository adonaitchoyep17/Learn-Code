import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_ACADEMIE_URL = "https://learn-code-academie.netlify.app";

describe("redirections Vercel vers L'Académie", () => {
  it("envoie les anciennes routes /academie vers le site Netlify", async () => {
    const vercel = JSON.parse(await readFile(path.join(root, "vercel.json"), "utf8"));
    const redirects = vercel.redirects || [];
    assert.ok(redirects.length > 0);

    const bySource = Object.fromEntries(redirects.map((rule) => [rule.source, rule]));
    assert.equal(bySource["/academie"].destination, `${DEFAULT_ACADEMIE_URL}/`);
    assert.equal(bySource["/academie/6e/:path*"], undefined);
    assert.equal(
      bySource["/academie/:level(6e|5e|4e|3e|2nde|1ere|terminale)"].destination,
      `${DEFAULT_ACADEMIE_URL}/:level`,
    );
    assert.equal(
      bySource["/academie/:level(6e|5e|4e|3e|2nde|1ere|terminale)/:path*"].destination,
      `${DEFAULT_ACADEMIE_URL}/:level/:path*`,
    );
    assert.equal(bySource["/academie/:path*"].destination, `${DEFAULT_ACADEMIE_URL}/`);
    assert.equal(bySource["/academie/inscription"].destination, `${DEFAULT_ACADEMIE_URL}/inscription`);

    for (const rule of redirects) {
      assert.equal(rule.permanent, true);
      assert.match(rule.destination, /^https:\/\/learn-code-academie\.netlify\.app/);
    }
  });

  it("ne laisse aucun lien interne /academie dans les pages Learn & Code", async () => {
    const files = [
      "src/components/Header.jsx",
      "src/components/Footer.jsx",
      "src/pages/HomePage.jsx",
      "src/pages/RegisterPage.jsx",
      "src/pages/LoginPage.jsx",
      "src/pages/CatalogPage.jsx",
      "src/pages/DashboardPage.jsx",
    ];
    for (const file of files) {
      const source = await readFile(path.join(root, file), "utf8");
      assert.equal(source.includes('to="/academie'), false, file);
      assert.equal(source.includes('href="/academie'), false, file);
      assert.equal(source.includes("academie.learn-code.example"), false, file);
    }
  });
});
