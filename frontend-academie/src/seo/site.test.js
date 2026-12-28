import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pageTitle, SITE_DESCRIPTION, SITE_SLOGAN } from "./site.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SLOGAN = "La réussite au bout des doigts";

describe("slogan de L'Académie", () => {
  it("fige le slogan choisi par Adonai", () => {
    assert.equal(SITE_SLOGAN, SLOGAN);
    assert.match(SITE_DESCRIPTION, new RegExp(SLOGAN));
    assert.equal(pageTitle(), `L'Académie — ${SLOGAN}`);
  });

  it("n'utilise plus l'ancien slogan dans les sources publiques", async () => {
    const files = [
      "index.html",
      "src/seo/site.js",
      "src/pages/HomePage.jsx",
      "src/components/Footer.jsx",
      "src/pages/RegisterPage.jsx",
      "src/pages/LoginPage.jsx",
    ];
    for (const file of files) {
      const source = await readFile(path.join(root, file), "utf8");
      assert.equal(source.includes("Toujours prêt à relever des défis"), false, file);
      assert.equal(source.includes("coder le futur"), false, file);
    }
    const register = await readFile(path.join(root, "src/pages/RegisterPage.jsx"), "utf8");
    assert.match(register, /SITE_SLOGAN/);
  });
});
