<div align="center">

<img src="docs/assets/banner.svg" alt="SaoCheck — vérification de l'information assistée par l'intelligence artificielle, sous contrôle éditorial humain" width="100%">

<br>

<a href="README.md"><img src="https://img.shields.io/badge/FR-Fran%C3%A7ais-af101a?style=for-the-badge&labelColor=7f0d14" alt="Français"></a>
<a href="README.en.md"><img src="https://img.shields.io/badge/EN-English-4b5563?style=for-the-badge&labelColor=374151" alt="English"></a>
<a href="README.ar.md"><img src="https://img.shields.io/badge/AR-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-4b5563?style=for-the-badge&labelColor=374151" alt="العربية"></a>

<br>

[![Démo](https://img.shields.io/badge/d%C3%A9mo-en%20ligne-af101a?style=flat-square&labelColor=1f2937)](https://saocheck-demo.netlify.app)
[![Frontend](https://img.shields.io/badge/frontend-React%20%C2%B7%20TypeScript%20%C2%B7%20Tailwind-4b5563?style=flat-square&labelColor=1f2937)](#stack-technique)
[![Backend](https://img.shields.io/badge/backend-FastAPI%20%C2%B7%20PostgreSQL-4b5563?style=flat-square&labelColor=1f2937)](#stack-technique)
[![IA](https://img.shields.io/badge/IA-CamemBERT%20%C2%B7%20scikit--learn-4b5563?style=flat-square&labelColor=1f2937)](#analyse-automatique)
[![Tests](https://img.shields.io/badge/tests-126%20r%C3%A9ussis-3f8f5a?style=flat-square&labelColor=1f2937)](#qualité-et-tests)
[![Langues](https://img.shields.io/badge/langues-FR%20%C2%B7%20EN%20%C2%B7%20AR-4b5563?style=flat-square&labelColor=1f2937)](#fonctionnalités)
[![Licence](https://img.shields.io/badge/licence-%C3%A0%20d%C3%A9finir-9ca3af?style=flat-square&labelColor=1f2937)](#licence)

**[Démo en ligne](https://saocheck-demo.netlify.app)** · **[Aperçu](#aperçu)** · **[Fonctionnalités](#fonctionnalités)** · **[Veille](#veille-automatisée)** · **[Analyse IA](#analyse-automatique)** · **[Démarrage](#démarrage-rapide)** · **[Feuille de route](#feuille-de-route)**

</div>

---

## Aperçu

**SaoCheck** est la plateforme de fact-checking de [SaoCheck](https://saocheck.org), initiative de **WenakLabs**, développée dans le cadre de l'**AI for Good Fellowship de Code for Africa** (projet SaoCheck AI). Elle aide les rédactions du Tchad et du Sahel à repérer, prioriser et vérifier les informations trompeuses, puis à publier leurs vérifications.

Elle réunit un **portail public** (vérifications, éducation aux médias, activités) et un **tableau de bord** pour l'équipe : veille automatisée de la presse et des pages Facebook, investigations, circuit éditorial et analyse automatique. L'IA retrouve les rumeurs déjà vérifiées et propose un type de manipulation et une thématique ; **le verdict reste toujours une décision humaine**.

**Démo en ligne : [saocheck-demo.netlify.app](https://saocheck-demo.netlify.app)** (portail public ; le tableau de bord est réservé aux comptes de l'équipe).

<p align="center">
  <img src="docs/assets/stats.svg" alt="65 écrans, 110 opérations d'API, 27 tables, 126 tests automatisés, 450 claims de référence, 3 langues" width="100%">
</p>

> [!IMPORTANT]
> **En ligne en version de démonstration** depuis novembre 2026 : site sur Netlify, API sur Render, base PostgreSQL sur Neon. La veille tourne toutes les heures : au 14 décembre 2026, **1 683 contenus** collectés en 30 jours et **21 sources** suivies, dont **15 connectées** : 5 flux RSS de sites de presse et 10 des 16 pages Facebook de médias tchadiens (lues par flux RSS). Prochaines étapes : pilote avec la rédaction, autres réseaux sociaux, enrichissement des données d'entraînement.

---

## Captures d'écran

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-accueil.jpg" alt="Accueil du portail public"><br><sub><b>Portail public</b> · accueil</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/analyse-ia.jpg" alt="Analyse automatique d'une rumeur"><br><sub><b>Investigations</b> · analyse automatique et vérifications similaires</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/tableau-de-bord.jpg" alt="Tableau de bord de l'équipe"><br><sub><b>Tableau de bord</b> · contenus collectés, signaux, alertes, certitude de l'IA</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/veille.jpg" alt="Veille avec badges Déjà vérifié"><br><sub><b>Veille</b> · derniers signaux, risque, badge « Déjà vérifié ? », mots-clés</sub></td>
  </tr>
</table>

<details>
<summary><b>Autres écrans</b> (sources, cours EMI et attestation, vérifications publiques, publications, configuration IA)</summary>
<br>
<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-verifications.jpg" alt="Liste des vérifications publiques"><br><sub><b>Vérifications</b> · recherche et filtres par verdict, thématique, date</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/publications.jpg" alt="Gestion des publications"><br><sub><b>Publications</b> · brouillon ou publication directe, 4 types de contenus</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/sources.jpg" alt="Sources de veille aux couleurs des plateformes"><br><sub><b>Sources</b> · presse (RSS) et pages Facebook lues par flux RSS</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/education.jpg" alt="Espace d'éducation aux médias"><br><sub><b>Éducation aux médias</b> · 8 parcours de formation</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/cours-emi.jpg" alt="Présentation d'un parcours de formation EMI"><br><sub><b>Cours EMI</b> · fiche pédagogique, objectifs, programme, quiz noté</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/attestation.jpg" alt="Attestation de fin de formation en PDF"><br><sub><b>Attestation</b> · PDF généré dans le navigateur après le quiz</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/administration-ia.jpg" alt="Configuration de l'IA dans l'administration"><br><sub><b>Administration</b> · état des modèles et réglages de l'IA</sub></td>
    <td width="50%"></td>
  </tr>
</table>
<sub>Tableau de bord : capture de la démo en ligne du 14 décembre 2026. Publications, éducation aux médias, cours et attestation : captures du 14 décembre 2026 ; autres écrans : 8 décembre 2026. Captures locales sur une base de démonstration : articles publiés de SaoCheck, base de référence de 450 claims, signaux et chiffres de démonstration, analyse en mode « comparaison lexicale » (sans téléchargement de CamemBERT).</sub>
</details>

---

## Fonctionnalités

| Module | Ce que fait la plateforme | État |
| --- | --- | :---: |
| **Portail public** | Vérifications avec recherche et filtres, fiche détaillée, corrections publiques, activités, partenaires, données structurées ClaimReview, vraie page 404, partage (Open Graph), plan du site | ✅ |
| **Éducation aux médias** | 8 parcours de formation (fiche pédagogique, objectifs, modules et leçons, études de cas, quiz noté avec attestation PDF, évaluation pratique, guide du formateur), progression gardée sur l'appareil, FR / EN / AR | ✅ |
| **Formulaires du public** | Soumettre une information (avec fichiers), signaler une erreur, proposer un sujet, contact, newsletter | ✅ |
| **Comptes et rôles** | Fact-checker, éditeur, rédacteur en chef, administrateur ; inscription soumise à validation, invitation par lien | ✅ |
| **Tableau de bord** | Indicateurs sur 24 h, 7 ou 30 jours : contenus collectés, signaux à vérifier, alertes, certitude de l'IA, rapports récents | ✅ |
| **Veille** | Signaux, niveaux de risque, mots-clés surveillés, export CSV, répartition par plateforme, badge « Déjà vérifié ? » | ✅ |
| **Collecte automatique** | Flux RSS de la presse en ligne et pages Facebook lues par flux RSS (rss.app), toutes les heures | ✅ |
| **Investigations** | Analyse de texte, lien, audio, document ou réseau de comptes ; historique des analyses | ✅ |
| **Circuit éditorial** | Brouillon → publication directe par la personne qui rédige (sans chaîne de validation) ; bouton « Publier » actif seulement quand le contenu est complet ; retrait avec note, journal des corrections | ✅ |
| **Publications** | Choix du type à la création (vérification en texte libre, article, cours EMI, rapport) ; images, tableaux, graphiques, vidéos, image à la une ; documents PDF et Word téléchargeables pour les rapports et les cours | ✅ |
| **Boîte de réception** | Traitement des messages du public, conversion d'une soumission en signal | ✅ |
| **Sources** | Liaison des comptes de veille, flux RSS associé à une page Facebook, test de connexion, collecte à la demande, jetons chiffrés | ✅ |
| **Paramètres** | Profil, photo, langue, notifications, mot de passe | ✅ |
| **Vérifications similaires** | Rumeurs déjà vérifiées retrouvées par le sens (CamemBERT) | ✅ |
| **Type et thématique** | 7 types de manipulation et thématiques officielles, présentés comme indices | 🧪 |
| **Verdict suggéré** | S'active seulement au-delà de seuils de fiabilité, avec l'accord de l'administration | 🔒 |
| **Autres réseaux** | X, Telegram, WhatsApp, TikTok : branchement sur l'API d'ingestion déjà prête (`POST /contents/batch`) | 🗓️ |
| **Mise en ligne** | Démo en ligne (Netlify, Render, Neon, HTTPS) ✅ ; hébergement définitif, sauvegardes et e-mails 🗓️ | 🚧 |

<sub>✅ opérationnel · 🚧 en partie · 🧪 indice, fiabilité en amélioration · 🔒 désactivé par conception · 🗓️ prévu</sub>

---

## Architecture

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af', 'clusterBkg': '#f9fafb', 'clusterBorder': '#e5e7eb'}}}%%
flowchart TB
    PUB(["Public"]) --> PORTAL
    TEAM(["Équipe éditoriale<br/>et administration"]) --> DASH
    FEEDS(["Presse en ligne (RSS)<br/>pages Facebook (flux rss.app)"]) -- "collecte horaire<br/>GitHub Actions" --> API

    subgraph FRONT["Frontend · React + TypeScript"]
        direction LR
        PORTAL["Portail public<br/>28 pages · FR / EN / AR"]
        DASH["Tableau de bord<br/>28 écrans"]
    end

    PORTAL -- "REST /api/v1" --> API
    DASH -- "REST /api/v1 · JWT" --> API

    API["API FastAPI · 110 opérations<br/>comptes et rôles · veille et collecte · investigations<br/>circuit éditorial · formulaires publics"]

    subgraph IA["Moteur d'analyse"]
        direction LR
        ENC["Encodeur<br/>sentence-CamemBERT"] --> IDX["Index de<br/>similarité"]
        ENC --> CLF["Classifieurs<br/>scikit-learn"]
    end

    API -- "analyse d'une affirmation" --> ENC
    API --> DB[("PostgreSQL · 27 tables")]
    API --> FILES[("Fichiers envoyés")]
    IDX -. "vecteurs" .-> DB

    classDef accent fill:#af101a,stroke:#af101a,color:#ffffff
    classDef dark fill:#1f2937,stroke:#1f2937,color:#ffffff
    class API accent
    class DB,FILES dark
```

<sub>Démo : site sur **Netlify** (qui relaie `/api` vers l'API), API sur **Render**, PostgreSQL sur **Neon**. Les fichiers envoyés sont rangés dans la base (`STORAGE_BACKEND=database`), car le disque de Render est effacé à chaque redémarrage.</sub>

---

## Veille automatisée

| Source | Lecture | Réglage |
| --- | --- | --- |
| **Presse en ligne** | Flux RSS ou Atom des sites (Tchad Infos, Alwihda Info, Journal du Tchad, Le Pays, allAfrica…) | `python -m scripts.add_press_sources` |
| **Pages Facebook** | Facebook ne publie pas de flux : un service de conversion ([rss.app](https://rss.app)) en crée un par page, et la veille le lit comme celui d'un site de presse | Sources → « ⋮ » → *Associer un flux RSS* |
| **Autres collecteurs** | Tout programme peut déposer des contenus | `POST /contents/batch` |

- **Toutes les heures**, le workflow GitHub Actions [`veille.yml`](.github/workflows/veille.yml) réveille l'API et lui demande de lire les sources dont l'heure est venue (en-tête `X-Collect-Token`).
- Seuls les articles des 7 derniers jours sont repris ; un article déjà reçu n'est pas enregistré deux fois.
- Un article devient un **signal** s'il contient un mot-clé surveillé ou si l'analyse automatique le rapproche fortement d'une rumeur déjà vérifiée. Les autres restent consultables et alimentent le décompte des mots-clés.
- Les adresses lues sont vérifiées : pas d'adresse interne, redirections contrôlées, taille limitée.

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
    [*] --> Brouillon : nouvelle publication (choix du type)
    Brouillon --> Brouillon : enregistrement
    Brouillon --> Publié : publication directe (contenu complet)
    Publié --> Retiré : retrait avec note
    Retiré --> Publié : remise en ligne
    Publié --> Publié : correction publique
```

Pas de chaîne de validation : la personne qui rédige enregistre un brouillon ou publie directement. Le bouton « Publier » reste gris et inactif tant que les éléments obligatoires manquent. L'auteur, un éditeur, le rédacteur en chef ou un administrateur peut reprendre, publier, corriger ou retirer une publication ; l'API le vérifie et journalise chaque action. Une modification d'article publié exige toujours une note de correction visible sur le portail.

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
<summary><b>Les 27 tables</b></summary>
<br>

| Domaine | Tables |
| --- | --- |
| Comptes | `users`, `password_tokens` |
| Veille | `sources`, `source_events`, `contents`, `claims`, `alerts`, `watch_keywords` |
| Investigations | `investigations`, `investigation_files`, `evidence` |
| Éditorial | `fact_checks`, `fact_check_events`, `fact_check_corrections`, `publications`, `publication_backups` |
| Public | `public_submissions`, `submission_files`, `error_reports`, `topic_suggestions`, `contact_messages`, `newsletter_subscribers` |
| Analyse IA | `ai_analyses`, `ai_embeddings`, `reference_claims` |
| Fichiers | `stored_files` (fichiers envoyés rangés dans la base) |
| Réglages | `app_settings` |

Migrations Alembic : `0001_initial` → `0002_public_inputs` → `0003_editorial_fact_checks` → `0004_dashboard` → `0005_ai` → `0006_stored_files` → `0007_emi_cours` → `0008_pages_facebook` → `0009_source_feed_url` → `0010_publication_directe` → `0011_parcours_emi`, chacune reprenant les données existantes.
</details>

---

## Stack technique

| Couche | Technologies |
| --- | --- |
| **Frontend** | React, TypeScript (strict), Vite, Tailwind CSS, React Router, Font Awesome · interface FR / EN / AR (texte arabe aligné à droite) |
| **Backend** | Python, FastAPI, SQLAlchemy 2, Alembic, Pydantic 2, PostgreSQL |
| **Sécurité** | bcrypt, jetons JWT, limitation des tentatives, chiffrement Fernet des jetons de sources, nettoyage HTML (nh3), contrôle du contenu réel des fichiers |
| **IA** | sentence-transformers (`dangvantuan/sentence-camembert-base`), PyTorch CPU, scikit-learn, NumPy |
| **Qualité** | pytest sur une vraie base PostgreSQL, Ruff, compilation TypeScript stricte, parcours navigateur Playwright |
| **Déploiement** | Démo : Netlify (site), Render (API), Neon (PostgreSQL), GitHub Actions (collecte horaire). Production : serveur de WenakLabs avec Docker Compose et nginx, à l'adresse www.saocheck.org ([guide](deployment/production/README.md)) |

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
| `DASHBOARD_URL`, `SITE_URL`, `PUBLIC_API_URL` | Liens envoyés dans les e-mails et adresse publique des images |
| `STORAGE_BACKEND` | `disk` (dossier `UPLOAD_DIR`) ou `database` (hébergeurs sans disque persistant) |
| `COLLECT_TOKEN` | Jeton de la collecte planifiée (même valeur que le secret GitHub `SAOCHECK_COLLECT_TOKEN`) |
| `CFA_SANDBOX_*` | Sandbox IA de Code for Africa (clé d'équipe dans le `.env` du serveur, jamais dans le dépôt) |
| `UPLOAD_DIR`, `MAX_UPLOAD_MB`, `MAX_ANALYSIS_MB`, `MAX_DOCUMENT_MB` | Stockage et taille des fichiers |
| `SMTP_*`, `NOTIFY_EMAILS` | Envoi d'e-mails (désactivé si vide) |
| `AI_EMBEDDING_MODEL`, `AI_MODELS_DIR`, `AI_MATCH_MIN`, `AI_MATCH_STRONG` | Modèle de phrases, classifieurs et seuils de similarité |

La liste complète et commentée est dans `backend/.env.example`.
</details>

> [!CAUTION]
> Ne commitez jamais de fichier `.env`, de mot de passe ou de clé, même dans un fichier `.env.example` : ces modèles ne contiennent que des valeurs fictives. Les fichiers `.env`, `.env.*`, les dossiers `.venv`, `uploads/`, `ai_models/` et les modèles `*.joblib` sont ignorés par Git.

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
| Sources | `GET/POST /sources`, `GET /sources/overview`, `GET/PATCH/DELETE /sources/{id}`, `GET /sources/{id}/events`, `POST /sources/{id}/test`, `POST /sources/{id}/collect`, `POST /sources/collect`, `POST /sources/collect/scheduled` |
| Contenus | `GET/POST /contents`, `POST /contents/batch` (collecteurs) |
| Signaux | `GET/POST /claims` (avec compteurs par niveau de risque), `GET/PATCH /claims/{id}`, `GET /claims/{id}/signal` |
| Alertes et mots-clés | `GET/POST /alerts`, `PATCH /alerts/{id}`, `GET/POST /keywords`, `PATCH/DELETE /keywords/{id}`, `GET/PATCH /settings` |
| Investigations | `GET/POST /investigations`, `POST /investigations/analyses`, `GET/PATCH /investigations/{id}` |
| Analyse IA | `GET /ai/status`, `POST /ai/similar`, `POST /ai/knowledge`, `GET/POST /ai/claims/{id}/analysis`, `POST /ai/reindex`, `POST /ai/analyze-pending` |
| Fact-checks | `GET/POST /fact-checks`, `GET/PATCH/DELETE /fact-checks/{id}`, `POST /fact-checks/{id}/transitions` |
| Publications | `GET/POST /publications`, `GET/PATCH/DELETE /publications/{id}`, `POST /publications/{id}/status`, `POST /media/images`, `POST /media/documents` |
| Portail | `GET /public/fact-checks`, `GET /public/fact-checks/{slug}`, `GET /public/fact-checks/verdict-counts`, `GET /public/corrections`, `GET /public/redirects`, `GET /public/publications`, `GET /public/publications/{slug}`, `GET /public/media/{fichier}`, `GET /public/documents/{fichier}`, `GET /public/dashboard/*` (observatoire) |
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
pytest                     # 126 tests sur une base PostgreSQL dédiée (saocheck_test)
ruff check app scripts tests

cd ../frontend
npx tsc -b --noEmit        # compilation TypeScript stricte
npm run lint               # oxlint
npm run build
```

Les tests couvrent les comptes et rôles, le circuit éditorial, les formulaires publics, les médias, la veille et sa collecte (flux RSS, pages Facebook par flux, adresses internes refusées), les cours EMI, la cohérence des migrations avec les modèles et l'analyse automatique (similaires, classifieurs, verdict verrouillé). Les parcours principaux du tableau de bord ont aussi été vérifiés dans un navigateur automatisé.

---

## Structure du dépôt

<details>
<summary><b>Arborescence</b></summary>

```text
saocheck-platform/
├── .github/workflows/       # veille.yml : collecte horaire
├── deployment/production/   # mise en production : Docker Compose, nginx, HTTPS, sauvegardes (voir son README)
├── frontend/
│   └── src/
│       ├── components/      # ai, auth, editor, layout, public, ui
│       ├── content/ data/   # textes du portail, cours EMI, partenaires
│       ├── hooks/           # listes défilantes…
│       ├── pages/           # public (portail), dashboard (équipe), auth
│       ├── services/        # client API, cache, accès par domaine (ai, team, editorial…)
│       ├── context/         # authentification, langue
│       ├── i18n/            # traductions FR / EN / AR
│       ├── constants/ types/ utils/
│       └── App.tsx
├── backend/
│   ├── app/
│   │   ├── ai/              # encodeurs, index de similarité, classifieurs, analyse
│   │   ├── api/endpoints/   # 18 modules de routes
│   │   ├── core/            # configuration, sécurité, limites, chiffrement
│   │   ├── models/ schemas/ services/
│   │   ├── data/            # cours EMI : sources Markdown (emi_parcours/) et JSON importé par les migrations
│   │   └── main.py
│   ├── alembic/versions/    # 0001 → 0011
│   ├── scripts/             # create_admin, add_press_sources, import_fact_checks, import_reference_claims,
│   │                        # train_ai_models, sandbox_ingest, legacy_redirects, server_start.sh
│   ├── saocheck-sandbox/    # vérification de l'accès à la Sandbox IA de Code for Africa
│   ├── tests/               # 20 fichiers, 126 tests
│   ├── requirements.txt  requirements-ai.txt  requirements-dev.txt
│   └── docker-compose.yml
└── docs/assets/             # figures et captures de ce README (figures en anglais et en arabe : docs/assets/en, docs/assets/ar)
```
</details>

---

## Feuille de route

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'cScale0': '#1f2937', 'cScaleLabel0': '#ffffff', 'cScale1': '#4b5563', 'cScaleLabel1': '#ffffff', 'cScale2': '#af101a', 'cScaleLabel2': '#ffffff', 'cScale3': '#9ca3af', 'cScaleLabel3': '#1f2937'}}}%%
timeline
    title SaoCheck — feuille de route
    section Réalisé
        Fondations : Cahier des charges : Architecture de l'information : Design system et maquettes
        Plateforme : Portail public relié à l'API : Tableau de bord et circuit éditorial : Comptes, rôles, paramètres
        Analyse IA : Base de 450 claims : Vérifications similaires CamemBERT : Type et thématique
        Mise en ligne : Démo Netlify, Render, Neon : Veille horaire presse et Facebook : Cours EMI
        Éducation aux médias : 8 parcours de formation : Quiz noté et attestation : Publication directe
    section En cours
        Ouverture : Demo Day Code for Africa : Code en open source
    section Prochaines étapes
        Veille : Autres réseaux sociaux : Meta Content Library
        Données : 122 claims vrais régionaux : Réentraînement et décision sur le verdict
        Pilote : Rédaction SaoCheck : Retours des utilisateurs : Hébergement définitif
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

SaoCheck est développé par **Pantouin Adjinsala** ([P-Adjinsala](https://github.com/P-Adjinsala)), AI for Good Fellow de **Code for Africa**, avec **WenakLabs** et l'équipe éditoriale de SaoCheck au Tchad.

## Contribuer

```bash
git checkout -b feature/nom-de-la-fonctionnalite
git commit -m "feat: description courte"
git push origin feature/nom-de-la-fonctionnalite
```

Conventions de commit : `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`. Avant une demande de fusion : `pytest`, `ruff check`, `npx tsc -b --noEmit` et `npm run build` doivent passer.

## Sécurité

Pour signaler une faille, écrivez à **contact@wenaklabs.org** plutôt que d'ouvrir un ticket public. Aucun secret ne doit entrer dans le dépôt : les clés et mots de passe restent dans les variables d'environnement des hébergeurs.

## Licence

À définir.

> [!WARNING]
> SaoCheck est un outil d'aide à la vérification. Ses analyses automatiques sont des éléments d'aide à la décision : elles doivent être confrontées aux sources et validées par un fact-checker.

<div align="center">
<br>
<sub><b>SaoCheck</b> · Pour une information plus fiable, plus transparente et plus accessible au Tchad et au Sahel.</sub>
<br>
<sub>Détecter · Analyser · Vérifier · Publier</sub>
</div>
