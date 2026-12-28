const GRADES = [
  { slug: "6e", name: "Sixième", cycle: "college", exam: null },
  { slug: "5e", name: "Cinquième", cycle: "college", exam: null },
  { slug: "4e", name: "Quatrième", cycle: "college", exam: null },
  { slug: "3e", name: "Troisième", cycle: "college", exam: "BEPC" },
  { slug: "2nde", name: "Seconde", cycle: "lycee", exam: null },
  { slug: "1ere", name: "Première", cycle: "lycee", exam: "épreuves anticipées" },
  { slug: "terminale", name: "Terminale", cycle: "lycee", exam: "baccalauréat" },
];

const SUBJECTS = [
  {
    apiSubject: "maths",
    uiSlug: "mathematiques",
    title: "Mathématiques",
    imageUrl: "/covers/mathematiques.webp",
    college: {
      chapter: "Nombres et calculs",
      focus: "priorités opératoires, fractions et proportionnalité",
      example: "8 + 2 × 5 = 18, car la multiplication passe avant l'addition.",
      quiz: [
        ["Combien vaut 8 + 2 × 5 ?", "18", "50", "La multiplication est prioritaire."],
        ["Quelle est la forme simplifiée de 3/6 ?", "1/2", "3/2", "On divise par 3."],
      ],
    },
    lycee: {
      chapter: "Fonctions et équations",
      focus: "images, variations et résolution d'équations",
      example: "Si f(x) = 2x + 1, alors f(3) = 7.",
      quiz: [
        ["Si f(x) = 2x + 1, que vaut f(3) ?", "7", "6", "On remplace x par 3."],
        ["Une fonction croissante…", "augmente quand x augmente", "reste toujours nulle", "C'est la définition d'une croissance."],
      ],
    },
  },
  {
    apiSubject: "physique-chimie",
    uiSlug: "physique-chimie",
    title: "Physique-Chimie",
    imageUrl: "/covers/physique-chimie.webp",
    college: {
      chapter: "Matière et circuits",
      focus: "états de la matière et circuits électriques simples",
      example: "Le courant circule seulement si le circuit est fermé.",
      quiz: [
        ["Quand le courant circule-t-il ?", "circuit fermé", "circuit ouvert", "Il faut une boucle fermée."],
        ["L'eau qui bout passe à l'état…", "gaz", "solide", "L'ébullition est un passage liquide → gaz."],
      ],
    },
    lycee: {
      chapter: "Mouvement et réactions",
      focus: "vitesse, énergie et transformations chimiques",
      example: "La vitesse moyenne est la distance divisée par la durée.",
      quiz: [
        ["La vitesse moyenne se calcule par…", "distance / durée", "durée / distance", "v = d / t."],
        ["Dans une réaction, les réactifs…", "se transforment en produits", "disparaissent sans trace", "La matière se réorganise."],
      ],
    },
  },
  {
    apiSubject: "svt",
    uiSlug: "svt",
    title: "SVT",
    imageUrl: "/covers/svt.webp",
    college: {
      chapter: "Le vivant et la Terre",
      focus: "cellule, alimentation et environnement proche",
      example: "La cellule est l'unité de base du vivant.",
      quiz: [
        ["L'unité du vivant est…", "la cellule", "le minéral", "Tous les êtres vivants sont faits de cellules."],
        ["Un producteur dans un milieu est souvent…", "une plante", "un rocher", "Les végétaux produisent leur matière."],
      ],
    },
    lycee: {
      chapter: "Génétique et environnement",
      focus: "information génétique, immunité et enjeux climatiques",
      example: "L'ADN porte l'information héréditaire.",
      quiz: [
        ["L'information génétique est portée par…", "l'ADN", "le glucose", "L'ADN est le support de l'hérédité."],
        ["Un vaccin aide surtout…", "le système immunitaire", "la digestion", "Il prépare les défenses de l'organisme."],
      ],
    },
  },
  {
    apiSubject: "informatique",
    uiSlug: "informatique",
    title: "Informatique",
    imageUrl: "/covers/informatique.webp",
    college: {
      chapter: "Algorithmes et citoyenneté",
      focus: "séquences d'instructions, fichiers et traces numériques",
      example: "Un algorithme est une suite d'étapes pour résoudre un problème.",
      quiz: [
        ["Un algorithme est…", "une suite d'étapes", "un écran", "C'est une méthode ordonnée."],
        ["Une bonne pratique est de…", "sauvegarder ses fichiers", "partager son mot de passe", "La sauvegarde évite les pertes."],
      ],
    },
    lycee: {
      chapter: "Programmation et Web",
      focus: "variables, boucles, pages web et réseaux",
      example: "En Python, print affiche une valeur.",
      quiz: [
        ["Quelle instruction affiche un texte en Python ?", "print()", "echo()", "print() écrit dans la console."],
        ["Une URL sert à…", "désigner une ressource du Web", "éteindre l'ordinateur", "C'est l'adresse d'une page ou d'un fichier."],
      ],
    },
  },
  {
    apiSubject: "francais",
    uiSlug: "francais",
    title: "Français",
    imageUrl: "/covers/francais.webp",
    college: {
      chapter: "Grammaire et lecture",
      focus: "classes de mots, accords et compréhension d'un texte",
      example: "Dans « La forêt est calme », forêt est un nom.",
      quiz: [
        ["Dans « Un chat dort », le verbe est…", "dort", "chat", "Le verbe indique l'action ou l'état."],
        ["Un adjectif sert à…", "préciser un nom", "remplacer un verbe", "Il qualifie le nom."],
      ],
    },
    lycee: {
      chapter: "Argumenter et lire",
      focus: "thèse, arguments, genres littéraires et oral",
      example: "Un argument s'appuie sur une idée et un exemple.",
      quiz: [
        ["Argumenter, c'est surtout…", "défendre une idée avec des preuves", "raconter sans ordre", "Il faut une thèse et des arguments."],
        ["Le théâtre appartient…", "aux genres littéraires", "aux tableurs", "C'est un genre destiné à la scène."],
      ],
    },
  },
  {
    apiSubject: "anglais",
    uiSlug: "anglais",
    title: "Anglais",
    imageUrl: "/covers/anglais.webp",
    college: {
      chapter: "Se présenter et le quotidien",
      focus: "greetings, school life and short answers",
      example: "Hello, my name is Amina. I am in form 3.",
      quiz: [
        ["How do you greet someone in the morning?", "Good morning", "Good night", "Good morning is used before noon."],
        ["I ___ a student.", "am", "is", "With I, we use am."],
      ],
    },
    lycee: {
      chapter: "Opinions and writing",
      focus: "giving opinions, media and structured paragraphs",
      example: "In my opinion, reading every day improves vocabulary.",
      quiz: [
        ["To give an opinion, you can start with…", "In my opinion", "Once upon a time", "This phrase introduces a viewpoint."],
        ["A well-structured paragraph has…", "a main idea and examples", "only a title", "The idea is then supported."],
      ],
    },
  },
];

function courseLevel(grade) {
  if (grade.cycle === "lycee") return "avance";
  if (grade.slug === "6e" || grade.slug === "5e") return "debutant";
  return "intermediaire";
}

function buildCourse(grade, subject) {
  const pack = grade.cycle === "lycee" ? subject.lycee : subject.college;
  const examHint = grade.exam ? ` Préparation ${grade.exam}.` : "";

  return {
    slug: `${grade.slug}-${subject.uiSlug}`,
    title: `${subject.title} ${grade.name}`,
    description: `${pack.chapter} en ${grade.name}, programme camerounais.${examHint}`,
    level: courseLevel(grade),
    imageUrl: subject.imageUrl,
    track: "academie",
    grade: grade.slug,
    subject: subject.apiSubject,
    language: null,
    durationMinutes: 45,
    lessons: [
      {
        title: `${pack.chapter} : découvrir`,
        durationMinutes: 20,
        content: `# ${pack.chapter}

Classe : **${grade.name}** · Matière : **${subject.title}** · Programme camerounais

Cette leçon pose les idées essentielles : ${pack.focus}.

## Exemple

${pack.example}

## À retenir

Relis, reformule avec tes mots, puis passe à l'entraînement.
`,
      },
      {
        title: `${pack.chapter} : s'entraîner`,
        durationMinutes: 25,
        quiz: {
          title: `Quiz ${subject.title} ${grade.slug}`,
          questions: pack.quiz.map(([text, correct, wrong, explanation]) => ({
            text,
            explanation,
            choices: [
              { text: correct, correct: true },
              { text: wrong, correct: false },
              { text: "Aucune de ces réponses", correct: false },
            ],
          })),
        },
        content: `# ${pack.chapter} : s'entraîner

On applique ${pack.focus} à une situation de ${grade.cycle === "lycee" ? "lycée" : "collège"}.

## Mini-exercice

1. Note trois mots-clés du chapitre.
2. Écris une phrase qui les relie.
3. Vérifie ensuite avec le quiz.
`,
      },
    ],
  };
}

export const seedUsers = [
  {
    name: "Amina N.",
    email: "eleve@academie.learncode.cm",
    password: "Academie1!",
    role: "student",
    grade: "3e",
  },
  {
    name: "Admin Académie",
    email: "admin@academie.learncode.cm",
    password: "Academie1!",
    role: "admin",
    grade: null,
  },
];

export const seedCourses = GRADES.flatMap((grade) =>
  SUBJECTS.map((subject) => buildCourse(grade, subject)),
);
