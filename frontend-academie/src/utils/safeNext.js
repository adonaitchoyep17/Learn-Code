const DEFAULT_NEXT = "/tableau-de-bord";

/**
 * N'accepte qu'un chemin interne pour la redirection après connexion.
 * @param {unknown} value
 * @param {string} [fallback]
 * @returns {string}
 */
export function safeNext(value, fallback = DEFAULT_NEXT) {
  if (typeof value !== "string") return fallback;

  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return fallback;
  if (trimmed.includes("://")) return fallback;

  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded.startsWith("//") || decoded.includes("\\") || decoded.includes("://")) {
      return fallback;
    }
  } catch {
    return fallback;
  }

  return trimmed;
}

export { DEFAULT_NEXT };
