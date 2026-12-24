function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function cover(label, from, to) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <circle cx="80" cy="280" r="70" fill="#FBA52A" opacity="0.3"/>
    <text x="40" y="180" fill="#F6F4E8" font-family="Georgia, serif" font-size="40">${escapeXml(label)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const ACADEMY_LEVELS = [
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
    description: "Année du BEPC / brevet : révisions structurées et entraînement.",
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

export const SUBJECT_SLUG_TO_API = {
  mathematiques: "maths",
  "physique-chimie": "physique-chimie",
  svt: "svt",
  informatique: "informatique",
  francais: "francais",
  anglais: "anglais",
};

const SUBJECTS = [
  {
    slug: "mathematiques",
    title: "Mathématiques",
    description: "Nombres, calcul, géométrie et fonctions, selon le programme de la classe.",
    image: cover("Maths", "#1A4A7A", "#0C1D31"),
  },
  {
    slug: "physique-chimie",
    title: "Physique-Chimie",
    description: "Matière, énergie, circuits et transformations, avec des expériences simples.",
    image: cover("Physique", "#8A3B12", "#0C1D31"),
  },
  {
    slug: "svt",
    title: "SVT",
    description: "Le vivant, la Terre et le corps humain, observés avec méthode.",
    image: cover("SVT", "#1B5E4A", "#0C1D31"),
  },
  {
    slug: "informatique",
    title: "Informatique",
    description: "Algorithmique, données et citoyenneté numérique, du collège au lycée.",
    image: "/covers/securite-informatique.webp",
    imageAlt: "Bouclier et cadenas protégeant un terminal et un réseau",
  },
  {
    slug: "francais",
    title: "Français",
    description: "Lecture, grammaire, écriture et oral, pour progresser en expression.",
    image: cover("Français", "#6B2D5B", "#0C1D31"),
  },
  {
    slug: "anglais",
    title: "Anglais",
    description: "Compréhension, vocabulaire et expression, du niveau A1 vers B2.",
    image: cover("English", "#3D2A6D", "#0C1D31"),
  },
];

const CHAPTERS = {
  mathematiques: {
    college: [
      ["nombres", "Nombres et calculs", "Fractions, relatifs et priorités opératoires."],
      ["geometrie", "Géométrie", "Figures, angles, périmètres et aires."],
      ["proportion", "Proportionnalité", "Tableaux, pourcentages et échelles."],
    ],
    lycee: [
      ["fonctions", "Fonctions", "Images, variations et représentations graphiques."],
      ["algebre", "Algèbre", "Équations, inéquations et systèmes."],
      ["stats", "Statistiques", "Moyenne, médiane et lecture de graphiques."],
    ],
  },
  "physique-chimie": {
    college: [
      ["matiere", "États de la matière", "Solide, liquide, gaz et changements d'état."],
      ["circuits", "Circuits électriques", "Générateur, récepteurs et sécurité."],
      ["melanges", "Mélanges", "Corps purs, mélanges et séparations."],
    ],
    lycee: [
      ["mouvement", "Mouvement", "Vitesse, trajectoire et référentiel."],
      ["energie", "Énergie", "Formes d'énergie et conversions."],
      ["reaction", "Réactions chimiques", "Réactifs, produits et équations."],
    ],
  },
  svt: {
    college: [
      ["cellule", "La cellule", "Unité du vivant, observation au microscope."],
      ["alimentation", "Alimentation", "Besoins, digestion et hygiène."],
      ["terre", "La planète Terre", "Paysages, risques et ressources."],
    ],
    lycee: [
      ["genetique", "Information génétique", "ADN, chromosomes et hérédité."],
      ["immunite", "Immunité", "Défenses de l'organisme et vaccination."],
      ["climat", "Climat et environnement", "Cycles, impacts et enjeux."],
    ],
  },
  informatique: {
    college: [
      ["algo", "Premiers algorithmes", "Séquences d'instructions et tests."],
      ["donnees", "Données et fichiers", "Organiser, nommer et sauvegarder."],
      ["citoyen", "Citoyenneté numérique", "Identité, traces et respect en ligne."],
    ],
    lycee: [
      ["python-lycee", "Programmer en Python", "Variables, boucles et fonctions."],
      ["web", "Le Web", "Pages, liens, requêtes et sécurité de base."],
      ["reseaux", "Réseaux", "Adresses, protocoles et circulation de l'information."],
    ],
  },
  francais: {
    college: [
      ["lecture", "Lire un texte", "Repérer le thème, les personnages et le point de vue."],
      ["grammaire", "Grammaire", "Classes de mots, accords et phrase complexe."],
      ["ecriture", "Écrire", "Rédiger un paragraphe clair et cohérent."],
    ],
    lycee: [
      ["argumenter", "Argumenter", "Thèse, arguments et exemples."],
      ["genres", "Genres littéraires", "Roman, théâtre, poésie et essai."],
      ["oral", "Oral", "Présenter une idée avec un plan simple."],
    ],
  },
  anglais: {
    college: [
      ["greetings", "Se présenter", "Greetings, name, age and school."],
      ["daily", "Daily life", "Routines, time and school subjects."],
      ["stories", "Short stories", "Lire un récit court et répondre."],
    ],
    lycee: [
      ["debate", "Giving opinions", "Agree, disagree and justify."],
      ["media", "Media and news", "Comprendre un article ou une vidéo courte."],
      ["writing", "Writing", "Rédiger un paragraphe structuré en anglais."],
    ],
  },
};

function lessonContent(level, subject, chapterTitle, lessonTitle, focus) {
  return `# ${lessonTitle}

Classe : **${level.name}** · Matière : **${subject.title}** · Chapitre : **${chapterTitle}**

${focus}

## Objectifs

- Comprendre l'idée principale du chapitre.
- Savoir reformuler avec tes propres mots.
- T'entraîner avec un exemple simple avant le quiz.

## À retenir

> Relis la leçon, ferme l'écran, puis explique l'idée à voix haute. Si tu bloques, reviens au passage concerné.

## Mini-exercice

1. Note trois mots-clés du chapitre.
2. Écris une phrase qui les relie.
3. Vérifie ensuite avec le quiz de la matière.`;
}

function buildSubject(level, subject) {
  const cycleKey = level.cycle;
  const chaptersMeta = CHAPTERS[subject.slug][cycleKey];
  const lessons = [];
  const chapters = [];

  chaptersMeta.forEach(([chapterSlug, chapterTitle, focus], chapterIndex) => {
    const lessonA = {
      id: `${level.slug}-${subject.slug}-${chapterSlug}-1`,
      slug: `${chapterSlug}-decouvrir`,
      title: `${chapterTitle} : découvrir`,
      order: chapterIndex * 2 + 1,
      durationMin: 10,
      chapter: chapterTitle,
      content: lessonContent(
        level,
        subject,
        chapterTitle,
        `${chapterTitle} : découvrir`,
        `${focus} Cette première leçon pose le vocabulaire et les idées essentielles pour la classe de ${level.name}.`,
      ),
    };
    const lessonB = {
      id: `${level.slug}-${subject.slug}-${chapterSlug}-2`,
      slug: `${chapterSlug}-sentrainer`,
      title: `${chapterTitle} : s'entraîner`,
      order: chapterIndex * 2 + 2,
      durationMin: 12,
      chapter: chapterTitle,
      content: lessonContent(
        level,
        subject,
        chapterTitle,
        `${chapterTitle} : s'entraîner`,
        `On applique maintenant ${chapterTitle.toLowerCase()} à une situation de ${level.cycleLabel.toLowerCase()}. ${focus}`,
      ),
    };
    lessons.push(lessonA, lessonB);
    chapters.push({
      slug: chapterSlug,
      title: chapterTitle,
      lessonIds: [lessonA.id, lessonB.id],
      lessonSlugs: [lessonA.slug, lessonB.slug],
    });
  });

  const quiz = {
    id: `${level.slug}-${subject.slug}-quiz`,
    slug: "bilan",
    title: `Quiz bilan — ${subject.title} ${level.label}`,
    questions: [
      {
        id: "q1",
        prompt: `En ${level.name}, à quoi sert surtout ce parcours de ${subject.title} ?`,
        choices: [
          { id: "a", text: "À remplacer entièrement le cours en classe" },
          { id: "b", text: "À réviser, s'entraîner et suivre sa progression" },
          { id: "c", text: "À obtenir automatiquement le diplôme" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "q2",
        prompt: "Quelle habitude aide le plus à mémoriser une leçon ?",
        choices: [
          { id: "a", text: "Relire une seule fois la veille de l'examen" },
          { id: "b", text: "Reformuler l'idée et s'entraîner avec un quiz" },
          { id: "c", text: "Copier le cours sans le comprendre" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "q3",
        prompt: `Combien de chapitres propose ce parcours de ${subject.title} en ${level.label} ?`,
        choices: [
          { id: "a", text: "1" },
          { id: "b", text: "3" },
          { id: "c", text: "10" },
        ],
        correctChoiceId: "b",
      },
    ],
  };

  return {
    id: `${level.slug}-${subject.slug}`,
    slug: subject.slug,
    title: subject.title,
    description: subject.description,
    image: subject.image,
    imageAlt: subject.imageAlt || `Illustration du parcours ${subject.title}`,
    level: level.label,
    lessonCount: lessons.length,
    category: "academie",
    academyLevel: level.slug,
    chapters,
    lessons,
    quizzes: [quiz],
  };
}

const SUBJECT_CACHE = new Map();

export function getLevel(levelSlug) {
  return ACADEMY_LEVELS.find((level) => level.slug === levelSlug) || null;
}

export function listSubjectsForLevel(levelSlug) {
  const level = getLevel(levelSlug);
  if (!level) return null;
  return SUBJECTS.map((subject) => {
    const full = getAcademySubjectData(levelSlug, subject.slug);
    return {
      id: full.id,
      slug: full.slug,
      title: full.title,
      description: full.description,
      image: full.image,
      imageAlt: full.imageAlt,
      level: full.level,
      lessonCount: full.lessonCount,
      category: full.category,
      academyLevel: full.academyLevel,
    };
  });
}

export function getAcademySubjectData(levelSlug, subjectSlug) {
  const key = `${levelSlug}:${subjectSlug}`;
  if (SUBJECT_CACHE.has(key)) return SUBJECT_CACHE.get(key);
  const level = getLevel(levelSlug);
  const subject = SUBJECTS.find((item) => item.slug === subjectSlug);
  if (!level || !subject) return null;
  const built = buildSubject(level, subject);
  SUBJECT_CACHE.set(key, built);
  return built;
}

export function academyCourseKey(levelSlug, subjectSlug) {
  return `academie:${levelSlug}:${subjectSlug}`;
}

export function listAcademyProgressTargets() {
  const items = [];
  for (const level of ACADEMY_LEVELS) {
    for (const subject of SUBJECTS) {
      const full = getAcademySubjectData(level.slug, subject.slug);
      items.push({
        key: academyCourseKey(level.slug, subject.slug),
        slug: full.slug,
        title: `${full.title} · ${level.label}`,
        lessonCount: full.lessonCount,
        href: `/academie/${level.slug}/${full.slug}`,
        kind: "academie",
      });
    }
  }
  return items;
}
