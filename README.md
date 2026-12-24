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
- MySQL (optionnel pour démarrer : l'API répond même si la base est injoignable)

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
- `CORS_ORIGIN` : origine autorisée du frontend
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` : connexion MySQL

Le module MySQL lit ces variables et n'empêche pas le serveur de démarrer si la base est indisponible.

## Déploiement Vercel (prototype)

Le projet Vercel `learn-code-app` construit `client/` et sert l'API du prototype via `api/index.js`. En local, le monorepo se lance toujours avec `npm run dev` ; le prototype se lance comme avant (`cd server && npm run dev`, `cd client && npm run dev`).

Variables d'environnement à définir sur Vercel (noms uniquement) :

- `DATABASE_URL`
- `JWT_SECRET`
- `CLIENT_ORIGIN`
- `NODE_ENV`
- `TRUST_PROXY`
- `COOKIE_SAMESITE`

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

La CI GitHub Actions s'exécute sur les push et les pull requests ciblant `dev` et `main` : installation + build du frontend, installation + lint et contrôle de démarrage du backend.
