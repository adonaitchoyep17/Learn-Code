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

export const seedCourses = [
  {
    slug: "maths-3e-nombres-calculs",
    title: "Mathématiques 3e : nombres et calculs",
    description:
      "Réviser les priorités opératoires, les fractions et les puissances au programme de 3e.",
    level: "intermediaire",
    imageUrl: "/covers/maths-3e.webp",
    track: "academie",
    grade: "3e",
    subject: "maths",
    language: null,
    durationMinutes: 80,
    lessons: [
      {
        title: "Priorités opératoires",
        durationMinutes: 25,
        content: `# Priorités opératoires

Dans un calcul, on effectue d'abord les parenthèses, puis les multiplications et divisions, enfin les additions et soustractions.

## Exemple

\`8 + 2 × 5 = 8 + 10 = 18\`

Sans priorité, on pourrait croire à tort que le résultat est 50.
`,
      },
      {
        title: "Additionner des fractions",
        durationMinutes: 25,
        content: `# Additionner des fractions

Pour additionner deux fractions, on les met au même dénominateur.

## Exemple

\`1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2\`

On simplifie ensuite le résultat lorsque c'est possible.
`,
      },
      {
        title: "Puissances simples",
        durationMinutes: 30,
        quiz: {
          title: "Quiz maths 3e",
          questions: [
            {
              text: "Combien vaut 8 + 2 × 5 ?",
              explanation: "La multiplication est prioritaire : 2 × 5 = 10, puis 8 + 10 = 18.",
              choices: [
                { text: "50", correct: false },
                { text: "18", correct: true },
                { text: "15", correct: false },
              ],
            },
            {
              text: "Quelle est la forme simplifiée de 3/6 ?",
              explanation: "On divise le numérateur et le dénominateur par 3 : 3/6 = 1/2.",
              choices: [
                { text: "1/2", correct: true },
                { text: "3/2", correct: false },
                { text: "2/3", correct: false },
              ],
            },
            {
              text: "Combien vaut 2³ ?",
              explanation: "2³ = 2 × 2 × 2 = 8.",
              choices: [
                { text: "6", correct: false },
                { text: "8", correct: true },
                { text: "9", correct: false },
              ],
            },
          ],
        },
        content: `# Puissances simples

Une puissance indique une multiplication répétée.

\`2³ = 2 × 2 × 2 = 8\`

\`10² = 100\`

Les puissances de 10 servent aussi à écrire de très grands ou très petits nombres.
`,
      },
    ],
  },
  {
    slug: "francais-6e-grammaire",
    title: "Français 6e : classes grammaticales",
    description:
      "Identifier le nom, le verbe, l'adjectif et le déterminant dans des phrases simples.",
    level: "debutant",
    imageUrl: "/covers/francais-6e.webp",
    track: "academie",
    grade: "6e",
    subject: "francais",
    language: null,
    durationMinutes: 60,
    lessons: [
      {
        title: "Le nom et le déterminant",
        durationMinutes: 20,
        content: `# Le nom et le déterminant

Le nom désigne une personne, un animal, une chose ou une idée. Le déterminant l'accompagne souvent : *le*, *la*, *un*, *une*, *mes*.

## Exemple

Dans « La forêt est calme », *forêt* est un nom et *La* est un déterminant.
`,
      },
      {
        title: "Le verbe et l'adjectif",
        durationMinutes: 20,
        content: `# Le verbe et l'adjectif

Le verbe indique une action ou un état. L'adjectif précise un nom.

## Exemple

« Les élèves lisent un texte clair. »
- *lisent* est le verbe
- *clair* est l'adjectif qui qualifie *texte*
`,
      },
      {
        title: "Repérer les classes dans une phrase",
        durationMinutes: 20,
        quiz: {
          title: "Quiz français 6e",
          questions: [
            {
              text: "Dans « Un chat dort », quel mot est le verbe ?",
              explanation: "« dort » indique l'action ou l'état du chat.",
              choices: [
                { text: "Un", correct: false },
                { text: "chat", correct: false },
                { text: "dort", correct: true },
              ],
            },
            {
              text: "Quel mot est un adjectif dans « une fleur rouge » ?",
              explanation: "« rouge » précise le nom « fleur ».",
              choices: [
                { text: "une", correct: false },
                { text: "fleur", correct: false },
                { text: "rouge", correct: true },
              ],
            },
          ],
        },
        content: `# Repérer les classes dans une phrase

Pour analyser une phrase, on peut se demander :
1. De qui ou de quoi parle-t-on ? → le nom
2. Que fait-on ou quel est l'état ? → le verbe
3. Comment est la chose ? → l'adjectif
`,
      },
    ],
  },
  {
    slug: "physique-chimie-4e-circuits",
    title: "Physique-chimie 4e : circuits électriques",
    description:
      "Comprendre un circuit simple, le rôle d'un générateur et la différence entre série et dérivation.",
    level: "intermediaire",
    imageUrl: "/covers/physique-4e.webp",
    track: "academie",
    grade: "4e",
    subject: "physique-chimie",
    language: null,
    durationMinutes: 70,
    lessons: [
      {
        title: "Les éléments d'un circuit",
        durationMinutes: 20,
        content: `# Les éléments d'un circuit

Un circuit simple comprend un générateur, des fils de connexion et un dipôle récepteur, par exemple une lampe.

Le courant ne circule que si le circuit est fermé.
`,
      },
      {
        title: "Série et dérivation",
        durationMinutes: 25,
        content: `# Série et dérivation

En série, les dipôles sont placés les uns à la suite des autres. Si l'un est débranché, le circuit s'ouvre.

En dérivation, chaque dipôle a sa propre branche. Une lampe peut rester allumée même si l'autre est retirée.
`,
      },
      {
        title: "Vérifier ses acquis",
        durationMinutes: 25,
        quiz: {
          title: "Quiz circuits 4e",
          questions: [
            {
              text: "Que faut-il pour que le courant circule ?",
              explanation: "Le circuit doit être fermé pour former une boucle.",
              choices: [
                { text: "Un circuit ouvert", correct: false },
                { text: "Un circuit fermé", correct: true },
                { text: "Uniquement une lampe", correct: false },
              ],
            },
            {
              text: "En dérivation, si une lampe est retirée…",
              explanation: "Les autres branches restent alimentées.",
              choices: [
                { text: "Toutes les lampes s'éteignent", correct: false },
                { text: "Les autres lampes peuvent rester allumées", correct: true },
                { text: "Le générateur s'arrête toujours", correct: false },
              ],
            },
          ],
        },
        content: `# Vérifier ses acquis

Avant le quiz, retiens :
- générateur, fils, récepteur
- circuit fermé
- série : une seule boucle
- dérivation : plusieurs branches
`,
      },
    ],
  },
];
