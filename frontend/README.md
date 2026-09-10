# SaoCheck AI — Frontend

React + TypeScript + Tailwind CSS (v4) + Vite. UI intégrée à partir des maquettes Stitch (`saocheck_vision` design system).

## Scripts

```bash
npm install
npm run dev        # serveur de dev (http://localhost:5173)
npm run build       # build de production -> dist/
npm run preview     # sert le build de production localement
```

## Écrans intégrés

| Route | Page | Source Stitch |
|---|---|---|
| `/portail` | Portail public | portail_public_6_articles_avec_images |
| `/connexion` | Connexion | connexion_saocheck.ai |
| `/inscription` | Inscription | inscription_visuel_ajust |
| `/dashboard` | Tableau de bord | tableau_de_bord_global_complet |
| `/veille` | Veille Intelligente | veille_intelligente_uniformis |
| `/investigations` | Investigations IA | investigations_ia_uniformis |
| `/sources` | Sources Monitored | sources_surveill_es_uniformis |
| `/sources/nouvelle` | Lier une nouvelle source | lier_une_nouvelle_source_finalis |
| `/sources/confirmation` | Confirmation source activée | confirmation_source_activ_e |
| `/administration` | Administration | administration_uniformis |
| `/parametres` | Paramètres profil | param_tres_profil_uniformis |
| `/soumettre` | Soumettre un fait | soumettre_un_fait_fond_mis_jour |
| `/soumettre/confirmation` | Confirmation soumission | confirmation_soumission_de_fait |

**Non repris** : `administration_acc_s_administrateur_complet` (variante en doublon de `administration_uniformis`) — à harmoniser en un seul écran d'administration si les deux versions sont nécessaires.

## Structure

```
src/
├── components/layout/   # Sidebar, AppShell (layout partagé back-office)
├── pages/
│   ├── auth/             # Connexion, Inscription
│   ├── dashboard/         # Écrans back-office (avec Sidebar)
│   └── public/            # Portail public
├── services/api.ts       # Client REST vers le backend FastAPI
├── hooks/useAuth.ts       # Stub d'authentification (à connecter au backend)
└── types/index.ts        # Types du modèle de données
```

## Notes techniques

- Icônes : Font Awesome 6 (CDN) + Google Material Symbols (CDN), chargés dans `index.html`.
- Le design system complet (couleurs, typographie, spacing) est dans `src/index.css` (`@theme`), repris de `saocheck_vision/DESIGN.md`.
- Les boutons/formulaires sont pour l'instant statiques (pas de state React) — à connecter à `services/api.ts` au fur et à mesure de l'implémentation du backend.
- `VITE_API_BASE_URL` (voir `.env.example` à la racine) configure l'URL de base de l'API.
