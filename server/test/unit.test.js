import { test } from "node:test";
import assert from "node:assert/strict";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "t".repeat(48);
process.env.DATABASE_URL = "postgres://learncode:test@127.0.0.1:5432/learncode_test";
process.env.CLIENT_ORIGIN = "http://localhost:5173";
process.env.LOG_REQUESTS = "false";

const { parseCourse } = await import("../src/courses.js");
const { readCookie, serializeCookie } = await import("../src/cookies.js");
const { emailOk, clean } = await import("../src/http.js");

test("parseCourse accepte un cours valide", () => {
  const out = parseCourse({
    slug: "intro-web",
    title: "Intro web",
    category: "Web",
    level: "Débutant",
    weeks: 4,
    description: "Bases HTML",
    hue: 200,
    image: "/images/web.jpg",
    modules: [{ title: "HTML", description: "Bases", resources: [{ title: "MDN", url: "https://developer.mozilla.org/" }] }],
  });
  assert.equal(out.error, undefined);
  assert.equal(out.data.slug, "intro-web");
  assert.equal(out.data.modules[0].resources[0].url, "https://developer.mozilla.org/");
});

test("parseCourse refuse un slug, une URL et un chemin image dangereux", () => {
  assert.equal(parseCourse({ slug: "NO PE", title: "A", category: "B", level: "Débutant", weeks: 2, description: "x", hue: 1 }).error.includes("slug"), true);
  const badUrl = parseCourse({
    slug: "ok-slug", title: "A", category: "B", level: "Débutant", weeks: 2, description: "x", hue: 1,
    modules: [{ title: "M", resources: [{ title: "X", url: "javascript:alert(1)" }] }],
  });
  assert.match(badUrl.error, /Ressource/);
  const badImg = parseCourse({
    slug: "ok-slug", title: "A", category: "B", level: "Débutant", weeks: 2, description: "x", hue: 1, image: "/../secret",
  });
  assert.match(badImg.error, /Image/);
});

test("cookies et validation e-mail", () => {
  const header = serializeCookie("lc_session", "abc.def", { maxAgeMs: 1000, secure: true, sameSite: "lax" });
  assert.match(header, /HttpOnly/);
  assert.match(header, /Secure/);
  assert.equal(readCookie({ headers: { cookie: "lc_session=abc.def; other=1" } }, "lc_session"), "abc.def");
  assert.equal(emailOk("eleve@exemple.com"), true);
  assert.equal(emailOk("pas-un-email"), false);
  assert.equal(clean("  Ada  ", 10), "Ada");
  assert.equal(clean("", 10), null);
});
