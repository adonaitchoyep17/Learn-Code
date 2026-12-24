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
      "image": "https://…",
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
