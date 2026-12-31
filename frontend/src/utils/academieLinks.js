/** URL publique par défaut du site L'Académie (Netlify). */
export const DEFAULT_ACADEMIE_URL = "https://learn-code-academie.netlify.app";

export const ACADEMIE_GRADES = ["6e", "5e", "4e", "3e", "2nde", "1ere", "terminale"];

export const ACADEMIE_LEVELS = [
  { slug: "6e", label: "6e", name: "Sixième", cycleLabel: "Collège" },
  { slug: "5e", label: "5e", name: "Cinquième", cycleLabel: "Collège" },
  { slug: "4e", label: "4e", name: "Quatrième", cycleLabel: "Collège" },
  { slug: "3e", label: "3e", name: "Troisième", cycleLabel: "Collège" },
  { slug: "2nde", label: "2nde", name: "Seconde", cycleLabel: "Lycée" },
  { slug: "1ere", label: "1ère", name: "Première", cycleLabel: "Lycée" },
  { slug: "terminale", label: "Terminale", name: "Terminale", cycleLabel: "Lycée" },
];

const GRADE_SET = new Set(ACADEMIE_GRADES);
const SERIES_SET = new Set(["a", "abi", "ac", "c", "d", "e", "sh", "ti"]);
const ACCOUNT_PATHS = new Set(["inscription", "connexion", "tableau-de-bord"]);

/**
 * Normalise l'URL de base de L'Académie (sans slash final).
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeAcademieBase(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  const base = raw || DEFAULT_ACADEMIE_URL;
  return base.replace(/\/+$/, "");
}

/**
 * Construit une URL absolue vers L'Académie.
 * @param {string} base
 * @param {string} [path]
 * @returns {string}
 */
export function academieHref(base, path = "/") {
  const origin = normalizeAcademieBase(base);
  if (!path || path === "/") return `${origin}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${normalized}`;
}

function academyPathFromParts(parts) {
  if (parts.length === 0) return "/";
  if (parts.length === 1 && ACCOUNT_PATHS.has(parts[0])) return `/${parts[0]}`;
  if (!GRADE_SET.has(parts[0])) return "/";

  if (parts.length === 1) return `/${parts[0]}`;
  if (parts.length === 2) return `/${parts[0]}/${parts[1]}`;

  // Ancien schéma Learn & Code : /academie/:classe/:matiere/lecons/:id[/quiz]
  if (parts.length === 4 && parts[2] === "lecons") {
    return `/${parts[0]}/${parts[1]}/lecons/${parts[3]}`;
  }
  if (parts.length === 5 && parts[2] === "lecons" && parts[4] === "quiz") {
    return `/${parts[0]}/${parts[1]}/lecons/${parts[3]}/quiz`;
  }

  // Schéma Académie avec série : /:classe/:serie, /:classe/:serie/:matiere, leçons et quiz
  if (SERIES_SET.has(parts[1])) {
    if (parts.length === 3) return `/${parts[0]}/${parts[1]}/${parts[2]}`;
    if (parts.length === 5 && parts[3] === "lecons") {
      return `/${parts[0]}/${parts[1]}/${parts[2]}/lecons/${parts[4]}`;
    }
    if (parts.length === 6 && parts[3] === "lecons" && parts[5] === "quiz") {
      return `/${parts[0]}/${parts[1]}/${parts[2]}/lecons/${parts[4]}/quiz`;
    }
  }

  return "/";
}

/**
 * Convertit une ancienne route Learn & Code (/academie…) vers le chemin
 * équivalent sur le site L'Académie. Les chemins sans équivalent retombent
 * sur l'accueil de L'Académie.
 * @param {unknown} pathname
 * @returns {string}
 */
export function mapLearnCodeAcademiePath(pathname) {
  if (typeof pathname !== "string") return "/";
  const trimmed = pathname.trim();
  if (!trimmed.startsWith("/")) return "/";

  const withoutQuery = trimmed.split(/[?#]/, 1)[0];
  const clean = withoutQuery.replace(/\/+$/, "") || "/";
  if (clean === "/academie") return "/";
  if (!clean.startsWith("/academie/")) return "/";

  const parts = clean
    .slice("/academie/".length)
    .split("/")
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });

  return academyPathFromParts(parts);
}

/**
 * URL absolue de destination pour une ancienne route /academie….
 * @param {string} base
 * @param {unknown} pathname
 * @returns {string}
 */
export function academieRedirectUrl(base, pathname) {
  return academieHref(base, mapLearnCodeAcademiePath(pathname));
}
