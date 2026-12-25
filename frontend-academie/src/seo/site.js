export const SITE_NAME = "L'Académie";
export const SITE_SLOGAN = "Toujours prêt à relever des défis et à coder le futur";
export const SITE_DESCRIPTION =
  "Toujours prêt à relever des défis et à coder le futur. L'Académie : révisions de la 6e à la Terminale, programme camerounais, leçons et quiz par classe.";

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
  if (!title || title === SITE_NAME) return `${SITE_NAME} — Toujours prêt à coder le futur`;
  return `${title} · ${SITE_NAME}`;
}
