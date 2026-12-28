export const SITE_NAME = "L'Académie";
export const SITE_SLOGAN = "La réussite au bout des doigts";
export const SITE_DESCRIPTION =
  "La réussite au bout des doigts. L'Académie : révisions de la 6e à la Terminale, programme camerounais, leçons et quiz par classe.";

export function siteUrl() {
  const env = import.meta.env || {};
  const raw = env.VITE_SITE_URL || "https://academie.learn-code.example";
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}${normalized === "/" ? "/" : normalized}`;
}

export function pageTitle(title) {
  if (!title || title === SITE_NAME) return `${SITE_NAME} — ${SITE_SLOGAN}`;
  return `${title} · ${SITE_NAME}`;
}
