export const LEVELS = ["debutant", "intermediaire", "avance"];
export const TRACKS = ["programmation", "academie"];
export const GRADES = ["6e", "5e", "4e", "3e", "2nde", "1ere", "terminale"];
export const SUBJECTS = [
  "maths",
  "mathematiques",
  "physique-chimie",
  "physique",
  "chimie",
  "svt",
  "svteehb",
  "informatique",
  "francais",
  "anglais",
];

export const SERIES = ["a", "abi", "ac", "c", "d", "e", "sh", "ti"];

export const REFERENCE_STRUCTURE_LABEL = "Structure de référence, non officielle";

const REFERENCE_STRUCTURE_SUBJECTS = new Set([
  "construction-mecanique",
  "mecanique-appliquee",
  "technologie-et-fabrication-mecanique",
  "automatismes-et-electrotechnique",
]);

export function isReferenceStructure(grade, series, subject) {
  return (grade === "terminale" || grade === "1ere") && series === "e" && REFERENCE_STRUCTURE_SUBJECTS.has(subject);
}

export const SERIES_CATALOG = [
  { slug: "a", label: "A", name: "Lettres" },
  { slug: "abi", label: "ABI", name: "Lettres bilingues" },
  { slug: "ac", label: "AC", name: "Art et cinématographie" },
  { slug: "c", label: "C", name: "Mathématiques, physique-chimie" },
  { slug: "d", label: "D", name: "Mathématiques, SVTEEHB" },
  { slug: "e", label: "E", name: "Mathématiques et techniques" },
  { slug: "sh", label: "SH", name: "Sciences humaines" },
  { slug: "ti", label: "TI", name: "Technologie de l'information" },
];

export function findSeriesMeta(slug) {
  return SERIES_CATALOG.find((series) => series.slug === slug) || null;
}

export function gradeRequiresSeries(grade) {
  return grade === "2nde" || grade === "1ere" || grade === "terminale";
}
export const ROLES = ["student", "admin"];

export const GRADE_CATALOG = [
  {
    slug: "6e",
    label: "6e",
    name: "Sixième",
    cycle: "college",
    cycleLabel: "Premier cycle",
    description: "Entrée au collège : consolider les bases et prendre de bonnes méthodes.",
    exam: null,
  },
  {
    slug: "5e",
    label: "5e",
    name: "Cinquième",
    cycle: "college",
    cycleLabel: "Premier cycle",
    description: "Approfondir le raisonnement et gagner en autonomie dans chaque matière.",
    exam: null,
  },
  {
    slug: "4e",
    label: "4e",
    name: "Quatrième",
    cycle: "college",
    cycleLabel: "Premier cycle",
    description: "Préparer le cycle d'orientation avec des chapitres plus exigeants.",
    exam: null,
  },
  {
    slug: "3e",
    label: "3e",
    name: "Troisième",
    cycle: "college",
    cycleLabel: "Premier cycle",
    description: "Année du BEPC : révisions structurées et entraînement.",
    exam: "BEPC",
  },
  {
    slug: "2nde",
    label: "2nde",
    name: "Seconde",
    cycle: "lycee",
    cycleLabel: "Second cycle",
    description: "Entrée au second cycle : choix de la série et programme officiel de la classe.",
    exam: null,
  },
  {
    slug: "1ere",
    label: "1ère",
    name: "Première",
    cycle: "lycee",
    cycleLabel: "Second cycle",
    description: "Année du Probatoire : programme officiel de la série.",
    exam: "Probatoire",
  },
  {
    slug: "terminale",
    label: "Terminale",
    name: "Terminale",
    cycle: "lycee",
    cycleLabel: "Second cycle",
    description: "Année du Baccalauréat : programme officiel de la série.",
    exam: "Baccalauréat",
  },
];

export const SUBJECT_CATALOG = [
  {
    slug: "mathematiques",
    apiSubject: "maths",
    title: "Mathématiques",
    description: "Nombres, calcul, géométrie et fonctions, selon le programme de la classe.",
    imageUrl: "/covers/mathematiques.webp",
  },
  {
    slug: "physique-chimie",
    apiSubject: "physique-chimie",
    title: "Physique-Chimie",
    description: "Matière, énergie, circuits et transformations, avec des expériences simples.",
    imageUrl: "/covers/physique-chimie.webp",
  },
  {
    slug: "svt",
    apiSubject: "svt",
    title: "SVT",
    description: "Le vivant, la Terre et le corps humain, observés avec méthode.",
    imageUrl: "/covers/svt.webp",
  },
  {
    slug: "informatique",
    apiSubject: "informatique",
    title: "Informatique",
    description: "Algorithmique, données et citoyenneté numérique, du collège au lycée.",
    imageUrl: "/covers/informatique.webp",
  },
  {
    slug: "francais",
    apiSubject: "francais",
    title: "Français",
    description: "Lecture, grammaire, écriture et oral, pour progresser en expression.",
    imageUrl: "/covers/francais.webp",
  },
  {
    slug: "anglais",
    apiSubject: "anglais",
    title: "Anglais",
    description: "Compréhension, vocabulaire et expression, du niveau A1 vers B2.",
    imageUrl: "/covers/anglais.webp",
  },
];

export function findGradeMeta(slug) {
  return GRADE_CATALOG.find((grade) => grade.slug === slug) || null;
}

export function findSubjectMeta(apiSubject) {
  return SUBJECT_CATALOG.find((subject) => subject.apiSubject === apiSubject) || null;
}
