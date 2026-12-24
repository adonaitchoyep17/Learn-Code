export const seedUsers = [
  {
    name: "Amina N.",
    email: "eleve@learncode.cm",
    password: "LearnCode1!",
    role: "student",
    grade: "3e",
  },
  {
    name: "Admin Learn & Code",
    email: "admin@learncode.cm",
    password: "LearnCode1!",
    role: "admin",
    grade: null,
  },
];

export const seedCourses = [
  {
    slug: "html-css-debuter",
    title: "HTML & CSS pour débuter",
    description:
      "Construis tes premières pages web : structure HTML, styles CSS et mise en page simple.",
    level: "debutant",
    imageUrl: "/covers/html-css.webp",
    track: "programmation",
    grade: null,
    subject: null,
    language: "html-css",
    durationMinutes: 75,
    lessons: [
      {
        title: "La structure d'une page HTML",
        durationMinutes: 20,
        content: `# La structure d'une page HTML

Une page web commence par un document HTML. Les balises décrivent le contenu : titres, paragraphes, liens et images.

## Squelette minimal

\`\`\`html
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>Ma première page</title>
  </head>
  <body>
    <h1>Bonjour Learn & Code</h1>
    <p>Voici mon premier paragraphe.</p>
  </body>
</html>
\`\`\`

- \`<h1>\` est le titre principal.
- \`<p>\` contient un paragraphe.
- \`<a href="...">\` crée un lien.
`,
      },
      {
        title: "Mettre en forme avec CSS",
        durationMinutes: 25,
        content: `# Mettre en forme avec CSS

Le CSS décrit l'apparence : couleurs, polices, marges et alignement.

## Sélecteurs utiles

\`\`\`css
body {
  font-family: sans-serif;
  color: #1b1b1b;
}

h1 {
  color: #0b6e4f;
}
\`\`\`

Tu peux lier une feuille de style avec \`<link rel="stylesheet" href="style.css" />\`.
`,
      },
      {
        title: "Assembler une petite page",
        durationMinutes: 30,
        quiz: {
          title: "Quiz HTML & CSS",
          questions: [
            {
              text: "Quelle balise contient le titre principal d'une page ?",
              explanation: "La balise <h1> représente le titre principal du document.",
              choices: [
                { text: "<h1>", correct: true },
                { text: "<p>", correct: false },
                { text: "<css>", correct: false },
              ],
            },
            {
              text: "À quoi sert le CSS ?",
              explanation: "Le CSS décrit la présentation visuelle, pas la structure du contenu.",
              choices: [
                { text: "Stocker des données", correct: false },
                { text: "Mettre en forme la page", correct: true },
                { text: "Créer une base MySQL", correct: false },
              ],
            },
            {
              text: "Quel attribut d'un lien indique la destination ?",
              explanation: "L'attribut href contient l'URL cible du lien.",
              choices: [
                { text: "src", correct: false },
                { text: "href", correct: true },
                { text: "alt", correct: false },
              ],
            },
          ],
        },
        content: `# Assembler une petite page

Combine HTML et CSS pour une page d'accueil simple : un en-tête, un texte de présentation et un pied de page.

## Bonnes pratiques

1. Utilise des titres dans l'ordre (\`h1\`, puis \`h2\`).
2. Donne un texte alternatif aux images.
3. Garde un contraste lisible entre le texte et le fond.

Quand la page s'affiche correctement dans le navigateur, tu peux passer au quiz.
`,
      },
    ],
  },
  {
    slug: "python-premiers-pas",
    title: "Python : premiers pas",
    description:
      "Découvre Python avec les variables, les conditions et les boucles, à travers de courts exemples.",
    level: "debutant",
    imageUrl: "/covers/python.webp",
    track: "programmation",
    grade: null,
    subject: null,
    language: "python",
    durationMinutes: 90,
    lessons: [
      {
        title: "Afficher un message et stocker une valeur",
        durationMinutes: 25,
        content: `# Afficher un message et stocker une valeur

Python est un langage lisible, souvent utilisé pour débuter.

\`\`\`python
prenom = "Amina"
print("Bonjour", prenom)
\`\`\`

Une variable garde une valeur en mémoire. \`print\` affiche un résultat dans la console.
`,
      },
      {
        title: "Conditions et boucles",
        durationMinutes: 30,
        content: `# Conditions et boucles

Les conditions permettent de choisir un chemin. Les boucles répètent une action.

\`\`\`python
note = 14
if note >= 10:
    print("Validé")
else:
    print("À retravailler")

for i in range(3):
    print("Tour", i)
\`\`\`
`,
      },
      {
        title: "Écrire une petite fonction",
        durationMinutes: 35,
        quiz: {
          title: "Quiz Python",
          questions: [
            {
              text: "Quelle instruction affiche un texte en Python ?",
              explanation: "print() envoie une valeur vers la sortie standard.",
              choices: [
                { text: "echo()", correct: false },
                { text: "print()", correct: true },
                { text: "console()", correct: false },
              ],
            },
            {
              text: "Comment commence un bloc if en Python ?",
              explanation: "Python utilise l'indentation et le deux-points après la condition.",
              choices: [
                { text: "if note >= 10:", correct: true },
                { text: "if (note >= 10) {", correct: false },
                { text: "if note >= 10 then", correct: false },
              ],
            },
          ],
        },
        content: `# Écrire une petite fonction

Une fonction regroupe des instructions réutilisables.

\`\`\`python
def saluer(nom):
    return f"Salut {nom}"

print(saluer("Amina"))
\`\`\`

\`return\` renvoie le résultat à l'appelant.
`,
      },
    ],
  },
  {
    slug: "maths-3e-nombres-calculs",
    title: "Mathématiques 3e : nombres et calculs",
    description:
      "Réviser les priorités opératoires, les fractions et les puissances au programme de 3e.",
    level: "intermediaire",
    imageUrl: "/covers/programmation.webp",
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
];
