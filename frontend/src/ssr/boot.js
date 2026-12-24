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
  boot.notFoundShell = heading?.textContent?.trim() === "Page introuvable";
  return boot.notFoundShell;
}

export function clearNotFoundShell() {
  boot.notFoundShell = false;
}
