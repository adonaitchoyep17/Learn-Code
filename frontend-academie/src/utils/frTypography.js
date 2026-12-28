/** Empêche un deux-points de passer seul en début de ligne. */
export function keepColon(text) {
  return String(text || "").replace(/ :/g, "\u00a0:");
}
