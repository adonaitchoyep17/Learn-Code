# APIs Learn & Code et Académie

Deux API REST indépendantes partagent le même contrat, le même préfixe `/api` et des corps JSON. Chaque front n'a qu'à pointer `VITE_API_URL` vers son API.

| Service | Identifiant | Port local | Base MySQL | Front local |
|---------|-------------|------------|------------|-------------|
| Learn & Code | `learncode` | `4000` | `learncode` | `http://localhost:5173` |
| Académie | `academie` | `4001` | `learncode_academie` | `http://localhost:5174` |

En production, les origines CORS typiques sont le domaine principal pour Learn & Code et le sous-domaine `academie.` pour l'Académie.

Le socle commun vit dans `backend/shared`. Chaque service a sa config, ses seeds, son `.env` et son processus.

## Lancer MySQL en local

### Avec Docker Compose

Depuis `backend/` :

```bash
docker compose up -d
```

MySQL 8 écoute sur `3306` et initialise :

- bases : `learncode`, `learncode_test`, `learncode_academie`, `learncode_academie_test`
- utilisateur Learn & Code : `learncode` / `change-me` (uniquement les bases Learn & Code)
- utilisateur Académie : `academie` / `change-me` (uniquement les bases Académie)

Si un volume Docker existe déjà, recrée-le pour rejouer l'initialisation : `docker compose down -v && docker compose up -d`.

### Sans Docker

```sql
CREATE DATABASE learncode CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE learncode_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE learncode_academie CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE learncode_academie_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'learncode'@'localhost' IDENTIFIED BY 'change-me';
CREATE USER 'academie'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON learncode.* TO 'learncode'@'localhost';
GRANT ALL PRIVILEGES ON learncode_test.* TO 'learncode'@'localhost';
GRANT ALL PRIVILEGES ON learncode_academie.* TO 'academie'@'localhost';
GRANT ALL PRIVILEGES ON learncode_academie_test.* TO 'academie'@'localhost';
FLUSH PRIVILEGES;
```

## Configuration

```bash
cp backend/learncode/.env.example backend/learncode/.env
cp backend/academie/.env.example backend/academie/.env
```

Variables principales, **propres à chaque service** :

| Variable | Learn & Code | Académie |
|----------|--------------|----------|
| `SERVICE_ID` | `learncode` | `academie` |
| `PORT` | `4000` | `4001` |
| `FRONTEND_URL` | origine du front Learn & Code | origine du front Académie |
| `JWT_SECRET` | secret Learn & Code | secret Académie, distinct |
| `JWT_ISSUER` | `learncode` | `academie` |
| `JWT_AUDIENCE` | `learncode-api` | `academie-api` |
| `ENCRYPTION_KEY` | clé 2FA Learn & Code | clé 2FA Académie, distincte |
| `DB_USER` / `DB_NAME` | `learncode` / `learncode` | `academie` / `learncode_academie` |

Autres variables communes : `JWT_EXPIRES_IN`, `TWO_FACTOR_EXPIRES_IN`, `TRUST_PROXY`, `ALLOW_DEMO_SEED`, `DB_HOST`, `DB_PORT`, `DB_PASSWORD`, `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED`, `DB_SSL_CA`, `DB_CONNECTION_LIMIT`, limites de débit, `LOGIN_MAX_FAILURES`, `LOGIN_LOCK_MINUTES`, `LOGIN_EVENT_RETENTION_DAYS`, `NETLIFY_PROXY_SECRET`, `NETLIFY_SITE_URL`, `CRON_SECRET`.

Un JWT Learn & Code est rejeté par l'API Académie, et inversement : secrets distincts + vérification de `iss`, `aud` et `svc`.

## Migrations et seed

À la racine, après `npm install` :

```bash
npm run migrate
npm run seed
```

Ou par service :

```bash
npm run migrate:learncode && npm run seed:learncode
npm run migrate:academie && npm run seed:academie
```

Le seed recrée le catalogue du service. Hors production, il crée les comptes de démonstration s'ils n'existent pas encore. En production, le seed de démonstration est refusé sauf `ALLOW_DEMO_SEED=true`. Ne pas contourner cette protection.

Pour charger uniquement le catalogue en production, sans créer de compte ni mot de passe connu :

```bash
npm run migrate:academie
npm run seed:catalog:academie
```

`seed:catalog` insère les cours dont le slug n'existe pas encore. Il ne crée aucun utilisateur et n'efface pas les comptes, sessions ou progressions.

La migration `003_lesson_chapter.sql` ajoute la colonne nullable `lessons.chapter` sans modifier les lignes déjà présentes. Le seed Académie renseigne ensuite un chapitre par leçon, selon la classe et la matière.

### Comptes Learn & Code

| Rôle | E-mail | Mot de passe |
|------|--------|--------------|
| student | `eleve@learncode.cm` | `LearnCode1!` |
| admin | `admin@learncode.cm` | `LearnCode1!` |

Cours : `html-css-debuter`, `python-premiers-pas` (`track=programmation`).

### Comptes Académie

| Rôle | E-mail | Mot de passe |
|------|--------|--------------|
| student | `eleve@academie.learncode.cm` | `Academie1!` |
| admin | `admin@academie.learncode.cm` | `Academie1!` |

Cours : 42 parcours, un par classe et par matière, slug `{classe}-{matiere}` (ex. `3e-mathematiques`, `6e-francais`, `terminale-anglais`). Classes : `6e` … `terminale`. Matières API : `maths`, `physique-chimie`, `svt`, `informatique`, `francais`, `anglais`.

## Lancer les API

```bash
npm run dev:backend
# Learn & Code : http://localhost:4000
# Académie     : http://localhost:4001
```

Vérifications :

```bash
curl http://localhost:4000/api/health
curl http://localhost:4001/api/health
```

## Tests

```bash
MYSQL_ROOT_PASSWORD=root npm run prepare-test-db
npm run test:backend
```

`npm run test:learncode` et `npm run test:academie` exécutent la suite métier de chaque service. `npm run test:isolation` vérifie l'inscription séparée, le rejet croisé des JWT, l'isolation des cours/progressions et le CORS.

## Authentification

Envoie le JWT dans l'en-tête :

```http
Authorization: Bearer <token>
```

Les mots de passe sont hachés avec bcrypt. Les rôles sont `student` et `admin`.

Mesures de sécurité, **dans chaque base** :

- politique de mot de passe à l'inscription et au changement (8 caractères, lettre et chiffre)
- verrouillage temporaire après 5 échecs
- sessions JWT révocables (`sid` + `token_version`)
- secrets TOTP chiffrés au repos (AES-256-GCM) + codes de secours
- limitation de débit globale et renforcée sur les routes sensibles
- helmet, CORS limité au `FRONTEND_URL` du service, SQL paramétré
- journaux de connexion (e-mail + IP) conservés **30 jours** par défaut (`LOGIN_EVENT_RETENTION_DAYS`, entre 1 et 365)
- suppression de compte authentifiée, avec confirmation par mot de passe

La purge des journaux ne repose pas sur un `setInterval` (inadapté au serverless). Elle s'exécute :

- de façon opportuniste après l'écriture d'un journal (au plus une fois par minute et par instance)
- via `GET /api/internal/cron/purge-login-events` (Cron Vercel, en-tête `Authorization: Bearer $CRON_SECRET`)
- via `npm run purge-login-events -w academie-api`

### Adresse IP

L'IP journalisée et utilisée pour la limitation de débit n'est **jamais** lue depuis un `X-Forwarded-For` ou un `x-nf-client-connection-ip` envoyé directement par un client.

En production, le front Académie (Netlify) réécrit `/api/*` vers l'API Vercel. Vercel écrase `X-Forwarded-For` et ne transmet pas l'IP d'origine d'un proxy amont. Sans vérification supplémentaire, l'API retombe donc sur l'IP fiable fournie par Vercel (`x-real-ip` / `x-vercel-forwarded-for`) : c'est alors l'IP de sortie Netlify, pas celle de l'élève, mais elle ne peut pas être falsifiée par le navigateur.

Pour journaliser l'IP réelle de l'élève, activer une **réécriture proxy Netlify signée** (uniquement vers une URL externe, donc Vercel) :

```toml
[[redirects]]
  from = "/api/*"
  to = "https://<projet-api-academie>.vercel.app/api/:splat"
  status = 200
  force = true
  signed = "NETLIFY_PROXY_SECRET"
```

Netlify envoie alors un JWS HMAC HS256 dans `x-nf-sign`. L'API vérifie la signature avec le même secret (`NETLIFY_PROXY_SECRET`, 32 caractères minimum), l'émetteur `netlify`, l'expiration, et éventuellement `NETLIFY_SITE_URL`. Seulement ensuite elle accepte `x-nf-client-connection-ip`. Une signature absente ou invalide fait retomber sur l'IP plateforme.

Si la 2FA est activée, `POST /api/auth/login` renvoie `{ requiresTwoFactor, twoFactorToken }` : il faut ensuite `POST /api/auth/2fa/verify`.

Les comptes, sessions, 2FA et progressions ne sont **pas** partagés entre les deux API. Un même e-mail peut exister des deux côtés, avec des mots de passe indépendants.

## Format d'erreur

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

Un dépassement de limite de débit répond `429` avec le même format.

## Routes (identiques sur les deux API)

### Santé

`GET /api/health` → `{ status: "ok", service, database }`

`service` vaut `learncode` ou `academie`.

### Auth

| Méthode | Chemin | Auth | Corps | Réponse |
|---------|--------|------|-------|---------|
| `POST` | `/api/auth/register` | non | `{ name, email, password, grade? }` | `201 { token, user }` |
| `POST` | `/api/auth/login` | non | `{ email, password }` | `{ token, user }` ou `{ requiresTwoFactor, twoFactorToken }` |
| `POST` | `/api/auth/2fa/verify` | non | `{ twoFactorToken, code }` | `{ token, user }` |
| `GET` | `/api/auth/me` | oui | — | `{ user }` |
| `POST` | `/api/auth/logout` | oui | — | `{ ok: true }` |

`user` : `{ id, name, email, role, grade, twoFactorEnabled, createdAt }`

Le champ `code` accepte un TOTP à 6 chiffres ou un code de secours.

`grade` : `6e`, `5e`, `4e`, `3e`, `2nde`, `1ere`, `terminale`.

- Learn & Code : facultatif à l'inscription.
- Académie : **obligatoire** à l'inscription d'un élève.

### Catalogue

`GET /api/courses?page=1&limit=12&level=&track=&grade=&subject=&search=`

Filtres :

- `level` : `debutant` \| `intermediaire` \| `avance`
- `track` : `programmation` \| `academie`
- `grade` : `6e` \| `5e` \| `4e` \| `3e` \| `2nde` \| `1ere` \| `terminale`
- `subject` : `maths` \| `physique-chimie` \| `svt` \| `informatique` \| `francais` \| `anglais`
- `search` : recherche dans le titre et la description

Learn & Code ne sert que des cours `programmation`. L'Académie ne sert que des cours `academie`. Un slug de l'autre catalogue répond `404`.

`GET /api/courses/:slug` (auth optionnelle) → `{ course, lessons }`

Chaque élément de `lessons` :

```json
{
  "id": 10,
  "title": "Racines carrées et équations : découvrir",
  "order": 1,
  "completed": false,
  "hasQuiz": false,
  "chapter": "Racines carrées et équations",
  "durationMinutes": 20
}
```

`chapter` est le titre du chapitre (`string`) ou `null` s'il n'y en a pas. `durationMinutes` est la même durée que celle de `GET /api/lessons/:id`.

### Leçons

`GET /api/lessons/:id` (auth optionnelle)

```json
{
  "lesson": {
    "id": 10,
    "courseId": 1,
    "courseSlug": "3e-mathematiques",
    "title": "Racines carrées et équations : découvrir",
    "chapter": "Racines carrées et équations",
    "order": 1,
    "content": "# …",
    "hasQuiz": false,
    "durationMinutes": 20
  },
  "prevLessonId": null,
  "nextLessonId": 11
}
```

`chapter` suit la même règle que dans la liste du cours : titre du chapitre, ou `null`.

`POST /api/lessons/:id/complete` (auth) → `{ completed: true, courseProgress }`

### Quiz

`GET /api/lessons/:id/quiz` → `{ quiz: { id, questions } }` sans les bonnes réponses.

`POST /api/quizzes/:id/submit` (auth) corps `{ answers: [{ questionId, choiceId }] }`

### Progression

`GET /api/me/progress` (auth) → `{ courses: [...] }`

### Stats

`GET /api/stats` → `{ courses, grades, lessons, quizzes }`

`grades` compte les niveaux scolaires distincts des cours `academie`. Côté Learn & Code, cette valeur est en général `0`.

### Espace compte

Toutes ces routes exigent l'authentification du **même** service.

| Méthode | Chemin | Corps | Réponse |
|---------|--------|-------|---------|
| `GET` | `/api/me/account` | — | profil, sécurité, sessions, connexions, progression |
| `PATCH` | `/api/me/account` | `{ name?, grade? }` | `{ user }` |
| `POST` | `/api/me/password` | `{ currentPassword, newPassword }` | `{ ok, message }` |
| `DELETE` | `/api/me/account` | `{ password }` | `{ ok, message }` |
| `GET` | `/api/me/sessions` | — | `{ sessions }` |
| `DELETE` | `/api/me/sessions/:id` | — | `{ ok: true }` |
| `POST` | `/api/me/sessions/revoke-others` | — | `{ ok: true }` |
| `POST` | `/api/me/2fa/setup` | — | `{ secret, otpauthUrl }` |
| `POST` | `/api/me/2fa/enable` | `{ code }` | `{ enabled, recoveryCodes }` |
| `POST` | `/api/me/2fa/disable` | `{ password, code }` | `{ enabled: false }` |
| `POST` | `/api/me/2fa/recovery-codes` | `{ password, code }` | `{ recoveryCodes }` |

L'`otpauthUrl` utilise l'émetteur `Learn & Code` ou `Académie Learn & Code`.

#### Suppression de compte

`DELETE /api/me/account` (auth)

Corps JSON :

```json
{ "password": "MotDePasseActuel1" }
```

Réponse `200` :

```json
{ "ok": true, "message": "Compte et données associées supprimés." }
```

Effets : suppression du compte, des sessions, de la progression, des tentatives de quiz, des codes de récupération 2FA et des journaux de connexion liés (`user_id` ou e-mail).

| Cas | HTTP | Code |
|-----|------|------|
| Jeton absent ou invalide | 401 | `UNAUTHORIZED` |
| Mot de passe absent | 400 | `VALIDATION_ERROR` |
| Mot de passe incorrect | 401 | `UNAUTHORIZED` |
| Trop de tentatives | 429 | `VALIDATION_ERROR` |

### Admin

`GET /api/admin/ping` (auth, rôle `admin`) → `{ ok: true, role: "admin" }`

## Spécificités Académie

Ces routes n'existent que sur l'API Académie (`:4001`). Learn & Code répond `404`.

### Classes

`GET /api/grades`

```json
{
  "data": [
    {
      "slug": "3e",
      "label": "3e",
      "name": "Troisième",
      "cycle": "college",
      "cycleLabel": "Collège",
      "description": "Année du BEPC : révisions structurées et entraînement.",
      "subjectCount": 6,
      "courseCount": 6,
      "lessonCount": 12,
      "quizCount": 6
    }
  ]
}
```

Les 7 classes sont toujours renvoyées, de la 6e à la Terminale.

`GET /api/grades/:grade` → `{ grade, subjects }` au premier cycle, `{ grade, series }` en 2nde, 1re et Terminale.

`GET /api/grades/:grade/series` → séries de la classe (`a`, `abi`, `ac`, `c`, `d`, `e`, `sh`, `ti`). La 2nde n'a pas de série D.

`GET /api/grades/:grade/series/:series/subjects` → matières de la série.

Chaque classe expose `exam` : `BEPC` en 3e, `Probatoire` en 1re, `Baccalauréat` en Terminale, sinon `null`.

Un cours dont le contenu rédigé n'est pas encore disponible a `contentReady: false`, `lessons: []` et `outline` (chapitres et titres officiels). L'interface l'affiche comme « Bientôt disponible ». La 6e, la 5e, la 3e, les Premières C, D, E et TI et les Terminales C, D, E et TI ont le contenu rédigé. La série E de Terminale inclut les spécialités Construction mécanique, Mécanique appliquée, Technologie et fabrication mécanique, et Automatismes et électrotechnique. Ces quatre matières ont `referenceStructure: true` : structure de référence, non officielle. Il n'existe pas de référentiel officiel MINESEC ; le découpage suit les épreuves du Baccalauréat E publiées par l'Office du Bac, et les chapitres suivent les annales.

`POST /api/auth/register` et `PATCH /api/me/account` acceptent `series` (`a` … `ti`). La série est obligatoire pour un élève de 2nde, 1re ou Terminale, et interdite avant la 2nde.

`GET /api/grades/:grade/subjects`

```json
{
  "grade": { "slug": "3e", "label": "3e", "name": "Troisième", "cycle": "college", "cycleLabel": "Collège", "description": "…" },
  "data": [
    {
      "slug": "mathematiques",
      "apiSubject": "maths",
      "title": "Mathématiques",
      "description": "…",
      "imageUrl": "/covers/mathematiques.webp",
      "courseId": 1,
      "courseSlug": "3e-mathematiques",
      "courseCount": 1,
      "lessonCount": 2,
      "quizCount": 1
    }
  ]
}
```

`slug` est le segment d'URL du front (`/3e/mathematiques`). `apiSubject` est la valeur du filtre `GET /api/courses?subject=`.

Une classe inconnue répond `404`.

### Inscription et compte

`POST /api/auth/register` exige `{ name, email, password, grade }` pour un élève.

`PATCH /api/me/account` : un élève peut changer de classe (`6e` … `terminale`) mais ne peut pas envoyer `grade: null` ni `grade: ""`.

### Tableau de bord élève

`GET /api/me/dashboard` (auth)

```json
{
  "user": { "id": 1, "name": "Amina N.", "email": "eleve@academie.learncode.cm", "role": "student", "grade": "3e" },
  "grade": { "slug": "3e", "label": "3e", "name": "Troisième", "cycle": "college", "cycleLabel": "Collège", "description": "…" },
  "overview": {
    "completedLessons": 1,
    "totalLessons": 12,
    "percent": 8,
    "subjectsStarted": 1,
    "subjectsCompleted": 0
  },
  "subjects": [
    {
      "subject": "maths",
      "slug": "mathematiques",
      "title": "Mathématiques",
      "courseId": 1,
      "courseSlug": "3e-mathematiques",
      "courseTitle": "Mathématiques Troisième",
      "completedLessons": 1,
      "totalLessons": 2,
      "percent": 50,
      "lastQuizScore": 50
    }
  ],
  "resume": {
    "lessonId": 10,
    "lessonTitle": "…",
    "durationMinutes": 20,
    "courseSlug": "3e-mathematiques",
    "courseTitle": "Mathématiques Troisième",
    "subject": "maths",
    "grade": "3e"
  },
  "recentQuizzes": [
    {
      "id": 1,
      "quizId": 4,
      "quizTitle": "Quiz Mathématiques 3e",
      "lessonId": 11,
      "courseSlug": "3e-mathematiques",
      "courseTitle": "Mathématiques Troisième",
      "subject": "maths",
      "grade": "3e",
      "score": 1,
      "total": 2,
      "percent": 50,
      "createdAt": "…"
    }
  ]
}
```

`overview` et `subjects` portent sur la classe de l'élève. `resume` est la dernière leçon consultée ; `resume.durationMinutes` reprend la durée de cette leçon. `GET /api/me/progress` reste disponible.

## Déploiement Vercel de l'API Académie

Projet Vercel **dédié**, distinct du front `frontend/` et du prototype `client/` + `server/`.

| Réglage | Valeur |
|---------|--------|
| Root Directory | `backend/academie` |
| Include files outside Root Directory | activé (le socle `backend/shared` est requis) |
| Framework Preset | Other |
| Install Command | `cd ../.. && npm ci` (déjà dans `backend/academie/vercel.json`) |
| Build Command | vide |
| Output Directory | vide |
| Fichier de config | `backend/academie/vercel.json` |

Le déploiement se fait depuis la racine du dépôt. L'entrée serverless est `backend/academie/api/index.js`. Les routes restent sous `/api/*`, notamment `GET /api/health`.

Variables d'environnement Vercel (Production) :

- `NODE_ENV=production`
- `SERVICE_ID=academie`
- `FRONTEND_URL` : origine Netlify de l'Académie
- `JWT_SECRET`, `ENCRYPTION_KEY` : 32 caractères aléatoires minimum, distincts de Learn & Code
- `JWT_ISSUER=academie`, `JWT_AUDIENCE=academie-api`
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` : MySQL 8.0.46 Seemi Cloud
- `DB_NAME=mysqldb` : seule base autorisée pour ce compte ; ne pas utiliser `learncode_academie` en production
- `DB_SSL=true`, `DB_SSL_REJECT_UNAUTHORIZED=true`, `DB_SSL_CA` vide (certificat public vérifiable sans CA particulière)
- `DB_CONNECTION_LIMIT=2`
- `LOGIN_EVENT_RETENTION_DAYS=30`
- `CRON_SECRET` : 16 caractères minimum
- `NETLIFY_PROXY_SECRET` : recommandé, identique au secret Netlify `signed`
- `NETLIFY_SITE_URL` : optionnel
- `ALLOW_DEMO_SEED=false`

Les migrations ne s'exécutent pas à chaque requête. Depuis une machine qui joint MySQL Seemi Cloud, avec les mêmes variables TLS et `DB_NAME` que l'API :

```bash
NODE_ENV=production npm run migrate:academie
NODE_ENV=production npm run seed:catalog:academie
```

Sur `dev`, `backend/shared/scripts/migrate.js` se connectait sans `ssl`. Les scripts de migration, de catalogue et de purge utilisent désormais `mysqlConnectionOptions()`, donc le même TLS que le pool de l'API. En production, aucun script ne crée de base : le compte Seemi Cloud n'a de droits que sur `mysqldb`. Le nom de base vient uniquement de `DB_NAME`.

Le pool MySQL est limité (2 connexions par instance), le TLS est activé en production, bcrypt reste le hachage des mots de passe, et les migrations utilisent la même configuration TLS que l'API.

## Différences utiles pour le front

| Sujet | Learn & Code | Académie |
|-------|--------------|----------|
| `VITE_API_URL` local | `http://localhost:4000` | `http://localhost:4001` |
| Catalogue | programmation / code | scolaire 6e–Terminale |
| Comptes démo | `@learncode.cm` | `@academie.learncode.cm` |
| JWT | `iss=learncode`, `aud=learncode-api` | `iss=academie`, `aud=academie-api` |
| CORS | `FRONTEND_URL` Learn & Code | `FRONTEND_URL` Académie |
| `grade` à l'inscription | facultatif | obligatoire |
| Classes / matières / dashboard | non | `GET /api/grades`, `/api/grades/:grade/subjects`, `/api/me/dashboard` |

Les routes communes (`/api/auth/*`, `/api/courses/*`, `/api/lessons/*`, `/api/quizzes/*`, `/api/me/progress`, `/api/stats`) restent compatibles.
