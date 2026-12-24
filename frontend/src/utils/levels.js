const LABELS = {
  debutant: "Débutant",
  intermediaire: "Intermédiaire",
  avance: "Avancé",
};

export function levelLabel(level) {
  return LABELS[level] || level;
}

export const CATALOG_LEVELS = [
  { value: "", label: "Tous les niveaux" },
  { value: "debutant", label: "Débutant" },
  { value: "intermediaire", label: "Intermédiaire" },
  { value: "avance", label: "Avancé" },
];