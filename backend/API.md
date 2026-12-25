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

Autres variables communes : `JWT_EXPIRES_IN`, `TWO_FACTOR_EXPIRES_IN`, `TRUST_PROXY`, `ALLOW_DEMO_SEED`, `DB_HOST`, `DB_PORT`, `DB_PASSWORD`, `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED`, `DB_SSL_CA`, limites de débit, `LOGIN_MAX_FAILURES`, `LOGIN_LOCK_MINUTES`.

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

Le seed recrée le catalogue du service. Hors production, il crée les comptes de démonstration s'ils n'existent pas encore. En production, le seed est refusé sauf `ALLOW_DEMO_SEED=true`.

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

Cours : `maths-3e-nombres-calculs`, `francais-6e-grammaire`, `physique-chimie-4e-circuits` (`track=academie`, niveaux 6e–Terminale).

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

`grade` (inscription, optionnel) : `6e`, `5e`, `4e`, `3e`, `2nde`, `1ere`, `terminale`. Utile surtout côté Académie.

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

### Leçons

`GET /api/lessons/:id` (auth optionnelle)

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
| `GET` | `/api/me/sessions` | — | `{ sessions }` |
| `DELETE` | `/api/me/sessions/:id` | — | `{ ok: true }` |
| `POST` | `/api/me/sessions/revoke-others` | — | `{ ok: true }` |
| `POST` | `/api/me/2fa/setup` | — | `{ secret, otpauthUrl }` |
| `POST` | `/api/me/2fa/enable` | `{ code }` | `{ enabled, recoveryCodes }` |
| `POST` | `/api/me/2fa/disable` | `{ password, code }` | `{ enabled: false }` |
| `POST` | `/api/me/2fa/recovery-codes` | `{ password, code }` | `{ recoveryCodes }` |

L'`otpauthUrl` utilise l'émetteur `Learn & Code` ou `Académie Learn & Code`.

### Admin

`GET /api/admin/ping` (auth, rôle `admin`) → `{ ok: true, role: "admin" }`

## Différences utiles pour le front

| Sujet | Learn & Code | Académie |
|-------|--------------|----------|
| `VITE_API_URL` local | `http://localhost:4000` | `http://localhost:4001` |
| Catalogue | programmation / code | scolaire 6e–Terminale |
| Comptes démo | `@learncode.cm` | `@academie.learncode.cm` |
| JWT | `iss=learncode`, `aud=learncode-api` | `iss=academie`, `aud=academie-api` |
| CORS | `FRONTEND_URL` Learn & Code | `FRONTEND_URL` Académie |

Le contrat des routes, des payloads et des codes d'erreur est le même.
