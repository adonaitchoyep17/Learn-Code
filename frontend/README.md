# Frontend Learn & Code

Application React (Vite) du site Learn & Code (cours de programmation). L'interface est en français.

L'Académie (6e à Terminale) vit dans `frontend-academie/` et se déploie séparément.

## Lancer

```bash
cd frontend
npm install
npm run dev
```

Le site est servi sur [http://localhost:5173](http://localhost:5173). Le CORS de l'API Learn & Code est configuré sur cette origine. En développement, Vite redirige `/api` vers `http://localhost:4000`.

Build de production :

```bash
npm run build
```

Le build compile l'application puis pré-rend les pages publiques en HTML (`scripts/prerender.mjs`) : accueil, catalogue, cours, leçons et quiz. Chaque fichier contient le contenu, un `<title>` unique, la description, le canonical, Open Graph et le JSON-LD (échappé pour le HTML). Les données de pré-rendu sont dans `<script type="application/json" id="lc-data">` (lues avec `JSON.parse`, sans script exécutable). `sitemap.xml` et `robots.txt` sont générés dans `dist/`.

Les routes dynamiques non pré-rendues (`/tableau-de-bord`) reçoivent `spa.html`, un shell sans contenu de l'accueil, via une réécriture listée dans `frontend/vercel.json`. Les anciennes URL `/academie` et `/academie/*` sont redirigées vers le site L'Académie (chemin équivalent s'il existe, sinon l'accueil). Les URL inconnues reçoivent `404.html` pré-rendu, servi en HTTP 404.

Les en-têtes de sécurité (CSP, HSTS, etc.) sont dans `frontend/vercel.json`. La CSP autorise le script inline de thème par hash SHA-256, sans `'unsafe-inline'` pour les scripts ; le pré-rendu vérifie tous les scripts inline exécutables de `dist/`. `connect-src` reste `'self'` : par défaut le client appelle `/api` sur la même origine (proxy Vite en développement). Si `VITE_API_URL` pointe vers un autre domaine, ajoute cette origine à `connect-src`.

`VITE_SITE_URL` définit l'URL publique (défaut : `https://learn-code.example`). `VITE_ACADEMIE_URL` définit le lien externe vers L'Académie (défaut : `https://learn-code-academie.netlify.app`). Le pré-rendu recopie `vercel.json` dans `dist/` en y injectant cette URL pour les redirections `/academie`. Le serveur de développement Vite et le proxy `/api` ne changent pas.

En production, l'hébergeur doit servir `cours/index.html` pour `/cours` (et de même pour les autres routes pré-rendues), `spa.html` pour `/tableau-de-bord`, et `404.html` en 404 pour le reste — sans renvoyer systématiquement la page d'accueil.

## Illustrations des cours

Les couvertures WebP sont dans `public/covers/` : logos HTML/CSS, Python, SQL, Java, C++, Arduino, Git (`git.webp` + `git-256.webp`), JavaScript (`javascript.webp` + `javascript-256.webp`), etc. Servies en local (`img-src 'self'` dans la CSP Vercel).

## Données : mocks ou API réelle (contrat v1)

Tous les accès réseau passent par `src/api/`.

| Variable | Effet |
|----------|--------|
| `VITE_USE_MOCKS` absent ou ≠ `false` | Mocks dans `src/mocks/` (défaut) |
| `VITE_USE_MOCKS=false` | `fetch` vers l'API réelle |
| `VITE_USE_MOCK` (legacy) | Pris en compte si `VITE_USE_MOCKS` est absent ; mocks sauf si `false` |
| `VITE_API_URL` | Base absolue (ex. `http://localhost:4000/api` ou `https://api.example.com/api`). Sinon `/api` (proxy Vite → `http://localhost:4000`) |
| `VITE_ACADEMIE_URL` | URL du site L'Académie. Défaut : `https://learn-code-academie.netlify.app` |

Copie `.env.example` vers `.env` pour changer le mode. Le prérendu force les mocks si aucune variable n'est définie.

Les clés de session et de thème sont préfixées `lc_` (`lc_token`, `lc_theme`). Elles ne sont pas partagées avec L'Académie.

## Contrat API v1 (résumé)

Préfixe : `/api`. JSON. Auth : `Authorization: Bearer <jwt>` (envoyé dès qu'un token est présent, y compris sur les GET publics).

Erreurs : `{ "error": { "message", "code" } }` — `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `CONFLICT` (409), `INTERNAL` (500). Sur 401, le client efface le JWT et déconnecte.

| Méthode | Chemin | Description |
|---------|--------|-------------|
| `POST` | `/api/auth/register` | `{ name, email, password }` → `{ token, user }` |
| `POST` | `/api/auth/login` | `{ email, password }` → `{ token, user }` |
| `GET` | `/api/auth/me` | `{ user }` |
| `GET` | `/api/courses` | Filtres : `page`, `limit`, `level` (`debutant` \| `intermediaire` \| `avance`), `search`, `track=programmation` → `{ data, pagination }` |
| `GET` | `/api/courses/:slug` | `{ course, lessons }` |
| `GET` | `/api/lessons/:id` | `{ lesson, prevLessonId, nextLessonId }` |
| `POST` | `/api/lessons/:id/complete` | `{ completed, courseProgress }` |
| `GET` | `/api/lessons/:id/quiz` | `{ quiz }` |
| `POST` | `/api/quizzes/:id/submit` | `{ answers: [{ questionId, choiceId }] }` → `{ score, total, percent, results }` |
| `GET` | `/api/me/progress` | Progression par cours (`lastLessonId` pour Reprendre) |
| `GET` | `/api/stats` | `{ courses, lessons, quizzes }` |
| `GET` | `/api/health` | `{ status: "ok" }` |

`user` : `{ id, name, email, role, createdAt }`.  
`course` : `{ id, slug, title, description, level, imageUrl, lessonCount, track, language, durationMinutes }`.

## Pages

- `/` Accueil
- `/cours` Catalogue (`track=programmation`)
- `/cours/:slug` Fiche cours
- `/cours/:slug/lecons/:lessonId` Leçon
- `/cours/:slug/lecons/:lessonId/quiz` Quiz
- `/connexion`, `/inscription`, `/tableau-de-bord`
