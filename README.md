# 🔎 SaoCheck AI

### Plateforme intelligente de vérification de l'information pour l'Afrique Centrale

<p align="center">
  <strong>Détecter · Analyser · Vérifier · Documenter · Informer</strong>
</p>

<p align="center">
  SaoCheck AI est une plateforme de fact-checking assistée par intelligence artificielle,
  conçue pour faciliter la détection, l'analyse et la vérification des informations
  circulant dans l'espace numérique en Afrique Centrale.
</p>

<p align="center">

![Status](https://img.shields.io/badge/status-active%20development-af101a?style=for-the-badge)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-2b5bb5?style=for-the-badge)
![Backend](https://img.shields.io/badge/backend-FastAPI-009688?style=for-the-badge)
![Database](https://img.shields.io/badge/database-PostgreSQL-336791?style=for-the-badge)
![AI](https://img.shields.io/badge/AI-Gemini%20%2B%20ML-11651d?style=for-the-badge)
![License](https://img.shields.io/badge/license-TBD-555555?style=for-the-badge)

</p>

---

## 🌍 À propos du projet

**SaoCheck AI** est une plateforme numérique dédiée à la lutte contre la désinformation et à la promotion d'une information fiable.

Le projet est développé dans le cadre de la **Code for Africa × WenakLabs Fellowship**, avec une orientation particulière vers les réalités informationnelles de l'Afrique Centrale.

La plateforme combine progressivement :

* 🤖 **Intelligence artificielle**
* 🔎 **Fact-checking humain**
* 📚 **Gestion structurée des sources**
* 📊 **Analyse des contenus et des affirmations**
* 🚨 **Détection des contenus à risque**
* 🧑🏽‍💻 **Workflow d'investigation**
* 🌐 **Portail public de vérification**
* 📈 **Tableaux de bord analytiques**
* 🔐 **Authentification et gestion des utilisateurs**

L'objectif n'est pas de remplacer le travail du fact-checker, mais de **l'assister, accélérer l'analyse et structurer le processus de vérification**.

---

# 🎯 Vision

> **Construire une infrastructure de confiance informationnelle adaptée aux contextes africains.**

SaoCheck AI ambitionne de fournir un environnement permettant de passer progressivement de :

```text
Information
     ↓
Détection
     ↓
Analyse IA
     ↓
Investigation humaine
     ↓
Validation
     ↓
Publication
     ↓
Information vérifiée
```

---

# 🏗️ Architecture globale

```mermaid
flowchart TB

    USER["🌍 Utilisateur public"]
    FACT["🧑🏽‍💻 Fact-checker"]
    ADMIN["👨🏽‍💼 Administrateur"]

    FRONT["💻 Frontend<br/>React + TypeScript + Tailwind"]
    API["⚡ API<br/>FastAPI"]

    AUTH["🔐 Authentication"]
    USERS["👥 Users"]
    CLAIM["🔎 Claims"]
    CONTENT["📰 Contents"]
    SOURCE["📚 Sources"]
    INVEST["🧪 Investigations"]
    DASH["📊 Dashboard"]

    AI["🤖 AI Engine"]
    GEMINI["Gemini / LLM"]
    ML["Transformers / ML"]

    DB[("🐘 PostgreSQL")]

    USER --> FRONT
    FACT --> FRONT
    ADMIN --> FRONT

    FRONT --> API

    API --> AUTH
    API --> USERS
    API --> CLAIM
    API --> CONTENT
    API --> SOURCE
    API --> INVEST
    API --> DASH

    CLAIM --> AI
    CONTENT --> AI
    INVEST --> AI

    AI --> GEMINI
    AI --> ML

    AUTH --> DB
    USERS --> DB
    CLAIM --> DB
    CONTENT --> DB
    SOURCE --> DB
    INVEST --> DB
    DASH --> DB
```

---

# 🔄 Workflow de vérification

```mermaid
flowchart LR

    A["📰 Contenu signalé"] --> B["🔎 Extraction des affirmations"]

    B --> C["🤖 Analyse IA"]

    C --> D{"Évaluation"}

    D -->|Faible risque| E["🟢 Vérification rapide"]
    D -->|Risque moyen| F["🟠 Investigation"]
    D -->|Risque élevé| G["🔴 Investigation approfondie"]

    E --> H["📚 Vérification des sources"]
    F --> H
    G --> H

    H --> I["🧑🏽‍💻 Validation humaine"]

    I --> J["✅ Verdict"]

    J --> K["🌐 Publication"]

    K --> L["📊 Suivi & statistiques"]
```

---

# 🧩 Modules de la plateforme

| Module                         | Description                     | État |
| ------------------------------ | ------------------------------- | ---- |
| 🌐 Portail public              | Consultation des vérifications  | ✅    |
| 🔎 Vérifications               | Liste et détail des fact-checks | ✅    |
| 🔐 Authentification            | Connexion, inscription, JWT     | ✅    |
| 👥 Administration utilisateurs | CRUD et gestion des comptes     | ✅    |
| 📊 Dashboard                   | Vue synthétique de l'activité   | 🚧   |
| 🧪 Investigations              | Gestion des enquêtes            | 🚧   |
| 📚 Sources                     | Gestion des sources             | 🚧   |
| 📰 Contents                    | Gestion des contenus            | 🚧   |
| 🔎 Claims                      | Gestion des affirmations        | 🚧   |
| 🔗 Liaison source              | Association contenu/source      | 🚧   |
| 👁️ Veille                     | Surveillance informationnelle   | 🚧   |
| 🤖 Analyse IA                  | Analyse automatique             | 🚧   |
| 🚨 Alertes                     | Détection et notification       | 🚧   |
| 📈 Analytics                   | Statistiques avancées           | 🚧   |

---

# 📊 État actuel du projet

## Vue d'ensemble

```text
Frontend          █████████████████░░░  ~85%
Backend           ████████████████░░░░  ~75%
Base de données   █████████████████░░░  ~85%
Authentification  ████████████████████  100%
Users CRUD        ████████████████████  100%
Fact-checking IA  ██████░░░░░░░░░░░░░░  ~30%
Tests             ████████░░░░░░░░░░░░  ~40%
Déploiement       ███░░░░░░░░░░░░░░░░░  ~15%
Monitoring        ██░░░░░░░░░░░░░░░░░░  ~10%
```

> Les pourcentages sont des indicateurs de progression globale du développement et non des métriques de couverture de code.

---

# 💻 Frontend

## Technologies

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router
* Material Symbols
* Design System SaoCheck

## État actuel

Le frontend comprend actuellement **13 écrans/pages intégrés** à partir des maquettes Stitch.

Les principaux éléments déjà intégrés comprennent :

* routing React ;
* layout public partagé ;
* header public partagé ;
* footer public partagé ;
* portail public ;
* pages de vérifications ;
* pages de détail des vérifications ;
* authentification ;
* espace dashboard ;
* pages d'investigation ;
* gestion des sources ;
* soumission de faits ;
* administration ;
* paramètres ;
* page de création d'utilisateur.

Le frontend est progressivement connecté aux API du backend.

## Architecture frontend

```text
frontend/src/
│
├── components/
│   ├── layout/
│   └── public/
│
├── pages/
│   ├── auth/
│   ├── dashboard/
│   └── public/
│
├── services/
│   └── api.ts
│
├── hooks/
│   └── useAuth.ts
│
├── data/
│   └── verifications.ts
│
├── types/
│   └── index.ts
│
├── App.tsx
├── main.tsx
└── index.css
```

---

# ⚡ Backend

Le backend est développé avec :

* **Python**
* **FastAPI**
* **SQLAlchemy**
* **Alembic**
* **PostgreSQL**
* **Pydantic**
* **JWT**
* **bcrypt**

## Architecture backend

```text
backend/
│
├── app/
│   │
│   ├── api/
│   │   ├── deps.py
│   │   ├── router.py
│   │   └── endpoints/
│   │       ├── auth.py
│   │       ├── users.py
│   │       ├── claims.py
│   │       ├── contents.py
│   │       ├── dashboard.py
│   │       ├── health.py
│   │       ├── investigations.py
│   │       └── sources.py
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── security.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── source.py
│   │   ├── content.py
│   │   ├── claim.py
│   │   ├── investigation.py
│   │   ├── evidence.py
│   │   ├── fact_check.py
│   │   ├── ai_analysis.py
│   │   └── alert.py
│   │
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── user.py
│   │   ├── source.py
│   │   ├── content.py
│   │   ├── claim.py
│   │   └── investigation.py
│   │
│   ├── services/
│   │
│   └── main.py
│
├── alembic/
├── tests/
├── requirements.txt
└── .env.example
```

---

# 🔐 Authentification & sécurité

Le système d'authentification est actuellement opérationnel.

## Fonctionnalités validées

* ✅ Inscription utilisateur
* ✅ Connexion utilisateur
* ✅ Hashage des mots de passe
* ✅ Vérification des mots de passe
* ✅ Génération de JWT
* ✅ Authentification Bearer
* ✅ Récupération de l'utilisateur courant
* ✅ Gestion des rôles
* ✅ Protection des routes administratives
* ✅ Gestion du statut utilisateur
* ✅ Désactivation des comptes

## Endpoints

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

## Flux d'authentification

```text
Email + Password
       ↓
POST /api/v1/auth/login
       ↓
Vérification du mot de passe
       ↓
JWT Access Token
       ↓
Authorization: Bearer <token>
       ↓
get_current_user()
       ↓
Utilisateur authentifié
```

---

# 👥 Administration des utilisateurs

Le CRUD administratif des utilisateurs est **entièrement fonctionnel et testé**.

## Endpoints

```text
GET    /api/v1/users
POST   /api/v1/users
GET    /api/v1/users/{user_id}
PATCH  /api/v1/users/{user_id}
DELETE /api/v1/users/{user_id}
```

## Fonctionnalités

### Liste des utilisateurs

```text
GET /api/v1/users
```

Permet aux administrateurs de consulter les utilisateurs enregistrés.

### Création

```text
POST /api/v1/users
```

Permet à un administrateur de créer un utilisateur avec :

* nom complet ;
* adresse email ;
* mot de passe ;
* rôle ;
* statut.

### Consultation

```text
GET /api/v1/users/{user_id}
```

Permet de récupérer les informations d'un utilisateur.

### Modification

```text
PATCH /api/v1/users/{user_id}
```

Permet de modifier les informations administratives d'un utilisateur.

### Désactivation

```text
DELETE /api/v1/users/{user_id}
```

La suppression est actuellement implémentée comme une **désactivation logique**.

```text
status = "disabled"
```

Les données historiques de l'utilisateur sont ainsi conservées.

## Tests validés

```text
✅ Création utilisateur
✅ Consultation utilisateur
✅ Modification utilisateur
✅ Liste utilisateurs
✅ Désactivation utilisateur
✅ Protection administrateur
```

---

# 🐘 Base de données

SaoCheck AI utilise **PostgreSQL** avec **SQLAlchemy** et **Alembic**.

## Connexion validée

```text
PostgreSQL
     ↓
SQLAlchemy
     ↓
FastAPI
```

La connexion PostgreSQL a été vérifiée avec succès.

## Tables actuellement présentes

```text
alembic_version
sources
contents
claims
users
investigations
evidence
ai_analyses
alerts
fact_checks
```

## Modèle User

```text
users
│
├── id
├── full_name
├── email
├── password_hash
├── role
├── status
├── created_at
└── updated_at
```

---

# 🗃️ Modèle conceptuel

```mermaid
erDiagram

    USER ||--o{ INVESTIGATION : assigns
    SOURCE ||--o{ CONTENT : contains
    CONTENT ||--o{ CLAIM : contains
    CLAIM ||--o{ INVESTIGATION : investigated
    INVESTIGATION ||--o{ EVIDENCE : contains
    INVESTIGATION ||--o| FACT_CHECK : produces
    INVESTIGATION ||--o{ AI_ANALYSIS : receives
    SOURCE ||--o{ AI_ANALYSIS : analyzed

    USER {
        uuid id
        string full_name
        string email
        string password_hash
        string role
        string status
    }

    SOURCE {
        uuid id
        string name
        string platform
        string region
        float reliability_score
    }

    CONTENT {
        uuid id
        uuid source_id
        string external_id
        text text
        string content_hash
    }

    CLAIM {
        uuid id
        uuid content_id
        text claim_text
        string type
        string risk_level
        string status
    }

    INVESTIGATION {
        uuid id
        uuid claim_id
        uuid assigned_to
        string status
        string priority
        string decision
    }

    EVIDENCE {
        uuid id
        uuid investigation_id
        string source_url
        string source_title
        text excerpt
    }

    FACT_CHECK {
        uuid id
        uuid investigation_id
        string verdict
        text explanation
    }

    AI_ANALYSIS {
        uuid id
        uuid investigation_id
        string model
        float confidence
        text result
    }
```

---

# 🛠️ Migrations

Les migrations de base de données sont gérées avec **Alembic**.

La migration initiale permet de mettre en place les principales tables du système.

```text
backend/alembic/
│
├── versions/
│   └── 0001_initial.py
│
└── ...
```

---

# 🤖 Intelligence artificielle

Le moteur IA constitue l'une des composantes centrales de SaoCheck AI.

L'architecture est conçue pour permettre l'utilisation de plusieurs modèles :

```text
                    ┌─────────────────┐
                    │   SaoCheck API  │
                    └────────┬────────┘
                             │
                     ┌───────▼───────┐
                     │  AI Service   │
                     └───────┬───────┘
                             │
             ┌───────────────┼───────────────┐
             │               │               │
             ▼               ▼               ▼
        Gemini / LLM    Hugging Face    Local Models
             │               │               │
             ▼               ▼               ▼
        Raisonnement      NLP / ML       Ollama
```

## Technologies envisagées

* Gemini
* Hugging Face Transformers
* CamemBERT
* mDeBERTa
* modèles locaux via Ollama

## État actuel

🚧 **Intégration du moteur IA en cours.**

Les fonctionnalités prévues comprennent notamment :

* classification des affirmations ;
* estimation du niveau de risque ;
* analyse sémantique ;
* comparaison avec des sources ;
* synthèse des éléments de preuve ;
* score de confiance ;
* assistance à la production du verdict.

> L'IA fournit une assistance à la vérification. La validation éditoriale finale reste sous contrôle humain.

---

# 🎨 Design System

Le design de SaoCheck AI repose sur une identité visuelle claire, institutionnelle et orientée confiance.

## Palette principale

| Couleur   | Usage                       |
| --------- | --------------------------- |
| `#AF101A` | Primary / identité SaoCheck |
| `#D32F2F` | Primary container           |
| `#2B5BB5` | Secondary                   |
| `#759EFD` | Secondary container         |
| `#11651D` | Tertiary                    |
| `#F8F9FA` | Background                  |
| `#FFFFFF` | Surface                     |
| `#191C1D` | Texte principal             |
| `#5B403D` | Texte secondaire            |

## Typographie

* **Montserrat** — titres et éléments de marque
* **Inter** — interface et contenu

---

# 🐳 Docker

L'environnement Docker a été configuré et validé pour le projet.

## Versions utilisées pendant le développement

```text
Docker       29.8.0
Docker Compose 5.5.1
```

Le conteneur PostgreSQL est utilisé comme environnement de base de données du projet.

## Lancer les services

Depuis la racine :

```bash
docker compose up --build
```

Services prévus :

| Service    | URL                        |
| ---------- | -------------------------- |
| Frontend   | http://localhost:5173      |
| Backend    | http://localhost:8000      |
| API Docs   | http://localhost:8000/docs |
| PostgreSQL | localhost:5432             |

---

# 📁 Structure du repository

```text
saocheck-ai/
│
├── frontend/                  # Application React
│
├── backend/                   # API FastAPI
│   ├── app/
│   ├── alembic/
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── data/                      # Données et notebooks
│   ├── raw/
│   ├── processed/
│   └── notebooks/
│
├── docs/                      # Documentation
│
├── monitoring/                # Observabilité
│
├── deployment/                # Déploiement
│   └── docker/
│
├── pictures/                  # Ressources graphiques
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

# 🚀 Installation

## Prérequis

* Git
* Node.js 18+
* npm
* Python 3.11+
* PostgreSQL 14+
* Docker

---

## 💻 Frontend

```bash
cd frontend
npm install
npm run dev
```

Le frontend est disponible sur :

```text
http://localhost:5173
```

---

## ⚡ Backend

Depuis le dossier `backend` :

### Windows PowerShell

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Puis :

```powershell
python -m uvicorn app.main:app --reload
```

API :

```text
http://127.0.0.1:8000
```

Documentation interactive :

```text
http://127.0.0.1:8000/docs
```

---

# 🔐 Variables d'environnement

Créer les fichiers `.env` à partir des modèles :

```text
.env.example
backend/.env.example
```

La configuration backend comprend notamment :

```text
APP_NAME
APP_ENV
DEBUG
API_V1_PREFIX

SECRET_KEY
ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES

POSTGRES_SERVER
POSTGRES_PORT
POSTGRES_DB
POSTGRES_USER
POSTGRES_PASSWORD
```

⚠️ **Les secrets, mots de passe et clés privées ne doivent jamais être commités dans Git.**

---

# 🧪 Tests

Les tests backend sont organisés dans :

```text
backend/tests/
```

Lancer la suite de tests :

```bash
pytest
```

## Tests manuels déjà validés

Le développement a également permis de valider manuellement :

```text
✅ Import FastAPI
✅ Chargement des routes
✅ Connexion PostgreSQL
✅ Présence des tables
✅ Hashage des mots de passe
✅ Création administrateur
✅ Login JWT
✅ /auth/me
✅ Authorization Bearer
✅ Protection administrator
✅ CRUD administratif Users
```

La prochaine étape consiste à renforcer ces validations avec des **tests automatisés API et d'intégration**.

---

# 📈 Roadmap

```mermaid
timeline

    title SaoCheck AI — Roadmap de développement

    Phase 1 : Fondations
        : Architecture projet
        : Design System
        : Initialisation Git
        : Structure frontend/backend
        : PostgreSQL
        : Alembic

    Phase 2 : MVP
        : Interfaces publiques
        : Authentification
        : JWT
        : Administration utilisateurs
        : API FastAPI
        : Gestion sources / contenus / claims

    Phase 3 : Fact-checking
        : Workflow investigation
        : Gestion des preuves
        : Verdicts
        : Validation humaine

    Phase 4 : Intelligence artificielle
        : AI Service
        : Analyse des affirmations
        : Classification
        : Score de confiance
        : Assistance au verdict

    Phase 5 : Veille
        : Monitoring des sources
        : Détection de contenus
        : Alertes
        : Analyse en temps réel

    Phase 6 : Production
        : Docker
        : CI/CD
        : Monitoring
        : Sécurité
        : Déploiement
```

---

# 📊 Matrice de maturité

| Domaine       | Niveau actuel | Prochaine étape               |
| ------------- | ------------: | ----------------------------- |
| Architecture  |        🟢 80% | Stabilisation                 |
| UI/UX         |        🟢 85% | Tests utilisateurs            |
| Frontend      |        🟢 85% | Connexion API complète        |
| Backend       |        🟢 75% | Finalisation des workflows    |
| Database      |        🟢 85% | Seed / données de test        |
| Auth          |       🟢 100% | Renforcement sécurité         |
| Users CRUD    |       🟢 100% | Intégration frontend          |
| Fact-checking |        🟡 55% | Workflow end-to-end           |
| IA            |        🟠 30% | AI Service                    |
| Tests         |        🟠 40% | Tests API + intégration       |
| CI/CD         |        🔴 15% | GitHub Actions                |
| Monitoring    |        🔴 10% | Observabilité                 |
| Production    |        🔴 10% | Infrastructure de déploiement |

> Ces niveaux représentent une estimation de l'avancement fonctionnel global et ne constituent pas des métriques de couverture de code.

---

# 🛡️ Principes du projet

## 1. Human-in-the-loop

L'intelligence artificielle assiste le fact-checker mais ne constitue pas l'autorité éditoriale finale.

## 2. Traçabilité

Chaque décision de vérification doit pouvoir être associée à :

```text
Affirmation
    ↓
Sources
    ↓
Preuves
    ↓
Analyse
    ↓
Décision
    ↓
Verdict
```

## 3. Transparence

Les résultats doivent être accompagnés d'éléments permettant au lecteur de comprendre pourquoi une information a été classifiée.

## 4. Adaptation au contexte africain

Le système est pensé pour prendre en compte :

* les sources locales ;
* les langues et contextes régionaux ;
* les médias africains ;
* les réseaux sociaux ;
* les réalités informationnelles de l'Afrique Centrale.

---

# 🔭 Architecture cible

```text
                         SAOCHECK AI
                              │
             ┌────────────────┼────────────────┐
             │                │                │
             ▼                ▼                ▼
       PUBLIC PORTAL     FACT-CHECKER       ADMIN
             │                │                │
             └────────────────┼────────────────┘
                              │
                         React / TS
                              │
                         REST API
                              │
                          FastAPI
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
          ▼                   ▼                   ▼
       PostgreSQL          AI ENGINE          SERVICES
          │                   │                   │
          │            ┌──────┼──────┐            │
          │            │      │      │            │
          │          Gemini   HF   Ollama         │
          │                                      │
          └──────────────────────────────────────┘
                              │
                     Monitoring / CI-CD
                              │
                       Production Cloud
```

---

# 🧑🏽‍💻 Équipe & contexte

**SaoCheck AI** est développé dans le cadre de la **Code for Africa × WenakLabs Fellowship**.

Le projet s'inscrit dans une démarche de développement d'outils numériques contribuant à :

* lutter contre la désinformation ;
* renforcer la capacité de vérification ;
* améliorer l'accès à une information fiable ;
* soutenir les journalistes, fact-checkers et acteurs de la société civile ;
* développer des solutions d'IA adaptées aux réalités africaines.

---

# 📚 Documentation

La documentation technique et fonctionnelle est progressivement centralisée dans :

```text
docs/
```

Documents de référence :

```text
SaoCheck_AI_Development_Process_CfA.docx
```

La documentation backend est également disponible dans :

```text
backend/README_P0.md
backend/DATABASE.md
```

---

# 🤝 Contribution

Les contributions doivent respecter l'organisation du projet.

Créer une branche :

```bash
git checkout -b feature/nom-de-la-fonctionnalite
```

Effectuer les modifications puis :

```bash
git add .
git commit -m "feat: description de la fonctionnalité"
git push origin feature/nom-de-la-fonctionnalite
```

## Convention de commits

```text
feat: nouvelle fonctionnalité
fix: correction de bug
refactor: restructuration du code
docs: documentation
test: ajout ou modification de tests
chore: maintenance
style: modifications UI / formatting
```

---

# 📌 État du repository

**Repository :** `saocheck-platform`

**Branch principale :**

```text
main
```

**Statut actuel :**

```text
🟢 Active Development
```

## Fondations actuellement opérationnelles

```text
Frontend React
       +
Backend FastAPI
       +
PostgreSQL / Alembic
       +
Authentication JWT
       +
Password Hashing
       +
User Administration
       +
Claims / Contents / Sources
       +
Investigations
       +
Dashboard
       +
Public Portal
       ↓
   AI Integration
       ↓
   Production
```

Les fondations techniques du système d'authentification et de l'administration des utilisateurs sont désormais fonctionnelles et validées. Le développement se poursuit avec les modules métier et leur intégration complète avec le frontend.

---

# ⚠️ Disclaimer

SaoCheck AI est un outil d'assistance à la vérification de l'information.

Les analyses produites automatiquement par les modèles d'intelligence artificielle doivent être considérées comme des **éléments d'aide à la décision** et doivent être confrontées aux sources et, lorsque nécessaire, validées par un fact-checker humain.

---

<p align="center">

### 🔎 SaoCheck AI

**Pour une information plus fiable, plus transparente et plus accessible en Afrique.**

</p>

<p align="center">
  <strong>Detect · Verify · Explain · Inform</strong>
</p>
