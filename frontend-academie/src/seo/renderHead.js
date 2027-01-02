import { escapeJsonForHtml } from "./escapeJson.js";
import { absoluteUrl, pageTitle, SITE_DESCRIPTION, SITE_NAME } from "./site.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderHead(seo) {
  const title = pageTitle(seo?.title);
  const description = seo?.description || SITE_DESCRIPTION;
  const url = absoluteUrl(seo?.path || "/");
  const image = absoluteUrl(seo?.image || "/og-image.png");
  const robots = seo?.noindex ? "noindex, nofollow" : "index, follow";
  const jsonLd = (seo?.jsonLd || [])
    .map(
      (item, index) =>
        `<script type="application/ld+json" data-academie-jsonld="${index}">${escapeJsonForHtml(item)}</script>`,
    )
    .join("");

  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="${escapeHtml(seo?.type || "website")}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    ${seo?.preload ? `<link rel="preload" as="image" href="${escapeHtml(seo.preload)}" />` : ""}
    ${jsonLd}
  `;
}
