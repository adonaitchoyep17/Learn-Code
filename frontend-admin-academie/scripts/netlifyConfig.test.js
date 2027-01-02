import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("configuration Netlify admin Académie", () => {
  it("garde une CSP stricte, le noindex et le proxy signé", async () => {
    const toml = await readFile(path.join(root, "netlify.toml"), "utf8");
    const html = await readFile(path.join(root, "index.html"), "utf8");

    assert.match(toml, /publish = "dist"/);
    assert.match(toml, /from = "\/api\/\*"/);
    assert.match(toml, /to = "https:\/\/academie-api\.vercel\.app\/api\/:splat"/);
    assert.match(toml, /signed = "NETLIFY_PROXY_SECRET"/);
    assert.match(toml, /force = true/);
    assert.doesNotMatch(toml, /NETLIFY_PROXY_SECRET\s*=/);
    assert.match(toml, /connect-src 'self'/);
    assert.doesNotMatch(toml, /connect-src 'self' http/);
    assert.match(toml, /X-Robots-Tag = "noindex, nofollow"/);
    assert.match(html, /noindex, nofollow/);

    const apiIndex = toml.indexOf('from = "/api/*"');
    const spaIndex = toml.indexOf('from = "/*"');
    assert.ok(apiIndex >= 0 && spaIndex > apiIndex);
  });
});
