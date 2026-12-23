# Learn&Code — front React + API Node.js + PostgreSQL

- `client/` : site React (Vite, JavaScript) + interface d'administration (`/#/admin`)
- `server/` : API Express durcie pour la production (sessions cookie `httpOnly`, CSRF, JWT, bcrypt, helmet, limitation de débit)
- `docker-compose.yml` : base PostgreSQL 16 en local
- `docker-compose.prod.yml` : API + PostgreSQL pour un VPS
- `Dockerfile` : image unique qui sert l'API et le site compilé

## Démarrage local

### 1. Base de données

Avec Docker :

```bash
cp .env.example .env              # puis choisis DB_PASSWORD
docker compose up -d
```

Sans Docker, crée une base PostgreSQL `learncode` et un utilisateur dédié.

### 2. API

```bash
cd server
cp .env.example .env              # renseigne DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:init
npm run db:seed
npm run dev                       # http://localhost:4000
npm test
```

`GET /api/health` vérifie que le processus répond. `GET /api/ready` vérifie aussi PostgreSQL.

### 3. Site

```bash
cd client
npm install
npm run dev                       # http://localhost:5173
```

En local, Vite redirige `/api` vers le port 4000. La session est un cookie `httpOnly` : le jeton n'est plus stocké dans `localStorage`.

Connecte-toi avec le compte `ADMIN_EMAIL` : un bouton « Administration » apparaît dans l'en-tête.

## Déploiement

### Option A — Docker (recommandé sur un VPS)

```bash
cp .env.example .env
# Renseigne DB_PASSWORD, JWT_SECRET (48+ caractères aléatoires), CLIENT_ORIGIN=https://ton-domaine,
# ADMIN_EMAIL, ADMIN_PASSWORD. COOKIE_SECURE=true derrière HTTPS.
docker compose -f docker-compose.prod.yml up -d --build
```

Place un reverse proxy HTTPS (Caddy, nginx, Traefik) devant le port 4000. L'API sert aussi le site compilé.

### Option B — PaaS (Render, Railway, Fly.io)

1. Provisionne PostgreSQL et récupère `DATABASE_URL`.
2. Build : `cd client && npm ci && npm run build` puis `cd server && npm ci --omit=dev`.
3. Start : `node src/migrate.js && node src/seed.js && node src/index.js` (depuis `server/`).
4. Variables obligatoires : `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, `TRUST_PROXY=true`, `SERVE_CLIENT=true`.
5. Healthcheck : `/api/ready`.

Si le front est hébergé ailleurs, définis `VITE_API_URL=https://api.example.com/api`, `CLIENT_ORIGIN=https://www.example.com`, `COOKIE_SAMESITE=none` et `COOKIE_SECURE=true`.

## Sécurité en production

- HTTPS obligatoire, `CLIENT_ORIGIN` = URL réelle du site.
- `JWT_SECRET` unique, 48 caractères aléatoires minimum. Ne réutilise jamais les valeurs d'exemple.
- `npm run db:seed` ne réécrit plus le mot de passe admin. Pour le changer : `RESET_ADMIN_PASSWORD=true`.
- Sauvegarde : `docker compose -f docker-compose.prod.yml exec db pg_dump -U learncode learncode > sauvegarde.sql`
- Le quiz final n'est pas encore branché (bouton « arrive bientôt »).
