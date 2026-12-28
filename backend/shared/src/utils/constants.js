export const LEVELS = ["debutant", "intermediaire", "avance"];
export const TRACKS = ["programmation", "academie"];
export const GRADES = ["6e", "5e", "4e", "3e", "2nde", "1ere", "terminale"];
export const SUBJECTS = [
  "maths",
  "physique-chimie",
  "svt",
  "informatique",
  "francais",
  "anglais",
];
export const ROLES = ["student", "admin"];

export const GRADE_CATALOG = [
  {
    slug: "6e",
    label: "6e",
    name: "Sixième",
    cycle: "college",
    cycleLabel: "Collège",
    description: "Entrée au collège : consolider les bases et prendre de bonnes méthodes.",
  },
  {
    slug: "5e",
    label: "5e",
    name: "Cinquième",
    cycle: "college",
    cycleLabel: "Collège",
    description: "Approfondir le raisonnement et gagner en autonomie dans chaque matière.",
  },
  {
    slug: "4e",
    label: "4e",
    name: "Quatrième",
    cycle: "college",
    cycleLabel: "Collège",
    description: "Préparer le cycle d'orientation avec des chapitres plus exigeants.",
  },
  {
    slug: "3e",
    label: "3e",
    name: "Troisième",
    cycle: "college",
    cycleLabel: "Collège",
    description: "Année du BEPC : révisions structurées et entraînement.",
  },
  {
    slug: "2nde",
    label: "2nde",
    name: "Seconde",
    cycle: "lycee",
    cycleLabel: "Lycée",
    description: "Année de détermination : méthodes du lycée et choix d'orientation.",
  },
  {
    slug: "1ere",
    label: "1ère",
    name: "Première",
    cycle: "lycee",
    cycleLabel: "Lycée",
    description: "Spécialités et épreuves anticipées : consolider l'écrit et le raisonnement.",
  },
  {
    slug: "terminale",
    label: "Terminale",
    name: "Terminale",
    cycle: "lycee",
    cycleLabel: "Lycée",
    description: "Année du baccalauréat : chapitres clés, synthèses et quiz d'entraînement.",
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
