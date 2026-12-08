# SaoCheck AI — API

API FastAPI + PostgreSQL de SaoCheck : sources, contenus, affirmations, investigations, tableau de bord.

## Démarrage rapide (Docker)

```bash
cp .env.example .env          # puis remplacer SECRET_KEY et POSTGRES_PASSWORD
docker compose up --build     # applique les migrations puis lance l'API sur http://localhost:8000
```

Documentation interactive (hors production) : http://localhost:8000/docs

## Démarrage sans Docker

```bash
python -m venv .venv && source .venv/bin/activate      # Windows : .venv\Scripts\activate
pip install -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --reload
```

## Premier administrateur

```bash
export SAOCHECK_ADMIN_EMAIL="admin@example.com"
export SAOCHECK_ADMIN_PASSWORD="un-mot-de-passe-solide"
export SAOCHECK_ADMIN_NAME="Administrateur SaoCheck"
python -m scripts.create_admin
```

## Comptes et droits

- `POST /auth/register` crée un compte **analyste en attente** : il ne peut pas se connecter
  tant qu'un administrateur ne l'a pas activé (`PATCH /users/{id}` avec `{"status": "active"}`).
- Gestion des utilisateurs et des sources : administrateurs uniquement.
- Les autres routes demandent un utilisateur connecté et actif (jeton `Authorization: Bearer …`).

## Routes (préfixe `/api/v1`)

| Ressource | Routes |
|---|---|
| Santé | `GET /health`, `GET /health/database` |
| Authentification | `POST /auth/register`, `POST /auth/login`, `GET/PATCH /auth/me` (profil), `POST /auth/me/password`, `POST /auth/password/forgot`, `POST /auth/password/reset` |
| Membres (admin) | `GET/POST /users`, `GET/PATCH/DELETE /users/{id}`, `POST /users/{id}/invitation` |
| Sources | `GET /sources`, `GET /sources/overview`, `POST` (admin), `GET/PATCH/DELETE /sources/{id}` (admin), `GET /sources/{id}/events`, `POST /sources/{id}/test` (admin), `POST /sources/{id}/collect` et `POST /sources/collect` (admin), `POST /sources/collect/scheduled` (en-tête `X-Collect-Token`) |
| Contenus collectés | `GET/POST /contents`, `POST /contents/batch` (collecteurs) |
| Signaux (affirmations) | `GET/POST /claims` (filtres `q`, `status`, `risk`, `platform`, `origin`, `thematique`, `period`), `GET/PATCH /claims/{id}`, `GET /claims/{id}/signal` |
| Investigations | `GET/POST /investigations`, `POST /investigations/analyses` (texte, audio, document, réseau), `GET/PATCH /investigations/{id}`, `GET /investigations/{id}/files/{file_id}` |
| Analyse automatique | `GET /ai/status`, `POST /ai/similar` (texte libre), `GET/POST /ai/claims/{id}/analysis`, `POST /ai/reindex` et `POST /ai/analyze-pending` (admin) |
| Alertes et veille | `GET/POST /alerts`, `PATCH /alerts/{id}`, `GET/POST /keywords`, `PATCH/DELETE /keywords/{id}`, `GET/PATCH /settings` |
| Tableau de bord | `GET /dashboard/stats`, `GET /dashboard/overview?period=`, `GET /dashboard/monitoring?period=` |
| Fact-checks (équipe) | `GET/POST /fact-checks`, `GET/PATCH/DELETE /fact-checks/{id}`, `POST /fact-checks/{id}/transitions`, `GET /fact-checks/{id}/events` |
| Autres publications | `GET/POST /publications`, `GET/PATCH/DELETE /publications/{id}`, `POST /publications/{id}/status` |
| Images des contenus | `POST /media/images` (équipe), `GET /public/media/{fichier}` (public, mis en cache) |
| Portail (lecture) | `GET /public/fact-checks` (filtres `q`, `verdict`, `thematique`, `lang`, `year`, `month`, `from`, `to`), `GET /public/fact-checks/{slug}`, `GET /public/fact-checks/verdict-counts`, `GET /public/corrections`, `GET /public/redirects?path=`, `GET /public/publications`, `GET /public/publications/{slug}` |
| Observatoire public | `GET /public/dashboard/overview`, `/monitoring`, `/stats`, `/keywords`, `/signals` (sans le texte des signaux) |
| Formulaires publics (sans compte) | `POST /public/contact`, `/public/error-reports`, `/public/topic-suggestions`, `/public/newsletter`, `/public/newsletter/unsubscribe`, `/public/submissions` (multipart, fichiers dans `files`) |
| Boîte de réception | `GET /inbox/{type}` (filtre `?status=`), `GET/PATCH /inbox/{type}/{id}` pour `submissions`, `error-reports`, `topic-suggestions`, `contact-messages` |
| Soumissions | `GET /inbox/submissions/{id}/files/{file_id}` (téléchargement), `POST /inbox/submissions/{id}/claim` (créer le signal) |
| Newsletter (admin) | `GET /inbox/newsletter-subscribers` |

Les listes sont paginées : `?limit=50&offset=0` (100 au maximum).

La connexion et l'inscription sont limitées par adresse IP (mêmes réglages `RATE_LIMIT_PER_MINUTE` / `RATE_LIMIT_PER_HOUR`),
pour freiner les essais de mots de passe en série.

## Collecte de la veille

La collecte intégrée lit les flux RSS ou Atom des sources actives (`app/services/collection.py`) :

- **presse en ligne** : `python -m scripts.add_press_sources` ajoute les flux des sites tchadiens et les lit une première fois ;
- **pages Facebook** : 16 pages de médias sont enregistrées (migration `0008`, liste dans `app/services/facebook_pages.py`). Une page est lue dès qu'un flux RSS qui reprend ses publications lui est associé (`feed_url`, créé avec un service comme rss.app) ;
- **collecte planifiée** : `.github/workflows/veille.yml` appelle `POST /sources/collect/scheduled` toutes les heures avec `COLLECT_TOKEN` ;
- **autres collecteurs** : `POST /contents/batch`.

Un article devient un signal s'il contient un mot-clé surveillé ou s'il est fortement rapproché d'une rumeur déjà vérifiée.

## Analyse automatique (CamemBERT)

L'analyse aide l'équipe ; elle ne décide rien et n'écrit jamais de verdict.

1. **Vérifications similaires** : chaque affirmation est comparée aux claims déjà vérifiés (table `reference_claims`),
   aux fact-checks publiés et aux autres signaux. Au-delà du seuil fort, le signal est marqué « Déjà vérifié ? ».
2. **Type de manipulation et thématique** : classifieurs entraînés sur la base de référence ; une thématique
   jugée fiable remplit le champ s'il est vide.
3. **Verdict suggéré** : n'apparaît que si son classifieur a passé des seuils exigeants à l'entraînement
   **et** que l'administration l'a activé (`ai_verdict_enabled`, désactivé par défaut).

Mise en place :

```bash
# 1. Modèle de phrases (recommandé ; sans lui, comparaison lexicale seulement)
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements-ai.txt
# 2. Base de référence (classeur consolidé : onglet « Base consolidée »)
python -m scripts.import_reference_claims Base_de_donnee_SaoCheck.AI.xlsx
# 3. Classifieurs : écrit ai_models/classifiers.joblib, metrics.json et rapport.md
python -m scripts.train_ai_models
```

Relire `ai_models/rapport.md` après chaque entraînement. Réentraîner après un changement de `AI_EMBEDDING_MODEL`
ou un enrichissement important de la base, puis « Recharger » dans Administration → Configuration IA.
L'analyse se lance à l'ouverture d'une investigation, à la création d'un signal et à la conversion d'une
soumission du public (si l'analyse automatique est activée), ou à la demande.

## Fact-checks et circuit éditorial

Circuit (cahier, sections 20 et 45) : **brouillon → édition → rédaction en chef → publié**, avec retour possible
à l'étape précédente (note obligatoire). Actions : `submit`, `approve`, `publish`, `return`, `unpublish`, `republish`.

| Rôle du cahier | Rôle de la plateforme | Droits |
|---|---|---|
| Fact-checker / contributeur | `analyst` | crée et modifie ses brouillons, les envoie en édition |
| Éditeur | `mediaEditor` | modifie en édition, transmet à la rédaction en chef ou renvoie au brouillon |
| Rédacteur en chef | `seniorFactChecker` | modifie, publie, renvoie en édition, corrige ou dépublie un article publié |
| Administrateur | `administrator` | tous les droits |

- La publication vérifie que la fiche est complète (verdict, thématique, résumé, affirmation, contexte, démarche,
  sources, conclusion, texte alternatif de l'image).
- Un article publié ne se modifie qu'avec une note `change` (`correction` ou `mise-a-jour`) : l'ancienne et la
  nouvelle version des champs modifiés sont conservées, la note s'affiche sur l'article et dans `/public/corrections`.
  Un changement de verdict est toujours une correction. L'adresse (slug) d'un article publié ne change plus.
- Une version anglaise est un article distinct relié à l'original par `translation_of_id` ; le portail reçoit
  `translationSlug` dans les deux sens.
- Toutes les étapes sont journalisées (`/fact-checks/{id}/events`).

### Reprise des anciens articles

```bash
python -m scripts.import_fact_checks export.json            # publie, avec les dates et auteurs d'origine
python -m scripts.import_fact_checks scripts/sample_fact_checks.json   # jeu d'essai (données d'exemple)
```

Le fichier est une liste d'articles au format du portail (`slug`, `verdict`, `title`, `claim`, `sources`…).
`legacyPath` enregistre l'ancienne adresse WordPress : `GET /public/redirects?path=…` donne la nouvelle, pour les
redirections 301. L'import ignore les adresses déjà présentes et peut être relancé.

## Formulaires publics

- Les formulaires acceptent les noms de champs du portail (camelCase) ; un champ vide est traité comme absent.
- Protections : champ piège `website`, limite d'envois par IP (`RATE_LIMIT_PER_MINUTE`, `RATE_LIMIT_PER_HOUR`),
  requêtes limitées à 1 Mo (fichiers : `MAX_UPLOAD_FILES` × `MAX_UPLOAD_MB`).
- Fichiers : type vérifié sur le contenu réel (images, PDF, vidéos), nom aléatoire, dossier `UPLOAD_DIR`
  (volume `uploads` avec Docker, à sauvegarder). Téléchargement réservé à l'équipe.
- Droits : soumissions, signalements et propositions → toute l'équipe éditoriale ; messages de contact →
  fact-checkers seniors, éditeurs médias et administrateurs ; abonnés newsletter → administrateurs.
- Notifications : un e-mail (sans données personnelles) est envoyé à `NOTIFY_EMAILS` quand `SMTP_HOST` est renseigné.
- Le compteur d'envois est en mémoire : avec plusieurs processus d'API, le déplacer dans Redis.

## Tests

Les tests utilisent une base PostgreSQL dédiée dont le nom finit par `_test` (par défaut `saocheck_test`),
créée par les migrations Alembic :

```bash
createdb saocheck_test
pytest
```

## Production

`APP_ENV=production` refuse de démarrer si `SECRET_KEY` est trop courte ou par défaut, si `DEBUG` est actif
ou si `CORS_ORIGINS` contient `*`. La documentation `/docs` n'est pas exposée en production.
