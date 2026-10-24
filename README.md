<div align="center">

<img src="docs/assets/banner.svg" alt="SaoCheck AI — vérification de l'information assistée par l'intelligence artificielle, sous contrôle éditorial humain" width="100%">

<br>

[![Statut](https://img.shields.io/badge/statut-MVP%20valid%C3%A9%20en%20local-af101a?style=flat-square&labelColor=1f2937)](#feuille-de-route)
[![Frontend](https://img.shields.io/badge/frontend-React%20%C2%B7%20TypeScript%20%C2%B7%20Tailwind-4b5563?style=flat-square&labelColor=1f2937)](#stack-technique)
[![Backend](https://img.shields.io/badge/backend-FastAPI%20%C2%B7%20PostgreSQL-4b5563?style=flat-square&labelColor=1f2937)](#stack-technique)
[![IA](https://img.shields.io/badge/IA-CamemBERT%20%C2%B7%20scikit--learn-4b5563?style=flat-square&labelColor=1f2937)](#analyse-automatique)
[![Tests](https://img.shields.io/badge/tests-80%20r%C3%A9ussis-3f8f5a?style=flat-square&labelColor=1f2937)](#qualité-et-tests)
[![Langues](https://img.shields.io/badge/langues-FR%20%C2%B7%20EN%20%C2%B7%20AR-4b5563?style=flat-square&labelColor=1f2937)](#fonctionnalités)
[![Licence](https://img.shields.io/badge/licence-%C3%A0%20d%C3%A9finir-9ca3af?style=flat-square&labelColor=1f2937)](#licence)

**[Aperçu](#aperçu)** · **[Captures](#captures-décran)** · **[Fonctionnalités](#fonctionnalités)** · **[Architecture](#architecture)** · **[Analyse IA](#analyse-automatique)** · **[Démarrage](#démarrage-rapide)** · **[Feuille de route](#feuille-de-route)**

</div>

---

## Aperçu

**SaoCheck AI** est la plateforme de fact-checking de [SaoCheck](https://saocheck.org), développée avec **WenakLabs** dans le cadre de l'**AI for Good Fellowship de Code for Africa**. Elle aide les rédactions du Tchad et du Sahel à repérer, prioriser et vérifier les informations trompeuses, puis à publier leurs vérifications.

Elle réunit un **portail public** de vérifications et un **tableau de bord** pour l'équipe : veille, investigations, circuit éditorial et analyse automatique. L'IA retrouve les rumeurs déjà vérifiées et propose un type de manipulation et une thématique ; **le verdict reste toujours une décision humaine**.

<p align="center">
  <img src="docs/assets/stats.svg" alt="38 écrans, 99 opérations d'API, 25 tables, 80 tests automatisés, 450 claims de référence, 3 langues" width="100%">
</p>

> [!IMPORTANT]
> Le MVP fonctionne de bout en bout et a été validé sur un poste local. Il n'est **pas encore déployé en production** : la mise en ligne, un pilote avec la rédaction et l'enrichissement des données d'entraînement sont les prochaines étapes.

---

## Captures d'écran

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-accueil.jpg" alt="Accueil du portail public"><br><sub><b>Portail public</b> · accueil, design d'origine conservé</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/analyse-ia.jpg" alt="Analyse automatique d'une rumeur"><br><sub><b>Investigations</b> · analyse automatique et vérifications similaires</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/tableau-de-bord.jpg" alt="Tableau de bord de l'équipe"><br><sub><b>Tableau de bord</b> · indicateurs, alertes et rapports récents</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/veille.jpg" alt="Veille avec badges Déjà vérifié"><br><sub><b>Veille</b> · signaux, risque, badge « Déjà vérifié ? »</sub></td>
  </tr>
</table>

<details>
<summary><b>Autres écrans</b> (vérifications publiques, publications, configuration IA)</summary>
<br>
<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-verifications.jpg" alt="Liste des vérifications publiques"><br><sub><b>Vérifications</b> · recherche et filtres par verdict, thématique, date</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/publications.jpg" alt="Gestion des publications"><br><sub><b>Publications</b> · circuit éditorial et relecture</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/administration-ia.jpg" alt="Configuration de l'IA dans l'administration"><br><sub><b>Administration</b> · état des modèles et réglages de l'IA</sub></td>
    <td width="50%"></td>
  </tr>
</table>
<sub>Captures réalisées avec des données de démonstration.</sub>
</details>

---

## Fonctionnalités

| Module | Ce que fait la plateforme | État |
| --- | --- | :---: |
| **Portail public** | Vérifications avec recherche et filtres, fiche détaillée, corrections publiques, éducation aux médias, données structurées ClaimReview | ✅ |
| **Formulaires du public** | Soumettre une information (avec fichiers), signaler une erreur, proposer un sujet, contact, newsletter | ✅ |
| **Comptes et rôles** | Fact-checker, éditeur, rédacteur en chef, administrateur ; inscription soumise à validation, invitation par lien | ✅ |
| **Tableau de bord** | Indicateurs sur 24 h, 7 ou 30 jours, alertes prioritaires, contenus suspects, rapports récents | ✅ |
| **Veille** | Signaux, niveaux de risque, mots-clés surveillés, export CSV, répartition par plateforme | ✅ |
| **Investigations** | Analyse de texte, lien, audio, document ou réseau de comptes ; historique des analyses | ✅ |
| **Circuit éditorial** | Brouillon → édition → rédaction en chef → publication ; renvois avec note, retrait, journal des corrections | ✅ |
| **Boîte de réception** | Traitement des messages du public, conversion d'une soumission en signal | ✅ |
| **Sources** | Liaison des comptes de veille, test de connexion, jetons chiffrés | ✅ |
| **Paramètres** | Profil, photo, langue, notifications, mot de passe | ✅ |
| **Vérifications similaires** | Rumeurs déjà vérifiées retrouvées par le sens (CamemBERT) | ✅ |
| **Type et thématique** | 7 types de manipulation et thématiques officielles, présentés comme indices | 🧪 |
| **Verdict suggéré** | S'active seulement au-delà de seuils de fiabilité, avec l'accord de l'administration | 🔒 |
| **Collecteurs de veille** | Branchement des réseaux sociaux sur l'API d'ingestion déjà prête | 🗓️ |
| **Mise en ligne** | Serveur, HTTPS, sauvegardes, e-mails | 🗓️ |

<sub>✅ opérationnel · 🧪 indice, fiabilité en amélioration · 🔒 désactivé par conception · 🗓️ prévu</sub>

---

## Architecture

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af', 'clusterBkg': '#f9fafb', 'clusterBorder': '#e5e7eb'}}}%%
flowchart TB
    PUB(["Public"]) --> PORTAL
    TEAM(["Équipe éditoriale<br/>et administration"]) --> DASH

    subgraph FRONT["Frontend · React + TypeScript"]
        direction LR
        PORTAL["Portail public<br/>25 pages · FR / EN / AR"]
        DASH["Tableau de bord<br/>13 écrans"]
    end

    PORTAL -- "REST /api/v1" --> API
    DASH -- "REST /api/v1 · JWT" --> API

    API["API FastAPI · 99 opérations<br/>comptes et rôles · veille · investigations<br/>circuit éditorial · formulaires publics"]

    subgraph IA["Moteur d'analyse"]
        direction LR
        ENC["Encodeur<br/>sentence-CamemBERT"] --> IDX["Index de<br/>similarité"]
        ENC --> CLF["Classifieurs<br/>scikit-learn"]
    end

    API -- "analyse d'une affirmation" --> ENC
    API --> DB[("PostgreSQL · 25 tables")]
    API --> FILES[("Fichiers envoyés")]
    IDX -. "vecteurs" .-> DB

    classDef accent fill:#af101a,stroke:#af101a,color:#ffffff
    classDef dark fill:#1f2937,stroke:#1f2937,color:#ffffff
    class API accent
    class DB,FILES dark
```

---

## Analyse automatique

L'IA de SaoCheck est conçue comme une **aide au tri**, pas comme un juge. Elle ne publie rien et n'écrit jamais de verdict.

<p align="center">
  <img src="docs/assets/pipeline.svg" alt="Pipeline : rumeur, encodage CamemBERT, trois briques, décision de l'équipe, publication" width="100%">
</p>

| Brique | Rôle | État |
| --- | --- | --- |
| **1. Vérifications similaires** | Compare chaque rumeur, par le sens, aux 450 claims de référence, aux articles publiés et aux signaux de la veille. Au-delà du seuil fort : « Déjà vérifié ? », avec le verdict et la source. | En service |
| **2. Type et thématique** | Propose l'un des 7 types de manipulation et une thématique officielle ; une thématique fiable remplit le champ s'il est vide. | En service, comme indice |
| **3. Verdict suggéré** | « Faux ou trompeur » ou « vrai », calculé sur un texte débarrassé des tournures de reformulation. | Désactivé (F1 0,63 < 0,75) |

### Données et résultats

<p align="center">
  <img src="docs/assets/dataset.svg" alt="Composition de la base de référence par source et par verdict" width="100%">
</p>

<p align="center">
  <img src="docs/assets/ai-results.svg" alt="F1 macro des classifieurs et F1 par type de manipulation" width="100%">
</p>

> [!NOTE]
> Résultats du 24 octobre 2026, obtenus en validation croisée en 5 parties sur 401 claims validés, sans jamais séparer deux reformulations d'une même rumeur. Chaque entraînement produit un rapport (`ai_models/rapport.md`) relu par l'équipe.

<details>
<summary><b>Pourquoi pas un simple classifieur de verdict ?</b></summary>
<br>

- Le premier modèle CamemBERT, entraîné sur X-Fact (198 claims), prédisait « faux » pour tout en 5 classes (F1 macro 0,11) et ne détectait qu'un faux sur onze en version binaire (F1 0,44).
- Sur la base consolidée, une règle naïve (« verbe au conditionnel → faux ») fait aussi bien qu'un modèle de texte (F1 0,60 contre 0,59) : 170 faux sur 316 sont au conditionnel, contre 1 vrai sur 77.
- Un claim seul ne dit pas s'il est vrai ; seules les preuves le disent. Le modèle apprendrait le style des fact-checkers, pas la véracité.

D'où le choix de trois briques, et d'un verdict suggéré qui ne s'active qu'une fois la fiabilité démontrée.
</details>

<details>
<summary><b>Garde-fous</b></summary>
<br>

- L'IA n'écrit jamais de verdict ; l'équipe décide et publie.
- Le verdict suggéré exige un F1 macro ≥ 0,75, un rappel ≥ 0,6 pour chaque classe **et** l'accord de l'administration.
- Les classifieurs ne sont utilisés qu'avec le modèle de phrases qui a servi à les entraîner.
- Si CamemBERT est indisponible, une comparaison lexicale prend le relais et l'interface le signale.
- Chaque analyse est enregistrée avec le nom du modèle, pour pouvoir la retracer.
</details>

---

## Circuit éditorial

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#f3f4f6', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#6b7280'}}}%%
stateDiagram-v2
    direction LR
    [*] --> Brouillon
    Brouillon --> Édition : envoi (fact-checker)
    Édition --> Brouillon : renvoi avec note
    Édition --> RédactionEnChef : transmission (éditeur)
    RédactionEnChef --> Édition : renvoi avec note
    RédactionEnChef --> Publié : publication (rédacteur en chef)
    Publié --> Retiré : retrait avec note
    Retiré --> Publié : remise en ligne
    Publié --> Publié : correction publique

    RédactionEnChef : Rédaction en chef
```

Chaque transition est vérifiée par l'API selon le rôle, journalisée, et une modification d'article publié exige une note de correction visible sur le portail.

---

## Modèle de données

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af'}}}%%
erDiagram
    SOURCE ||--o{ CONTENT : collecte
    CONTENT ||--o{ CLAIM : contient
    CLAIM ||--o{ INVESTIGATION : "fait l'objet de"
    CLAIM ||--o{ AI_ANALYSIS : "est analysé par"
    CLAIM ||--o{ ALERT : déclenche
    CLAIM ||--o{ FACT_CHECK : "aboutit à"
    INVESTIGATION ||--o{ EVIDENCE : rassemble
    USER ||--o{ INVESTIGATION : "est assigné à"
    USER ||--o{ FACT_CHECK : rédige
    FACT_CHECK ||--o{ CORRECTION : publie
    REFERENCE_CLAIM ||--o{ AI_EMBEDDING : "est encodé en"

    CLAIM {
        string reference "SIG-0001"
        text claim_text
        string thematique
        string risk_level
        string status
    }
    AI_ANALYSIS {
        string model
        string prediction
        float confidence
        json details "similaires, type, thème"
    }
    FACT_CHECK {
        string slug
        string status "5 états"
        string verdict "8 verdicts officiels"
        html context
        html conclusion
    }
    REFERENCE_CLAIM {
        string external_id "TD-AC-001"
        text claim_text
        string verdict
        string manipulation_type
        string thematique
    }
```

<details>
<summary><b>Les 25 tables</b></summary>
<br>

| Domaine | Tables |
| --- | --- |
| Comptes | `users`, `password_tokens` |
| Veille | `sources`, `source_events`, `contents`, `claims`, `alerts`, `watch_keywords` |
| Investigations | `investigations`, `investigation_files`, `evidence` |
| Éditorial | `fact_checks`, `fact_check_events`, `fact_check_corrections`, `publications` |
| Public | `public_submissions`, `submission_files`, `error_reports`, `topic_suggestions`, `contact_messages`, `newsletter_subscribers` |
| Analyse IA | `ai_analyses`, `ai_embeddings`, `reference_claims` |
| Réglages | `app_settings` |

Migrations Alembic : `0001_initial` → `0002_public_inputs` → `0003_editorial_fact_checks` → `0004_dashboard` → `0005_ai`, chacune reprenant les données existantes.
</details>

---

## Stack technique

| Couche | Technologies |
| --- | --- |
| **Frontend** | React, TypeScript (strict), Vite, Tailwind CSS, React Router, Font Awesome · interface FR / EN / AR (droite à gauche) |
| **Backend** | Python, FastAPI, SQLAlchemy 2, Alembic, Pydantic 2, PostgreSQL |
| **Sécurité** | bcrypt, jetons JWT, limitation des tentatives, chiffrement Fernet des jetons de sources, nettoyage HTML (nh3), contrôle du contenu réel des fichiers |
| **IA** | sentence-transformers (`dangvantuan/sentence-camembert-base`), PyTorch CPU, scikit-learn, NumPy |
| **Qualité** | pytest sur une vraie base PostgreSQL, Ruff, compilation TypeScript stricte, parcours navigateur Playwright |
| **Déploiement** | Docker (API + PostgreSQL), Nginx et HTTPS prévus |

---

## Démarrage rapide

**Prérequis :** Git, Python 3.11 ou plus récent, Node.js 18 ou plus récent, PostgreSQL 14 ou plus récent.

### 1. Base de données

Créez un utilisateur et deux bases (la base de tests doit se terminer par `_test`) :

```sql
CREATE USER saocheck WITH PASSWORD 'choisir-un-mot-de-passe';
CREATE DATABASE saocheck OWNER saocheck;
CREATE DATABASE saocheck_test OWNER saocheck;
```

### 2. API

<details open>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env        # puis compléter SECRET_KEY, CREDENTIALS_KEY, POSTGRES_*
alembic upgrade head

$env:SAOCHECK_ADMIN_EMAIL = "vous@exemple.org"
$env:SAOCHECK_ADMIN_PASSWORD = "UnMotDePasseSolide"
python -m scripts.create_admin

uvicorn app.main:app --reload
```
</details>

<details>
<summary><b>Linux / macOS</b></summary>

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # puis compléter SECRET_KEY, CREDENTIALS_KEY, POSTGRES_*
alembic upgrade head
SAOCHECK_ADMIN_EMAIL=vous@exemple.org SAOCHECK_ADMIN_PASSWORD=UnMotDePasseSolide python -m scripts.create_admin
uvicorn app.main:app --reload
```
</details>

Vérification : `http://localhost:8000/api/v1/health/database` répond `{"status":"ok","database":"connected"}`. Documentation interactive : `http://localhost:8000/docs` (hors production).

### 3. Frontend

```bash
cd frontend
npm install
echo "VITE_API_BASE_URL=http://localhost:8000/api/v1" > .env
npm run dev
```

Le site est disponible sur `http://localhost:5173` ; le tableau de bord sur `/connexion`.

### 4. Analyse automatique (recommandé)

```bash
cd backend
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements-ai.txt
python -m scripts.import_reference_claims Base_de_donnee_SaoCheck.AI.xlsx
python -m scripts.train_ai_models          # écrit ai_models/rapport.md
```

Puis, dans le tableau de bord : **Administration → Configuration IA → Recharger**. Au premier lancement, le modèle CamemBERT (environ 450 Mo) est téléchargé puis gardé en cache.

> [!TIP]
> Si le téléchargement s'interrompt, définissez `HF_HUB_DISABLE_XET=1` puis relancez : le transfert reprend là où il s'est arrêté.

<details>
<summary><b>Avec Docker (API + PostgreSQL)</b></summary>

```bash
cd backend
cp .env.example .env
docker compose up --build          # les migrations s'appliquent au démarrage de l'API
```
</details>

<details>
<summary><b>Variables d'environnement principales</b></summary>
<br>

| Variable | Rôle |
| --- | --- |
| `SECRET_KEY` | Signature des jetons ; 32 caractères aléatoires au moins en production |
| `CREDENTIALS_KEY` | Clé Fernet de chiffrement des jetons de sources |
| `POSTGRES_SERVER`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Connexion à PostgreSQL |
| `CORS_ORIGINS` | Adresses autorisées à appeler l'API |
| `DASHBOARD_URL`, `SITE_URL` | Liens envoyés dans les e-mails |
| `UPLOAD_DIR`, `MAX_UPLOAD_MB`, `MAX_ANALYSIS_MB` | Stockage et taille des fichiers |
| `SMTP_*`, `NOTIFY_EMAILS` | Envoi d'e-mails (désactivé si vide) |
| `AI_EMBEDDING_MODEL`, `AI_MODELS_DIR`, `AI_MATCH_MIN`, `AI_MATCH_STRONG` | Modèle de phrases, classifieurs et seuils de similarité |

La liste complète et commentée est dans `backend/.env.example`.
</details>

> [!CAUTION]
> Ne commitez jamais de fichier `.env`, de mot de passe ou de clé. Les dossiers `.env`, `.venv`, `uploads/` et `ai_models/` sont ignorés par Git.

---

## API

<details>
<summary><b>Routes principales</b> (préfixe <code>/api/v1</code>)</summary>
<br>

| Ressource | Routes |
| --- | --- |
| Santé | `GET /health`, `GET /health/database` |
| Authentification | `POST /auth/register`, `POST /auth/login`, `GET/PATCH /auth/me`, `POST /auth/me/password`, `POST /auth/password/forgot`, `POST /auth/password/reset` |
| Membres | `GET/POST /users`, `GET/PATCH/DELETE /users/{id}`, `POST /users/{id}/invitation` |
| Sources | `GET/POST /sources`, `GET /sources/overview`, `GET/PATCH/DELETE /sources/{id}`, `POST /sources/{id}/test` |
| Contenus | `GET/POST /contents`, `POST /contents/batch` (collecteurs) |
| Signaux | `GET/POST /claims`, `GET/PATCH /claims/{id}`, `GET /claims/{id}/signal` |
| Investigations | `GET/POST /investigations`, `POST /investigations/analyses`, `GET/PATCH /investigations/{id}` |
| Analyse IA | `GET /ai/status`, `POST /ai/similar`, `GET/POST /ai/claims/{id}/analysis`, `POST /ai/reindex`, `POST /ai/analyze-pending` |
| Fact-checks | `GET/POST /fact-checks`, `GET/PATCH/DELETE /fact-checks/{id}`, `POST /fact-checks/{id}/transitions` |
| Publications | `GET/POST /publications`, `GET/PATCH/DELETE /publications/{id}`, `POST /publications/{id}/status` |
| Portail | `GET /public/fact-checks`, `GET /public/fact-checks/{slug}`, `GET /public/corrections`, `GET /public/redirects`, `GET /public/publications` |
| Formulaires publics | `POST /public/contact`, `/public/error-reports`, `/public/topic-suggestions`, `/public/newsletter`, `/public/submissions` |
| Réception | `GET /inbox/{type}`, `GET/PATCH /inbox/{type}/{id}`, `POST /inbox/submissions/{id}/claim` |
| Tableau de bord | `GET /dashboard/stats`, `GET /dashboard/overview`, `GET /dashboard/monitoring` |

Le détail est dans `backend/README.md` et dans la documentation interactive `/docs`.
</details>

---

## Qualité et tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest                     # 80 tests sur une base PostgreSQL dédiée (saocheck_test)
ruff check app scripts tests

cd ../frontend
npx tsc --noEmit           # compilation TypeScript stricte
```

Les tests couvrent les comptes et rôles, le circuit éditorial, les formulaires publics, les médias, la veille, la cohérence des migrations avec les modèles et l'analyse automatique (similaires, classifieurs, verdict verrouillé). Les parcours principaux du tableau de bord ont aussi été vérifiés dans un navigateur automatisé.

---

## Structure du dépôt

<details>
<summary><b>Arborescence</b></summary>

```text
saocheck-ai/
├── frontend/
│   └── src/
│       ├── components/      # ai, auth, editor, layout, public, ui
│       ├── pages/           # public (portail), dashboard (équipe), auth
│       ├── services/        # client API, cache, accès par domaine (ai, team, editorial…)
│       ├── context/         # authentification, langue
│       ├── i18n/            # traductions FR / EN / AR
│       ├── constants/ types/ utils/
│       └── App.tsx
├── backend/
│   ├── app/
│   │   ├── ai/              # encodeurs, index de similarité, classifieurs, analyse
│   │   ├── api/endpoints/   # 17 modules de routes
│   │   ├── core/            # configuration, sécurité, limites, chiffrement
│   │   ├── models/ schemas/ services/
│   │   └── main.py
│   ├── alembic/versions/    # 0001 → 0005
│   ├── scripts/             # create_admin, import_fact_checks, import_reference_claims, train_ai_models
│   ├── tests/               # 12 fichiers, 80 tests
│   ├── requirements.txt  requirements-ai.txt  requirements-dev.txt
│   └── docker-compose.yml
└── docs/assets/             # figures et captures de ce README
```
</details>

---

## Feuille de route

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'cScale0': '#1f2937', 'cScaleLabel0': '#ffffff', 'cScale1': '#4b5563', 'cScaleLabel1': '#ffffff', 'cScale2': '#af101a', 'cScaleLabel2': '#ffffff', 'cScale3': '#9ca3af', 'cScaleLabel3': '#1f2937'}}}%%
timeline
    title SaoCheck AI — feuille de route
    section Réalisé
        Fondations : Cahier des charges : Architecture de l'information : Design system et maquettes
        Plateforme : Portail public relié à l'API : Tableau de bord et circuit éditorial : Comptes, rôles, paramètres
        Analyse IA : Base de 450 claims : Vérifications similaires CamemBERT : Type et thématique
    section En cours
        Mise en ligne : Serveur, Nginx, HTTPS : Sauvegardes et e-mails
    section Prochaines étapes
        Données : Plan de collecte sur 8 semaines : 122 claims vrais régionaux : Réentraînement et décision sur le verdict
        Pilote : Rédaction SaoCheck : Collecteurs de veille : Retours des utilisateurs
```

---

## Principes

| Principe | Engagement |
| --- | --- |
| **Humain dans la boucle** | L'IA propose, l'équipe décide. Aucun verdict n'est posé automatiquement. |
| **Traçabilité** | Affirmation → preuves → analyse → décision → verdict : chaque étape est enregistrée. |
| **Transparence** | Corrections publiques, sources citées, scores et limites des modèles documentés. |
| **Contexte local** | Sources, langues et réalités informationnelles du Tchad et du Sahel. |

---

## Équipe et contexte

SaoCheck AI est développé par **Pantouin Adjinsala** ([P-Adjinsala](https://github.com/P-Adjinsala)), AI for Good Fellow de **Code for Africa**, avec **WenakLabs** et l'équipe éditoriale de SaoCheck au Tchad.

## Contribuer

```bash
git checkout -b feature/nom-de-la-fonctionnalite
git commit -m "feat: description courte"
git push origin feature/nom-de-la-fonctionnalite
```

Conventions de commit : `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`. Avant une demande de fusion : `pytest`, `ruff check` et `npx tsc --noEmit` doivent passer.

## Licence

À définir.

> [!WARNING]
> SaoCheck AI est un outil d'aide à la vérification. Ses analyses automatiques sont des éléments d'aide à la décision : elles doivent être confrontées aux sources et validées par un fact-checker.

<div align="center">
<br>
<sub><b>SaoCheck AI</b> · Pour une information plus fiable, plus transparente et plus accessible au Tchad et au Sahel.</sub>
<br>
<sub>Détecter · Analyser · Vérifier · Publier</sub>
</div>
