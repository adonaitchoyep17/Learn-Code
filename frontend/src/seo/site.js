export const SITE_NAME = "Learn & Code";
export const SITE_SLOGAN = "Toujours prêt à relever des défis et à coder le futur";
export const SITE_DESCRIPTION =
  "Toujours prêt à relever des défis et à coder le futur. Learn & Code : cours de programmation en français, leçons, quiz et suivi de progression.";

export function siteUrl() {
  const env = import.meta.env || {};
  const raw = env.VITE_SITE_URL || "https://learn-code.example";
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
