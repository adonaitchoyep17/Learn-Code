# Frontend Learn & Code

Application React (Vite) du site Learn & Code. L'interface est en français.

## Lancer

```bash
cd frontend
npm install
npm run dev
```

Le site est servi sur [http://localhost:5173](http://localhost:5173).

Build de production :

```bash
npm run build
```

Le build compile l'application puis pré-rend les pages publiques en HTML (`scripts/prerender.mjs`) : accueil, catalogue, cours, leçons, quiz, Académie, niveaux et matières. Chaque fichier contient le contenu, un `<title>` unique, la description, le canonical, Open Graph et le JSON-LD. `sitemap.xml` et `robots.txt` sont générés dans `dist/`.

`VITE_SITE_URL` définit l'URL publique (défaut : `https://learn-code.example`). Le serveur de développement Vite et le proxy `/api` ne changent pas.

En production, l'hébergeur doit servir `cours/index.html` pour `/cours` (et de même pour les autres routes pré-rendues), sans renvoyer systématiquement la page d'accueil.

## Illustrations des cours

Les couvertures WebP sont dans `public/covers/` :

| Fichier | Cours |
|---------|--------|
| `html-css.webp` | HTML & CSS pour débuter (logos HTML5 et CSS3) |
| `developpement-web.webp` | React : interfaces interactives |
| `programmation.webp` | JavaScript moderne |
| `python.webp` | Python : premiers pas |
| `java.webp` | Java : premiers programmes |
| `cpp.webp` | C++ : les bases |
| `arduino.webp` | Arduino : premiers montages |
| `sql.webp` | SQL et bases de données |
| `securite-informatique.webp` | Informatique (Académie, tous les niveaux) |

Git et GitHub garde une couverture générée : aucune illustration fournie ne montre le versionnement.

## Données : mock ou API réelle

Tous les accès réseau passent par `src/api/`. Le commutateur est la variable `VITE_USE_MOCK` :

| Valeur | Effet |
|--------|--------|
| absente ou `true` (défaut) | Données fictives dans `src/mocks/`, aucun backend requis |
| `false` | Appels `fetch` vers `/api` (proxy Vite → `http://localhost:3000`) |

Copie `.env.example` vers `.env` pour changer le mode.

Compte de démonstration (mock) :

- e-mail : `eleve@learncode.cm`
- mot de passe : `LearnCode1!`

Le JWT mock est stocké dans `localStorage` (`lc-token`). La progression mock est aussi locale.

## Contrat API attendu

Préfixe : `/api`. Corps JSON. Authentification : en-tête `Authorization: Bearer <jwt>`.

Erreurs :

```json
{ "error": { "message": "Texte lisible", "code": "INVALID_CREDENTIALS" } }
```

### Auth

| Méthode | Chemin | Corps | Réponse |
|---------|--------|-------|---------|
| `POST` | `/api/auth/register` | `{ name, email, password }` | `{ token, user }` |
| `POST` | `/api/auth/login` | `{ email, password }` | `{ token, user }` |
| `GET` | `/api/auth/me` | — | `{ user }` |

`user` : `{ id, name, email }`.

### Cours de programmation

Liste paginée :

`GET /api/courses?page=1&limit=6&level=Débutant`

```json
{
  "data": [
    {
      "id": "c-html-css",
      "slug": "html-css-debuter",
      "title": "HTML & CSS pour débuter",
      "description": "…",
      "level": "Débutant",
      "image": "/covers/developpement-web.webp",
      "imageAlt": "Maquette d'un site sur un écran et un téléphone, avec des symboles de code",
      "lessonCount": 5
    }
  ],
  "pagination": { "page": 1, "limit": 6, "total": 6, "totalPages": 1 }
}
```

| Méthode | Chemin | Auth | Réponse |
|---------|--------|------|---------|
| `GET` | `/api/courses/:slug` | optionnelle | cours + `lessons[]` (`done` si connecté) + `quizzes[]` |
| `GET` | `/api/courses/:slug/lessons/:lessonSlug` | optionnelle | `{ course, lesson, previous, next }` (`lesson.content` en Markdown) |
| `POST` | `/api/courses/:slug/lessons/:lessonSlug/complete` | oui | `{ ok, done }` |
| `GET` | `/api/courses/:slug/quizzes/:quizSlug` | optionnelle | `{ course, quiz }` sans les bonnes réponses |
| `POST` | `/api/courses/:slug/quizzes/:quizSlug/submit` | oui | `{ score, total, details }` |

Soumission de quiz : `{ "answers": { "q1": "b", "q2": "a" } }`.

### Académie (collège / lycée)

Niveaux : `6e`, `5e`, `4e`, `3e`, `2nde`, `1ere`, `terminale`.

| Méthode | Chemin | Réponse |
|---------|--------|---------|
| `GET` | `/api/academy` | `{ title, intro, levels[] }` |
| `GET` | `/api/academy/levels/:levelSlug` | `{ level, subjects[] }` (cartes : titre, description, niveau, image, nombre de leçons) |
| `GET` | `/api/academy/levels/:levelSlug/subjects/:subjectSlug` | `{ level, course }` avec chapitres, leçons, quiz |
| `GET` | `…/lessons/:lessonSlug` | même forme qu'une leçon de cours |
| `POST` | `…/lessons/:lessonSlug/complete` | `{ ok, done }` (auth) |
| `GET` | `…/quizzes/:quizSlug` | quiz sans correction |
| `POST` | `…/quizzes/:quizSlug/submit` | score + correction (auth) |

### Statistiques

`GET /api/stats` renvoie les totaux du catalogue (`courses`, `levels`, `lessons`, `quizzes`).

### Progression

`GET /api/progress` (auth) :

```json
{
  "courses": [
    {
      "key": "html-css-debuter",
      "title": "HTML & CSS pour débuter",
      "href": "/cours/html-css-debuter",
      "completedLessons": 2,
      "totalLessons": 5,
      "percent": 40
    }
  ]
}
```

## Pages

- `/` Accueil
- `/cours` Catalogue paginé
- `/cours/:slug` Fiche cours
- `/cours/:slug/lecons/:lessonSlug` Leçon
- `/cours/:slug/quiz/:quizSlug` Quiz
- `/academie` Présentation et choix de niveau
- `/academie/:levelSlug` Matières
- `/academie/:levelSlug/:subjectSlug` Chapitres
- `/connexion`, `/inscription`, `/tableau-de-bord`
