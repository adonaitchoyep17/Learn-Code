# Learn & Code

Plateforme d'apprentissage du code. Ce dépôt est un **monorepo** : le site React vit dans `frontend/`, l'API Node.js + Express (MySQL) vit dans `backend/`.

## Structure

```
Learn-Code/
├── frontend/                 # Application React (Vite, JavaScript)
│   ├── src/
│   ├── index.html
│   ├── vite.config.js        # Proxy de développement /api → backend
│   └── package.json
├── backend/                  # API REST Express
│   ├── src/
│   │   ├── config/           # Variables d'environnement et connexion MySQL
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── client/                   # Prototype React (Vite) servi par learn-code-app
├── server/                   # API Express + PostgreSQL du prototype
├── api/index.js              # Point d'entrée serverless Vercel du prototype
├── vercel.json               # Build client/ et réécritures /api
├── .vercelignore
├── .github/
│   ├── workflows/ci.yml      # CI sur les push et PR vers dev et main
│   └── PULL_REQUEST_TEMPLATE.md
├── .editorconfig
├── .gitignore
├── package.json              # Workspaces npm + scripts racine
└── README.md
```

## Prérequis

- Node.js 20 ou plus
- npm 10 ou plus
- MySQL 8 (requis pour l'auth, le catalogue, la progression et les quiz ; `GET /api/health` répond même si la base est injoignable)
- Docker (optionnel, pour lancer MySQL via `backend/docker-compose.yml`)

## Installation

À la racine du dépôt :

```bash
npm install
```

Cette commande installe les dépendances du frontend, du backend et les outils racine (workspaces npm).

Copie ensuite le fichier d'exemple du backend, puis adapte les valeurs si besoin :

```bash
cp backend/.env.example backend/.env
```

Aucun secret réel n'est versionné. `backend/.env` reste local.

## Lancer en local

### Les deux applications ensemble

Depuis la racine :

```bash
npm run dev
```

### Frontend seul

```bash
npm run dev:frontend
# ou : cd frontend && npm run dev
```

Le site est servi sur [http://localhost:5173](http://localhost:5173).

En développement, Vite redirige les appels `/api` vers le backend (`http://localhost:3000`). Exemple : `fetch('/api/health')`.

### Backend seul

```bash
npm run dev:backend
# ou : cd backend && npm run dev
```

L'API écoute sur [http://localhost:3000](http://localhost:3000).

Avant le premier lancement utile du catalogue, démarre MySQL puis applique les migrations et le seed. Le détail est dans [`backend/API.md`](backend/API.md).

```bash
# MySQL via Docker
docker compose -f backend/docker-compose.yml up -d

# Schéma + données d'exemple
npm run migrate
npm run seed
```

Vérification :

```bash
curl http://localhost:3000/api/health
```

Réponse attendue (JSON) :

```json
{ "status": "ok", "service": "learn-code-api" }
```

### Ports

| Service   | Port | URL                      |
|-----------|------|--------------------------|
| Frontend  | 5173 | http://localhost:5173    |
| Backend   | 3000 | http://localhost:3000    |
| MySQL     | 3306 | localhost:3306           |

Le port du backend se change avec `PORT` dans `backend/.env`. Si tu le modifies, mets aussi à jour la cible du proxy dans `frontend/vite.config.js`.

### Build du frontend

```bash
npm run build
```

Les fichiers compilés sont générés dans `frontend/dist/`.

## Variables d'environnement (backend)

Voir `backend/.env.example` :

- `PORT` : port HTTP de l'API (défaut `3000`)
- `NODE_ENV` : `development` ou `production`
- `FRONTEND_URL` : origine CORS autorisée du frontend (`CORS_ORIGIN` reste accepté)
- `TRUST_PROXY` : `true` uniquement derrière un proxy de confiance (sinon la limitation de débit voit l'IP du proxy)
- `JWT_SECRET` : secret de signature des jetons. En production, 32 caractères minimum, aléatoires ; la valeur d'exemple est refusée au démarrage
- `ENCRYPTION_KEY` : clé de chiffrement des secrets 2FA. En production, 32 caractères minimum, aléatoires, distincte de `JWT_SECRET`
- `ALLOW_DEMO_SEED` : le seed de démonstration est bloqué en production, sauf `true` sur un environnement jetable
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` : connexion MySQL
- `DB_SSL` : TLS MySQL. Activé par défaut en production. `true` / `false` force le comportement
- `DB_SSL_REJECT_UNAUTHORIZED` : vérifie le certificat serveur (défaut `true`)
- `DB_SSL_CA` : certificat CA PEM optionnel

Le module MySQL lit ces variables et n'empêche pas le serveur de démarrer si la base est indisponible. Les routes métier, elles, ont besoin de MySQL.

La documentation complète de l'API est dans [`backend/API.md`](backend/API.md).

## Déploiement (notes pour la mise en production)

Ne pas déployer depuis cette étape : un collègue s'en charge. Avant toute mise en production de l'API `backend/` :

1. Générer `JWT_SECRET` et `ENCRYPTION_KEY` aléatoires (32 caractères minimum, idéalement 48+). Ne jamais réutiliser les valeurs de `.env.example`.
2. Définir `NODE_ENV=production`, `FRONTEND_URL` sur l'origine réelle du site, et `TRUST_PROXY=true` si l'API est derrière nginx, un load balancer ou Vercel.
3. Activer TLS vers MySQL (`DB_SSL` vide ou `true`) et fournir `DB_SSL_CA` si l'hébergeur utilise une CA privée.
4. Ne pas lancer `npm run seed` en production : le script refuse de s'exécuter sauf `ALLOW_DEMO_SEED=true`, et même alors il n'écrase pas un compte déjà présent. Créer le premier admin autrement.
5. Le prototype `client/` sert les en-têtes de sécurité depuis `vercel.json`. L'API `server/` refuse en production un `JWT_SECRET` faible, active TLS PostgreSQL, et n'active `trust proxy` que si `TRUST_PROXY=true`.
6. `main` ne contient toujours que le README : clarifier quelle application part en production (`frontend` + `backend`, ou le prototype `client`/`server` de la PR #6) avant de déployer.

## Déploiement Vercel (prototype)

Le projet Vercel `learn-code-app` construit `client/` et sert l'API du prototype via `api/index.js`. En local, le monorepo se lance toujours avec `npm run dev` ; le prototype se lance comme avant (`cd server && npm run dev`, `cd client && npm run dev`).

Variables d'environnement à définir sur Vercel (noms uniquement) :

- `DATABASE_URL` : URL Neon avec `sslmode=require` (TLS aussi activé par défaut si `NODE_ENV=production`)
- `JWT_SECRET` : 32 caractères minimum, aléatoire, au moins ~10 caractères distincts, sans valeur d'exemple ni `learn-code`
- `ENCRYPTION_KEY` : seulement si utilisée ; mêmes règles, distincte de `JWT_SECRET`
- `CLIENT_ORIGIN`
- `NODE_ENV`
- `TRUST_PROXY` : `true` uniquement derrière le proxy Vercel
- `COOKIE_SAMESITE`
- `COOKIE_SECURE`
- `ALLOW_DEMO_SEED` : laisser absent ou `false` en production
- `PGSSLMODE` / `DB_SSL_REJECT_UNAUTHORIZED` : optionnels

Aucun secret ni fichier `.env` n'est versionné.

## Workflow Git

- **`main`** : production. On n'y pousse pas directement.
- **`dev`** : branche d'intégration. Tout le travail d'équipe y est fusionné avant la production.
- **`feature/<nom>`** : une branche par fonctionnalité, créée depuis `dev`.

Déroulement :

1. Mettre `dev` à jour : `git checkout dev && git pull origin dev`
2. Créer la branche : `git checkout -b feature/<nom>`
3. Commiter et pousser : `git push -u origin feature/<nom>`
4. Ouvrir une **pull request vers `dev`** (pas vers `main`)
5. Après revue et CI verte, fusionner dans `dev`
6. Une mise en production se fait par pull request de `dev` vers `main`

La CI GitHub Actions s'exécute sur les push et les pull requests ciblant `dev` et `main` : installation + build du frontend, installation + lint, migrations, seed, tests et contrôle de démarrage du backend.
