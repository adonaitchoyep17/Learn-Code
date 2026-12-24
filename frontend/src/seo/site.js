export const SITE_NAME = "Learn & Code";

export function siteUrl() {
  const raw = import.meta.env.VITE_SITE_URL || "https://learn-code.example";
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}${normalized === "/" ? "/" : normalized}`;
}

export function pageTitle(title) {
  if (!title || title === SITE_NAME) return `${SITE_NAME} — programmation et Académie`;
  return `${title} · ${SITE_NAME}`;
}
