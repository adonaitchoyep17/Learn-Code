import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { escapeJsonForHtml } from "../src/seo/escapeJson.js";
import { assertInlineScriptsAllowed } from "./inlineScripts.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

function siteUrl() {
  return (process.env.VITE_SITE_URL || "https://learn-code.example").replace(/\/$/, "");
}

function outFile(route) {
  if (route === "/") return path.join(dist, "index.html");
  return path.join(dist, route.replace(/^\//, ""), "index.html");
}

async function readCsp() {
  const vercel = JSON.parse(await readFile(path.join(root, "vercel.json"), "utf8"));
  const csp = vercel.headers
    ?.flatMap((entry) => entry.headers || [])
    .find((header) => header.key === "Content-Security-Policy")?.value;
  if (!csp) {
    throw new Error("Content-Security-Policy absente de frontend/vercel.json.");
  }
  return csp;
}

async function listHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listHtmlFiles(full)));
    } else if (entry.name.endsWith(".html")) {
      files.push(full);
    }
  }
  return files;
}

async function assertDistInlineScripts(csp) {
  const files = await listHtmlFiles(dist);
  const hashes = new Set();
  for (const file of files) {
    const html = await readFile(file, "utf8");
    const found = assertInlineScriptsAllowed(html, csp, path.relative(dist, file));
    found.forEach((hash) => hashes.add(hash));
  }
  return [...hashes];
}

function spaShell(template) {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, "<title>Learn & Code</title>");
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?>/,
    '<meta name="description" content="Espace personnel Learn & Code." />',
  );
  if (!html.includes('name="robots"')) {
    html = html.replace("</head>", '    <meta name="robots" content="noindex, nofollow" />\n  </head>');
  }
  return html;
}

function inject(template, appHtml, headHtml, data) {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, "");
  html = html.replace(/<meta\s+name="description"[\s\S]*?>/, "");
  html = html.replace(/<meta\s+property="og:[^"]+"[\s\S]*?>/g, "");
  html = html.replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?>/g, "");
  const payload = escapeJsonForHtml(data);
  html = html.replace(
    "</head>",
    `${headHtml}\n    <script type="application/json" id="lc-data">${payload}</script>\n  </head>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return html;
}

async function writeRoute(route, html) {
  const file = outFile(route);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

// Le pré-rendu s'appuie sur les mocks / le catalogue local si l'API n'est pas joignable.
process.env.VITE_USE_MOCKS = process.env.VITE_USE_MOCKS || "true";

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
  const { listCourses, getCourse, getLesson, getLessonQuiz } = await vite.ssrLoadModule(
    "/src/api/courses.js",
  );
  const academyApi = await vite.ssrLoadModule("/src/api/academy.js");
  const { getSiteStats } = await vite.ssrLoadModule("/src/api/stats.js");
  const { getCatalog } = await vite.ssrLoadModule("/src/mocks/catalog.js");
  const { ACADEMY_LEVELS } = await vite.ssrLoadModule("/src/mocks/academy.js");

  const template = await readFile(path.join(dist, "index.html"), "utf8");
  const csp = await readCsp();
  const themeHashes = assertInlineScriptsAllowed(template, csp, "index.html (gabarit Vite)");
  const themeHash = themeHashes[0];
  await writeFile(path.join(dist, "spa.html"), spaShell(template));
  const routes = ["/", "/cours", "/academie", "/connexion", "/inscription"];
  const sitemap = ["/", "/cours", "/academie"];

  const catalog = getCatalog();

  for (const course of catalog.programming) {
    routes.push(`/cours/${course.slug}`);
    sitemap.push(`/cours/${course.slug}`);
    for (const lesson of course.lessons) {
      routes.push(`/cours/${course.slug}/lecons/${lesson.id}`);
      sitemap.push(`/cours/${course.slug}/lecons/${lesson.id}`);
      if (lesson.hasQuiz) {
        routes.push(`/cours/${course.slug}/lecons/${lesson.id}/quiz`);
        sitemap.push(`/cours/${course.slug}/lecons/${lesson.id}/quiz`);
      }
    }
  }

  for (const level of ACADEMY_LEVELS) {
    routes.push(`/academie/${level.slug}`);
    sitemap.push(`/academie/${level.slug}`);
  }

  for (const course of catalog.academy) {
    const subjectSlug = course.subjectSlug;
    const levelSlug = course.grade;
    routes.push(`/academie/${levelSlug}/${subjectSlug}`);
    sitemap.push(`/academie/${levelSlug}/${subjectSlug}`);
    for (const lesson of course.lessons) {
      routes.push(`/academie/${levelSlug}/${subjectSlug}/lecons/${lesson.id}`);
      sitemap.push(`/academie/${levelSlug}/${subjectSlug}/lecons/${lesson.id}`);
      if (lesson.hasQuiz) {
        routes.push(`/academie/${levelSlug}/${subjectSlug}/lecons/${lesson.id}/quiz`);
        sitemap.push(`/academie/${levelSlug}/${subjectSlug}/lecons/${lesson.id}/quiz`);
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
    match = route.match(/^\/cours\/([^/]+)\/lecons\/([^/]+)\/quiz$/);
    if (match) {
      cache.setPrerenderData(`lesson:${match[1]}:${match[2]}`, await getLesson(match[2]));
      cache.setPrerenderData(`quiz:${match[1]}:${match[2]}`, await getLessonQuiz(match[2]));
      return;
    }
    match = route.match(/^\/cours\/([^/]+)\/lecons\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(`lesson:${match[1]}:${match[2]}`, await getLesson(match[2]));
      return;
    }
    match = route.match(/^\/academie\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(`academy-level:${match[1]}`, await academyApi.getAcademyLevel(match[1]));
      return;
    }
    match = route.match(/^\/academie\/([^/]+)\/([^/]+)\/lecons\/([^/]+)\/quiz$/);
    if (match) {
      cache.setPrerenderData(
        `academy-quiz:${match[1]}:${match[2]}:${match[3]}`,
        await academyApi.getAcademyQuiz(match[1], match[2], match[3]),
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
    match = route.match(/^\/academie\/([^/]+)\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(
        `academy-subject:${match[1]}:${match[2]}`,
        await academyApi.getAcademySubject(match[1], match[2]),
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

  {
    const notFoundPath = "/cette-page-nexiste-pas";
    const { html, seo } = render(notFoundPath);
    if (!seo?.title || !html.includes("<h1")) {
      throw new Error("Pré-rendu 404 incomplet.");
    }
    await writeFile(path.join(dist, "404.html"), inject(template, html, renderHead(seo), {}));
  }

  const verifiedHashes = await assertDistInlineScripts(csp);
  if (!verifiedHashes.includes(themeHash)) {
    throw new Error("Le hash du script de thème a changé pendant le pré-rendu.");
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

  console.log(`Prérendu de ${routes.length} pages, spa.html, 404.html, sitemap et robots.txt générés.`);
  console.log(`Hash CSP du script de thème : ${themeHash}`);
} finally {
  await vite.close();
}
