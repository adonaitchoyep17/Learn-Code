import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { netlifyCsp, readHostCsps, vercelCsp } from "./cspConfig.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("configuration Netlify Académie", () => {
  it("reprend la CSP Vercel, le proxy signé et les réécritures SPA sans fallback global", async () => {
    const toml = await readFile(path.join(root, "netlify.toml"), "utf8");
    const vercel = JSON.parse(await readFile(path.join(root, "vercel.json"), "utf8"));
    const csps = await readHostCsps(root);

    assert.equal(csps[0], csps[1]);
    assert.equal(netlifyCsp(toml), vercelCsp(vercel));
    assert.match(toml, /connect-src 'self'/);
    assert.doesNotMatch(toml, /from = "\/\*"/);
    assert.match(toml, /from = "\/api\/\*"/);
    assert.match(toml, /to = "https:\/\/academie-api\.vercel\.app\/api\/:splat"/);
    assert.match(toml, /signed = "NETLIFY_PROXY_SECRET"/);
    assert.match(toml, /force = true/);
    assert.doesNotMatch(toml, /NETLIFY_PROXY_SECRET\s*=/);

    const apiIndex = toml.indexOf('from = "/api/*"');
    const spaIndex = toml.indexOf('from = "/tableau-de-bord"');
    assert.ok(apiIndex >= 0 && spaIndex > apiIndex);

    for (const route of [
      "/tableau-de-bord",
      "/tableau-de-bord/",
      "/chat",
      "/chat/",
      "/admin/chat",
      "/admin/chat/",
      "/:level/:subject/lecons/:lessonId",
      "/:level/:subject/lecons/:lessonId/",
      "/:level/:subject/lecons/:lessonId/quiz",
      "/:level/:subject/lecons/:lessonId/quiz/",
      "/:level/:series/:subject/lecons/:lessonId",
      "/:level/:series/:subject/lecons/:lessonId/",
      "/:level/:series/:subject/lecons/:lessonId/quiz",
      "/:level/:series/:subject/lecons/:lessonId/quiz/",
    ]) {
      assert.match(toml, new RegExp(`from = "${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    }
    assert.match(toml, /to = "\/spa\.html"/);

    const redirects = await readFile(path.join(root, "public/_redirects"), "utf8");
    assert.equal(
      redirects.trim(),
      [
        "/:level/:series/:subject/lecons/:lessonId/quiz  /spa.html  200",
        "/:level/:series/:subject/lecons/:lessonId/quiz/  /spa.html  200",
        "/:level/:series/:subject/lecons/:lessonId  /spa.html  200",
        "/:level/:series/:subject/lecons/:lessonId/  /spa.html  200",
        "/chat  /spa.html  200",
        "/chat/  /spa.html  200",
        "/admin/chat  /spa.html  200",
        "/admin/chat/  /spa.html  200",
      ].join("\n"),
    );
  });
});
