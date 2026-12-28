# Learn & Code

Plateforme d'apprentissage. Ce dépôt est un **monorepo** : le site React vit dans `frontend/`, et deux API Node.js + Express isolées vivent dans `backend/`.

- **Learn & Code** : cours de programmation, API `learncode`, base MySQL `learncode`
- **Académie** : parcours scolaires 6e–Terminale, API `academie`, base MySQL `learncode_academie`

Les comptes, sessions, JWT et catalogues sont totalement séparés.

## Structure

```
Learn-Code/
├── frontend/                      # Application React (Vite, JavaScript)
├── backend/
│   ├── shared/                    # Socle commun des deux API
│   ├── learncode/                 # Service Learn & Code (port 4000)
│   ├── academie/                  # Service Académie (port 4001)
│   ├── tests/isolation.test.js    # Tests d'isolation croisée
│   ├── docker-compose.yml         # MySQL avec les deux bases
│   └── API.md
├── .github/workflows/ci.yml
├── package.json                   # Workspaces npm + scripts racine
└── README.md
```

## Prérequis

- Node.js 20 ou plus
- npm 10 ou plus
- MySQL 8
- Docker (optionnel, via `backend/docker-compose.yml`)

## Installation

```bash
npm install
cp backend/learncode/.env.example backend/learncode/.env
cp backend/academie/.env.example backend/academie/.env
```

Aucun secret réel n'est versionné.

## Lancer en local

```bash
docker compose -f backend/docker-compose.yml up -d
npm run migrate
npm run seed
npm run dev
```

| Service | Port | URL |
|---------|------|-----|
| Front Learn & Code | 5173 | http://localhost:5173 |
| API Learn & Code | 4000 | http://localhost:4000 |
| API Académie | 4001 | http://localhost:4001 |
| MySQL | 3306 | localhost:3306 |

Le front Académie, lorsqu'il sera branché, pointera `VITE_API_URL` vers `http://localhost:4001` et pourra tourner sur `5174`.

Vérifications :

```bash
curl http://localhost:4000/api/health
curl http://localhost:4001/api/health
```

Scripts utiles :

```bash
npm run dev:learncode
npm run dev:academie
npm run migrate:learncode
npm run seed:academie
npm run test:backend
```

La documentation complète des deux API est dans [`backend/API.md`](backend/API.md).

## Workflow Git

- **`main`** : production. On n'y pousse pas directement.
- **`dev`** : branche d'intégration.
- **`feature/<nom>`** : une branche par fonctionnalité, créée depuis `dev`.

La CI GitHub Actions teste le frontend et les deux services (migrations, seeds, suites métier, isolation, `/api/health`).
