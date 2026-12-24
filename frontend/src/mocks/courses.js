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
    <circle cx="520" cy="70" r="90" fill="#FBA52A" opacity="0.35"/>
    <rect x="48" y="210" width="180" height="18" rx="9" fill="#F6F4E8" opacity="0.85"/>
    <text x="48" y="160" fill="#F6F4E8" font-family="Georgia, serif" font-size="42">${escapeXml(label)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const COVERS = {
  web: {
    image: "/covers/developpement-web.webp",
    imageAlt: "Maquette d'un site sur un écran et un téléphone, avec des symboles de code",
  },
  programmation: {
    image: "/covers/programmation.webp",
    imageAlt: "Ordinateur portable affichant une leçon de code, un organigramme et des livres",
  },
  htmlCss: {
    image: "/covers/html-css.webp",
    imageAlt: "Logos HTML5 et CSS3, deux boucliers marqués 5 et 3",
  },
  python: {
    image: "/covers/python.webp",
    imageAlt: "Logo Python, deux serpents bleu et orange",
  },
  sql: {
    image: "/covers/sql.webp",
    imageAlt: "Logo SQL, pile de bases de données avec des chevrons de requête",
  },
  java: {
    image: "/covers/java.webp",
    imageAlt: "Logo Java, une tasse de café bleue avec une vapeur orange",
  },
  cpp: {
    image: "/covers/cpp.webp",
    imageAlt: "Logo C++, hexagone bleu avec la lettre C et deux signes plus",
  },
  arduino: {
    image: "/covers/arduino.webp",
    imageAlt: "Logo Arduino, symbole infini et signe plus sur un circuit",
  },
  git: {
    image: "/covers/git.webp",
    imageAlt: "Logo Git, losange orange avec un graphe de branches",
  },
  javascript: {
    image: "/covers/javascript.webp",
    imageAlt: "Logo JavaScript, carré jaune avec les lettres JS",
  },
};

function lesson(order, slug, title, durationMin, content) {
  return { id: slug, slug, title, order, durationMin, content };
}

function quiz(slug, title, questions) {
  return { id: slug, slug, title, questions };
}

function q(id, prompt, choices, correctChoiceId) {
  return {
    id,
    prompt,
    choices: choices.map(([choiceId, text]) => ({ id: choiceId, text })),
    correctChoiceId,
  };
}

export const COURSES = [
  {
    id: "c-html-css",
    slug: "html-css-debuter",
    title: "HTML & CSS pour débuter",
    description:
      "Construis tes premières pages web : structure HTML, mise en forme CSS et mise en page responsive.",
    level: "Débutant",
    image: COVERS.htmlCss.image,
    imageAlt: COVERS.htmlCss.imageAlt,
    lessonCount: 5,
    category: "code",
    lessons: [
      lesson(
        1,
        "structure-html",
        "La structure d'une page HTML",
        12,
        `# La structure d'une page HTML

Une page web commence par un document HTML. Le navigateur lit les **balises** et construit l'arbre de la page.

## Le squelette minimal

\`\`\`html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>Ma première page</title>
  </head>
  <body>
    <h1>Bonjour</h1>
  </body>
</html>
\`\`\`

- \`<head>\` contient les métadonnées (titre, encodage, CSS).
- \`<body>\` contient le contenu visible.

> Astuce : utilise toujours \`lang="fr"\` pour l'accessibilité et les lecteurs d'écran.`,
      ),
      lesson(
        2,
        "texte-et-liens",
        "Titres, paragraphes et liens",
        10,
        `# Titres, paragraphes et liens

Les titres vont de \`<h1>\` (le plus important) à \`<h6>\`. Un paragraphe s'écrit avec \`<p>\`.

Un lien se crée ainsi :

\`\`\`html
<a href="https://example.com">Visiter le site</a>
\`\`\`

1. Un seul \`<h1>\` par page, en général.
2. Le texte du lien doit décrire la destination.
3. Évite « cliquez ici ».`,
      ),
      lesson(
        3,
        "premiers-styles",
        "Premiers styles CSS",
        14,
        `# Premiers styles CSS

Le CSS décrit l'apparence : couleurs, polices, espacements.

\`\`\`css
body {
  font-family: Georgia, serif;
  color: #0C1D31;
  background: #FBF8EF;
}
\`\`\`

On relie la feuille de style dans le \`<head>\` :

\`\`\`html
<link rel="stylesheet" href="styles.css" />
\`\`\`

Les **sélecteurs** ciblent des éléments (\`h1\`), des classes (\`.carte\`) ou des identifiants (\`#menu\`).`,
      ),
      lesson(
        4,
        "boites-et-flex",
        "Le modèle de boîte et Flexbox",
        16,
        `# Le modèle de boîte et Flexbox

Chaque élément est une boîte : contenu, \`padding\`, \`border\`, \`margin\`.

Flexbox aligne des éléments sur une ligne ou une colonne :

\`\`\`css
.rangee {
  display: flex;
  gap: 1rem;
  justify-content: space-between;
}
\`\`\`

- \`flex-direction\` : \`row\` ou \`column\`
- \`align-items\` : alignement perpendiculaire
- \`gap\` : espace entre les enfants`,
      ),
      lesson(
        5,
        "responsive",
        "Pages lisibles sur mobile",
        12,
        `# Pages lisibles sur mobile

Le **mobile first** consiste à écrire d'abord les styles pour petit écran, puis à les enrichir.

\`\`\`css
.grille { display: grid; gap: 1rem; }

@media (min-width: 48rem) {
  .grille { grid-template-columns: 1fr 1fr; }
}
\`\`\`

N'oublie pas la balise viewport dans le HTML :

\`\`\`html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
\`\`\``,
      ),
    ],
    quizzes: [
      quiz("html-css-bases", "Quiz : bases HTML & CSS", [
        q("q1", "Quelle balise contient le contenu visible d'une page ?", [
          ["a", "<head>"],
          ["b", "<body>"],
          ["c", "<meta>"],
        ], "b"),
        q("q2", "Que signifie CSS ?", [
          ["a", "Computer Style Sheets"],
          ["b", "Creative Style System"],
          ["c", "Cascading Style Sheets"],
        ], "c"),
        q("q3", "Quelle propriété CSS crée un espace entre des éléments flex ?", [
          ["a", "gap"],
          ["b", "float"],
          ["c", "z-index"],
        ], "a"),
      ]),
    ],
  },
  {
    id: "c-js",
    slug: "javascript-moderne",
    title: "JavaScript moderne",
    description:
      "Variables, fonctions, tableaux et DOM : les bases pour rendre une page interactive.",
    level: "Débutant",
    image: COVERS.javascript.image,
    imageAlt: COVERS.javascript.imageAlt,
    lessonCount: 5,
    category: "code",
    lessons: [
      lesson(
        1,
        "variables",
        "Variables et types",
        11,
        `# Variables et types

En JavaScript moderne, on déclare avec \`const\` (valeur fixe) ou \`let\` (valeur qui change).

\`\`\`js
const prenom = "Amina";
let score = 0;
score = score + 1;
\`\`\`

Types courants : \`string\`, \`number\`, \`boolean\`, \`null\`, \`undefined\`, objets et tableaux.`,
      ),
      lesson(
        2,
        "fonctions",
        "Fonctions",
        13,
        `# Fonctions

Une fonction regroupe des instructions réutilisables.

\`\`\`js
function saluer(nom) {
  return "Bonjour " + nom;
}

const doubler = (n) => n * 2;
\`\`\`

Les fonctions fléchées (\`=>\`) sont très utilisées, surtout comme callbacks.`,
      ),
      lesson(
        3,
        "tableaux",
        "Tableaux et boucles",
        14,
        `# Tableaux et boucles

\`\`\`js
const notes = [12, 15, 9];
const reussites = notes.filter((n) => n >= 10);
const total = notes.reduce((acc, n) => acc + n, 0);
\`\`\`

- \`map\` transforme chaque élément
- \`filter\` garde certains éléments
- \`for...of\` parcourt simplement`,
      ),
      lesson(
        4,
        "dom",
        "Manipuler le DOM",
        15,
        `# Manipuler le DOM

Le DOM est la représentation de la page en objets JavaScript.

\`\`\`js
const bouton = document.querySelector("#valider");
bouton.addEventListener("click", () => {
  document.querySelector("#message").textContent = "Bravo !";
});
\`\`\`

Préfère \`textContent\` à \`innerHTML\` pour afficher du texte saisi par l'utilisateur.`,
      ),
      lesson(
        5,
        "fetch",
        "Appeler une API avec fetch",
        14,
        `# Appeler une API avec fetch

\`\`\`js
const reponse = await fetch("/api/courses");
if (!reponse.ok) throw new Error("Erreur réseau");
const data = await reponse.json();
\`\`\`

Les API REST de Learn & Code renvoient du JSON. En cas d'erreur, le corps a la forme \`{ error: { message, code } }\`.`,
      ),
    ],
    quizzes: [
      quiz("js-bases", "Quiz : bases JavaScript", [
        q("q1", "Quelle déclaration utiliser pour une valeur qui ne sera pas réassignée ?", [
          ["a", "var"],
          ["b", "let"],
          ["c", "const"],
        ], "c"),
        q("q2", "Que renvoie [1, 2, 3].map((n) => n * 2) ?", [
          ["a", "[1, 2, 3]"],
          ["b", "[2, 4, 6]"],
          ["c", "6"],
        ], "b"),
        q("q3", "Quelle méthode écoute un clic sur un bouton ?", [
          ["a", "addEventListener"],
          ["b", "querySelector"],
          ["c", "JSON.parse"],
        ], "a"),
      ]),
    ],
  },
  {
    id: "c-python",
    slug: "python-premiers-pas",
    title: "Python : premiers pas",
    description:
      "Découvre Python pas à pas : affichage, conditions, boucles et petites fonctions utiles.",
    level: "Débutant",
    image: COVERS.python.image,
    imageAlt: COVERS.python.imageAlt,
    lessonCount: 4,
    category: "code",
    lessons: [
      lesson(
        1,
        "bonjour-python",
        "Afficher et calculer",
        10,
        `# Afficher et calculer

\`\`\`python
print("Bonjour, Learn & Code")
age = 16
print(age + 1)
\`\`\`

Python n'utilise pas d'accolades : l'**indentation** (4 espaces) définit les blocs.`,
      ),
      lesson(
        2,
        "conditions",
        "Conditions",
        11,
        `# Conditions

\`\`\`python
note = 13
if note >= 10:
    print("Admis")
else:
    print("À retravailler")
\`\`\`

Les comparaisons : \`==\`, \`!=\`, \`<\`, \`>\`, \`<=\`, \`>=\`.`,
      ),
      lesson(
        3,
        "boucles",
        "Boucles for et while",
        12,
        `# Boucles for et while

\`\`\`python
for i in range(1, 6):
    print(i)

n = 3
while n > 0:
    print(n)
    n -= 1
\`\`\`

\`range(1, 6)\` produit 1, 2, 3, 4, 5.`,
      ),
      lesson(
        4,
        "fonctions-python",
        "Écrire une fonction",
        12,
        `# Écrire une fonction

\`\`\`python
def moyenne(notes):
    return sum(notes) / len(notes)

print(moyenne([12, 14, 16]))
\`\`\`

Une fonction claire a un nom explicite et un seul rôle.`,
      ),
    ],
    quizzes: [
      quiz("python-bases", "Quiz : bases Python", [
        q("q1", "Comment afficher un texte en Python ?", [
          ["a", "echo()"],
          ["b", "print()"],
          ["c", "console.log()"],
        ], "b"),
        q("q2", "Que produit range(1, 4) ?", [
          ["a", "1, 2, 3"],
          ["b", "1, 2, 3, 4"],
          ["c", "0, 1, 2, 3"],
        ], "a"),
        q("q3", "Qu'est-ce qui délimite un bloc en Python ?", [
          ["a", "Les accolades"],
          ["b", "Les parenthèses"],
          ["c", "L'indentation"],
        ], "c"),
      ]),
    ],
  },
  {
    id: "c-git",
    slug: "git-github",
    title: "Git et GitHub",
    description:
      "Versionne ton code, crée des branches et collabore sereinement avec Git et GitHub.",
    level: "Intermédiaire",
    image: COVERS.git.image,
    imageAlt: COVERS.git.imageAlt,
    lessonCount: 4,
    category: "code",
    lessons: [
      lesson(
        1,
        "pourquoi-git",
        "Pourquoi versionner son code",
        9,
        `# Pourquoi versionner son code

Git enregistre l'historique de tes fichiers. Tu peux revenir en arrière, comparer deux versions et travailler à plusieurs sans écraser le travail des autres.

Un dépôt (*repository*) contient les fichiers et tout leur historique.`,
      ),
      lesson(
        2,
        "commit",
        "Le cycle add / commit",
        12,
        `# Le cycle add / commit

\`\`\`bash
git status
git add index.html
git commit -m "Ajoute la page d'accueil"
\`\`\`

Un bon message de commit dit **pourquoi** le changement existe, pas seulement quels fichiers ont bougé.`,
      ),
      lesson(
        3,
        "branches",
        "Travailler avec des branches",
        13,
        `# Travailler avec des branches

\`\`\`bash
git checkout -b feature/quiz
# ... travail ...
git checkout main
git merge feature/quiz
\`\`\`

Une branche isole une fonctionnalité. On fusionne ensuite dans la branche d'intégration.`,
      ),
      lesson(
        4,
        "github",
        "Pousser vers GitHub",
        11,
        `# Pousser vers GitHub

\`\`\`bash
git push -u origin feature/quiz
\`\`\`

Sur GitHub, une *pull request* propose d'intégrer ta branche. L'équipe relit le diff avant de fusionner.`,
      ),
    ],
    quizzes: [
      quiz("git-bases", "Quiz : Git essentiel", [
        q("q1", "Quelle commande enregistre un instantané dans l'historique ?", [
          ["a", "git commit"],
          ["b", "git push"],
          ["c", "git clone"],
        ], "a"),
        q("q2", "À quoi sert une branche ?", [
          ["a", "À supprimer le dépôt"],
          ["b", "À isoler un travail en cours"],
          ["c", "À compiler le CSS"],
        ], "b"),
        q("q3", "Que propose une pull request ?", [
          ["a", "D'acheter un nom de domaine"],
          ["b", "D'intégrer des changements après relecture"],
          ["c", "De formater le disque"],
        ], "b"),
      ]),
    ],
  },
  {
    id: "c-react",
    slug: "react-interfaces",
    title: "React : interfaces interactives",
    description:
      "Composants, props, état et listes : construis une interface React claire et réutilisable.",
    level: "Intermédiaire",
    image: COVERS.web.image,
    imageAlt: COVERS.web.imageAlt,
    lessonCount: 4,
    category: "code",
    lessons: [
      lesson(
        1,
        "composants",
        "Penser en composants",
        12,
        `# Penser en composants

Un composant React est une fonction qui renvoie de l'interface (JSX).

\`\`\`jsx
function Badge({ children }) {
  return <span className="badge">{children}</span>;
}
\`\`\`

On compose l'écran comme des briques : en-tête, carte, pied de page.`,
      ),
      lesson(
        2,
        "props-state",
        "Props et état",
        14,
        `# Props et état

Les **props** viennent du parent. L'**état** (\`useState\`) appartient au composant.

\`\`\`jsx
const [ouvert, setOuvert] = useState(false);
\`\`\`

Quand l'état change, React recalcule l'affichage.`,
      ),
      lesson(
        3,
        "listes",
        "Afficher une liste",
        11,
        `# Afficher une liste

\`\`\`jsx
{cours.map((item) => (
  <CourseCard key={item.id} course={item} />
))}
\`\`\`

La prop \`key\` doit être stable et unique parmi les frères.`,
      ),
      lesson(
        4,
        "effets",
        "Charger des données",
        13,
        `# Charger des données

\`useEffect\` sert aux effets de bord, par exemple un appel API au montage.

\`\`\`jsx
useEffect(() => {
  let actif = true;
  listCourses().then((data) => {
    if (actif) setCours(data);
  });
  return () => {
    actif = false;
  };
}, []);
\`\`\``,
      ),
    ],
    quizzes: [
      quiz("react-bases", "Quiz : bases React", [
        q("q1", "Que renvoie un composant React ?", [
          ["a", "Une requête SQL"],
          ["b", "De l'interface (JSX)"],
          ["c", "Un fichier CSS"],
        ], "b"),
        q("q2", "Quel hook mémorise une valeur locale ?", [
          ["a", "useState"],
          ["b", "useMemo uniquement"],
          ["c", "fetch"],
        ], "a"),
        q("q3", "Pourquoi fournir une key dans une liste ?", [
          ["a", "Pour chiffrer les données"],
          ["b", "Pour aider React à identifier chaque élément"],
          ["c", "Pour changer la couleur"],
        ], "b"),
      ]),
    ],
  },
  {
    id: "c-sql",
    slug: "sql-bases-de-donnees",
    title: "SQL et bases de données",
    description:
      "Tables, SELECT, filtres et jointures : interroge une base MySQL avec des requêtes claires.",
    level: "Intermédiaire",
    image: COVERS.sql.image,
    imageAlt: COVERS.sql.imageAlt,
    lessonCount: 4,
    category: "code",
    lessons: [
      lesson(
        1,
        "tables",
        "Tables et colonnes",
        10,
        `# Tables et colonnes

Une base relationnelle range les données dans des **tables**. Chaque ligne est un enregistrement, chaque colonne un champ.

Exemple : table \`users\` avec \`id\`, \`email\`, \`name\`.`,
      ),
      lesson(
        2,
        "select",
        "Lire avec SELECT",
        12,
        `# Lire avec SELECT

\`\`\`sql
SELECT id, title, level
FROM courses
WHERE level = 'Débutant'
ORDER BY title
LIMIT 10;
\`\`\`

\`WHERE\` filtre, \`ORDER BY\` trie, \`LIMIT\` borne le nombre de lignes.`,
      ),
      lesson(
        3,
        "insert-update",
        "Insérer et mettre à jour",
        11,
        `# Insérer et mettre à jour

\`\`\`sql
INSERT INTO users (name, email)
VALUES ('Amina N.', 'amina@example.cm');

UPDATE courses
SET lesson_count = 6
WHERE slug = 'html-css-debuter';
\`\`\`

Toujours cibler la bonne ligne avec \`WHERE\` lors d'un \`UPDATE\` ou d'un \`DELETE\`.`,
      ),
      lesson(
        4,
        "jointures",
        "Relier deux tables",
        14,
        `# Relier deux tables

\`\`\`sql
SELECT users.name, courses.title
FROM enrollments
JOIN users ON users.id = enrollments.user_id
JOIN courses ON courses.id = enrollments.course_id;
\`\`\`

Une jointure rapproche des lignes qui partagent une clé.`,
      ),
    ],
    quizzes: [
      quiz("sql-bases", "Quiz : SQL essentiel", [
        q("q1", "Quelle instruction lit des données ?", [
          ["a", "SELECT"],
          ["b", "DROP"],
          ["c", "GRANT"],
        ], "a"),
        q("q2", "À quoi sert WHERE ?", [
          ["a", "À créer une table"],
          ["b", "À filtrer les lignes"],
          ["c", "À redémarrer MySQL"],
        ], "b"),
        q("q3", "Que fait JOIN ?", [
          ["a", "Il fusionne deux bases"],
          ["b", "Il relie des tables via une clé"],
          ["c", "Il chiffre les mots de passe"],
        ], "b"),
      ]),
    ],
  },
  {
    id: "c-java",
    slug: "java-premiers-programmes",
    title: "Java : premiers programmes",
    description:
      "Écris tes premiers programmes Java : classe, méthode main, variables, conditions et boucles.",
    level: "Débutant",
    image: COVERS.java.image,
    imageAlt: COVERS.java.imageAlt,
    lessonCount: 3,
    category: "code",
    lessons: [
      lesson(
        1,
        "classe-et-main",
        "Classe et méthode main",
        12,
        `# Classe et méthode main

Un programme Java vit dans une **classe**. L'exécution commence dans la méthode \`main\`.

\`\`\`java
public class Bonjour {
  public static void main(String[] args) {
    System.out.println("Bonjour");
  }
}
\`\`\`

- Le nom du fichier public doit correspondre au nom de la classe : \`Bonjour.java\`.
- \`System.out.println\` affiche une ligne dans la console.

> Compile avec \`javac Bonjour.java\`, puis lance avec \`java Bonjour\`.`,
      ),
      lesson(
        2,
        "variables-java",
        "Variables et types",
        12,
        `# Variables et types

Java est un langage **typé** : chaque variable a un type déclaré.

\`\`\`java
int age = 16;
double moyenne = 14.5;
String prenom = "Amina";
boolean inscrit = true;
\`\`\`

- \`int\` : nombre entier.
- \`double\` : nombre à virgule.
- \`String\` : texte.
- \`boolean\` : vrai ou faux.`,
      ),
      lesson(
        3,
        "conditions-boucles-java",
        "Conditions et boucles",
        14,
        `# Conditions et boucles

\`if\` choisit un chemin. \`for\` répète un bloc un nombre connu de fois.

\`\`\`java
if (age >= 18) {
  System.out.println("Majeur");
} else {
  System.out.println("Mineur");
}

for (int i = 1; i <= 3; i++) {
  System.out.println(i);
}
\`\`\`

Les accolades \`{ }\` délimitent chaque bloc.`,
      ),
    ],
    quizzes: [
      quiz("java-bases", "Quiz : bases Java", [
        q("q1", "Où commence l'exécution d'un programme Java ?", [
          ["a", "Dans la méthode main"],
          ["b", "Dans le constructeur uniquement"],
          ["c", "Dans le fichier CSS"],
        ], "a"),
        q("q2", "Quel type stocke le texte \"Amina\" ?", [
          ["a", "int"],
          ["b", "String"],
          ["c", "boolean"],
        ], "b"),
        q("q3", "Que fait System.out.println ?", [
          ["a", "Il lit le clavier"],
          ["b", "Il affiche une ligne dans la console"],
          ["c", "Il crée une base de données"],
        ], "b"),
      ]),
    ],
  },
  {
    id: "c-cpp",
    slug: "cpp-bases",
    title: "C++ : les bases",
    description:
      "Découvre C++ : programme minimal, types, entrées-sorties et premières fonctions.",
    level: "Intermédiaire",
    image: COVERS.cpp.image,
    imageAlt: COVERS.cpp.imageAlt,
    lessonCount: 3,
    category: "code",
    lessons: [
      lesson(
        1,
        "programme-minimal",
        "Un programme C++ minimal",
        12,
        `# Un programme C++ minimal

Un programme C++ commence dans \`main\`. La bibliothèque \`iostream\` fournit l'affichage.

\`\`\`cpp
#include <iostream>

int main() {
  std::cout << "Bonjour" << std::endl;
  return 0;
}
\`\`\`

- \`#include\` importe une bibliothèque.
- \`std::cout\` écrit dans la console.
- \`return 0\` indique que le programme s'est terminé normalement.`,
      ),
      lesson(
        2,
        "types-et-cin",
        "Types et saisie",
        12,
        `# Types et saisie

\`\`\`cpp
int age = 16;
double note = 14.5;
std::string prenom = "Amina";

std::cout << "Ton âge ? ";
std::cin >> age;
\`\`\`

- \`int\` et \`double\` stockent des nombres.
- \`std::string\` stocke du texte. Il faut \`#include <string>\`.
- \`std::cin\` lit une valeur saisie au clavier.`,
      ),
      lesson(
        3,
        "fonctions-cpp",
        "Écrire une fonction",
        14,
        `# Écrire une fonction

Une fonction a un type de retour, un nom et des paramètres.

\`\`\`cpp
int somme(int a, int b) {
  return a + b;
}

int main() {
  std::cout << somme(2, 3) << std::endl;
  return 0;
}
\`\`\`

\`somme(2, 3)\` renvoie \`5\`. Le \`return\` rend le résultat à l'appelant.`,
      ),
    ],
    quizzes: [
      quiz("cpp-bases", "Quiz : bases C++", [
        q("q1", "Quelle fonction est le point d'entrée d'un programme C++ ?", [
          ["a", "main"],
          ["b", "start"],
          ["c", "cout"],
        ], "a"),
        q("q2", "À quoi sert std::cout ?", [
          ["a", "À lire le clavier"],
          ["b", "À afficher dans la console"],
          ["c", "À compiler le fichier"],
        ], "b"),
        q("q3", "Que renvoie une fonction déclarée int somme(...) ?", [
          ["a", "Un texte"],
          ["b", "Un entier"],
          ["c", "Rien, toujours"],
        ], "b"),
      ]),
    ],
  },
  {
    id: "c-arduino",
    slug: "arduino-premiers-montages",
    title: "Arduino : premiers montages",
    description:
      "Programme une carte Arduino : structure setup et loop, broches, LED et lecture d'un bouton.",
    level: "Débutant",
    image: COVERS.arduino.image,
    imageAlt: COVERS.arduino.imageAlt,
    lessonCount: 3,
    category: "code",
    lessons: [
      lesson(
        1,
        "setup-et-loop",
        "setup et loop",
        12,
        `# setup et loop

Un croquis Arduino a deux fonctions obligatoires.

\`\`\`cpp
void setup() {
  // exécuté une seule fois au démarrage
}

void loop() {
  // répété en boucle tant que la carte est alimentée
}
\`\`\`

- \`setup\` prépare les broches et la liaison série.
- \`loop\` contient le comportement qui se répète.

Le langage des croquis Arduino est proche du **C++**.`,
      ),
      lesson(
        2,
        "allumer-une-led",
        "Allumer une LED",
        14,
        `# Allumer une LED

\`\`\`cpp
const int led = 13;

void setup() {
  pinMode(led, OUTPUT);
}

void loop() {
  digitalWrite(led, HIGH);
  delay(500);
  digitalWrite(led, LOW);
  delay(500);
}
\`\`\`

- \`pinMode\` choisit une broche en sortie.
- \`HIGH\` allume, \`LOW\` éteint.
- \`delay(500)\` attend 500 millisecondes.

La broche 13 est souvent reliée à la LED intégrée de la carte.`,
      ),
      lesson(
        3,
        "lire-un-bouton",
        "Lire un bouton",
        14,
        `# Lire un bouton

\`\`\`cpp
const int bouton = 2;
const int led = 13;

void setup() {
  pinMode(bouton, INPUT_PULLUP);
  pinMode(led, OUTPUT);
}

void loop() {
  int etat = digitalRead(bouton);
  digitalWrite(led, etat == LOW ? HIGH : LOW);
}
\`\`\`

\`INPUT_PULLUP\` active la résistance interne. Avec ce montage, le bouton appuyé renvoie \`LOW\`.`,
      ),
    ],
    quizzes: [
      quiz("arduino-bases", "Quiz : bases Arduino", [
        q("q1", "Quelle fonction s'exécute une seule fois au démarrage ?", [
          ["a", "loop"],
          ["b", "setup"],
          ["c", "delay"],
        ], "b"),
        q("q2", "Que fait digitalWrite(led, HIGH) ?", [
          ["a", "Il éteint la broche"],
          ["b", "Il met la broche à l'état haut"],
          ["c", "Il lit un bouton"],
        ], "b"),
        q("q3", "À quoi sert delay(500) ?", [
          ["a", "À attendre 500 millisecondes"],
          ["b", "À changer de broche"],
          ["c", "À compiler le croquis"],
        ], "a"),
      ]),
    ],
  },
];

export function courseSummaries() {
  return COURSES.map((course) => ({
    id: course.id,
    slug: course.slug,
    title: course.title,
    description: course.description,
    level: course.level,
    image: course.image,
    imageAlt: course.imageAlt,
    lessonCount: course.lessonCount,
    category: course.category,
  }));
}
