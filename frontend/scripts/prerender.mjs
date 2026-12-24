import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

function siteUrl() {
  return (process.env.VITE_SITE_URL || "https://learn-code.example").replace(/\/$/, "");
}

function outFile(route) {
  if (route === "/") return path.join(dist, "index.html");
  return path.join(dist, route.replace(/^\//, ""), "index.html");
}

function inject(template, appHtml, headHtml, data) {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, "");
  html = html.replace(/<meta\s+name="description"[\s\S]*?>/, "");
  html = html.replace(/<meta\s+property="og:[^"]+"[\s\S]*?>/g, "");
  html = html.replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?>/g, "");
  const payload = JSON.stringify(data).replaceAll("<", "\\u003c");
  html = html.replace("</head>", `${headHtml}\n    <script>window.__LC_DATA__=${payload};</script>\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return html;
}

async function writeRoute(route, html) {
  const file = outFile(route);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const { render } = await vite.ssrLoadModule("/src/entry-server.jsx");
  const { renderHead } = await vite.ssrLoadModule("/src/seo/renderHead.js");
  const cache = await vite.ssrLoadModule("/src/ssr/cache.js");
  const { listCourses, getCourse, getLesson, getQuiz } = await vite.ssrLoadModule("/src/api/courses.js");
  const academyApi = await vite.ssrLoadModule("/src/api/academy.js");
  const { getSiteStats } = await vite.ssrLoadModule("/src/api/stats.js");
  const { COURSES } = await vite.ssrLoadModule("/src/mocks/courses.js");
  const { ACADEMY_LEVELS, getAcademySubjectData } = await vite.ssrLoadModule("/src/mocks/academy.js");

  const template = await readFile(path.join(dist, "index.html"), "utf8");
  const routes = ["/", "/cours", "/academie", "/connexion", "/inscription"];
  const sitemap = ["/", "/cours", "/academie"];

  for (const course of COURSES) {
    routes.push(`/cours/${course.slug}`);
    sitemap.push(`/cours/${course.slug}`);
    for (const lesson of course.lessons) {
      routes.push(`/cours/${course.slug}/lecons/${lesson.slug}`);
      sitemap.push(`/cours/${course.slug}/lecons/${lesson.slug}`);
    }
    for (const quiz of course.quizzes) {
      routes.push(`/cours/${course.slug}/quiz/${quiz.slug}`);
      sitemap.push(`/cours/${course.slug}/quiz/${quiz.slug}`);
    }
  }

  for (const level of ACADEMY_LEVELS) {
    routes.push(`/academie/${level.slug}`);
    sitemap.push(`/academie/${level.slug}`);
    for (const subjectSlug of [
      "mathematiques",
      "physique-chimie",
      "svt",
      "informatique",
      "francais",
      "anglais",
    ]) {
      const subject = getAcademySubjectData(level.slug, subjectSlug);
      routes.push(`/academie/${level.slug}/${subjectSlug}`);
      sitemap.push(`/academie/${level.slug}/${subjectSlug}`);
      for (const lesson of subject.lessons) {
        routes.push(`/academie/${level.slug}/${subjectSlug}/lecons/${lesson.slug}`);
        sitemap.push(`/academie/${level.slug}/${subjectSlug}/lecons/${lesson.slug}`);
      }
      for (const quiz of subject.quizzes) {
        routes.push(`/academie/${level.slug}/${subjectSlug}/quiz/${quiz.slug}`);
        sitemap.push(`/academie/${level.slug}/${subjectSlug}/quiz/${quiz.slug}`);
      }
    }
  }

  async function preload(route) {
    cache.beginPrerenderCache();
    if (route === "/") {
      cache.setPrerenderData("stats", await getSiteStats());
      cache.setPrerenderData("home-courses", await listCourses({ page: 1, limit: 3 }));
      cache.setPrerenderData("academy", await academyApi.getAcademyOverview());
      return;
    }
    if (route === "/cours") {
      cache.setPrerenderData("catalog", await listCourses({ page: 1, limit: 12 }));
      return;
    }
    if (route === "/academie") {
      cache.setPrerenderData("academy", await academyApi.getAcademyOverview());
      return;
    }

    let match = route.match(/^\/cours\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(`course:${match[1]}`, await getCourse(match[1]));
      return;
    }
    match = route.match(/^\/cours\/([^/]+)\/lecons\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(`lesson:${match[1]}:${match[2]}`, await getLesson(match[1], match[2]));
      return;
    }
    match = route.match(/^\/cours\/([^/]+)\/quiz\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(`quiz:${match[1]}:${match[2]}`, await getQuiz(match[1], match[2]));
      return;
    }
    match = route.match(/^\/academie\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(`academy-level:${match[1]}`, await academyApi.getAcademyLevel(match[1]));
      return;
    }
    match = route.match(/^\/academie\/([^/]+)\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(
        `academy-subject:${match[1]}:${match[2]}`,
        await academyApi.getAcademySubject(match[1], match[2]),
      );
      return;
    }
    match = route.match(/^\/academie\/([^/]+)\/([^/]+)\/lecons\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(
        `academy-lesson:${match[1]}:${match[2]}:${match[3]}`,
        await academyApi.getAcademyLesson(match[1], match[2], match[3]),
      );
      return;
    }
    match = route.match(/^\/academie\/([^/]+)\/([^/]+)\/quiz\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(
        `academy-quiz:${match[1]}:${match[2]}:${match[3]}`,
        await academyApi.getAcademyQuiz(match[1], match[2], match[3]),
      );
    }
  }

  for (const route of routes) {
    await preload(route);
    const { html, seo } = render(route);
    const data = cache.snapshotPrerenderCache();
    cache.endPrerenderCache();
    if (!seo?.title) {
      throw new Error(`Métadonnées manquantes pour ${route}`);
    }
    if (!html.includes("<h1")) {
      throw new Error(`Contenu h1 manquant pour ${route}`);
    }
    await writeRoute(route, inject(template, html, renderHead(seo), data));
  }

  const base = siteUrl();
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((route) => `  <url><loc>${base}${route === "/" ? "/" : route}</loc></url>`).join("\n")}
</urlset>
`;
  await writeFile(path.join(dist, "sitemap.xml"), sitemapXml);
  await writeFile(
    path.join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\nDisallow: /tableau-de-bord\nDisallow: /connexion\nDisallow: /inscription\nSitemap: ${base}/sitemap.xml\n`,
  );

  console.log(`Prérendu de ${routes.length} pages, sitemap et robots.txt générés.`);
} finally {
  await vite.close();
}
