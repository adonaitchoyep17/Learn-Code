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

const LOCAL_ORIGIN = "https://academie.local";

function decodePath(pathname) {
  let current = pathname;
  for (let i = 0; i < 3; i += 1) {
    let next;
    try {
      next = decodeURIComponent(current);
    } catch {
      return null;
    }
    if (next === current) return current;
    current = next;
  }
  return current;
}

/** Images : uniquement un fichier servi depuis `/covers/` sur la même origine. */
export function safeLocalImage(value) {
  if (typeof value !== "string") return null;
  if (hasControlChars(value)) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) return null;
  if (trimmed.includes("://")) return null;
  try {
    const url = new URL(trimmed, LOCAL_ORIGIN);
    if (url.origin !== LOCAL_ORIGIN) return null;
    if (url.username || url.password) return null;
    const decoded = decodePath(url.pathname);
    if (!decoded || decoded.includes("\\") || decoded.includes("..")) return null;
    const normalized = new URL(decoded, LOCAL_ORIGIN);
    if (normalized.origin !== LOCAL_ORIGIN) return null;
    if (!normalized.pathname.startsWith("/covers/")) return null;
    return normalized.pathname;
  } catch {
    return null;
  }
}
