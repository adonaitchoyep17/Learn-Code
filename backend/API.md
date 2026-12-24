# API Learn & Code

Documentation de l'API REST du backend (`/backend`). Préfixe : `/api`. Corps et réponses en JSON.

Le front React (Vite) appelle ces routes via le proxy `/api` → `http://localhost:3000`.

## Lancer MySQL en local

### Avec Docker Compose

Depuis `backend/` :

```bash
docker compose up -d
```

Cela démarre MySQL 8 sur le port `3306` avec :

- base : `learncode`
- utilisateur : `learncode`
- mot de passe : `change-me`

### Sans Docker

Installe MySQL 8, puis crée la base et l'utilisateur :

```sql
CREATE DATABASE learncode CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE learncode_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'learncode'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON learncode.* TO 'learncode'@'localhost';
GRANT ALL PRIVILEGES ON learncode_test.* TO 'learncode'@'localhost';
FLUSH PRIVILEGES;
```

## Configuration

```bash
cp backend/.env.example backend/.env
```

Variables principales :

| Variable | Rôle |
|----------|------|
| `PORT` | Port HTTP (défaut `3000`) |
| `FRONTEND_URL` | Origine CORS autorisée (ex. `http://localhost:5173`) |
| `JWT_SECRET` | Secret de signature des jetons |
| `JWT_EXPIRES_IN` | Durée de vie du JWT (défaut `7d`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Connexion MySQL |
| `AUTH_RATE_LIMIT_WINDOW_MS`, `AUTH_RATE_LIMIT_MAX` | Limite de débit sur `/api/auth` |

Aucun secret réel n'est versionné.

## Migrations et seed

À la racine, après `npm install` :

```bash
npm run migrate
npm run seed
```

Ou dans `backend/` : `npm run db:setup`.

Le seed recrée le catalogue et deux comptes de démonstration :

| Rôle | E-mail | Mot de passe |
|------|--------|--------------|
| student | `eleve@learncode.cm` | `LearnCode1!` |
| admin | `admin@learncode.cm` | `LearnCode1!` |

Cours d'exemple :

- `html-css-debuter` — programmation, HTML & CSS
- `python-premiers-pas` — programmation, Python
- `maths-3e-nombres-calculs` — académie, maths, 3e

Chaque cours contient des leçons en Markdown et au moins un quiz.

## Lancer l'API

```bash
npm run dev:backend
# ou : cd backend && npm run dev
```

Vérification : `curl http://localhost:3000/api/health`

## Tests

Les tests d'intégration utilisent MySQL (base `learncode_test` par défaut) :

```bash
# optionnel si l'utilisateur root local est accessible
MYSQL_ROOT_PASSWORD=root npm run prepare-test-db -w backend
npm test
```

En CI, un service MySQL 8 est démarré, puis lint, migrations, seed et tests sont exécutés.

## Authentification

Envoie le JWT dans l'en-tête :

```http
Authorization: Bearer <token>
```

Les mots de passe sont hachés avec bcrypt. Les rôles sont `student` et `admin`.

## Format d'erreur

Toutes les erreurs suivent :

```json
{ "error": { "message": "Texte lisible", "code": "VALIDATION_ERROR" } }
```

| Code | HTTP |
|------|------|
| `VALIDATION_ERROR` | 400 |
| `UNAUTHORIZED` | 401 |
| `FORBIDDEN` | 403 |
| `NOT_FOUND` | 404 |
| `CONFLICT` | 409 |
| `INTERNAL` | 500 |

Un dépassement de limite de débit sur `/api/auth` répond `429` avec le même format.

## Routes

### Santé

`GET /api/health` → `{ status: "ok", service, database }`

### Auth

| Méthode | Chemin | Auth | Corps | Réponse |
|---------|--------|------|-------|---------|
| `POST` | `/api/auth/register` | non | `{ name, email, password, grade? }` | `201 { token, user }` |
| `POST` | `/api/auth/login` | non | `{ email, password }` | `{ token, user }` |
| `GET` | `/api/auth/me` | oui | — | `{ user }` |

`user` : `{ id, name, email, role, grade, createdAt }`

`grade` (inscription, optionnel) : `6e`, `5e`, `4e`, `3e`, `2nde`, `1ere`, `terminale`.

### Catalogue

`GET /api/courses?page=1&limit=12&level=&track=&grade=&subject=&search=`

Filtres :

- `level` : `debutant` \| `intermediaire` \| `avance`
- `track` : `programmation` \| `academie`
- `grade` : `6e` \| `5e` \| `4e` \| `3e` \| `2nde` \| `1ere` \| `terminale`
- `subject` : `maths` \| `physique-chimie` \| `svt` \| `informatique` \| `francais` \| `anglais`
- `search` : recherche dans le titre et la description

Réponse :

```json
{
  "data": [
    {
      "id": 1,
      "slug": "html-css-debuter",
      "title": "HTML & CSS pour débuter",
      "description": "…",
      "level": "debutant",
      "imageUrl": "/covers/html-css.webp",
      "lessonCount": 3,
      "track": "programmation",
      "grade": null,
      "subject": null,
      "language": "html-css",
      "durationMinutes": 75
    }
  ],
  "pagination": { "page": 1, "limit": 12, "total": 3, "totalPages": 1 }
}
```

`GET /api/courses/:slug` (auth optionnelle)

```json
{
  "course": { "id": 1, "slug": "…", "title": "…", "description": "…", "level": "…", "imageUrl": "…", "track": "…", "grade": null, "subject": null, "language": "…", "durationMinutes": 75 },
  "lessons": [{ "id": 1, "title": "…", "order": 1, "completed": false, "hasQuiz": false }]
}
```

`completed` vaut `false` si l'appelant n'est pas connecté.

### Leçons

`GET /api/lessons/:id` (auth optionnelle ; si connecté, la leçon est enregistrée comme dernière consultation)

```json
{
  "lesson": {
    "id": 1,
    "courseId": 1,
    "courseSlug": "html-css-debuter",
    "title": "…",
    "order": 1,
    "content": "# Markdown…",
    "hasQuiz": false,
    "durationMinutes": 20
  },
  "prevLessonId": null,
  "nextLessonId": 2
}
```

`POST /api/lessons/:id/complete` (auth) → `{ completed: true, courseProgress }`

`courseProgress` : `{ completedLessons, totalLessons, percent }`

### Quiz

`GET /api/lessons/:id/quiz` → `{ quiz: { id, questions: [{ id, text, choices: [{ id, text }] }] } }`

Les bonnes réponses et les explications ne sont pas exposées.

`POST /api/quizzes/:id/submit` (auth)

Corps : `{ "answers": [{ "questionId": 1, "choiceId": 2 }] }`

Réponse :

```json
{
  "score": 2,
  "total": 3,
  "percent": 67,
  "results": [
    { "questionId": 1, "correct": true, "correctChoiceId": 2, "explanation": "…" }
  ]
}
```

### Progression

`GET /api/me/progress` (auth)

```json
{
  "courses": [
    {
      "courseId": 1,
      "slug": "html-css-debuter",
      "title": "HTML & CSS pour débuter",
      "completedLessons": 1,
      "totalLessons": 3,
      "percent": 33,
      "lastQuizScore": 67,
      "lastLessonId": 2
    }
  ]
}
```

`lastLessonId` est la dernière leçon consultée ou terminée du cours, pour un bouton « Reprendre ». `lastQuizScore` est le pourcentage du dernier essai, ou `null`.

### Stats

`GET /api/stats` → `{ courses, grades, lessons, quizzes }`

`grades` est le nombre de niveaux scolaires distincts couverts par les cours `academie`.

### Admin

`GET /api/admin/ping` (auth, rôle `admin`) → `{ ok: true, role: "admin" }`

Un compte `student` reçoit `403 FORBIDDEN`.
