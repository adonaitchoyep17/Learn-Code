/**
 * N'accepte qu'un chemin local (`/covers/...`) ou une URL https.
 * Refuse javascript:, data:, protocol-relative et chemins ambigus.
 */
export function safeHref(value) {
  if (typeof value !== "string") return null;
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

/** Images : uniquement un chemin local servi par l'app. */
export function safeLocalImage(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) return null;
  if (trimmed.includes("://")) return null;
  return trimmed;
}
