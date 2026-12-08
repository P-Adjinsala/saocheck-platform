# SaoCheck — Site et tableau de bord

React 19, TypeScript (strict), Vite, Tailwind CSS v4, React Router. Interface en français, anglais et arabe.

Démo : <https://saocheck-demo.netlify.app>

## Scripts

```bash
npm install
npm run dev            # serveur de développement (http://localhost:5173)
npx tsc -b --noEmit    # vérification des types
npm run lint           # oxlint
npm run build          # build de production -> dist/
```

L'API est appelée sur `VITE_API_BASE_URL` : `/api/v1` en production (Netlify relaie `/api/*` vers l'API, voir `public/_redirects`), `http://localhost:8000/api/v1` en local (fichier `.env`).

## Organisation

```text
src/
├── App.tsx               # routes : portail public, connexion, tableau de bord, pages d'état et 404
├── pages/
│   ├── public/           # portail : vérifications, éducation aux médias, activités, à propos, formulaires…
│   ├── auth/             # connexion, inscription, mot de passe
│   └── dashboard/        # tableau de bord, veille, investigations, publications, réception, sources,
│                         # administration, paramètres
├── components/           # layout (menu, en-têtes), public, editor (éditeur riche), ui
├── content/public/       # textes du portail en FR / EN / AR
├── data/                 # cours EMI, partenaires, coordonnées et réseaux sociaux, photos d'activités
├── i18n/                 # traductions du tableau de bord (dashboard.ts) et outils de langue
├── services/             # client API et accès par domaine (équipe, éditorial, IA…)
├── context/              # authentification, langue
├── hooks/                # listes défilantes (useRowsHeight)
└── utils/                # texte riche : vidéos et graphiques
public/
├── _redirects            # routes servies par Netlify ; adresse inconnue -> page 404 avec un vrai code 404
├── _headers              # en-têtes de sécurité et cache des fichiers
├── robots.txt, sitemap.xml, og-image.jpg
```

## Conventions

- Charte : gris, rouge de marque `#af101a` en accent seulement. Les plateformes (Facebook, X, Telegram, RSS) gardent leurs couleurs d'origine (`pages/dashboard/monitoring/platforms.ts`).
- Textes du portail : dans `content/public` (FR, EN et AR) ; textes du tableau de bord : `i18n/dashboard.ts`.
- Icônes : Font Awesome 6.5 (CDN, chargé dans `index.html`) et pictogrammes SVG du portail (`components/ui/PortalIcon.tsx`).
- Le nom du site, l'adresse du domaine et l'image de partage sont dans `index.html`, `public/robots.txt` et `public/sitemap.xml`.
