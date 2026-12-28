# Frontend L'Académie

Application React (Vite) autonome du site L'Académie : révisions de la 6e à la Terminale, programme camerounais. L'interface est en français.

Learn & Code (cours de programmation) vit dans `frontend/` et se déploie séparément.

## Lancer

```bash
cd frontend-academie
npm install
npm run dev
```

Le site est servi sur [http://localhost:5174](http://localhost:5174). Le CORS de l'API Académie est configuré sur cette origine. En développement, Vite redirige `/api` vers `http://localhost:4001`.

Build de production :

```bash
npm run build
```

Le build compile l'application puis pré-rend les pages publiques : accueil, classes et matières. Les leçons et quiz restent dynamiques, car leurs identifiants viennent de l'API. Les données de pré-rendu sont dans `<script type="application/json" id="academie-data">`. `sitemap.xml` et `robots.txt` sont générés dans `dist/`.

`/tableau-de-bord` reçoit `spa.html`. Les leçons et quiz (`/:classe/:matiere/lecons/:id`) sont aussi servis par `spa.html` via les réécritures de `vercel.json` et de `netlify.toml`, y compris en accès direct et au rechargement. Les URL inconnues reçoivent `404.html` en HTTP 404. Il n'y a pas de fallback `/*`.

En production, le front appelle `/api` sur la même origine. Sur Netlify, `netlify.toml` relaie `/api/*` vers `https://academie-api.vercel.app/api/:splat` avec une réécriture signée. Définis la variable `NETLIFY_PROXY_SECRET` sur le site Netlify ; sa valeur n'est pas dans le dépôt. Sur Vercel, configure une réécriture `/api/*` vers l'API Académie, pour que `connect-src 'self'` reste valide. Aucune politique de confidentialité n'est présente dans ce dépôt : n'en invente pas le texte ici.

Les en-têtes de sécurité sont dans `frontend-academie/vercel.json` et `frontend-academie/netlify.toml`. La CSP autorise le script inline de thème par hash SHA-256, sans `'unsafe-inline'` pour les scripts. Le build vérifie ce hash contre les deux fichiers.

## Variables

| Variable | Effet |
|----------|--------|
| `VITE_USE_MOCKS` | Mocks désactivés par défaut. `true` uniquement en développement local ; interdit en production |
| `VITE_API_URL` | Base de l'API Académie (prioritaire). Ex. `http://localhost:4001/api` |
| `VITE_ACADEMIE_API_URL` | Repli si `VITE_API_URL` est absent. Sinon `/api` (proxy Vite → `http://localhost:4001`) |
| `VITE_SITE_URL` | URL publique. Défaut : `https://academie.learn-code.example` |
| `VITE_LEARNCODE_URL` | Lien vers Learn & Code. Défaut : `https://learn-code.example` |

Les clés de session et de thème sont préfixées `academie_` (`academie_token`, `academie_theme`). Elles ne sont pas partagées avec Learn & Code.

## Pages

- `/` Accueil
- `/:classe` Matières d'une classe (`6e` … `terminale`)
- `/:classe/:matiere` Parcours
- `/:classe/:matiere/lecons/:lessonId` Leçon
- `/:classe/:matiere/lecons/:lessonId/quiz` Quiz
- `/connexion`, `/inscription` (classe obligatoire), `/tableau-de-bord`
