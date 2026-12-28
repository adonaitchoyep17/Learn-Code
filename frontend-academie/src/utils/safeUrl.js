const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

function hasControlChars(value) {
  return CONTROL_CHARS.test(value);
}

/**
 * N'accepte qu'un chemin local ou une URL https.
 * Refuse javascript:, data:, protocol-relative, chemins ambigus et caractères de contrôle.
 */
export function safeHref(value) {
  if (typeof value !== "string") return null;
  if (hasControlChars(value)) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("\\")) {
    return trimmed;
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol === "https:") return url.href;
  } catch {
    return null;
  }
  return null;
}

/** Images : uniquement un fichier servi depuis `/covers/`. */
export function safeLocalImage(value) {
  if (typeof value !== "string") return null;
  if (hasControlChars(value)) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/covers/")) return null;
  if (trimmed.startsWith("//") || trimmed.includes("\\") || trimmed.includes("://")) return null;
  if (trimmed.includes("..")) return null;
  return trimmed;
}
