import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { escapeJsonForHtml } from "../src/seo/escapeJson.js";
import { assertInlineScriptsAllowed } from "./inlineScripts.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

function siteUrl() {
  return (process.env.VITE_SITE_URL || "https://academie.learn-code.example").replace(/\/$/, "");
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
    throw new Error("Content-Security-Policy absente de frontend-academie/vercel.json.");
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
  let html = template.replace(/<title>[\s\S]*?<\/title>/, "<title>L'Académie</title>");
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?>/,
    '<meta name="description" content="Espace personnel de L\'Académie." />',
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
    `${headHtml}\n    <script type="application/json" id="academie-data">${payload}</script>\n  </head>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return html;
}

async function writeRoute(route, html) {
  const file = outFile(route);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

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
  const academyApi = await vite.ssrLoadModule("/src/api/academy.js");
  const { ACADEMY_LEVELS } = await vite.ssrLoadModule("/src/mocks/academy.js");
  const { getCatalog } = await vite.ssrLoadModule("/src/mocks/catalog.js");

  const template = await readFile(path.join(dist, "index.html"), "utf8");
  const csp = await readCsp();
  const themeHashes = assertInlineScriptsAllowed(template, csp, "index.html (gabarit Vite)");
  const themeHash = themeHashes[0];
  await writeFile(path.join(dist, "spa.html"), spaShell(template));
  const routes = ["/", "/connexion", "/inscription"];
  const sitemap = ["/"];

  const catalog = getCatalog();

  for (const level of ACADEMY_LEVELS) {
    routes.push(`/${level.slug}`);
    sitemap.push(`/${level.slug}`);
  }

  for (const course of catalog.academy) {
    const subjectSlug = course.subjectSlug;
    const levelSlug = course.grade;
    routes.push(`/${levelSlug}/${subjectSlug}`);
    sitemap.push(`/${levelSlug}/${subjectSlug}`);
    for (const lesson of course.lessons) {
      routes.push(`/${levelSlug}/${subjectSlug}/lecons/${lesson.id}`);
      sitemap.push(`/${levelSlug}/${subjectSlug}/lecons/${lesson.id}`);
      if (lesson.hasQuiz) {
        routes.push(`/${levelSlug}/${subjectSlug}/lecons/${lesson.id}/quiz`);
        sitemap.push(`/${levelSlug}/${subjectSlug}/lecons/${lesson.id}/quiz`);
      }
    }
  }

  async function preload(route) {
    cache.beginPrerenderCache();
    if (route === "/") {
      cache.setPrerenderData("academy", await academyApi.getAcademyOverview());
      return;
    }

    let match = route.match(/^\/([^/]+)$/);
    if (match && ACADEMY_LEVELS.some((level) => level.slug === match[1])) {
      cache.setPrerenderData(`academy-level:${match[1]}`, await academyApi.getAcademyLevel(match[1]));
      return;
    }
    match = route.match(/^\/([^/]+)\/([^/]+)\/lecons\/([^/]+)\/quiz$/);
    if (match) {
      cache.setPrerenderData(
        `academy-quiz:${match[1]}:${match[2]}:${match[3]}`,
        await academyApi.getAcademyQuiz(match[1], match[2], match[3]),
      );
      return;
    }
    match = route.match(/^\/([^/]+)\/([^/]+)\/lecons\/([^/]+)$/);
    if (match) {
      cache.setPrerenderData(
        `academy-lesson:${match[1]}:${match[2]}:${match[3]}`,
        await academyApi.getAcademyLesson(match[1], match[2], match[3]),
      );
      return;
    }
    match = route.match(/^\/([^/]+)\/([^/]+)$/);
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
