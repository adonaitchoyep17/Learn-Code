/**
 * Marqueur exact du shell 404 pré-rendu.
 * `boot.js` s'en sert pour détecter `404.html` au premier chargement
 * d'une URL dynamique introuvable (`/cours/inconnu`, etc.).
 */
export const NOT_FOUND_HEADING = "Page introuvable";

/**
 * Détecte si le document HTML servi est le shell 404 pré-rendu.
 * Utile au premier chargement d'une URL dynamique introuvable
 * (`/cours/inconnu`, etc.) pour éviter un mismatch d'hydratation.
 */
export const boot = {
  notFoundShell: false,
};

export function detectNotFoundShell() {
  if (typeof document === "undefined") {
    boot.notFoundShell = false;
    return false;
  }
  const heading = document.querySelector("#root h1");
  boot.notFoundShell = heading?.textContent?.trim() === NOT_FOUND_HEADING;
  return boot.notFoundShell;
}

export function clearNotFoundShell() {
  boot.notFoundShell = false;
}
